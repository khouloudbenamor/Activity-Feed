import { memo } from "react";
export default memo(function Search({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <input
      className="input"
      placeholder="Search…"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
});
