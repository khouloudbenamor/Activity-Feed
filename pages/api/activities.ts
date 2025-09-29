import type { NextApiRequest, NextApiResponse } from "next";
import { Activity, ApiResponse, Options } from "../../lib/types";
import { DEFAULT_PAGE_SIZE, DEFAULT_SORT_BY, DEFAULT_SORT_ORDER } from "lib/constants";

//Scans all activities, extracts each rule’s `match` from information.diff.before/after.rules,
//  removes duplicates, and returns the unique matches sorted alphabetically

function collectRules(data: Activity[]): string[] {
  const set = new Set<string>();
  for (const a of data) {
    const info: any = (a as any).information || {};
    const diff = info?.diff;
    const beforeRules: any[] = diff?.before?.rules || [];
    const afterRules: any[] = diff?.after?.rules || [];
    for (const r of [...beforeRules, ...afterRules]) {
      if (r?.match) set.add(String(r.match));
    }
  }
  return Array.from(set).sort();
}

function cacheStateFor(
  activity: Activity,
  rulePath: string
): "disabled" | "enabled" | "unchanged" | undefined {
  const info: any = (activity as any).information || {};
  const diff = info?.diff;
  const before = diff?.before;
  const after = diff?.after;
  if (!before && !after) return undefined;
  if (before?.enabled === true && after?.enabled === false) return "disabled";
  if (before?.enabled === false && after?.enabled === true) return "enabled";

  const find = (rules: any[] | undefined) =>
    (rules || []).find((r) => r?.match === rulePath);
  const b = find(before?.rules);
  const a = find(after?.rules);

  const isCache = (r: any) =>
    !!r &&
    r.action === "cache" &&
    r.enabled !== false &&
    (r.ttl === undefined || r.ttl > 0);
  const isBypass = (r: any) =>
    !!r && (r.action === "bypass" || r.enabled === false || r.ttl === 0);

  if (isCache(b) && !a) return "disabled";
  if (isCache(b) && isBypass(a)) return "disabled";
  if (!isCache(b) && isCache(a)) return "enabled";
  if (isCache(b) && isCache(a)) return "unchanged";
  return undefined;
}

// build option values for select fields
function buildOptions(data: Activity[]): Options {
  const statuses = Array.from(
    new Set(data.map((d) => d.status))
  ) as Options["statuses"];
  const subjects = Array.from(new Set(data.map((d) => d.subject))).sort();
  const types = Array.from(new Set(data.map((d) => d.type))).sort();
  const websiteIds = Array.from(new Set(data.map((d) => d.websiteId))).sort(
    (a, b) => a - b
  );
  const rules = collectRules(data);
  return { statuses, subjects, types, websiteIds, rules };
}

/**
 * API handler: loads activities from JSON, applies query-based filters (text search, status, subject, type,
 * date range, website, rulePath with cacheState), sorts by createdAt/updatedAt (asc/desc), paginates,
 * and returns { items, total, options }
 */

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  const all: Activity[] = (await import("../../public/activities.json"))
    .default as Activity[];

  const q = ((req.query.q as string) || "").toLowerCase().trim();
  const status = (req.query.status as string) || "";
  const subject = (req.query.subject as string) || "";
  const type = (req.query.type as string) || "";
  const fromTs = req.query.fromTs ? Number(req.query.fromTs) : undefined;
  const toTs = req.query.toTs ? Number(req.query.toTs) : undefined;
  const websiteId = req.query.websiteId
    ? Number(req.query.websiteId)
    : undefined;
  const rulePath = ((req.query.rulePath as string) || "").trim();
  const cacheState = (req.query.cacheState as string) || "all";

  const sortBy = (req.query.sortBy as string) || DEFAULT_SORT_BY;
  const order = (req.query.order as string) || DEFAULT_SORT_ORDER;

  const page = Math.max(1, Number(req.query.page || 1));
  const pageSize = Math.max(
    1,
    Math.min(200, Number(req.query.pageSize || DEFAULT_PAGE_SIZE))
  );

  let items = all.filter((a) => {
    const t = Date.parse(a.createdAt);
    if (Number.isFinite(fromTs!) && t < (fromTs as number)) return false;
    if (Number.isFinite(toTs!) && t > (toTs as number)) return false;
    if (status && a.status !== status) return false;
    if (subject && a.subject !== subject) return false;
    if (type && a.type !== type) return false;

    if (Number.isFinite(websiteId as number) && a.websiteId !== websiteId)
      return false;

    if (rulePath) {
      const state = cacheStateFor(a, rulePath);
      if (cacheState === "all") {
        const info: any = (a as any).information || {};
        const diff = info?.diff;
        const beforeRules: any[] = diff?.before?.rules || [];
        const afterRules: any[] = diff?.after?.rules || [];
        const exists =
          beforeRules
            .concat(afterRules)
            .some((r: any) => r?.match === rulePath) || !!state;
        if (!exists) return false;
      } else if (cacheState === "disabled") {
        if (state !== "disabled") return false;
      } else if (cacheState === "enabled") {
        if (state !== "enabled") return false;
      }
    }

    if (q) {
      const textSearch = `${a.subject} ${a.type} ${a.description} ${
        a.supportTicket
      } ${a.user?.name ?? ""}`.toLowerCase();
      if (!textSearch.includes(q)) return false;
    }
    return true;
  });

  items.sort((a, b) => {
    const get = (x: any) =>
      Date.parse(
        (sortBy === DEFAULT_SORT_BY ? x.updatedAt : x.createdAt) || x.createdAt
      );
    const d = get(a) - get(b);
    return order === "asc" ? d : -d;
  });

  const total = items.length;
  const start = (page - 1) * pageSize;
  const sliced = items.slice(start, start + pageSize);

  const options = buildOptions(all);
  res.status(200).json({ items: sliced, total, options });
}
