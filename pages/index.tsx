import Head from "next/head";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import FilterBar from "../components/FilterBar";
import ActivityList from "../components/ActivityList";
import Pagination from "../components/Pagination";
import { Activity, ApiResponse, Filters, Options } from "../lib/types";
import { toQuery, parseNumber } from "../lib/url";
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE, DEFAULT_SORT_BY, DEFAULT_SORT_ORDER } from "lib/constants";



export default function Home() {
  const router = useRouter();
  const q = router.query;
//initialized from the URL (via router.query) to ensure deep linking
  const [filters, setFilters] = useState<Filters>({
    q: (q.q as string) || "",
    status: (q.status as string as any) || undefined,
    subject: (q.subject as string) || undefined,
    type: (q.type as string) || undefined,
    fromTs: parseNumber(q.fromTs),
    toTs: parseNumber(q.toTs),
    websiteId: parseNumber(q.websiteId),
    rulePath: (q.rulePath as string) || undefined,
    cacheState: (q.cacheState as any) || "all",
    sortBy: (q.sortBy as Filters["sortBy"]) || DEFAULT_SORT_BY,
    order: (q.order as Filters["order"]) || DEFAULT_SORT_ORDER,
    page: parseNumber(q.page) || DEFAULT_PAGE,
    pageSize: parseNumber(q.pageSize) || DEFAULT_PAGE_SIZE,
  });

  const [items, setItems] = useState<Activity[]>([]);
  const [options, setOptions] = useState<Options>({
    statuses: ["COMPLETED", "FAILED", "IN_PROGRESS"],
    subjects: [],
    types: [],
    websiteIds: [],
    rules: [],
  });
  const [siteNames, setSiteNames] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);

  // URL sync
  const lastQS = useRef("");
  useEffect(() => {
    const qs = toQuery(filters);
    if (qs === lastQS.current) return;
    lastQS.current = qs;
    router.push(qs ? `/?${qs}` : "/", undefined, {
      shallow: true,
      scroll: false,
    });
  }, [filters, router]);

useEffect(() => {
  setLoading(true);
  const qs = toQuery(filters);

  fetch(`/api/activities?${qs}`)
    .then((res) => res.json())
    .then((data: ApiResponse) => {
      setItems(data.items);
      setOptions(data.options);
      setTotal(data.total);
    })
    .catch((err) => {
      console.error(err);
    })
    .finally(() => setLoading(false));
}, [filters]);


  // Resolve website names
  useEffect(() => {
    (async () => {
      const missing = (options.websiteIds || []).filter((id) => !siteNames[id]);
      if (!missing.length) return;
      const entries = await Promise.all(
        missing.map(async (id) => {
          const r = await fetch(`/api/websites/${id}`);
          const j = await r.json();
          return [id, j.name] as const;
        })
      );
      setSiteNames((prev) => ({ ...prev, ...Object.fromEntries(entries) }));
    })();
  }, [options.websiteIds]);

  const websiteNames = useMemo(
    () => options.websiteIds.map((id) => siteNames[id] || `Website ${id}`),
    [options.websiteIds, siteNames]
  );

  const patch = (p: Partial<Filters>) => setFilters((f) => ({ ...f, ...p }));
  const reset = () =>
    setFilters({
      sortBy: "updatedAt",
      order: "desc",
      cacheState: "all",
      page: DEFAULT_PAGE,
      pageSize: DEFAULT_PAGE_SIZE,
    });

  return (
    <div className="container">
      <Head>
        <title>Activity Feed</title>
      </Head>
      <FilterBar
        filters={filters}
        options={options}
        websiteIds={options.websiteIds}
        websiteNameById={siteNames}
        onChange={(p) => patch(p)}
        onReset={reset}
      />
      {loading && (
        <div className="card" style={{ marginTop: 12 }}>
          Loading…
        </div>
      )}
      <ActivityList items={items} />
      <div className="card">
        <Pagination
          total={total}
          page={filters.page || DEFAULT_PAGE}
          pageSize={filters.pageSize || DEFAULT_PAGE_SIZE}
          onChange={patch}
        />
      </div>
    </div>
  );
}
