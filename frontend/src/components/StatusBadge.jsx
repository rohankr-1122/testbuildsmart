import { toTitleCase } from "../utils/format";

const STATUS_COLORS = {
  COMPLETED: "success",
  ACCEPTED: "success",
  IN_PROGRESS: "primary",
  PENDING: "secondary",
  NOT_STARTED: "secondary",
  BLOCKED: "danger",
  REJECTED: "danger",
  AWAITING_APPROVAL: "warning"
};

function StatusBadge({ status }) {
  const variant = STATUS_COLORS[status] || "light";
  return <span className={`badge rounded-pill text-bg-${variant}`}>{toTitleCase(status)}</span>;
}

export default StatusBadge;

