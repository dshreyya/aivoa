import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  updateComplaint,
  updateRiskAssessment,
  setStatus,
  setProcessing,
  addMessage,
  setUploadedFile,
  clearUploadedFile,
} from "../../store/complaintSlice";

function Copilot() {
  const dispatch = useDispatch();

  const {
    riskAssessment,
    conversation,
    uploadedFile,
    isProcessing,
    error,
  } = useSelector((state) => state.complaint);

  const [message, setMessage] = useState("");

  // =========================================
  // NATURAL LANGUAGE MESSAGE
  // =========================================

  const handleSend = () => {
    const text = message.trim();

    if (!text || isProcessing) {
      return;
    }

    // Add user message to Redux
    dispatch(
      addMessage({
        id: Date.now(),
        type: "user",
        text,
        timestamp: new Date().toISOString(),
      })
    );

    // Start AI processing
    dispatch(setProcessing(true));
    dispatch(setStatus("Pending Triage"));

    /*
      TEMPORARY AI SIMULATION

      Later this becomes:

      React
        ↓
      FastAPI
        ↓
      LangGraph
        ↓
      AI
        ↓
      Redux
    */

    setTimeout(() => {
      dispatch(
        updateComplaint({
          complaint_source: "Natural Language Input",
          customer_name: "ABC Pharmaceuticals",
          product_name: "Metformin Hydrochloride",
          strength_grade: "500 mg",
          batch_lot_number: "BMX240602",
          affected_quantity: "48 capsules",
          manufacturing_date: "02-Jun-2026",
          expiry_date: "01-Jun-2028",
          originating_site_block: "Block A",
          impacted_npm: "Primary Packaging",
          complaint_category: "Foreign Matter",
          complaint_description: text,
        })
      );

      dispatch(
        updateRiskAssessment({
          severity: "Major",
          suggested_next_action:
            "Route to QA Investigation & Issue Replacement",
          initial_risk_assessment:
            "Potential product contamination requires QA investigation and assessment of the affected batch.",
        })
      );

      dispatch(
        addMessage({
          id: Date.now() + 1,
          type: "ai",
          text:
            "I've analyzed the complaint and populated the complaint details. The initial risk assessment is Major and the complaint is ready for QA review.",
          timestamp: new Date().toISOString(),
        })
      );

      dispatch(setStatus("Ready to Commit"));
      dispatch(setProcessing(false));
    }, 800);

    setMessage("");
  };

  // =========================================
  // KEYBOARD
  // =========================================

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && event.ctrlKey) {
      event.preventDefault();
      handleSend();
    }
  };

  // =========================================
  // EXAMPLE
  // =========================================

  const handleSuggestion = (text) => {
    setMessage(text);
  };

  // =========================================
  // PDF
  // =========================================

  const handlePdfChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (file.type !== "application/pdf") {
      return;
    }

    dispatch(
      setUploadedFile({
        name: file.name,
        size: file.size,
        type: file.type,
      })
    );
  };

  const removePdf = () => {
    dispatch(clearUploadedFile());
  };

  return (
    <aside className="copilot-panel">

      {/* =========================================
          HEADER
      ========================================= */}

      <div className="copilot-header">

        <div className="copilot-icon">
          ✦
        </div>

        <div>
          <h3>AIVOA Copilot</h3>
          <p>AI Quality Assistant</p>
        </div>

        <span className="online"></span>

      </div>


      {/* =========================================
          CONTENT
      ========================================= */}

      <div className="copilot-content">

        {/* WELCOME */}

        {conversation.length === 0 && (
          <div className="welcome-card">

            <div className="sparkle">
              ✦
            </div>

            <h4>
              How can I help?
            </h4>

            <p>
              Describe the customer complaint,
              provide a correction, or upload
              a complaint document.
            </p>

          </div>
        )}


        {/* =========================================
            CONVERSATION
        ========================================= */}

        {conversation.length > 0 && (
          <div className="conversation">

            {conversation.map((item) => (
              <div
                key={item.id}
                className={
                  item.type === "user"
                    ? "message user-message"
                    : "message ai-message"
                }
              >

                <div className="message-label">
                  {item.type === "user"
                    ? "You"
                    : "AIVOA"}
                </div>

                <div className="message-text">
                  {item.text}
                </div>

              </div>
            ))}

          </div>
        )}


        {/* PROCESSING */}

        {isProcessing && (
          <div className="ai-processing">

            <span></span>
            <span></span>
            <span></span>

            AIVOA is analyzing...

          </div>
        )}


        {/* =========================================
            SUGGESTIONS
        ========================================= */}

        <div className="suggestions">

          <p className="suggestion-title">
            Try an example
          </p>

          <button
            className="suggestion"
            type="button"
            onClick={() =>
              handleSuggestion(
                "Customer ABC Pharmaceuticals reported foreign matter in 48 Metformin Hydrochloride 500 mg capsules from batch BMX240602."
              )
            }
          >
            Log a new customer complaint
          </button>

          <button
            className="suggestion"
            type="button"
            onClick={() =>
              handleSuggestion(
                "The customer corrected the batch number to BMX240602 and confirmed that 48 capsules are affected."
              )
            }
          >
            Correct complaint information
          </button>

          <button
            className="suggestion"
            type="button"
            onClick={() =>
              handleSuggestion(
                "Analyze this complaint and determine the appropriate initial risk assessment and next action."
              )
            }
          >
            Analyze complaint risk
          </button>

        </div>


        {/* =========================================
            PDF
        ========================================= */}

        <div className="upload-section">

          <div className="upload-title">
            Complaint Document
          </div>

          <p className="upload-description">
            Upload a complaint PDF for AIVOA analysis.
          </p>

          {!uploadedFile ? (
            <label className="upload-button">
              + Upload PDF

              <input
                type="file"
                accept="application/pdf"
                hidden
                onChange={handlePdfChange}
              />
            </label>
          ) : (
            <div className="uploaded-file">

              <div className="file-icon">
                PDF
              </div>

              <div className="file-info">

                <strong>
                  {uploadedFile.name}
                </strong>

                <span>
                  {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                </span>

              </div>

              <button
                type="button"
                className="remove-file"
                onClick={removePdf}
              >
                ×
              </button>

            </div>
          )}

        </div>


        {/* =========================================
            ERROR
        ========================================= */}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}


        {/* =========================================
            RISK
        ========================================= */}

        <div className="risk-card">

          <div className="risk-header">

            <h4>
              AI Risk Assessment
            </h4>

            <span>
              {riskAssessment.severity
                ? "Completed"
                : "Pending"}
            </span>

          </div>


          <div className="risk-item">

            <label>
              Severity
            </label>

            <strong>
              {riskAssessment.severity || "—"}
            </strong>

          </div>


          <div className="risk-item">

            <label>
              Suggested Next Action
            </label>

            <strong>
              {riskAssessment.suggested_next_action || "—"}
            </strong>

          </div>


          <div className="risk-summary">

            <label>
              Initial Risk Assessment
            </label>

            <p>
              {riskAssessment.initial_risk_assessment ||
                "Risk assessment will appear after complaint information is provided."}
            </p>

          </div>

        </div>

      </div>


      {/* =========================================
          INPUT
      ========================================= */}

      <div className="copilot-input">

        <textarea
          value={message}
          onChange={(event) =>
            setMessage(event.target.value)
          }
          onKeyDown={handleKeyDown}
          placeholder="Describe the complaint or provide a correction..."
          rows={3}
          disabled={isProcessing}
        />

        <div className="input-hint">
          Press Ctrl + Enter to send
        </div>

        <div className="input-actions">

          <label className="upload-button">

            + Upload

            <input
              type="file"
              accept="application/pdf"
              hidden
              onChange={handlePdfChange}
            />

          </label>


          <button
            className="send-button"
            type="button"
            onClick={handleSend}
            disabled={!message.trim() || isProcessing}
          >
            {isProcessing ? "..." : "➤"}
          </button>

        </div>

      </div>

    </aside>
  );
}

export default Copilot;