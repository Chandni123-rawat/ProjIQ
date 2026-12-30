import json
from pathlib import Path
from app.graph.question_graph import route_category
from app.schemas import Project, QuestionSet


def check_duplicates(questions: list[str]) -> list[str]:
    seen = set()
    dups = []
    for q in questions:
        norm = q.strip().lower()
        if norm in seen:
            dups.append(q)
        seen.add(norm)
    return dups


def check_forbidden_assumptions(questions: list[str], forbidden_keywords: list[str]) -> list[str]:
    joined = " ".join(questions).lower()
    return [kw for kw in forbidden_keywords if kw.lower() in joined]


def check_relevance(questions: list[str], expected_keywords: list[str]) -> bool:
    joined = " ".join(questions).lower()
    return any(kw.lower() in joined for kw in expected_keywords)


def evaluate_case(case: dict) -> dict:
    project = Project.model_validate(case["project"])
    qset = QuestionSet(category=case["category"], questions=case["sample_questions"])

    # Trajectory evaluation: verify LangGraph routes to the exact expected single node
    routed_node = route_category(
        {"project": project.model_dump(), "category": case["category"], "questions": []}
    )
    trajectory_ok = routed_node == case["expected_node"]

    duplicates = check_duplicates(qset.questions)
    forbidden_hits = check_forbidden_assumptions(
        qset.questions, case.get("forbidden_keywords", [])
    )
    relevant = check_relevance(qset.questions, case.get("expected_keywords", []))

    passed = (
        trajectory_ok
        and len(duplicates) == 0
        and len(forbidden_hits) == 0
        and relevant
    )

    return {
        "id": case["id"],
        "passed": passed,
        "schema_valid": True,
        "trajectory_ok": trajectory_ok,
        "routed_node": routed_node,
        "duplicate_count": len(duplicates),
        "forbidden_hits": forbidden_hits,
        "relevant": relevant,
    }


def run_offline_evaluation(dataset_path: str | Path | None = None) -> list[dict]:
    path = Path(dataset_path) if dataset_path else Path(__file__).parent / "golden_dataset.json"
    cases = json.loads(path.read_text(encoding="utf-8"))
    return [evaluate_case(c) for c in cases]


if __name__ == "__main__":
    results = run_offline_evaluation()
    print(json.dumps(results, indent=2))
