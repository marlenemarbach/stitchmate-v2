"use client";

import { Button } from "@design-system/Button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioIndicator,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@design-system/DropdownMenu";
import { StatusBadge } from "@design-system/StatusBadge";
import { ListFilter } from "lucide-react";
import { PROJECT_STATUSES } from "@/shared/db/projectStatuses";
import { getActiveFilterCount, useProjectList } from "../contexts/ProjectListContext";
import {
  STATUS_ORDER,
  UPDATED_RANGES,
  type UpdatedRange,
} from "../lib/projectList";

export const UPDATED_LABELS: Record<UpdatedRange, string> = {
  "30d": "Past 30 days",
  months: "1–12 months ago",
  older: "Over a year ago",
};

export const UPDATED_CHIP_LABELS: Record<UpdatedRange, string> = {
  "30d": "Updated in past 30 days",
  months: "Updated 1–12 months ago",
  older: "Updated over a year ago",
};

const ANY = "any";

function Count({ value }: { value: number | undefined }) {
  return (
    <span className="justify-self-end text-xs text-muted-foreground tabular-nums">
      {value ?? 0}
    </span>
  );
}

export function ProjectFilterMenu() {
  const { filters, setFilters, clearFilters, list } = useProjectList();
  const facets = list.summary?.facets;
  const active = getActiveFilterCount(filters);
  const years = Object.keys(facets?.created ?? {})
    .sort()
    .reverse();
  if (filters.created && !years.includes(filters.created)) {
    years.unshift(filters.created);
  }

  function toggleStatus(status: (typeof PROJECT_STATUSES)[number]) {
    setFilters({
      statuses: filters.statuses.includes(status)
        ? filters.statuses.filter((s) => s !== status)
        : [...filters.statuses, status],
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative shrink-0 data-[state=open]:bg-foreground/10"
          aria-label={active ? `Filter, ${active} active` : "Filter"}
        >
          <ListFilter />
          {active > 0 && (
            <span
              aria-hidden
              className="absolute -top-0.5 -right-0.5 flex size-4.5 items-center justify-center rounded-full bg-foreground text-xs leading-none font-semibold text-background tabular-nums"
            >
              {active}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="bottom" align="end" className="w-64">
        <DropdownMenuSub>
          <DropdownMenuSubTrigger
            value={
              filters.statuses.length ? filters.statuses.join(", ") : "Any"
            }
          >
            Status
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-52">
            {STATUS_ORDER.map((status) => (
              <DropdownMenuCheckboxItem
                key={status}
                checked={filters.statuses.includes(status)}
                onSelect={(e) => e.preventDefault()}
                onCheckedChange={() => toggleStatus(status)}
                className="grid-cols-[1rem_1fr_auto_1rem]"
              >
                <StatusBadge className="size-4" status={status} />
                {status}
                <Count value={facets?.status[status]} />
                <DropdownMenuRadioIndicator />
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger
            value={
              filters.updated ? UPDATED_LABELS[filters.updated] : "Any time"
            }
          >
            Last updated
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-56">
            <DropdownMenuRadioGroup
              value={filters.updated ?? ANY}
              onValueChange={(value) =>
                setFilters({
                  updated: value === ANY ? null : (value as UpdatedRange),
                })
              }
            >
              <DropdownMenuRadioItem
                value={ANY}
                onSelect={(e) => e.preventDefault()}
                className="grid-cols-[1fr_1rem]"
              >
                Any time
                <DropdownMenuRadioIndicator />
              </DropdownMenuRadioItem>
              {UPDATED_RANGES.map((range) => (
                <DropdownMenuRadioItem
                  key={range}
                  value={range}
                  onSelect={(e) => e.preventDefault()}
                  className="grid-cols-[1fr_auto_1rem]"
                >
                  {UPDATED_LABELS[range]}
                  <Count value={facets?.updated[range]} />
                  <DropdownMenuRadioIndicator />
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger value={filters.created ?? "Any year"}>
            Created
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="max-h-80 w-44 overflow-y-auto">
            <DropdownMenuRadioGroup
              value={filters.created ?? ANY}
              onValueChange={(value) =>
                setFilters({ created: value === ANY ? null : value })
              }
            >
              <DropdownMenuRadioItem
                value={ANY}
                onSelect={(e) => e.preventDefault()}
                className="grid-cols-[1fr_1rem]"
              >
                Any year
                <DropdownMenuRadioIndicator />
              </DropdownMenuRadioItem>
              {years.map((year) => (
                <DropdownMenuRadioItem
                  key={year}
                  value={year}
                  onSelect={(e) => e.preventDefault()}
                  className="grid-cols-[1fr_auto_1rem]"
                >
                  {year}
                  <Count value={facets?.created[year]} />
                  <DropdownMenuRadioIndicator />
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={!active}
          onSelect={clearFilters}
          className="grid-cols-1 text-muted-foreground data-[disabled]:opacity-50"
        >
          Clear filters
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
