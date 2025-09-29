import { memo } from 'react';

type Primitive = string | number;
type Option = Primitive | { value: Primitive; label: string };

export default memo(function Select({
  label,
  value,
  options,
  onChange,
  valueType, // 'string' | 'number' (optionnel, utile pour Website)
}: {
  label: string;
  value?: Primitive;
  options: Option[];
  onChange: (v?: Primitive) => void;
  valueType?: 'string' | 'number';
}) {
  // Normalise les options: tout devient {value,label}
  const normalized = options.map((o) =>
    typeof o === 'object' ? o : { value: o, label: String(o) }
  );

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const raw = e.target.value;
    if (!raw) return onChange(undefined);
    // si on sait que c’est un id, on renvoie un number
    if (valueType === 'number') return onChange(Number(raw));
    return onChange(raw);
  };

  return (
    <select
      className="input"
      value={value === undefined ? '' : String(value)}
      onChange={handleChange}
      aria-label={label}
    >
      <option value="">{label}</option>
      {normalized.map((o) => (
        <option key={String(o.value)} value={String(o.value)}>
          {o.label}
        </option>
      ))}
    </select>
  );
});
