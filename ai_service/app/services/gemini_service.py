import logging
import time
from typing import Iterator, TypeVar
from google import genai
from google.genai import types
from pydantic import BaseModel
from app.config import settings
from app.services.tracing import trace_ai_operation

logger = logging.getLogger(__name__)

T = TypeVar("T", bound=BaseModel)

MAX_TRANSIENT_RETRIES = 3


class GeminiConfigError(Exception):
    pass


def _is_transient_error(exc: Exception) -> bool:
    code = getattr(exc, "code", None)
    if code in (429, 500, 503, 504):
        return True
    msg = str(exc).upper()
    return "503" in msg or "UNAVAILABLE" in msg or "HIGH DEMAND" in msg


def _get_client() -> genai.Client:
    if not settings.gemini_api_key:
        raise GeminiConfigError(
            "GEMINI_API_KEY is not configured in ai_service/.env."
        )
    return genai.Client(api_key=settings.gemini_api_key)


def _extract_usage(response) -> dict:
    usage = getattr(response, "usage_metadata", None)
    if not usage:
        return {}
    return {
        "prompt_tokens": getattr(usage, "prompt_token_count", None),
        "candidates_tokens": getattr(usage, "candidates_token_count", None),
        "total_tokens": getattr(usage, "total_token_count", None),
    }


def generate_structured(
    system_instruction: str, user_prompt: str, schema_model: type[T]
) -> T:
    with trace_ai_operation(
        "gemini_generate_structured",
        {"model": settings.gemini_model, "schema": schema_model.__name__},
    ) as trace_meta:
        client = _get_client()
        config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            response_schema=schema_model,
            temperature=0.3,
        )
        last_exc: Exception | None = None
        for attempt in range(1, MAX_TRANSIENT_RETRIES + 1):
            try:
                response = client.models.generate_content(
                    model=settings.gemini_model,
                    contents=user_prompt,
                    config=config,
                )
                trace_meta.update(_extract_usage(response))
                if not response.text:
                    raise ValueError("Gemini returned an empty response.")
                return schema_model.model_validate_json(response.text)
            except Exception as exc:
                last_exc = exc
                if attempt < MAX_TRANSIENT_RETRIES and _is_transient_error(exc):
                    time.sleep(1.5 * attempt)
                    continue
                raise
        raise last_exc  # pragma: no cover


def stream_structured_chunks(
    system_instruction: str, user_prompt: str, schema_model: type[T]
) -> Iterator[tuple[str, T | None]]:
    """
    Stream raw text fragments from Gemini, accumulating the complete JSON payload
    and validating it with Pydantic only after the stream finishes.
    Retries automatically on transient 503/high-demand errors before streaming starts.
    """
    with trace_ai_operation(
        "gemini_stream_structured",
        {"model": settings.gemini_model, "schema": schema_model.__name__},
    ) as trace_meta:
        client = _get_client()
        config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            response_schema=schema_model,
            temperature=0.3,
        )

        buffer: list[str] = []
        chunk_count = 0
        stream_failed = False
        for attempt in range(1, MAX_TRANSIENT_RETRIES + 1):
            try:
                stream = client.models.generate_content_stream(
                    model=settings.gemini_model,
                    contents=user_prompt,
                    config=config,
                )
                for chunk in stream:
                    try:
                        text = chunk.text or ""
                    except Exception:
                        text = ""
                    if text:
                        chunk_count += 1
                        buffer.append(text)
                        yield text, None
                break
            except Exception as exc:
                if (
                    chunk_count == 0
                    and attempt < MAX_TRANSIENT_RETRIES
                    and _is_transient_error(exc)
                ):
                    time.sleep(1.5 * attempt)
                    continue
                logger.warning(
                    "Gemini stream interrupted after %d chunks (%s: %s); falling back to non-streaming generation.",
                    chunk_count,
                    type(exc).__name__,
                    exc,
                )
                stream_failed = True
                break

        trace_meta["chunk_count"] = chunk_count
        if not stream_failed:
            full_text = "".join(buffer).strip()
            if full_text:
                try:
                    validated = schema_model.model_validate_json(full_text)
                    yield "", validated
                    return
                except Exception as exc:
                    logger.warning(
                        "Streamed JSON validation failed (%s); falling back to non-streaming generation.",
                        type(exc).__name__,
                    )
            else:
                logger.warning(
                    "Gemini stream completed with empty output; falling back to non-streaming generation."
                )

        trace_meta["fallback_used"] = True
        validated = generate_structured(system_instruction, user_prompt, schema_model)
        yield "", validated
