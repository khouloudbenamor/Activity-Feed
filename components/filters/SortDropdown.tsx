import { memo, useEffect, useRef, useState } from "react";
import type { SortBy, SortOrder } from "../../lib/types";
import { DEFAULT_SORT_BY } from "lib/constants";
type Props = {
  sortBy: SortBy;
  order: SortOrder;
  onChange: (patch: { sortBy?: SortBy; order?: SortOrder }) => void;
};
export default memo(function SortDropdown({ sortBy, order, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);
  const label = `${sortBy === DEFAULT_SORT_BY ? "Modified" : "Created"} · ${
    order === "desc" ? "Newest first" : "Oldest first"
  }`;
  return (
    <div ref={ref} className="menu">
      <button
        className="sortBtn"
        type="button"
        onClick={() => setOpen((o) => !o)}
      >
        ▾ Sort <span style={{ color: "#6b7280" }}>{label}</span>
      </button>
      {open && (
        <div className="menuPopover">
          <div className="menuGroupTitle">Sort by</div>
          <button
            className={"menuItem" + (sortBy === "createdAt" ? " active" : "")}
            onClick={() => {
              onChange({ sortBy: "createdAt" });
              setOpen(false);
            }}
          >
            Created on{" "}
            {sortBy === "createdAt" && <span className="check">✓</span>}
          </button>
          <button
            className={"menuItem" + (sortBy === DEFAULT_SORT_BY ? " active" : "")}
            onClick={() => {
              onChange({ sortBy: DEFAULT_SORT_BY });
              setOpen(false);
            }}
          >
            Modified on{" "}
            {sortBy === DEFAULT_SORT_BY && <span className="check">✓</span>}
          </button>
          <div className="divider" />
          <div className="menuGroupTitle">Order by</div>
          <button
            className={"menuItem" + (order === "desc" ? " active" : "")}
            onClick={() => {
              onChange({ order: "desc" });
              setOpen(false);
            }}
          >
            Newest first {order === "desc" && <span className="check">✓</span>}
          </button>
          <button
            className={"menuItem" + (order === "asc" ? " active" : "")}
            onClick={() => {
              onChange({ order: "asc" });
              setOpen(false);
            }}
          >
            Oldest first {order === "asc" && <span className="check">✓</span>}
          </button>
        </div>
      )}
    </div>
  );
});
