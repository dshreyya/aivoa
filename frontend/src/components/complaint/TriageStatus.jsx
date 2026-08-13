import { useSelector } from "react-redux";

function TriageStatus() {
  const status = useSelector(
    (state) => state.complaint.status
  );

  const isReady = status === "Ready to Commit";

  return (
    <div
      className={
        isReady
          ? "triage-badge ready"
          : "triage-badge"
      }
    >
      <span></span>

      {isReady
        ? "Ready to Commit"
        : "Pending Triage"}
    </div>
  );
}

export default TriageStatus;