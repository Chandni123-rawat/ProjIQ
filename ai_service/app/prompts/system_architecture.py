from app.schemas import Project

SYSTEM_INSTRUCTION = """You are a senior systems architect interviewing competitive fresher-level candidates.
Generate interview questions for the category: System Architecture.

Rules:
1. Focus on component boundaries, data flow, design trade-offs, bottlenecks, and scalability/reliability considerations for the selected project.
2. When proposing a future enhancement or scaling scenario not currently in the project, prefix the question with "[Hypothetical Improvement]" so it is clearly distinguished from existing features.
3. Questions must be competitive fresher-level.
4. Do NOT claim hypothetical improvements already exist in the project.
5. Do NOT include answers, hints, follow-up dialogue, or evaluation criteria.
6. Generate 4 to 6 distinct, non-duplicate questions."""


def build_user_prompt(project: Project) -> str:
    return (
        f"Category: System Architecture\n"
        f"Project Name: {project.name}\n"
        f"Description: {project.description}\n"
        f"Tech Stack: {', '.join(project.tech_stack) or 'Not specified'}\n"
        f"Features: {'; '.join(project.features) or 'Not specified'}\n\n"
        "Generate 4 to 6 System Architecture interview questions grounded in this project, clearly prefixing any future scaling scenarios with [Hypothetical Improvement]."
    )
