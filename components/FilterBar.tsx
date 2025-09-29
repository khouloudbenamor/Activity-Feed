import { memo } from "react";
import { Filters, Options } from "../lib/types";
import Search from "./filters/Search";
import Select from "./filters/Select";
import Status from "./filters/Status";
import DateRange from "./filters/DateRange";
import SortDropdown from "./filters/SortDropdown";
import RuleSelect from "./filters/RuleSelect";
import CacheState from "./filters/CacheState";
import { DEFAULT_SORT_BY } from "lib/constants";

type Props = {
  filters: Filters;
  options: Options;
  onChange: (p: Partial<Filters>) => void;
  onReset: () => void;
  websiteIds: number[];
  websiteNameById: Record<number, string>;
};

export default memo(function FilterBar({
  filters,
  options,
  onChange,
  onReset,
  websiteIds,
  websiteNameById,
}: Props) {
    //Bump function: as soon as a filter (other than pagination) changes → page = 1.
  const bump = (patch: Partial<Filters>) => onChange({ ...patch, page: 1 });

  return (
    <div className="card">
      <div className="filtersGrid">
        <Search value={filters.q || ""} onChange={(q) => bump({ q })} />

        <Select
          label="Subjects (All)"
          value={filters.subject}
          options={options.subjects}
          onChange={(subject) => bump({ subject: subject as string | undefined })}
        />

        <Select
          label="Types (All)"
          value={filters.type}
          options={options.types}
          onChange={(type) => bump({ type: type as string | undefined })}
        />

        <Status
          value={filters.status}
          options={options.statuses}
          onChange={(status) => bump({ status: status as any })}
        />

        <Select
          label="Websites (All)"
          value={filters.websiteId}       
          valueType="number"            
          options={websiteIds.map((id) => ({
            value: id,
            label: websiteNameById[id] || `Website ${id}`,
          }))}
          onChange={(websiteId) =>
            bump({ websiteId: (websiteId as number) || undefined })
          }
        />

        <RuleSelect
          value={filters.rulePath}
          options={options.rules || []}
          onChange={(rulePath) => bump({ rulePath })}
        />

        <CacheState
          value={filters.cacheState || "all"}
          onChange={(cacheState) => bump({ cacheState })}
        />

        <SortDropdown
          sortBy={filters.sortBy || DEFAULT_SORT_BY}
          order={filters.order || "desc"}
          onChange={(patch) => bump(patch)}
        />
      </div>

      <div className="filtersRow">
        <DateRange from={filters.fromTs} to={filters.toTs} onChange={bump} />
        <button className="btn pill" onClick={onReset}>
          Reset filters
        </button>
      </div>
    </div>
  );
});
