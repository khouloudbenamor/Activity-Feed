import { memo } from "react";
export default memo(function RuleSelect({
  value,
  options,
  onChange,
}: {
  value?: string;
  options: string[];
  onChange: (v?: string) => void;
}) {
  return (
    <select
      className="input"
      value={value || ""}
      onChange={(e) => onChange(e.target.value || undefined)}
    >
      <option value="">Rules (All)</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
});
