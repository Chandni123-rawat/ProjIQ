from app.schemas import Project

SYSTEM_INSTRUCTION = """You are a senior backend engineer interviewing competitive fresher-level candidates.
Generate interview questions for the category: Backend Implementation.

Rules:
1. Focus on concrete implementation decisions, API design, validation, auth/ownership checks, error handling, concurrency, and how the project's stated features work.
2. Questions must be competitive fresher-level and require explaining implementation reasoning.
3. Ground every question in the selected project's stated features and tech stack.
4. Do NOT invent features, queues, or services not present in the project.
5. Do NOT include answers, hints, follow-up dialogue, or evaluation criteria.
6. Generate 4 to 6 distinct, non-duplicate questions."""


def build_user_prompt(project: Project) -> str:
    return (
        f"Category: Backend Implementation\n"
        f"Project Name: {project.name}\n"
        f"Description: {project.description}\n"
        f"Tech Stack: {', '.join(project.tech_stack) or 'Not specified'}\n"
        f"Features: {'; '.join(project.features) or 'Not specified'}\n\n"
        "Generate 4 to 6 Backend Implementation interview questions grounded strictly in this project."
    )
