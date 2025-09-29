import { memo } from 'react';
import type { Activity } from '../../lib/types';

type StatusValue = Activity['status']; // 'COMPLETED' | 'FAILED' | 'IN_PROGRESS'

const LABELS: Record<StatusValue, string> = {
  COMPLETED: 'SUCCESS',
  FAILED: 'FAILED',
  IN_PROGRESS: 'IN PROGRESS',
};

export default memo(function Status({
  value,
  options,
  onChange,
}: {
  value?: StatusValue;
  options: StatusValue[];
  onChange: (v?: StatusValue) => void;
}) {
  return (
    <select
      className="input"
      value={value ?? ''}
      onChange={(e) =>
        onChange((e.target.value || undefined) as StatusValue | undefined)
      }
    >
      <option value="">Status (All)</option>
      {options.map((s) => (
        <option key={s} value={s}>
          {LABELS[s]}
        </option>
      ))}
    </select>
  );
});
