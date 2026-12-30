from typing import Literal, TypedDict
from langgraph.graph import END, START, StateGraph
from app.prompts import (
    backend_implementation,
    system_architecture,
    technical_fundamentals,
)
from app.schemas import Project, QuestionSet
from app.services.gemini_service import generate_structured


class State(TypedDict):
    project: dict
    category: str
    questions: list[str]


def get_prompt_for_category(category: str, project_dict: dict) -> tuple[str, str]:
    project = Project.model_validate(project_dict)
    if category == "Technical Fundamentals":
        return (
            technical_fundamentals.SYSTEM_INSTRUCTION,
            technical_fundamentals.build_user_prompt(project),
        )
    if category == "Backend Implementation":
        return (
            backend_implementation.SYSTEM_INSTRUCTION,
            backend_implementation.build_user_prompt(project),
        )
    if category == "System Architecture":
        return (
            system_architecture.SYSTEM_INSTRUCTION,
            system_architecture.build_user_prompt(project),
        )
    raise ValueError(f"Unsupported category: {category}")


def fundamentals_node(state: State) -> dict:
    system_instruction, user_prompt = get_prompt_for_category(
        "Technical Fundamentals", state["project"]
    )
    result = generate_structured(system_instruction, user_prompt, QuestionSet)
    return {"questions": result.questions}


def backend_node(state: State) -> dict:
    system_instruction, user_prompt = get_prompt_for_category(
        "Backend Implementation", state["project"]
    )
    result = generate_structured(system_instruction, user_prompt, QuestionSet)
    return {"questions": result.questions}


def architecture_node(state: State) -> dict:
    system_instruction, user_prompt = get_prompt_for_category(
        "System Architecture", state["project"]
    )
    result = generate_structured(system_instruction, user_prompt, QuestionSet)
    return {"questions": result.questions}


def route_category(
    state: State,
) -> Literal["fundamentals_node", "backend_node", "architecture_node"]:
    category = state["category"]
    if category == "Technical Fundamentals":
        return "fundamentals_node"
    if category == "Backend Implementation":
        return "backend_node"
    if category == "System Architecture":
        return "architecture_node"
    raise ValueError(f"Unsupported category: {category}")


def build_question_graph():
    workflow = StateGraph(State)
    workflow.add_node("fundamentals_node", fundamentals_node)
    workflow.add_node("backend_node", backend_node)
    workflow.add_node("architecture_node", architecture_node)

    workflow.add_conditional_edges(
        START,
        route_category,
        {
            "fundamentals_node": "fundamentals_node",
            "backend_node": "backend_node",
            "architecture_node": "architecture_node",
        },
    )

    workflow.add_edge("fundamentals_node", END)
    workflow.add_edge("backend_node", END)
    workflow.add_edge("architecture_node", END)

    return workflow.compile()


question_graph = build_question_graph()
