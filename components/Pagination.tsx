import { PAGE_SIZE_OPTIONS } from "lib/constants";
import { memo } from "react";

export default memo(function Pagination({
  total,
  page,
  pageSize,
  onChange,
}: {
  total: number;
  page: number;
  pageSize: number;
  onChange: (p: { page?: number; pageSize?: number }) => void;
}) {
  const maxPage = Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
  const current = Math.min(Math.max(1, page), maxPage);
  const start = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const end = Math.min(total, current * pageSize);

  return (
    <div className="pagination">
      <div className="count">
        {start}-{end} of {total}
      </div>
      <select
        className="input"
        style={{ width: 120 }}
        value={pageSize}
        onChange={(e) =>
          onChange({ page: 1, pageSize: Number(e.target.value) })
        }
      >
        {PAGE_SIZE_OPTIONS.map((n) => (
          <option key={n} value={n}>
            {n} / page
          </option>
        ))}
      </select>
      <button
        className="btn"
        disabled={current <= 1}
        onClick={() => onChange({ page: current - 1 })}
      >
        Previous
      </button>
      <button
        className="btn"
        disabled={current >= maxPage}
        onClick={() => onChange({ page: current + 1 })}
      >
        Next
      </button>
    </div>
  );
});
