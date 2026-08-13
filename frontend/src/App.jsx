import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import "./App.css";

import {
  updateComplaint,
  updateRiskAssessment,
  setStatus,
  resetComplaint,
} from "./store/complaintSlice";

// =====================================================
// BACKEND URL
// =====================================================

const API_URL = "http://127.0.0.1:8000";

function App() {
  const dispatch = useDispatch();

  // =====================================================
  // REDUX
  // =====================================================

  const complaint = useSelector(
    (state) => state.complaint.complaint
  );

  const riskAssessment = useSelector(
    (state) => state.complaint.riskAssessment
  );

  const status = useSelector(
    (state) => state.complaint.status
  );

  // =====================================================
  // LOCAL STATE
  // =====================================================

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [chatMessages, setChatMessages] = useState([]);

  const fileInputRef = useRef(null);

  // =====================================================
  // ADD CHAT MESSAGE
  // =====================================================

  const addChatMessage = (role, text) => {
    if (!text) {
      return;
    }

    setChatMessages((previous) => [
      ...previous,
      {
        id: Date.now() + Math.random(),
        role,
        text,
      },
    ]);
  };

  // =====================================================
  // APPLY AI ANALYSIS
  // =====================================================

  const applyAnalysis = (rawAnalysis) => {
    let analysis = rawAnalysis || {};

    if (typeof analysis === "string") {
      try {
        analysis = JSON.parse(analysis);
      } catch (error) {
        console.error(
          "Could not parse analysis:",
          error
        );

        analysis = {};
      }
    }

    // ---------------------------------------------------
    // COMPLAINT
    // ---------------------------------------------------

    dispatch(
      updateComplaint({
        complaint_source:
          analysis.complaint_source || "",

        customer_name:
          analysis.customer_name || "",

        product_name:
          analysis.product_name || "",

        strength_grade:
          analysis.strength_grade || "",

        batch_lot_number:
          analysis.batch_lot_number || "",

        affected_quantity:
          analysis.affected_quantity || "",

        manufacturing_date:
          analysis.manufacturing_date || "",

        expiry_date:
          analysis.expiry_date || "",

        originating_site_block:
          analysis.originating_site_block || "",

        impacted_npm:
          analysis.impacted_npm || "",

        complaint_category:
          analysis.complaint_category || "",

        complaint_description:
          analysis.complaint_description || "",
      })
    );

    // ---------------------------------------------------
    // RISK
    // ---------------------------------------------------

    dispatch(
      updateRiskAssessment({
        severity:
          analysis.severity || "",

        suggested_next_action:
          analysis.suggested_next_action || "",

        initial_risk_assessment:
          analysis.initial_risk_assessment || "",
      })
    );

    dispatch(
      setStatus("Ready to Commit")
    );
  };

  // =====================================================
  // SEND COMPLAINT
  // =====================================================

  const handleSend = async () => {
    const trimmedMessage =
      message.trim();

    if (
      !trimmedMessage ||
      loading ||
      uploading
    ) {
      return;
    }

    setLoading(true);

    dispatch(
      setStatus("Analyzing...")
    );

    // Show user message
    addChatMessage(
      "user",
      trimmedMessage
    );

    try {
      console.log(
        "Sending complaint:",
        trimmedMessage
      );

      const response = await fetch(
        `${API_URL}/api/analyze`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            message:
              trimmedMessage,

            previous_complaint:
              complaint,

            previous_risk_assessment:
              riskAssessment,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Backend error: ${response.status}`
        );
      }

      const data =
        await response.json();

      console.log(
        "Backend response:",
        data
      );

      if (!data.success) {
        throw new Error(
          data.error ||
            "AI analysis failed."
        );
      }

      // Update left panel
      applyAnalysis(
        data.analysis
      );

      // AIVOA response
      if (data.reply) {
        addChatMessage(
          "assistant",
          data.reply
        );
      } else {
        addChatMessage(
          "assistant",
          "I have reviewed the complaint and updated the relevant complaint and risk assessment fields."
        );
      }

      setMessage("");

    } catch (error) {
      console.error(
        "AIVOA AI ERROR:",
        error
      );

      dispatch(
        setStatus(
          "Pending Triage"
        )
      );

      addChatMessage(
        "assistant",
        `I was unable to analyze the complaint. ${error.message}. Please check that FastAPI and Ollama are running.`
      );

    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // PDF UPLOAD
  // =====================================================

  const handlePdfUpload = async (
    event
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    if (
      file.type !==
        "application/pdf" &&
      !file.name
        .toLowerCase()
        .endsWith(".pdf")
    ) {
      alert(
        "Please select a PDF file."
      );

      event.target.value = "";

      return;
    }

    setUploading(true);

    dispatch(
      setStatus(
        "Analyzing PDF..."
      )
    );

    addChatMessage(
      "user",
      `Uploaded complaint PDF: ${file.name}`
    );

    try {
      const formData =
        new FormData();

      formData.append(
        "file",
        file
      );

      formData.append(
        "previous_complaint",
        JSON.stringify(
          complaint || {}
        )
      );

      formData.append(
        "previous_risk_assessment",
        JSON.stringify(
          riskAssessment || {}
        )
      );

      console.log(
        "Uploading PDF:",
        file.name
      );

      const response =
        await fetch(
          `${API_URL}/api/upload-pdf`,
          {
            method: "POST",
            body: formData,
          }
        );

      if (!response.ok) {
        throw new Error(
          `PDF upload failed: ${response.status}`
        );
      }

      const data =
        await response.json();

      console.log(
        "PDF response:",
        data
      );

      if (!data.success) {
        throw new Error(
          data.error ||
            "PDF processing failed."
        );
      }

      // Update left side
      applyAnalysis(
        data.analysis
      );

      // PDF-specific AIVOA response
      if (data.reply) {
        addChatMessage(
          "assistant",
          data.reply
        );
      } else {
        addChatMessage(
          "assistant",
          `I reviewed the uploaded PDF "${file.name}" and extracted the available complaint information. The relevant fields and risk assessment have been updated on the left.`
        );
      }

      setMessage("");

    } catch (error) {
      console.error(
        "PDF UPLOAD ERROR:",
        error
      );

      dispatch(
        setStatus(
          "Pending Triage"
        )
      );

      addChatMessage(
        "assistant",
        `I couldn't process the uploaded PDF. ${error.message}`
      );

    } finally {
      setUploading(false);

      event.target.value = "";
    }
  };

  // =====================================================
  // OPEN PDF PICKER
  // =====================================================

  const openPdfPicker = () => {
    if (
      !loading &&
      !uploading
    ) {
      fileInputRef.current?.click();
    }
  };

  // =====================================================
  // NEW COMPLAINT
  // =====================================================

  const handleNewComplaint = () => {
    dispatch(
      resetComplaint()
    );

    dispatch(
      setStatus(
        "Pending Triage"
      )
    );

    setMessage("");

    setChatMessages([]);

    if (fileInputRef.current) {
      fileInputRef.current.value =
        "";
    }
  };

  // =====================================================
  // EXAMPLE COMPLAINT
  // =====================================================

  const useExample = () => {
    setMessage(
      "Customer ABC Pharmaceuticals reported foreign matter in 48 Metformin Hydrochloride 500 mg capsules from batch BMX240602. The product was manufactured at Block A on 02-Jun-2026 and has an expiry date of 01-Jun-2028. The impacted non-product material is Primary Packaging. The customer requests immediate QA investigation and replacement of the affected product."
    );
  };

  // =====================================================
  // CORRECTION
  // =====================================================

  const useCorrectionExample = () => {
    setMessage(
      "Actually, the correct batch number is BMX240603 and the affected quantity is 24 capsules."
    );
  };

  // =====================================================
  // RISK
  // =====================================================

  const useRiskExample = () => {
    setMessage(
      "Analyze this complaint for potential product contamination and determine the appropriate QA action."
    );
  };

  // =====================================================
  // COMMIT TO QMS
  // =====================================================

  const handleCommit = async () => {
    if (!complaint.product_name) {
      alert(
        "Please analyze a complaint before committing it to QMS."
      );

      return;
    }

    try {
      dispatch(
        setStatus(
          "Committing..."
        )
      );

      const response =
        await fetch(
          `${API_URL}/api/qms/commit`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              complaint:
                complaint,

              riskAssessment:
                riskAssessment,
            }),
          }
        );

      if (!response.ok) {
        throw new Error(
          `QMS commit failed: ${response.status}`
        );
      }

      const data =
        await response.json();

      if (!data.success) {
        throw new Error(
          data.error ||
            "QMS commit failed."
        );
      }

      console.log(
        "QMS committed:",
        data.qms_id
      );

      // NO POPUP
      addChatMessage(
        "assistant",
        `The complaint has been successfully committed to QMS Logger. QMS ID: ${data.qms_id}`
      );

      // Reset left side
      dispatch(
        resetComplaint()
      );

      dispatch(
        setStatus(
          "Pending Triage"
        )
      );

      setMessage("");

    } catch (error) {
      console.error(
        "QMS COMMIT ERROR:",
        error
      );

      dispatch(
        setStatus(
          "Ready to Commit"
        )
      );

      alert(
        "Unable to commit complaint to QMS.\n\n" +
          error.message
      );
    }
  };

  // =====================================================
  // KEYBOARD
  // =====================================================

  const handleKeyDown = (
    event
  ) => {
    if (
      event.key === "Enter" &&
      event.ctrlKey
    ) {
      event.preventDefault();

      handleSend();
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="app">

      {/* =================================================
          TOP BAR
      ================================================= */}

      <header className="topbar">

        <div className="brand">

          <div className="logo">
            A
          </div>

          <div>
            <h1>AIVOA</h1>

            <p>
              Quality Assurance
            </p>
          </div>

        </div>

        <div className="module">

          <span className="module-dot"></span>

          API & FDF Quality Assurance Module

        </div>

        <div className="status">

          <span className="status-dot"></span>

          System Online

        </div>

      </header>


      {/* =================================================
          MAIN
      ================================================= */}

      <main className="main-content">

        {/* =================================================
            PAGE HEADER
        ================================================= */}

        <div className="page-header">

          <div>

            <p className="breadcrumb">
              Quality Management / Complaints
            </p>

            <h2>
              Log Customer Complaint
            </h2>

            <p className="subtitle">
              Capture, assess, and route customer
              complaints with AI assistance.
            </p>

          </div>

          <div
            className={
              status ===
              "Ready to Commit"
                ? "triage-badge ready"
                : "triage-badge"
            }
          >

            <span></span>

            {status}

          </div>

        </div>


        {/* =================================================
            WORKSPACE
        ================================================= */}

        <div className="workspace">


          {/* =================================================
              LEFT PANEL
          ================================================= */}

          <section className="complaint-panel">

            {/* PANEL HEADER */}

            <div className="panel-header">

              <div>

                <h3>
                  Complaint Details
                </h3>

                <p>
                  Complaint information will be
                  populated by AIVOA Copilot.
                </p>

              </div>

              <span className="ai-badge">
                AI Assisted
              </span>

            </div>


            {/* =================================================
                SECTION 01
            ================================================= */}

            <div className="section">

              <div className="section-title">

                <span>
                  01
                </span>

                <div>

                  <h4>
                    Origin & Customer Details
                  </h4>

                  <p>
                    Source and customer information
                  </p>

                </div>

              </div>

              <div className="form-grid">

                <Field
                  label="Complaint Source"
                  value={
                    complaint.complaint_source
                  }
                />

                <Field
                  label="Customer Name"
                  value={
                    complaint.customer_name
                  }
                />

              </div>

            </div>


            {/* =================================================
                SECTION 02
            ================================================= */}

            <div className="section">

              <div className="section-title">

                <span>
                  02
                </span>

                <div>

                  <h4>
                    Product & Batch Identification
                  </h4>

                  <p>
                    Product and batch information
                  </p>

                </div>

              </div>

              <div className="form-grid">

                <Field
                  label="Product Name"
                  value={
                    complaint.product_name
                  }
                />

                <Field
                  label="Product Strength / Grade"
                  value={
                    complaint.strength_grade
                  }
                />

                <Field
                  label="Batch / Lot Number"
                  value={
                    complaint.batch_lot_number
                  }
                />

                <Field
                  label="Affected Quantity"
                  value={
                    complaint.affected_quantity
                  }
                />

                <Field
                  label="Manufacturing Date"
                  value={
                    complaint.manufacturing_date
                  }
                />

                <Field
                  label="Expiry Date"
                  value={
                    complaint.expiry_date
                  }
                />

              </div>

            </div>


            {/* =================================================
                SECTION 03
            ================================================= */}

            <div className="section">

              <div className="section-title">

                <span>
                  03
                </span>

                <div>

                  <h4>
                    Facility & Material Impact
                  </h4>

                  <p>
                    Site and material information
                  </p>

                </div>

              </div>

              <div className="form-grid">

                <Field
                  label="Originating Site Block"
                  value={
                    complaint.originating_site_block
                  }
                />

                <Field
                  label="Impacted Non-Product Materials"
                  value={
                    complaint.impacted_npm
                  }
                />

              </div>

            </div>


            {/* =================================================
                SECTION 04
            ================================================= */}

            <div className="section">

              <div className="section-title">

                <span>
                  04
                </span>

                <div>

                  <h4>
                    Defect Analysis
                  </h4>

                  <p>
                    Complaint classification and description
                  </p>

                </div>

              </div>

              <Field
                label="Complaint Category"
                value={
                  complaint.complaint_category
                }
              />

              <div className="field">

                <label>
                  Complaint Description
                </label>

                <div className="textarea disabled">

                  {
                    complaint.complaint_description ||
                    "Waiting for complaint information..."
                  }

                </div>

              </div>

            </div>


            {/* =================================================
                AI RISK ASSESSMENT
                LEFT SIDE
            ================================================= */}

            <div className="risk-card left-risk-card">

              <div className="risk-header">

                <h4>
                  AI Risk Assessment
                </h4>

                <span>
                  {
                    riskAssessment.severity
                      ? "Completed"
                      : "Pending"
                  }
                </span>

              </div>


              <div className="risk-item">

                <label>
                  Severity
                </label>

                <strong>
                  {
                    riskAssessment.severity ||
                    "—"
                  }
                </strong>

              </div>


              <div className="risk-item">

                <label>
                  Suggested Next Action
                </label>

                <strong>
                  {
                    riskAssessment
                      .suggested_next_action ||
                    "—"
                  }
                </strong>

              </div>


              <div className="risk-summary">

                <label>
                  Initial Risk Assessment
                </label>

                <p>
                  {
                    riskAssessment
                      .initial_risk_assessment ||
                    "Risk assessment will appear after complaint information is provided."
                  }
                </p>

              </div>

            </div>


            {/* =================================================
                COMMIT TO QMS
            ================================================= */}

            <button
              className="commit-button"
              disabled={
                !complaint.product_name ||
                status !==
                  "Ready to Commit"
              }
              onClick={
                handleCommit
              }
            >

              {status ===
              "Committing..."
                ? "Committing..."
                : "Commit to QMS Logger"}

            </button>

          </section>


          {/* =================================================
              RIGHT COPILOT
          ================================================= */}

          <aside className="copilot-panel">

            {/* COPILOT HEADER */}

            <div className="copilot-header">

              <div className="copilot-icon">
                ✦
              </div>

              <div>

                <h3>
                  AIVOA Copilot
                </h3>

                <p>
                  AI Quality Assistant
                </p>

              </div>

              <span className="online"></span>

            </div>


            {/* COPILOT CONTENT */}

            <div className="copilot-content">


              {/* =================================================
                  WELCOME
              ================================================= */}

              {chatMessages.length ===
                0 && (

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


              {/* =================================================
                  CHAT
              ================================================= */}

              {chatMessages.length >
                0 && (

                <div className="chat-history">

                  {chatMessages.map(
                    (chat) => (

                      <div
                        key={
                          chat.id
                        }
                        className={
                          chat.role ===
                          "user"
                            ? "chat-message user-message"
                            : "chat-message ai-message"
                        }
                      >

                        <div className="chat-label">

                          {chat.role ===
                          "user"
                            ? "You"
                            : "✦ AIVOA"}

                        </div>

                        <div className="chat-text">

                          {chat.text}

                        </div>

                      </div>

                    )
                  )}

                  {(loading ||
                    uploading) && (

                    <div className="chat-message ai-message">

                      <div className="chat-label">
                        ✦ AIVOA
                      </div>

                      <div className="chat-text">

                        {uploading
                          ? "Reviewing the uploaded PDF and analyzing the complaint..."
                          : "Analyzing the complaint..."}

                      </div>

                    </div>

                  )}

                </div>

              )}


              {/* =================================================
                  EXAMPLES
              ================================================= */}

              {chatMessages.length ===
                0 && (

                <div className="suggestions">

                  <p className="suggestion-title">
                    Try an example
                  </p>

                  <button
                    className="suggestion"
                    onClick={
                      handleNewComplaint
                    }
                  >
                    Log a new customer complaint
                  </button>

                  <button
                    className="suggestion"
                    onClick={
                      useCorrectionExample
                    }
                  >
                    Correct complaint information
                  </button>

                  <button
                    className="suggestion"
                    onClick={
                      useRiskExample
                    }
                  >
                    Analyze complaint risk
                  </button>

                  <button
                    className="suggestion"
                    onClick={
                      useExample
                    }
                  >
                    Load example complaint
                  </button>

                </div>

              )}


              {/* =================================================
                  INPUT
              ================================================= */}

              <div className="copilot-input">

                <textarea
                  value={message}
                  onChange={(event) =>
                    setMessage(
                      event.target.value
                    )
                  }
                  onKeyDown={
                    handleKeyDown
                  }
                  placeholder="Describe the complaint or provide a correction..."
                  disabled={
                    loading ||
                    uploading
                  }
                />


                <div className="input-actions">

                  {/* PDF INPUT */}

                  <input
                    ref={
                      fileInputRef
                    }
                    type="file"
                    accept="application/pdf,.pdf"
                    style={{
                      display:
                        "none",
                    }}
                    onChange={
                      handlePdfUpload
                    }
                  />


                  {/* UPLOAD */}

                  <button
                    className="upload-button"
                    type="button"
                    onClick={
                      openPdfPicker
                    }
                    disabled={
                      loading ||
                      uploading
                    }
                  >

                    {uploading
                      ? "Analyzing PDF..."
                      : "+ Upload"}

                  </button>


                  {/* SEND */}

                  <button
                    className="send-button"
                    type="button"
                    onClick={
                      handleSend
                    }
                    disabled={
                      loading ||
                      uploading ||
                      !message.trim()
                    }
                  >

                    {loading
                      ? "..."
                      : "➤"}

                  </button>

                </div>

              </div>

            </div>

          </aside>

        </div>

      </main>

    </div>
  );
}


// =====================================================
// REUSABLE FIELD
// =====================================================

function Field({
  label,
  value,
}) {
  return (
    <div className="field">

      <label>
        {label}
      </label>

      <div className="input disabled">

        {value ||
          "Waiting for AI..."}

      </div>

    </div>
  );
}


export default App;