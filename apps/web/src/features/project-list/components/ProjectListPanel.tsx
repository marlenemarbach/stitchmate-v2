"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@design-system/Button";
import { StatusBadge } from "@design-system/StatusBadge";
import { ChevronDown, Search, X } from "lucide-react";
import { CreateProjectDialog } from "@/features/projects/components/CreateProjectDialog";
import { type ProjectStatus } from "@/features/projects/types/project";
import { PatternSmall } from "@/shared/ui/PatternSmall";
import { cn } from "@/shared/utils";
import { getActiveFilterCount, useProjectList } from "../contexts/ProjectListContext";
import {
  type ProjectListPageItem,
  SECTION_LABELS,
  formatMonthGroup,
} from "../lib/projectList";
import { ProjectFilterMenu, UPDATED_CHIP_LABELS } from "./ProjectFilterMenu";
import { ProjectListItem } from "./ProjectListItem";
import { ProjectSearchField } from "./ProjectSearchField";
import { ProjectViewMenu } from "./ProjectViewMenu";

// Rows arrive sorted by group, so consecutive rows with the same group form a section.
function groupItems(items: ProjectListPageItem[], searching: boolean) {
  if (searching) return items.length ? [{ key: "matches", items }] : [];
  const sections: { key: string; items: ProjectListPageItem[] }[] = [];
  for (const item of items) {
    const last = sections[sections.length - 1];
    if (last && last.key === item.group) last.items.push(item);
    else sections.push({ key: item.group, items: [item] });
  }
  return sections;
}

