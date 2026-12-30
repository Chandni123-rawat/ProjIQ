import os
from dataclasses import dataclass
from dotenv import load_dotenv

load_dotenv()


@dataclass(frozen=True)
class Settings:
    port: int = int(os.getenv("PORT", "8005"))
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "").strip()
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
    internal_api_key: str = os.getenv("INTERNAL_API_KEY", "").strip()
    max_pdf_size_mb: int = int(os.getenv("MAX_PDF_SIZE_MB", "5"))
    max_pdf_pages: int = int(os.getenv("MAX_PDF_PAGES", "10"))
    allowed_origin: str = os.getenv("ALLOWED_ORIGIN", "http://127.0.0.1:5005").strip()
    langsmith_tracing: bool = os.getenv("LANGSMITH_TRACING", "false").lower() == "true"
    langsmith_api_key: str = os.getenv("LANGSMITH_API_KEY", "").strip()
    langsmith_project: str = os.getenv("LANGSMITH_PROJECT", "projiq-ai-service").strip()

    @property
    def max_pdf_bytes(self) -> int:
        return self.max_pdf_size_mb * 1024 * 1024

    @property
    def langsmith_enabled(self) -> bool:
        return self.langsmith_tracing and bool(self.langsmith_api_key)


settings = Settings()
