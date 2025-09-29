
import { memo } from 'react';

export default memo(function InfoTooltip({ lines }: { lines: string[] }){
  if (!lines.length) return null;
  return (
    <span className="tipWrap" aria-haspopup="true">
      <span className="i" aria-label="Details">i</span>
      <span className="tipBubble" role="tooltip">
        {lines.map((l, idx) => <div key={idx}>{l}</div>)}
      </span>
    </span>
  );
});
