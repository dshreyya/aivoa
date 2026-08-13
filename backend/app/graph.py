from typing import TypedDict

from langgraph.graph import StateGraph, END

from .ollama_client import analyze_with_ollama


class ComplaintState(TypedDict, total=False):
    complaint: str
    analysis: dict

    previous_complaint: dict
    previous_risk_assessment: dict

    source_type: str
    filename: str

    reply: str


def analyze_complaint(state: ComplaintState):

    complaint = state.get("complaint", "")

    previous_complaint = state.get(
        "previous_complaint",
        {}
    )

    previous_risk_assessment = state.get(
        "previous_risk_assessment",
        {}
    )

    source_type = state.get(
        "source_type",
        "text"
    )

    filename = state.get(
        "filename",
        ""
    )

    analysis = analyze_with_ollama(
        complaint=complaint,
        previous_complaint=previous_complaint,
        previous_risk_assessment=previous_risk_assessment,
        source_type=source_type,
        filename=filename
    )

    reply = analysis.pop(
        "reply",
        ""
    )

    return {
        "complaint": complaint,
        "analysis": analysis,
        "reply": reply
    }


workflow = StateGraph(
    ComplaintState
)

workflow.add_node(
    "analyze_complaint",
    analyze_complaint
)

workflow.set_entry_point(
    "analyze_complaint"
)

workflow.add_edge(
    "analyze_complaint",
    END
)

complaint_graph = workflow.compile()