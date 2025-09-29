import { memo } from "react";
import { Activity } from "../lib/types";
import StatusPill from "./StatusPill";
import { slugToLabel } from "../lib/utils";
import InfoTooltip from "./InfoTooltip";
import { DATE_TIME_FORMAT } from "lib/constants";

const fmtLocal = (iso: string) =>
  new Intl.DateTimeFormat(undefined, DATE_TIME_FORMAT).format(new Date(iso));

function initials(name?: string) {
  return (name || "?")
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
function payloadToLines(payload: any): string[] {
  if (!payload || typeof payload !== "object") return [];
  const obj = payload.before || payload.after || payload;
  const lines: string[] = [];
  for (const k of Object.keys(obj)) {
    const v = (obj as any)[k];
    if (v === null || v === undefined) continue;
    if (typeof v === "object") continue;
    lines.push(`${k}: ${String(v)}`);
  }
  return lines;
}

export default memo(function ActivityList({ items }: { items: Activity[] }) {
  return (
    <div className="card" style={{ marginTop: 12 }}>
      <div className="list">
        {items.map((a) => {
          const info = a.information || {};
          const detailsType = slugToLabel(info.detailsType || info.type);
          const payload =
            info.payload || info.diff?.after || info.diff || undefined;
          const tipLines = payloadToLines(payload);
          return (
            <div key={a.id} className="item">
              <div className="left-date">
                {fmtLocal(a.createdAt)}
                <br />
              </div>

              <div>
                <StatusPill status={a.status} />
              </div>

              <div>
                <div className="title">{a.subject}</div>
                <div className="subtitle">{a.description}</div>
                {detailsType && (
                  <div className="subtitle">
                    <span className="tipTitle">Details</span> {detailsType}
                    <InfoTooltip lines={tipLines} />
                  </div>
                )}
              </div>

              <div className="user">
                <div className="avatar">{initials(a.user?.name)}</div>
                <div className="subtitle" style={{ color: "#0d2b3a" }}>
                  {a.user?.name}
                </div>
              </div>

              <div className="caret" />
            </div>
          );
        })}
      </div>
    </div>
  );
});
