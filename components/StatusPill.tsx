import { memo } from "react";
import { Activity } from "../lib/types";
export default memo(function StatusPill({
  status,
}: {
  status: Activity["status"];
}) {
  const label =
    status === "COMPLETED"
      ? "SUCCESS"
      : status === "FAILED"
      ? "FAILED"
      : "IN PROGRESS";
  const klass =
    status === "COMPLETED"
      ? "badge success"
      : status === "FAILED"
      ? "badge failed"
      : "badge progress";
  return <span className={klass}>{label}</span>;
});
