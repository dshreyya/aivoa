import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";

import "./App.css";

import {
  updateComplaint,
  updateRiskAssessment,
  setStatus,
} from "./store/complaintSlice";

function App() {
  const dispatch = useDispatch();

  // Get complaint data from Redux
  const complaint = useSelector(
    (state) => state.complaint.complaint
  );

  // Get AI risk assessment from Redux
  const riskAssessment = useSelector(
    (state) => state.complaint.riskAssessment
  );

  // Get current application status
  const status = useSelector(
    (state) => state.complaint.status
  );

  // Text entered in Copilot
  const [message, setMessage] = useState("");

  // Temporary frontend test function
  // Later this will be replaced by LangGraph API
  const handleSend = () => {
    if (!message.trim()) {
      return;
    }

    // Temporary demo response
    dispatch(
      updateComplaint({
        complaint_source: "Customer Email",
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
        complaint_description: message,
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

    dispatch(setStatus("Ready to Commit"));

    // Clear input
    setMessage("");
  };

  return (
    <div className="app">

      {/* =====================================================
          TOP BAR
      ====================================================== */}

      <header className="topbar">

        <div className="brand">

          <div className="logo">
            A
          </div>

          <div>
            <h1>AIVOA</h1>
            <p>Quality Assurance</p>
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


      {/* =====================================================
          MAIN CONTENT
      ====================================================== */}

      <main className="main-content">

        {/* PAGE HEADER */}

        <div className="page-header">

          <div>

            <p className="breadcrumb">
              Quality Management / Complaints
            </p>

            <h2>
              Log Customer Complaint
            </h2>

            <p className="subtitle">
              Capture, assess, and route customer complaints
              with AI assistance.
            </p>

          </div>


          {/* STATUS */}

          <div
            className={
              status === "Ready to Commit"
                ? "triage-badge ready"
                : "triage-badge"
            }
          >

            <span></span>

            {status}

          </div>

        </div>


        {/* =====================================================
            WORKSPACE
        ====================================================== */}

        <div className="workspace">


          {/* =================================================
              LEFT SIDE — COMPLAINT FORM
          ================================================== */}

          <section className="complaint-panel">


            {/* PANEL HEADER */}

            <div className="panel-header">

              <div>

                <h3>
                  Complaint Details
                </h3>

                <p>
                  Complaint information will be populated
                  by AIVOA Copilot.
                </p>

              </div>

              <span className="ai-badge">
                AI Assisted
              </span>

            </div>


            {/* =================================================
                SECTION 01
            ================================================== */}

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


                {/* Complaint Source */}

                <div className="field">

                  <label>
                    Complaint Source
                  </label>

                  <div className="input disabled">

                    {complaint.complaint_source ||
                      "Waiting for AI..."}

                  </div>

                </div>


                {/* Customer */}

                <div className="field">

                  <label>
                    Customer Name
                  </label>

                  <div className="input disabled">

                    {complaint.customer_name ||
                      "Waiting for AI..."}

                  </div>

                </div>

              </div>

            </div>


            {/* =================================================
                SECTION 02
            ================================================== */}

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


                {/* Product */}

                <div className="field">

                  <label>
                    Product Name
                  </label>

                  <div className="input disabled">

                    {complaint.product_name ||
                      "Waiting for AI..."}

                  </div>

                </div>


                {/* Strength */}

                <div className="field">

                  <label>
                    Product Strength / Grade
                  </label>

                  <div className="input disabled">

                    {complaint.strength_grade ||
                      "Waiting for AI..."}

                  </div>

                </div>


                {/* Batch */}

                <div className="field">

                  <label>
                    Batch / Lot Number
                  </label>

                  <div className="input disabled">

                    {complaint.batch_lot_number ||
                      "Waiting for AI..."}

                  </div>

                </div>


                {/* Quantity */}

                <div className="field">

                  <label>
                    Affected Quantity
                  </label>

                  <div className="input disabled">

                    {complaint.affected_quantity ||
                      "Waiting for AI..."}

                  </div>

                </div>


                {/* Manufacturing Date */}

                <div className="field">

                  <label>
                    Manufacturing Date
                  </label>

                  <div className="input disabled">

                    {complaint.manufacturing_date ||
                      "Waiting for AI..."}

                  </div>

                </div>


                {/* Expiry Date */}

                <div className="field">

                  <label>
                    Expiry Date
                  </label>

                  <div className="input disabled">

                    {complaint.expiry_date ||
                      "Waiting for AI..."}

                  </div>

                </div>

              </div>

            </div>


            {/* =================================================
                SECTION 03
            ================================================== */}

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


                {/* Site */}

                <div className="field">

                  <label>
                    Originating Site Block
                  </label>

                  <div className="input disabled">

                    {complaint.originating_site_block ||
                      "Waiting for AI..."}

                  </div>

                </div>


                {/* NPM */}

                <div className="field">

                  <label>
                    Impacted Non-Product Materials
                  </label>

                  <div className="input disabled">

                    {complaint.impacted_npm ||
                      "Waiting for AI..."}

                  </div>

                </div>

              </div>

            </div>


            {/* =================================================
                SECTION 04
            ================================================== */}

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


              {/* Category */}

              <div className="field">

                <label>
                  Complaint Category
                </label>

                <div className="input disabled">

                  {complaint.complaint_category ||
                    "Waiting for AI..."}

                </div>

              </div>


              {/* Description */}

              <div className="field">

                <label>
                  Complaint Description
                </label>

                <div className="textarea disabled">

                  {complaint.complaint_description ||
                    "Waiting for complaint information..."}

                </div>

              </div>

            </div>


            {/* =================================================
                COMMIT BUTTON
            ================================================== */}

            <button
              className="commit-button"
              disabled={!complaint.product_name}
            >

              Commit to QMS Logger

            </button>

          </section>


          {/* =================================================
              RIGHT SIDE — AIVOA COPILOT
          ================================================== */}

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


              {/* WELCOME CARD */}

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


              {/* EXAMPLE PROMPTS */}

              <div className="suggestions">

                <p className="suggestion-title">
                  Try an example
                </p>


                <button
                  className="suggestion"
                  onClick={() =>
                    setMessage(
                      "Customer ABC Pharmaceuticals reported foreign matter in 48 Metformin Hydrochloride 500 mg capsules from batch BMX240602."
                    )
                  }
                >

                  Log a new customer complaint

                </button>


                <button
                  className="suggestion"
                  onClick={() =>
                    setMessage(
                      "Sorry, the batch number is BMX240602 and the affected quantity is 48 capsules."
                    )
                  }
                >

                  Correct the batch number

                </button>


                <button
                  className="suggestion"
                  onClick={() =>
                    setMessage(
                      "Analyze the uploaded complaint document for product contamination."
                    )
                  }
                >

                  Analyze uploaded complaint

                </button>

              </div>


              {/* =================================================
                  RISK ASSESSMENT
              ================================================== */}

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


                {/* SEVERITY */}

                <div className="risk-item">

                  <label>
                    Severity
                  </label>

                  <strong>

                    {riskAssessment.severity ||
                      "—"}

                  </strong>

                </div>


                {/* NEXT ACTION */}

                <div className="risk-item">

                  <label>
                    Suggested Next Action
                  </label>

                  <strong>

                    {riskAssessment.suggested_next_action ||
                      "—"}

                  </strong>

                </div>


                {/* RISK SUMMARY */}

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


            {/* =================================================
                COPILOT INPUT
            ================================================== */}

            <div className="copilot-input">


              <textarea
                value={message}
                onChange={(event) =>
                  setMessage(event.target.value)
                }
                placeholder="Describe the complaint or provide a correction..."
              />


              <div className="input-actions">


                <button
                  className="upload-button"
                  type="button"
                >

                  ＋ Upload

                </button>


                <button
                  className="send-button"
                  type="button"
                  onClick={handleSend}
                >

                  ➤

                </button>

              </div>

            </div>

          </aside>

        </div>

      </main>

    </div>
  );
}

export default App;