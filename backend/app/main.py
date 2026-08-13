import json

from fastapi import (
    FastAPI,
    UploadFile,
    File,
    Form,
)
from datetime import datetime
import uuid
import io

from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader

from .graph import complaint_graph
from .ollama_client import analyze_with_ollama


app = FastAPI(
    title="AIVOA QA API",
    version="2.0.0"
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# HEALTH CHECK
# ============================================================

@app.get("/health")
def health():

    return {
        "status": "online",
        "service": "AIVOA QA API"
    }


# ============================================================
# OLLAMA TEST
# ============================================================

@app.get("/api/ollama-test")
def ollama_test():

    try:

        result = analyze_with_ollama(
            complaint=(
                "Test complaint: foreign matter found "
                "in Metformin capsules."
            )
        )

        return {
            "success": True,
            "reply": result.get("reply", ""),
            "analysis": result
        }

    except Exception as e:

        return {
            "success": False,
            "error": str(e)
        }


# ============================================================
# ANALYZE TEXT COMPLAINT
# ============================================================

@app.post("/api/analyze")
def analyze_complaint(data: dict):

    message = data.get(
        "message",
        ""
    ).strip()

    if not message:

        return {
            "success": False,
            "error": "Complaint message is empty"
        }

    previous_complaint = data.get(
        "previous_complaint",
        {}
    )

    previous_risk_assessment = data.get(
        "previous_risk_assessment",
        {}
    )

    try:

        result = complaint_graph.invoke(
            {
                "complaint": message,

                "analysis": {},

                "previous_complaint":
                    previous_complaint,

                "previous_risk_assessment":
                    previous_risk_assessment,

                "source_type": "text",

                "filename": ""
            }
        )

        return {
            "success": True,

            "reply":
                result.get("reply", ""),

            "analysis":
                result.get("analysis", {})
        }

    except Exception as e:

        print("ANALYZE ERROR:", e)

        return {
            "success": False,
            "error": str(e)
        }


# ============================================================
# PDF UPLOAD
# ============================================================

@app.post("/api/upload-pdf")
async def upload_pdf(
    file: UploadFile = File(...)
):

    try:

        # ----------------------------------------------------
        # FILE VALIDATION
        # ----------------------------------------------------

        if not file.filename.lower().endswith(".pdf"):

            return {
                "success": False,
                "error": "Only PDF files are supported."
            }

        # ----------------------------------------------------
        # READ PDF
        # ----------------------------------------------------

        pdf_bytes = await file.read()

        reader = PdfReader(
            io.BytesIO(pdf_bytes)
        )

        extracted_text = ""

        for page in reader.pages:

            text = page.extract_text()

            if text:

                extracted_text += (
                    text + "\n"
                )

        extracted_text = extracted_text.strip()

        if not extracted_text:

            return {
                "success": False,
                "error": (
                    "Could not extract text from the PDF."
                )
            }

        # ----------------------------------------------------
        # LOG PDF
        # ----------------------------------------------------

        print()
        print("=" * 70)
        print("PDF COMPLAINT RECEIVED")
        print("=" * 70)

        print("Filename:", file.filename)

        print()
        print("EXTRACTED TEXT")
        print("-" * 70)

        print(extracted_text)

        print("=" * 70)

        # ----------------------------------------------------
        # PREVIOUS STATE
        # ----------------------------------------------------

        # Frontend can optionally send these as form fields
        # in future. For now the PDF is treated as a new
        # complaint unless context is provided.

        previous_complaint = {}
        previous_risk_assessment = {}

        # ----------------------------------------------------
        # SEND PDF CONTENT TO LANGGRAPH + OLLAMA
        # ----------------------------------------------------

        result = complaint_graph.invoke(
            {
                "complaint": extracted_text,

                "analysis": {},

                "previous_complaint":
                    previous_complaint,

                "previous_risk_assessment":
                    previous_risk_assessment,

                "source_type": "pdf",

                "filename": file.filename
            }
        )

        analysis = result.get(
            "analysis",
            {}
        )

        reply = result.get(
            "reply",
            ""
        )

        # ----------------------------------------------------
        # RESPONSE
        # ----------------------------------------------------

        return {
            "success": True,

            "filename":
                file.filename,

            "reply":
                reply,

            "extracted_text":
                extracted_text,

            "analysis":
                analysis
        }

    except Exception as e:

        print("PDF ERROR:", e)

        return {
            "success": False,
            "error": str(e)
        }


# ============================================================
# QMS LOGGER COMMIT
# ============================================================

@app.post("/api/qms/commit")
def commit_to_qms(data: dict):

    complaint = data.get(
        "complaint",
        {}
    )

    risk = data.get(
        "riskAssessment",
        {}
    )

    qms_id = (
        "QMS-"
        + datetime.now().strftime("%Y%m%d")
        + "-"
        + str(uuid.uuid4())[:6].upper()
    )

    committed_at = datetime.now().isoformat()

    record = {
        "qms_id": qms_id,

        "status":
            "Committed to QMS",

        "committed_at":
            committed_at,

        "complaint":
            complaint,

        "risk_assessment":
            risk
    }

    print()
    print("=" * 70)
    print("              AIVOA QMS LOGGER")
    print("=" * 70)

    print("QMS ID:", qms_id)

    print(
        "Status:",
        "Committed to QMS"
    )

    print(
        "Committed At:",
        committed_at
    )

    print()
    print("COMPLAINT")
    print("-" * 70)

    for key, value in complaint.items():

        print(
            f"{key}: {value}"
        )

    print()
    print("RISK ASSESSMENT")
    print("-" * 70)

    for key, value in risk.items():

        print(
            f"{key}: {value}"
        )

    print("=" * 70)
    print()

    return {
        "success": True,

        "qms_id":
            qms_id,

        "status":
            "Committed to QMS",

        "message":
            "Complaint successfully committed to QMS Logger",

        "committed_at":
            committed_at
    }