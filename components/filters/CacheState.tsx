import { memo } from "react";
import type { CacheState } from "../../lib/types";
export default memo(function CacheState({
  value,
  onChange,
}: {
  value: CacheState;
  onChange: (v: CacheState) => void;
}) {
  const v = value || "all";
  return (
    <div className="segment">
      <button
        type="button"
        className={v === "all" ? "active" : ""}
        onClick={() => onChange("all")}
      >
       All
      </button>
      <button
        type="button"
        className={v === "disabled" ? "active" : ""}
        onClick={() => onChange("disabled")}
      >
        Disabled
      </button>
      <button
        type="button"
        className={v === "enabled" ? "active" : ""}
        onClick={() => onChange("enabled")}
      >
        Enabled
      </button>
    </div>
  );
});