function Chip({
  label,
  icon,
  onRemove,
}: {
  label: string;
  icon?: React.ReactNode;
  onRemove: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove filter ${label}`}
      className="flex h-7 items-center gap-1.5 rounded-full bg-foreground/8 pr-1.5 pl-2.5 text-xs whitespace-nowrap inset-ring inset-ring-foreground/10 hover:bg-foreground/12 focus-visible:ring-[1.5px] focus-visible:ring-ring focus-visible:outline-none"
    >
      {icon}
      {label}
      <X className="size-3.5 text-muted-foreground" aria-hidden />
    </button>
  );
}

function SkeletonRows() {
  return (
    <div aria-hidden className="px-1">
      {["w-3/5", "w-1/2", "w-2/3"].map((width, i) => (
        <div
          key={i}
          className="flex min-h-[3.25rem] flex-col justify-center gap-2.5 px-3"
        >
          <span
            className={cn(
              "h-2.5 animate-pulse rounded-full bg-foreground/9",
              width,
            )}
          />
          <span className="h-2 w-2/5 animate-pulse rounded-full bg-foreground/5" />
        </div>
      ))}
    </div>
  );
}

export function ProjectListPanel({
  variant,
  className,
}: {
  variant: "sidebar" | "page";
  className?: string;
}) {
  const {
    filters,
    setFilters,
    setQuery,
    clearFilters,
    clearAll,
    list,
    loadMore,
    retry,
    now,
    timeZone,
    isCollapsed,
    toggleCollapsed,
  } = useProjectList();
  const sectionId = useId();
  const [searchOpen, setSearchOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const summary = list.summary;
  const active = getActiveFilterCount(filters);
  const filtering = active > 0 || filters.query !== "";

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !list.hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMore();
      },
      {
        root: variant === "sidebar" ? scrollRef.current : null,
        rootMargin: "300px 0px",
      },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [variant, list.hasMore, loadMore]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const rows = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>("[data-list-item]"),
    ).filter((row) => !row.closest("[hidden]"));
    const index = rows.indexOf(document.activeElement as HTMLElement);
    if (index === -1) return;
    e.preventDefault();
    rows[e.key === "ArrowDown" ? index + 1 : index - 1]?.focus();
  }

  function handleFocus(e: React.FocusEvent<HTMLElement>) {
    const rows = e.currentTarget.querySelectorAll("[data-list-item]");
    if (rows[rows.length - 1] === e.target) loadMore();
  }

  const countLabel = !summary
    ? "Loading projects…"
    : summary.matching === summary.total
      ? `${summary.total} ${summary.total === 1 ? "project" : "projects"}`
      : `${summary.matching} of ${summary.total} projects`;

  const noProjects = summary?.total === 0;
  const noMatches = summary && summary.total > 0 && summary.matching === 0;
  const allLoaded = summary && !list.hasMore && list.items.length > 0;

  return (
    <nav
      aria-label="Projects"
      className={cn("flex min-h-0 flex-col", className)}
    >
      <div className="flex flex-col gap-2 px-3 pt-3 pb-2">
        {variant === "page" && (
          <>
            <div className="flex items-center justify-between gap-2 pl-1">
              <h1 className="text-lg font-medium">My Projects</h1>
              {!noProjects && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Search projects"
                  aria-expanded={searchOpen || !!filters.query}
                  className="aria-expanded:bg-foreground/10"
                  onClick={() => {
                    if (searchOpen && filters.query) setQuery("");
                    setSearchOpen(!searchOpen);
                  }}
                >
                  <Search />
                </Button>
              )}
            </div>
            {(searchOpen || filters.query) && <ProjectSearchField autoFocus />}
          </>
        )}

        {!noProjects && (
          <div className="flex items-center justify-between gap-2 pl-1">
            <p className="text-sm text-muted-foreground tabular-nums">
              {countLabel}
            </p>
            <div className="flex items-center">
              <ProjectViewMenu />
              <ProjectFilterMenu />
            </div>
          </div>
        )}

        {active > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {filters.statuses.map((status) => (
              <Chip
                key={status}
                label={status}
                icon={<StatusBadge className="size-3" status={status} />}
                onRemove={() =>
                  setFilters({
                    statuses: filters.statuses.filter((s) => s !== status),
                  })
                }
              />
            ))}
            {filters.updated && (
              <Chip
                label={UPDATED_CHIP_LABELS[filters.updated]}
                onRemove={() => setFilters({ updated: null })}
              />
            )}
            {filters.created && (
              <Chip
                label={`Created ${filters.created}`}
                onRemove={() => setFilters({ created: null })}
              />
            )}
            <button
              type="button"
              onClick={clearFilters}
              className="h-7 rounded px-1.5 text-xs text-muted-foreground underline underline-offset-3 hover:text-foreground focus-visible:ring-[1.5px] focus-visible:ring-ring focus-visible:outline-none"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      <div
        ref={scrollRef}
        className={cn(
          "px-1.5 pb-6",
          variant === "sidebar" && "min-h-0 flex-1 overflow-y-auto",
        )}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
      >
        {noProjects && (
          <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
            <PatternSmall className="w-10" />
            <p className="font-medium">No projects yet</p>
            <p className="max-w-64 text-sm text-pretty text-muted-foreground">
              {variant === "sidebar"
                ? "Your projects will show up here, grouped by status."
                : "Give your first project a name, then count each row as you knit."}
            </p>
            {variant === "page" && <CreateProjectDialog />}
          </div>
        )}

        {noMatches && (
          <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
            <p className="font-medium">No projects match</p>
            <Button variant="secondary" size="small" onClick={clearAll}>
              Clear search and filters
            </Button>
          </div>
        )}

        {list.status === "error" && list.items.length === 0 && (
          <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
            <p className="text-sm text-muted-foreground">
              Couldn’t load your projects.
            </p>
            <Button variant="secondary" size="small" onClick={retry}>
              Try again
            </Button>
          </div>
        )}

        {groupItems(list.items, !!filters.query).map((section) => {
          const label = filters.query
            ? "Best matches"
            : list.view.group === "status"
              ? SECTION_LABELS[section.key as ProjectStatus]
              : formatMonthGroup(section.key, now, timeZone);
          const collapsible = !filters.query;
          const collapsed = collapsible && isCollapsed(section.key);
          const listId = `${sectionId}-${section.key}`;
          const headerClass = cn(
            "sticky top-0 z-10",
            variant === "sidebar" ? "bg-sidebar" : "bg-background",
          );
          return (
            <section key={section.key} aria-label={label}>
              {collapsible ? (
                <h2 className={cn(headerClass, "pt-1.5")}>
                  <button
                    type="button"
                    aria-expanded={!collapsed}
                    aria-controls={listId}
                    onClick={() => toggleCollapsed(section.key)}
                    className="group flex w-full items-center gap-1 rounded-md px-3 pt-1.5 pb-1 text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:ring-[1.5px] focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <span>{label}</span>
                    <ChevronDown
                      aria-hidden
                      className="size-3.5 opacity-0 transition-[rotate,opacity] duration-150 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 group-aria-[expanded=false]:-rotate-90 group-aria-[expanded=false]:opacity-100 motion-reduce:transition-none"
                    />
                    <span className="ml-auto tabular-nums">
                      {summary?.groupCounts[section.key] ??
                        section.items.length}
                    </span>
                  </button>
                </h2>
              ) : (
                <h2
                  className={cn(
                    headerClass,
                    "px-3 pt-3 pb-1 text-xs font-medium text-muted-foreground",
                  )}
                >
                  {label}
                </h2>
              )}
              <ul id={listId} hidden={collapsed}>
                {section.items.map((project) => (
                  <ProjectListItem
                    key={project.id}
                    project={project}
                    now={now}
                    timeZone={timeZone}
                  />
                ))}
              </ul>
            </section>
          );
        })}

        {(list.hasMore || (!summary && list.status === "loading")) && (
          <div ref={sentinelRef}>
            {list.status === "error" ? (
              <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
                Couldn’t load more projects.
                <Button variant="secondary" size="small" onClick={retry}>
                  Try again
                </Button>
              </div>
            ) : (
              <SkeletonRows />
            )}
          </div>
        )}

        {allLoaded && (filtering || list.items.length > 30) && (
          <p className="px-3 pt-4 text-center text-xs text-muted-foreground">
            {filtering
              ? `That’s all ${summary.matching} matching ${summary.matching === 1 ? "project" : "projects"}`
              : `That’s all ${summary.total} projects`}
          </p>
        )}

        <p role="status" className="sr-only">
          {list.announcement}
        </p>
      </div>
    </nav>
  );
}
