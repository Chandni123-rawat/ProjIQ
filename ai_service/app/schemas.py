from typing import Literal
from pydantic import BaseModel, Field, field_validator


CategoryLiteral = Literal[
    "Technical Fundamentals",
    "Backend Implementation",
    "System Architecture",
]


class Project(BaseModel):
    name: str = Field(..., min_length=1, description="Project title from the resume.")
    description: str = Field(
        ..., min_length=1, description="Concise summary of what the project does."
    )
    tech_stack: list[str] = Field(
        default_factory=list,
        description="Technologies explicitly mentioned for this project in the resume.",
    )
    features: list[str] = Field(
        default_factory=list,
        description="Key implemented features explicitly supported by the resume.",
    )


class ResumeProjects(BaseModel):
    projects: list[Project] = Field(
        default_factory=list,
        description="Projects extracted strictly from the resume text.",
    )


class QuestionSet(BaseModel):
    category: str = Field(..., min_length=1)
    questions: list[str] = Field(..., min_length=1)

    @field_validator("questions")
    @classmethod
    def validate_non_empty_questions(cls, value: list[str]) -> list[str]:
        cleaned = [q.strip() for q in value if q and q.strip()]
        if not cleaned:
            raise ValueError("At least one non-empty question is required.")
        return cleaned


class GenerateQuestionsRequest(BaseModel):
    project: Project
    category: CategoryLiteral
