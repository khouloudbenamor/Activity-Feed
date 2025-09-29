# Activity Feed — README

A **Next.js + React + TypeScript** project that displays an **Activity Feed** with a **filter bar**, **sorting**, **pagination**, and **URL sync**.  
Goal: address the *jobs-to-be-done* (debug, compliance, audit, verifying changes…).

---

## ⚙️ Technologies & Versions

- **Next.js** `14.2.4` (classic `pages/`, API Routes)
- **React** `18.2.0` (hooks, controlled components, `memo`)
- **TypeScript** `5.4.5` (strict types)
- **Node.js** ≥ `18` recommended

---

## 🚀 Getting Started

```bash
npm i
npm run dev
# http://localhost:3000
```


## 🗂️ Architecture

```
activity-feed-full/
├─ pages/
│  ├─ index.tsx                 # Main page (CSR + URL sync)
│  └─ api/
│     ├─ activities.ts          # GET filtered/sorted/paginated + options (server)
│     └─ websites/[id].ts       # GET website name by id (mock server)
├─ components/
│  ├─ ActivityList.tsx          # Item list + payload tooltip
│  ├─ FilterBar.tsx             # Full filter bar (desktop)
│  ├─ Pagination.tsx            # Pagination (page / pageSize)
│  ├─ StatusPill.tsx            # SUCCESS/FAILED/IN PROGRESS badge
│  ├─ InfoTooltip.tsx           # Tooltip (payload) in CSS (hover)
│  └─ filters/
│     ├─ Search.tsx
│     ├─ Select.tsx             # Generic select (string | number)
│     ├─ Status.tsx             # Typed select for Activity['status']
│     ├─ DateRange.tsx
│     ├─ SortDropdown.tsx
│     ├─ RuleSelect.tsx
│     └─ CacheState.tsx
├─ lib/
│  ├─ types.ts                  # TS types (Activity, Filters, ApiResponse…)
│  ├─ url.ts                    # toQuery(...) & parseNumber(...)
│  └─ utils.ts                  # helpers (humanize, pretty)
├─ public/
│  └─ activities.json           # Mock data
├─ styles/
│  └─ globals.scss              # Simple styles (desktop ≥ 1280px)
├─ package.json, tsconfig.json, next.config.js, ...
```

---

## 🧩 Features

### Filters & Search
- **Search**: full-text across `subject`, `type`, `description`, `user.name`, `supportTicket` *(extendable to `information.detailsType`)*.
- **Status**: `COMPLETED` / `FAILED` / `IN_PROGRESS`.
- **Subject** (e.g., CACHE, DNS…).
- **Type** (e.g., UPDATE, DELETE…).
- **Website** by **ID** (`websiteId=2`) with **name** resolved via `GET /api/websites/:id`.
- **Absolute DateRange**: two `datetime-local` fields → filter on `createdAt` (from…to…).
- **Rules**: dropdown of `match` paths found in `information.diff.before/after.rules`.
- **CacheState**: `All` / `Disabled` / `Enabled` (computed server-side by comparing `before`/`after`, including **global** disable).
- **Sort**: `sortBy = createdAt | updatedAt` + `order = asc | desc`.
- **Pagination**: `page` & `pageSize` (12 / 25 / 50).

### URL Sync
All selections are encoded in the URL for sharing/reload (e.g.  
`?q=dns&status=FAILED&websiteId=2&rulePath=/images/*&cacheState=disabled&sortBy=updatedAt&order=desc&page=2&pageSize=25`).

### Display
- **Local time**.
- **Payload tooltip** (info “i”): readable box of simple `payload` fields (e.g., `recordType: A`, `host: www`, …).
- **Status badges**: SUCCESS / FAILED / IN PROGRESS.

---

## 🧠 Jobs-to-be-done Coverage

- **Verify a client-requested change actually went through**  
  → Filter by **websiteId** + **Subject/Type** + **Status=COMPLETED**, sort by **updatedAt desc**.

- **Quickly spot a failure to unblock a production release**  
  → **Status=FAILED**, optionally **DateRange** and **websiteId**.

- **Debug “503 for the last 15 minutes”**  
  → Precise **DateRange** (15-minute window) + **websiteId** + relevant **Subject/Type**.

- **Compliance: prove a cache rule was disabled before a campaign**  
  → **RuleSelect** (path) + **CacheState=Disabled** + **DateRange** before the campaign.

