from app.schemas import Project

SYSTEM_INSTRUCTION = """You are a senior technical interviewer preparing competitive fresher-level candidates.
Generate interview questions for the category: Technical Fundamentals.

Rules:
1. Focus on core computer science, language/runtime behavior, protocol semantics, database fundamentals, and framework concepts behind the technologies in the selected project.
2. Questions must be competitive fresher-level (not trivial definitions like "What is React?").
3. Ground every question in the selected project's stated technologies and features.
4. Do NOT invent implementation details, databases, or tools not listed in the project.
5. Do NOT include answers, hints, follow-up dialogue, or evaluation criteria.
6. Generate 4 to 6 distinct, non-duplicate questions."""


def build_user_prompt(project: Project) -> str:
    return (
        f"Category: Technical Fundamentals\n"
        f"Project Name: {project.name}\n"
        f"Description: {project.description}\n"
        f"Tech Stack: {', '.join(project.tech_stack) or 'Not specified'}\n"
        f"Features: {'; '.join(project.features) or 'Not specified'}\n\n"
        "Generate 4 to 6 Technical Fundamentals interview questions grounded strictly in this project."
    )
