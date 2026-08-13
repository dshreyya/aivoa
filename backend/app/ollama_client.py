import json
import re
import requests

OLLAMA_URL = "http://127.0.0.1:11434/api/generate"
MODEL = "llama3.2"


FIELDS = [
    "complaint_source",
    "customer_name",
    "product_name",
    "strength_grade",
    "batch_lot_number",
    "affected_quantity",
    "manufacturing_date",
    "expiry_date",
    "originating_site_block",
    "impacted_npm",
    "complaint_category",
    "complaint_description",
    "severity",
    "suggested_next_action",
    "initial_risk_assessment",
]


def analyze_with_ollama(
    complaint: str,
    previous_complaint: dict | None = None,
    previous_risk_assessment: dict | None = None,
    source_type: str = "text",
    filename: str = ""
):

    previous_complaint = previous_complaint or {}
    previous_risk_assessment = previous_risk_assessment or {}

    previous_context = json.dumps(
        previous_complaint,
        indent=2
    )

    previous_risk = json.dumps(
        previous_risk_assessment,
        indent=2
    )

    if source_type == "pdf":
        source_instruction = f"""
The user uploaded a PDF complaint document.

PDF filename:
{filename}

The response must clearly say that you reviewed/analyzed
the uploaded PDF and summarize the important complaint
information extracted from that document.
"""
    else:
        source_instruction = """
The user entered a complaint or message directly.
Respond naturally as an AI Quality Assurance Copilot.
"""

    prompt = f"""
You are AIVOA, a pharmaceutical Quality Assurance AI Copilot.

{source_instruction}

PREVIOUS COMPLAINT STATE:
{previous_context}

PREVIOUS RISK ASSESSMENT:
{previous_risk}

NEW USER MESSAGE:
{complaint}

Your job is to understand the NEW USER MESSAGE in the
context of the PREVIOUS COMPLAINT STATE.

IMPORTANT CONVERSATION RULES:

1. If there is no previous complaint, treat the message as
   a new complaint.

2. If a previous complaint exists, determine whether the
   user is:
   - correcting information
   - adding information
   - asking a question
   - providing additional complaint information.

3. When the user corrects one field, change ONLY that field.
   Preserve all other previously known information.

4. Never erase existing information just because it is not
   mentioned in the new message.

5. Example:

Previous:
batch = BMX240602
quantity = 48 capsules
product = Metformin Hydrochloride 500 mg

New message:
"Actually the batch number is BMX240603."

Correct result:
batch = BMX240603
quantity = 48 capsules
product = Metformin Hydrochloride 500 mg

6. If the user says:
"The affected quantity is actually 24 capsules."

Change only:
affected_quantity = 24 capsules

7. Do not invent information.

8. If information is not available in either the previous
   complaint or the new message, leave it as "".

9. Recalculate severity and risk assessment if the new
   information could affect the quality risk.

10. For foreign matter in a pharmaceutical product:
    complaint_category = "Foreign Matter"
    severity = "Major"

11. For foreign matter, the suggested action should normally
    involve QA investigation and appropriate containment /
    replacement as applicable.

12. The field complaint_description should contain a useful
    description of the complaint, while preserving the
    previous description when the new message is only a
    correction.

13. Return a natural AIVOA response in "reply".

The response should sound professional and helpful.

For a NEW COMPLAINT, say something similar in meaning to:
"I've reviewed the complaint and identified the key
customer, product, batch and defect information. I've
populated the complaint record and completed an initial
risk assessment. Please review the details before committing
the complaint to QMS."

Do NOT always use exactly that sentence.
Make the response specific to the actual complaint.

For a CORRECTION, clearly tell the user what was changed.

Example:
"Understood. I've updated the batch number from BMX240602
to BMX240603 while keeping the remaining complaint
information unchanged."

For a PDF, explicitly mention that the uploaded PDF was
reviewed and describe information actually found in it.

Return ONLY valid JSON.

JSON structure:

{{
  "reply": "",

  "complaint_source": "",
  "customer_name": "",
  "product_name": "",
  "strength_grade": "",
  "batch_lot_number": "",
  "affected_quantity": "",
  "manufacturing_date": "",
  "expiry_date": "",
  "originating_site_block": "",
  "impacted_npm": "",
  "complaint_category": "",
  "complaint_description": "",
  "severity": "",
  "suggested_next_action": "",
  "initial_risk_assessment": ""
}}
"""

    response = requests.post(
        OLLAMA_URL,
        json={
            "model": MODEL,
            "prompt": prompt,
            "stream": False,
            "format": "json",
            "options": {
                "temperature": 0
            }
        },
        timeout=180
    )

    response.raise_for_status()

    result = response.json().get("response", "").strip()

    if not result:
        raise ValueError("Ollama returned an empty response")

    try:
        analysis = json.loads(result)
    except json.JSONDecodeError as e:
        print("OLLAMA RAW RESPONSE:")
        print(result)
        raise ValueError(
            f"Ollama returned invalid JSON: {e}"
        )

    # =====================================================
    # MERGE WITH PREVIOUS COMPLAINT
    # =====================================================

    merged = {}

    for field in FIELDS:
        previous_value = previous_complaint.get(field, "")
        new_value = analysis.get(field, "")

        if new_value not in [None, ""]:
            merged[field] = new_value
        else:
            merged[field] = previous_value or ""

    # =====================================================
    # KEEP PREVIOUS DESCRIPTION FOR CORRECTIONS
    # =====================================================

    if (
        not merged.get("complaint_description")
        and previous_complaint.get("complaint_description")
    ):
        merged["complaint_description"] = (
            previous_complaint["complaint_description"]
        )

    # =====================================================
    # DETERMINISTIC EXTRACTION
    # Only information explicitly present in NEW MESSAGE
    # =====================================================

    # -----------------------------------------------------
    # Customer
    # -----------------------------------------------------

    customer_match = re.search(
        r"(?:Customer\s+)?([A-Za-z0-9&.,' -]+?)\s+reported",
        complaint,
        re.IGNORECASE
    )

    if customer_match:
        merged["customer_name"] = (
            customer_match.group(1).strip()
        )

    # -----------------------------------------------------
    # Product
    # -----------------------------------------------------

    product_match = re.search(
        r"(Metformin(?:\s+Hydrochloride)?\s+\d+\s*mg(?:\s+capsules?)?)",
        complaint,
        re.IGNORECASE
    )

    if product_match:
        product = product_match.group(1).strip()

        product = re.sub(
            r"(?i)metformin",
            "Metformin",
            product
        )

        product = re.sub(
            r"(?i)hydrochloride",
            "Hydrochloride",
            product
        )

        merged["product_name"] = product

    # -----------------------------------------------------
    # Strength
    # -----------------------------------------------------

    strength_match = re.search(
        r"\b(\d+(?:\.\d+)?)\s*(mg|g|mcg)\b",
        complaint,
        re.IGNORECASE
    )

    if strength_match:
        merged["strength_grade"] = (
            f"{strength_match.group(1)} "
            f"{strength_match.group(2)}"
        )

    # -----------------------------------------------------
    # Batch / Lot
    # -----------------------------------------------------

    batch_patterns = [
        r"\b(?:batch|lot)\s+(?:number\s+)?(?:is\s+)?([A-Z0-9-]+)",
        r"\b(?:batch|lot)\s*[:#-]\s*([A-Z0-9-]+)",
    ]

    for pattern in batch_patterns:
        batch_match = re.search(
            pattern,
            complaint,
            re.IGNORECASE
        )

        if batch_match:
            merged["batch_lot_number"] = (
                batch_match.group(1)
            )
            break

    # -----------------------------------------------------
    # Quantity
    # -----------------------------------------------------

    quantity_match = re.search(
        r"\b(\d+)\s+(?:affected\s+)?"
        r"(capsules?|tablets?|units?)\b",
        complaint,
        re.IGNORECASE
    )

    if quantity_match:
        merged["affected_quantity"] = (
            f"{quantity_match.group(1)} "
            f"{quantity_match.group(2)}"
        )

    # -----------------------------------------------------
    # Manufacturing Date
    # -----------------------------------------------------

    manufacturing_match = re.search(
        r"(?:manufactured|manufacturing\s+date)"
        r"[^.\n]*?"
        r"(\d{1,2}[-/][A-Za-z0-9]+[-/]\d{2,4})",
        complaint,
        re.IGNORECASE
    )

    if manufacturing_match:
        merged["manufacturing_date"] = (
            manufacturing_match.group(1)
        )

    # -----------------------------------------------------
    # Expiry Date
    # -----------------------------------------------------

    expiry_match = re.search(
        r"(?:expiry|expires|expiry\s+date)"
        r"[^.\n]*?"
        r"(\d{1,2}[-/][A-Za-z0-9]+[-/]\d{2,4})",
        complaint,
        re.IGNORECASE
    )

    if expiry_match:
        merged["expiry_date"] = (
            expiry_match.group(1)
        )

    # -----------------------------------------------------
    # Site / Block
    # -----------------------------------------------------

    block_match = re.search(
        r"\b(Block\s+[A-Za-z0-9-]+)",
        complaint,
        re.IGNORECASE
    )

    if block_match:
        merged["originating_site_block"] = (
            block_match.group(1)
        )

    # -----------------------------------------------------
    # Primary Packaging
    # -----------------------------------------------------

    if re.search(
        r"primary\s+packaging",
        complaint,
        re.IGNORECASE
    ):
        merged["impacted_npm"] = "Primary Packaging"

    # -----------------------------------------------------
    # Foreign Matter
    # -----------------------------------------------------

    if re.search(
        r"foreign\s+matter",
        complaint,
        re.IGNORECASE
    ):
        merged["complaint_category"] = "Foreign Matter"
        merged["severity"] = "Major"

        merged["suggested_next_action"] = (
            "Immediate QA investigation and appropriate "
            "containment and replacement of the affected product"
        )

        merged["initial_risk_assessment"] = (
            "Potential quality risk due to foreign matter "
            "contamination in the pharmaceutical product"
        )

    # =====================================================
    # DESCRIPTION
    # =====================================================

    if not merged.get("complaint_description"):
        merged["complaint_description"] = complaint

    # =====================================================
    # REPLY
    # =====================================================

    reply = analysis.get("reply", "").strip()

    if not reply:

        if source_type == "pdf":
            reply = (
                f"I've reviewed the uploaded PDF "
                f"'{filename}'. I extracted the available "
                f"complaint information and updated the "
                f"complaint record and initial risk assessment "
                f"based on the information contained in the "
                f"document."
            )

        elif previous_complaint:

            reply = (
                "Understood. I've reviewed your latest "
                "message in the context of the existing "
                "complaint and updated the relevant "
                "information while keeping the remaining "
                "complaint details unchanged."
            )

        else:

            reply = (
                "I've reviewed the complaint and extracted "
                "the available customer, product, batch and "
                "defect information. I've also completed "
                "the initial risk assessment. Please review "
                "the populated complaint details before "
                "committing it to QMS."
            )

    # =====================================================
    # FINAL RESULT
    # =====================================================

    merged["reply"] = reply

    return merged