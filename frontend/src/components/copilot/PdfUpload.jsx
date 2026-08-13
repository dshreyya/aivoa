import { useRef, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

function PdfUpload({
  complaint = {},
  riskAssessment = {},
  onAnalysis,
  onReply,
}) {
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  // =====================================================
  // SELECT PDF
  // =====================================================

  const handleFileChange = async (event) => {
    const selectedFile =
      event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    // ---------------------------------------------------
    // Validate PDF
    // ---------------------------------------------------

    if (
      selectedFile.type !==
        "application/pdf" &&
      !selectedFile.name
        .toLowerCase()
        .endsWith(".pdf")
    ) {
      setError(
        "Please select a PDF file."
      );

      setFile(null);

      return;
    }

    setError("");

    setFile(selectedFile);

    // Automatically upload after selecting
    await uploadPdf(selectedFile);
  };

  // =====================================================
  // UPLOAD PDF TO FASTAPI
  // =====================================================

  const uploadPdf = async (selectedFile) => {
    setUploading(true);

    setError("");

    try {
      const formData =
        new FormData();

      // PDF
      formData.append(
        "file",
        selectedFile
      );

      // Previous complaint
      formData.append(
        "previous_complaint",
        JSON.stringify(
          complaint || {}
        )
      );

      // Previous risk assessment
      formData.append(
        "previous_risk_assessment",
        JSON.stringify(
          riskAssessment || {}
        )
      );

      console.log(
        "Uploading PDF:",
        selectedFile.name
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

      // -------------------------------------------------
      // Send extracted analysis to App
      // -------------------------------------------------

      if (
        onAnalysis &&
        data.analysis
      ) {
        onAnalysis(
          data.analysis
        );
      }

      // -------------------------------------------------
      // Send AIVOA response to App
      // -------------------------------------------------

      if (
        onReply &&
        data.reply
      ) {
        onReply(
          data.reply
        );
      }

    } catch (err) {
      console.error(
        "PDF UPLOAD ERROR:",
        err
      );

      setError(
        err.message ||
          "Unable to process PDF."
      );

    } finally {
      setUploading(false);
    }
  };

  // =====================================================
  // REMOVE PDF
  // =====================================================

  const handleRemove = () => {
    setFile(null);

    setError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="pdf-upload">

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={
          handleFileChange
        }
        hidden
      />

      {/* =================================================
          NO FILE
      ================================================= */}

      {!file ? (

        <button
          type="button"
          className="upload-button"
          onClick={() =>
            inputRef.current?.click()
          }
          disabled={uploading}
        >
          {uploading
            ? "Analyzing PDF..."
            : "+ Upload PDF"}
        </button>

      ) : (

        /* =================================================
           FILE SELECTED
        ================================================= */

        <div className="uploaded-file">

          <div className="file-icon">
            PDF
          </div>

          <div className="file-info">

            <strong>
              {file.name}
            </strong>

            <span>
              {(
                file.size /
                1024 /
                1024
              ).toFixed(2)}{" "}
              MB
            </span>

            {uploading && (
              <span>
                Analyzing with AIVOA...
              </span>
            )}

          </div>

          {!uploading && (
            <button
              type="button"
              className="remove-file"
              onClick={
                handleRemove
              }
            >
              ×
            </button>
          )}

        </div>
      )}

      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <p className="upload-error">
          {error}
        </p>
      )}

    </div>
  );
}

export default PdfUpload;