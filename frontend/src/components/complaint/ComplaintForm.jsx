import { useSelector } from "react-redux";

function ComplaintForm() {
  const complaint = useSelector(
    (state) => state.complaint.complaint
  );

  return (
    <section className="complaint-panel">

      <div className="panel-header">

        <div>
          <h3>Complaint Details</h3>

          <p>
            Complaint information will be populated
            by AIVOA Copilot.
          </p>
        </div>

        <span className="ai-badge">
          AI Assisted
        </span>

      </div>


      {/* SECTION 01 */}
      <div className="section">

        <div className="section-title">

          <span>01</span>

          <div>
            <h4>Origin & Customer Details</h4>

            <p>
              Source and customer information
            </p>
          </div>

        </div>


        <div className="form-grid">

          <div className="field">

            <label>
              Complaint Source
            </label>

            <div className="input disabled">

              {complaint.complaint_source ||
                "Waiting for AI..."}

            </div>

          </div>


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


      {/* SECTION 02 */}
      <div className="section">

        <div className="section-title">

          <span>02</span>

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

          <div className="field">

            <label>
              Product Name
            </label>

            <div className="input disabled">

              {complaint.product_name ||
                "Waiting for AI..."}

            </div>

          </div>


          <div className="field">

            <label>
              Product Strength / Grade
            </label>

            <div className="input disabled">

              {complaint.strength_grade ||
                "Waiting for AI..."}

            </div>

          </div>


          <div className="field">

            <label>
              Batch / Lot Number
            </label>

            <div className="input disabled">

              {complaint.batch_lot_number ||
                "Waiting for AI..."}

            </div>

          </div>


          <div className="field">

            <label>
              Affected Quantity
            </label>

            <div className="input disabled">

              {complaint.affected_quantity ||
                "Waiting for AI..."}

            </div>

          </div>


          <div className="field">

            <label>
              Manufacturing Date
            </label>

            <div className="input disabled">

              {complaint.manufacturing_date ||
                "Waiting for AI..."}

            </div>

          </div>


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


      {/* SECTION 03 */}
      <div className="section">

        <div className="section-title">

          <span>03</span>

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

          <div className="field">

            <label>
              Originating Site Block
            </label>

            <div className="input disabled">

              {complaint.originating_site_block ||
                "Waiting for AI..."}

            </div>

          </div>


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


      {/* SECTION 04 */}
      <div className="section">

        <div className="section-title">

          <span>04</span>

          <div>

            <h4>
              Defect Analysis
            </h4>

            <p>
              Complaint classification and description
            </p>

          </div>

        </div>


        <div className="field">

          <label>
            Complaint Category
          </label>

          <div className="input disabled">

            {complaint.complaint_category ||
              "Waiting for AI..."}

          </div>

        </div>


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


      {/* COMMIT BUTTON */}
      <button
        className="commit-button"
        disabled={!complaint.product_name}
      >
        Commit to QMS Logger
      </button>

    </section>
  );
}

export default ComplaintForm;