- **Audit: rebuild the event timeline before an incident**  
  → **DateRange** around the incident + **Sort** by `createdAt asc` for chronology.

- **Pains** (“failed events lost in noise” / “need an exact date range”)  
  → **Status=FAILED** + absolute **DateRange**.

---

## 🔌 API (contract & params)

### `GET /api/activities`
**Supported query params:**
- `q`: string — search (subject, type, description, user)
- `status`: `COMPLETED|FAILED|IN_PROGRESS`
- `subject`: exact string
- `type`: exact string
- `websiteId`: number
- `fromTs` / `toTs`: timestamps (ms, filter on `createdAt`)
- `rulePath`: string (e.g., `/images/*`)
- `cacheState`: `all|disabled|enabled`
- `sortBy`: `createdAt|updatedAt` (default: `updatedAt`)
- `order`: `asc|desc` (default: `desc`)
- `page`: number (default: 1)
- `pageSize`: number (default: 12, max 200)

**Response:**
```ts
{
  items: Activity[],
  total: number,
  options: {
    statuses: Activity['status'][],
    subjects: string[],
    types: string[],
    websiteIds: number[],
    rules: string[]
  }
}
```

### `GET /api/websites/:id`
Returns the **website name** for a `websiteId` (mock):
```json
{ "id": 2, "name": "Website 2" }
```

---

## 🧱 Technical Details

- **Strict TypeScript**: `lib/types.ts` defines `Activity`, `Filters`, `ApiResponse`, etc.
- **Generic Select** (`components/filters/Select.tsx`)  
  Accepts `string[]` or `{ value: number|string, label: string }`.  
  For Website: `valueType="number"` → returns a **number** (ID).
- **Typed Status** (`components/filters/Status.tsx`)  
  Props typed with `Activity['status']` → no `unknown` casts.
- **Rules + CacheState on the server**  
  Logic (diff `before/after`, TTL=0, `enabled:false`, `cache→bypass`, rule disappearance, **global** `enabled:true → false`) computed in `pages/api/activities.ts`.  
  The client only selects `rulePath` + `cacheState`.
- **Server pagination**: computes `total`, then slices by `page` / `pageSize`.
- **URL sync**: `lib/url.ts` builds a clean query string (avoids writing default values).
- **UI performance**: simple, controlled filter components and `memo` to limit rerenders.

---

## 🕒 Dates: Local vs UTC

Data is ISO (UTC).  
**Display in local time** in `ActivityList.tsx`:

```ts
const fmtLocal = (iso: string) =>
  new Intl.DateTimeFormat(undefined, {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(new Date(iso));

// Usage
Created: {fmtLocal(a.createdAt)} | Updated: {fmtLocal(a.updatedAt)}
```

---

## 🧪 Usage Scenarios

- **Recent failures on Website 3**: `status=FAILED`, `websiteId=3`, `sortBy=updatedAt`, `order=desc`.
- **Prove cache rule `/images/*` was disabled before a campaign**:  
  `rulePath=/images/*`, `cacheState=disabled`, plus `fromTs`/`toTs` covering the period.
- **Timeline before an incident**: `websiteId=1`, `fromTs`/`toTs` around the incident time, `sortBy=createdAt`, `order=asc`.

---

## 📜 NPM Scripts

- `npm run dev`: dev server (HMR)
- `npm run build`: production build
- `npm start`: Next.js production server

---

## ⚠️ Limitations & V2 Ideas

**Limitations (V1)**

1. Partial ID catalog: only `websiteId` is resolved to a name (mock). `userId`, `projectId`, `applicationId` remain raw.
2. Scattered filters: many controls visible at the same time.
3. No “ticket” filter: you can’t quickly target a `supportTicket`.
4. No visualization: list only, no summary views.

**V2 Ideas**

1. Generalize ID resolution: add endpoints for users, projects, apps (same pattern as websites).
2. Filter Builder: group all filters into a single dropdown with “add filter” choices (more compact).
3. Ticket filter: dedicated `ticket` field (e.g., `SUP-1749`) in addition to text search.
4. Charts: small “Overview” block (count by status, event timeline) to quickly see trends & spikes.

---

## 💡 Tips

- Centralize defaults & labels in `lib/constants.ts` (optional).
- Keep `package-lock.json`/`yarn.lock` in the repo for reproducible builds.
- Use a standard Next/Node `.gitignore` (node_modules, .next, logs, env, caches…).