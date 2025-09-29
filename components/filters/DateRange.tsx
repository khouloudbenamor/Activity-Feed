import { memo } from "react";
function toEpoch(v: string): number | undefined {
  if (!v) return undefined;
  const t = new Date(v).getTime();
  return Number.isFinite(t) ? t : undefined;
}
export default memo(function DateRange({
  from,
  to,
  onChange,
}: {
  from?: number;
  to?: number;
  onChange: (p: { fromTs?: number; toTs?: number }) => void;
}) {
  const shift = new Date().getTimezoneOffset() * 60000;
  const vFrom = from ? new Date(from - shift).toISOString().slice(0, 16) : "";
  const vTo = to ? new Date(to - shift).toISOString().slice(0, 16) : "";
  return (
    <>
      <input
        className="input"
        type="datetime-local"
        value={vFrom}
        onChange={(e) => onChange({ fromTs: toEpoch(e.target.value) })}
      />
      <input
        className="input"
        type="datetime-local"
        value={vTo}
        onChange={(e) => onChange({ toTs: toEpoch(e.target.value) })}
      />
    </>
  );
});
