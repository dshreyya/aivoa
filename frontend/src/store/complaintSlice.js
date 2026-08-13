import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  complaint: {
    complaint_source: "",
    customer_name: "",
    product_name: "",
    strength_grade: "",
    batch_lot_number: "",
    affected_quantity: "",
    manufacturing_date: "",
    expiry_date: "",
    originating_site_block: "",
    impacted_npm: "",
    complaint_category: "",
    complaint_description: "",
  },

  riskAssessment: {
    severity: "",
    suggested_next_action: "",
    initial_risk_assessment: "",
  },

  // Copilot conversation
  conversation: [],

  // Uploaded document
  uploadedFile: null,

  // Application workflow
  status: "Pending Triage",

  // AI processing state
  isProcessing: false,

  // QMS commit state
  isComplete: false,

  // Error state
  error: null,
};

const complaintSlice = createSlice({
  name: "complaint",

  initialState,

  reducers: {
    // =========================================
    // COMPLAINT
    // =========================================

    updateComplaint(state, action) {
      state.complaint = {
        ...state.complaint,
        ...action.payload,
      };

      state.status = "Pending Triage";
      state.isComplete = false;
      state.error = null;
    },

    // =========================================
    // RISK ASSESSMENT
    // =========================================

    updateRiskAssessment(state, action) {
      state.riskAssessment = {
        ...state.riskAssessment,
        ...action.payload,
      };
    },

    // =========================================
    // STATUS
    // =========================================

    setStatus(state, action) {
      state.status = action.payload;
    },

    // =========================================
    // PROCESSING
    // =========================================

    setProcessing(state, action) {
      state.isProcessing = action.payload;
    },

    // =========================================
    // COMPLETE / QMS
    // =========================================

    setComplete(state, action) {
      state.isComplete = action.payload;
    },

    // =========================================
    // CONVERSATION
    // =========================================

    addMessage(state, action) {
      state.conversation.push(action.payload);
    },

    clearConversation(state) {
      state.conversation = [];
    },

    // =========================================
    // PDF
    // =========================================

    setUploadedFile(state, action) {
      state.uploadedFile = action.payload;
    },

    clearUploadedFile(state) {
      state.uploadedFile = null;
    },

    // =========================================
    // ERROR
    // =========================================

    setError(state, action) {
      state.error = action.payload;
    },

    clearError(state) {
      state.error = null;
    },

    // =========================================
    // RESET
    // =========================================

    resetComplaint() {
      return initialState;
    },
  },
});

export const {
  updateComplaint,
  updateRiskAssessment,
  setStatus,
  setProcessing,
  setComplete,
  addMessage,
  clearConversation,
  setUploadedFile,
  clearUploadedFile,
  setError,
  clearError,
  resetComplaint,
} = complaintSlice.actions;

export default complaintSlice.reducer;