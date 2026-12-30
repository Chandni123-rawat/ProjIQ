import hmac
import json
import logging
from fastapi import Depends, FastAPI, File, Header, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import ValidationError
from app.config import settings
from app.graph.question_graph import get_prompt_for_category, question_graph, route_category
from app.prompts import project_extraction
from app.schemas import GenerateQuestionsRequest, QuestionSet, ResumeProjects
from app.services.gemini_service import (
    GeminiConfigError,
    generate_structured,
    stream_structured_chunks,
)
from app.services.pdf_extractor import PdfExtractionError, extract_text_from_pdf_bytes

logger = logging.getLogger("projiq.ai_service")

app = FastAPI(
    title="ProjIQ AI Service",
    description="PDF extraction, Gemini structured output, and LangGraph question generation.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.allowed_origin.split(",") if o.strip()],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-Internal-API-Key"],
)


def verify_internal_api_key(
    x_internal_api_key: str | None = Header(default=None, alias="X-Internal-API-Key")
):
    if settings.internal_api_key:
        if not x_internal_api_key or not hmac.compare_digest(
            x_internal_api_key, settings.internal_api_key
        ):
            raise HTTPException(status_code=401, detail="Unauthorized internal request.")


def _format_sse(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data)}\n\n"


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "projiq-ai-service",
        "port": settings.port,
        "gemini_configured": bool(settings.gemini_api_key),
    }


@app.post(
    "/extract-projects",
    response_model=ResumeProjects,
    dependencies=[Depends(verify_internal_api_key)],
)
async def extract_projects(file: UploadFile = File(...)):
    filename = (file.filename or "").lower()
    if file.content_type != "application/pdf" and not filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")

    pdf_bytes = await file.read()
    try:
        resume_text = extract_text_from_pdf_bytes(pdf_bytes)
    except PdfExtractionError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    try:
        user_prompt = project_extraction.build_user_prompt(resume_text)
        result = generate_structured(
            project_extraction.SYSTEM_INSTRUCTION,
            user_prompt,
            ResumeProjects,
        )
        return result
    except GeminiConfigError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except (ValidationError, ValueError) as exc:
        logger.warning("AI extraction schema validation failed: %s", exc)
        raise HTTPException(
            status_code=502,
            detail="AI output failed schema validation. Please try again.",
        ) from exc
    except Exception as exc:
        logger.exception("Unexpected error during project extraction: %s", exc)
        raise HTTPException(
            status_code=502,
            detail="Project extraction failed due to an upstream AI error.",
        ) from exc


@app.post(
    "/generate-questions",
    response_model=QuestionSet,
    dependencies=[Depends(verify_internal_api_key)],
)
def generate_questions(payload: GenerateQuestionsRequest):
    try:
        final_state = question_graph.invoke(
            {
                "project": payload.project.model_dump(),
                "category": payload.category,
                "questions": [],
            }
        )
        return QuestionSet(
            category=payload.category,
            questions=final_state["questions"],
        )
    except GeminiConfigError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except (ValidationError, ValueError) as exc:
        logger.warning("Question generation schema validation failed: %s", exc)
        raise HTTPException(
            status_code=502,
            detail="Question generation failed validation. Please try again.",
        ) from exc
    except Exception as exc:
        logger.exception("Unexpected error during question generation: %s", exc)
        raise HTTPException(
            status_code=502,
            detail="Question generation failed due to an upstream AI error.",
        ) from exc


@app.post(
    "/generate-questions/stream",
    dependencies=[Depends(verify_internal_api_key)],
)
async def stream_questions(payload: GenerateQuestionsRequest, request: Request):
    async def event_generator():
        try:
            selected_node = route_category(
                {
                    "project": payload.project.model_dump(),
                    "category": payload.category,
                    "questions": [],
                }
            )
            yield _format_sse(
                "progress",
                {
                    "stage": "routed",
                    "node": selected_node,
                    "category": payload.category,
                },
            )

            system_instruction, user_prompt = get_prompt_for_category(
                payload.category, payload.project.model_dump()
            )

            chunk_count = 0
            for chunk_text, validated in stream_structured_chunks(
                system_instruction, user_prompt, QuestionSet
            ):
                if await request.is_disconnected():
                    return

                if chunk_text:
                    chunk_count += 1
                    yield _format_sse(
                        "progress",
                        {
                            "stage": "streaming",
                            "chunk_index": chunk_count,
                            "chars_received": len(chunk_text),
                        },
                    )

                if validated is not None:
                    final_payload = QuestionSet(
                        category=payload.category,
                        questions=validated.questions,
                    )
                    yield _format_sse("final", final_payload.model_dump())

        except GeminiConfigError as exc:
            yield _format_sse("error", {"code": "GEMINI_NOT_CONFIGURED", "message": str(exc)})
        except (ValidationError, ValueError) as exc:
            logger.warning("Streaming schema validation failed: %s", exc)
            yield _format_sse(
                "error",
                {"code": "VALIDATION_ERROR", "message": "Generated questions failed validation. Please try again."},
            )
        except Exception as exc:
            logger.exception("Streaming error: %s", exc)
            yield _format_sse(
                "error",
                {"code": "STREAM_ERROR", "message": "Question generation stream failed. Please try again shortly."},
            )

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    )
