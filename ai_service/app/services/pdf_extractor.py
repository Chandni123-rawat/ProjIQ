import pymupdf
from app.config import settings


class PdfExtractionError(Exception):
    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def extract_text_from_pdf_bytes(pdf_bytes: bytes) -> str:
    """Extract plain text from an in-memory PDF without persisting the file."""
    if not pdf_bytes:
        raise PdfExtractionError("Uploaded PDF file is empty.", status_code=400)

    if len(pdf_bytes) > settings.max_pdf_bytes:
        raise PdfExtractionError(
            f"PDF exceeds maximum allowed size of {settings.max_pdf_size_mb} MB.",
            status_code=413,
        )

    if not pdf_bytes.startswith(b"%PDF-"):
        raise PdfExtractionError(
            "Invalid PDF file: missing %PDF- header signature.", status_code=400
        )

    try:
        doc = pymupdf.open(stream=pdf_bytes, filetype="pdf")
    except Exception as exc:
        raise PdfExtractionError(
            "Unable to open PDF: file may be corrupted or invalid.", status_code=400
        ) from exc

    try:
        if doc.is_encrypted:
            raise PdfExtractionError(
                "Password-protected or encrypted PDFs are not supported.",
                status_code=400,
            )

        if doc.page_count == 0:
            raise PdfExtractionError("PDF contains zero pages.", status_code=400)

        if doc.page_count > settings.max_pdf_pages:
            raise PdfExtractionError(
                f"PDF has {doc.page_count} pages, exceeding the limit of {settings.max_pdf_pages} pages.",
                status_code=400,
            )

        pages_text = [page.get_text("text").strip() for page in doc]
        combined = "\n\n".join(text for text in pages_text if text)

        if not combined.strip():
            raise PdfExtractionError(
                "No selectable text could be extracted from the PDF (it may be a scanned image).",
                status_code=422,
            )

        return combined
    finally:
        doc.close()
