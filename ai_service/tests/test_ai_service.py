import json
import pymupdf
import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.graph.question_graph import question_graph, route_category
from app.main import app
from app.schemas import Project, QuestionSet, ResumeProjects
from app.services.pdf_extractor import PdfExtractionError, extract_text_from_pdf_bytes

client = TestClient(app)


def _make_pdf_bytes(text: str | None = None) -> bytes:
    doc = pymupdf.open()
    page = doc.new_page()
    if text:
        page.insert_text((72, 72), text)
    pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes


# --- 1. PDF Extraction Tests (Real PyMuPDF) ---


def test_pdf_extraction_valid():
    pdf_bytes = _make_pdf_bytes("Project: CampusCart\nBuilt with React, Node.js, MongoDB.")
    extracted = extract_text_from_pdf_bytes(pdf_bytes)
    assert "CampusCart" in extracted
    assert "MongoDB" in extracted


def test_pdf_extraction_empty_bytes():
    with pytest.raises(PdfExtractionError) as exc:
        extract_text_from_pdf_bytes(b"")
    assert exc.value.status_code == 400


def test_pdf_extraction_invalid_signature():
    with pytest.raises(PdfExtractionError) as exc:
        extract_text_from_pdf_bytes(b"NOT_A_PDF_FILE")
    assert exc.value.status_code == 400


def test_pdf_extraction_corrupt_pdf():
    with pytest.raises(PdfExtractionError) as exc:
        extract_text_from_pdf_bytes(b"%PDF-1.4\n%%%corrupted_binary_content")
    assert exc.value.status_code == 400


def test_pdf_extraction_no_text():
    blank_pdf = _make_pdf_bytes(None)
    with pytest.raises(PdfExtractionError) as exc:
        extract_text_from_pdf_bytes(blank_pdf)
    assert exc.value.status_code == 422


# --- 2. Pydantic Schema Validation Tests ---


def test_pydantic_schemas_valid():
    project = Project(
        name="CampusCart",
        description="Student marketplace",
        tech_stack=["React", "Express", "MongoDB"],
        features=["JWT auth", "Atomic reservation"],
    )
    resume = ResumeProjects(projects=[project])
    assert len(resume.projects) == 1

    qset = QuestionSet(
        category="Technical Fundamentals",
        questions=["How does JWT verification work?", "Explain compound indexing."],
    )
    assert len(qset.questions) == 2


def test_pydantic_questionset_rejects_empty_questions():
    with pytest.raises(ValidationError):
        QuestionSet(category="Backend Implementation", questions=["   ", ""])


# --- 3. LangGraph Routing Tests (Mocked Gemini) ---


@pytest.mark.parametrize(
    "category,expected_node",
    [
        ("Technical Fundamentals", "fundamentals_node"),
        ("Backend Implementation", "backend_node"),
        ("System Architecture", "architecture_node"),
    ],
)
def test_langgraph_route_category(category, expected_node):
    assert (
        route_category({"project": {}, "category": category, "questions": []})
        == expected_node
    )


def test_langgraph_executes_only_selected_node(monkeypatch):
    calls = []

    def fake_generate_structured(system_instruction, user_prompt, schema_model):
        calls.append(user_prompt)
        return QuestionSet(
            category="Backend Implementation",
            questions=["How do you prevent double-booking during concurrent reservations?"],
        )

    monkeypatch.setattr(
        "app.graph.question_graph.generate_structured", fake_generate_structured
    )

    state = question_graph.invoke(
        {
            "project": {
                "name": "CampusCart",
                "description": "Marketplace",
                "tech_stack": ["Express", "MongoDB"],
                "features": ["Atomic reservation"],
            },
            "category": "Backend Implementation",
            "questions": [],
        }
    )

    assert len(calls) == 1
    assert len(state["questions"]) == 1


# --- 4. FastAPI Endpoint Tests (Mocked Gemini) ---


def test_health_endpoint():
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["service"] == "projiq-ai-service"


def test_extract_projects_endpoint_mocked_gemini(monkeypatch):
    def fake_generate_structured(system_instruction, user_prompt, schema_model):
        return ResumeProjects(
            projects=[
                Project(
                    name="CampusCart",
                    description="Student marketplace",
                    tech_stack=["React", "Node.js", "MongoDB"],
                    features=["JWT auth"],
                )
            ]
        )

    monkeypatch.setattr("app.main.generate_structured", fake_generate_structured)

    pdf_bytes = _make_pdf_bytes("CampusCart: Student marketplace built with React, Node.js, MongoDB.")
    res = client.post(
        "/extract-projects",
        files={"file": ("resume.pdf", pdf_bytes, "application/pdf")},
    )
    assert res.status_code == 200
    data = res.json()
    assert len(data["projects"]) == 1
    assert data["projects"][0]["name"] == "CampusCart"


def test_extract_projects_rejects_non_pdf():
    res = client.post(
        "/extract-projects",
        files={"file": ("notes.txt", b"hello", "text/plain")},
    )
    assert res.status_code == 400


@pytest.mark.parametrize(
    "category",
    ["Technical Fundamentals", "Backend Implementation", "System Architecture"],
)
def test_generate_questions_all_categories_mocked_gemini(monkeypatch, category):
    def fake_generate_structured(system_instruction, user_prompt, schema_model):
        return QuestionSet(
            category=category,
            questions=[f"Competitive question for {category}?"],
        )

    monkeypatch.setattr(
        "app.graph.question_graph.generate_structured", fake_generate_structured
    )

    res = client.post(
        "/generate-questions",
        json={
            "project": {
                "name": "CampusCart",
                "description": "Marketplace",
                "tech_stack": ["React", "Express", "MongoDB"],
                "features": ["JWT auth"],
            },
            "category": category,
        },
    )
    assert res.status_code == 200
    assert res.json()["category"] == category
    assert len(res.json()["questions"]) == 1


def test_generate_questions_invalid_category():
    res = client.post(
        "/generate-questions",
        json={
            "project": {"name": "X", "description": "Y"},
            "category": "Invalid Category",
        },
    )
    assert res.status_code == 422


def test_stream_questions_sse_mocked_gemini(monkeypatch):
    def fake_stream(system_instruction, user_prompt, schema_model):
        yield '{"category": "System Architecture", ', None
        yield '"questions": ["[Hypothetical Improvement] How would you scale uploads?"]}', None
        yield "", QuestionSet(
            category="System Architecture",
            questions=["[Hypothetical Improvement] How would you scale uploads?"],
        )

    monkeypatch.setattr("app.main.stream_structured_chunks", fake_stream)

    with client.stream(
        "POST",
        "/generate-questions/stream",
        json={
            "project": {
                "name": "CampusCart",
                "description": "Marketplace",
                "tech_stack": ["Express", "MongoDB"],
                "features": ["Image upload"],
            },
            "category": "System Architecture",
        },
    ) as response:
        assert response.status_code == 200
        raw_events = "".join(response.iter_text())

    assert "event: progress" in raw_events
    assert "event: final" in raw_events

    # Extract final event JSON and verify it is complete and valid
    final_block = raw_events.split("event: final\ndata: ")[1].split("\n\n")[0]
    parsed_final = json.loads(final_block)
    assert parsed_final["category"] == "System Architecture"
    assert len(parsed_final["questions"]) == 1
