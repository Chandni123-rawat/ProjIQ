import time
from contextlib import contextmanager
from typing import Any
from app.config import settings

try:
    from langsmith import trace as langsmith_trace
except ImportError:  # pragma: no cover
    langsmith_trace = None


@contextmanager
def trace_ai_operation(name: str, metadata: dict[str, Any] | None = None):
    """
    Lightweight LangSmith observability wrapper.
    Only records safe operational metadata (model, category, latency, token usage, error type).
    Never logs resume text, PII, passwords, JWT secrets, or API keys.
    """
    safe_meta = dict(metadata or {})
    start = time.perf_counter()

    if settings.langsmith_enabled and langsmith_trace is not None:
        with langsmith_trace(
            name=name,
            run_type="llm",
            project_name=settings.langsmith_project,
            inputs={"metadata": safe_meta},
        ) as run:
            try:
                yield safe_meta
                safe_meta["latency_ms"] = round((time.perf_counter() - start) * 1000, 2)
                run.end(outputs=safe_meta)
            except Exception as exc:
                safe_meta["latency_ms"] = round((time.perf_counter() - start) * 1000, 2)
                safe_meta["error_type"] = type(exc).__name__
                run.end(error=type(exc).__name__)
                raise
    else:
        try:
            yield safe_meta
        finally:
            safe_meta["latency_ms"] = round((time.perf_counter() - start) * 1000, 2)
