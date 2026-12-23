"use client";

import { Button } from "@design-system/Button";
import { Search, X } from "lucide-react";
import { useProjectList } from "../contexts/ProjectListContext";

export function ProjectSearchField({ autoFocus }: { autoFocus?: boolean }) {
  const { filters, setQuery, list } = useProjectList();
  return (
    <div className="flex h-10 items-center gap-2 rounded-lg bg-foreground/6 pr-1 pl-3 inset-ring inset-ring-foreground/8 focus-within:inset-ring-foreground/35">
      <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      <input
        type="search"
        autoFocus={autoFocus}
        aria-label="Search projects by name"
        placeholder={
          list.summary
            ? `Search ${list.summary.total} projects`
            : "Search projects"
        }
        value={filters.query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setQuery("");
        }}
        className="min-w-0 flex-1 bg-transparent text-sm font-medium outline-none pointer-coarse:text-base pointer-coarse:font-normal placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
      />
      {filters.query && (
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label="Clear search"
          onClick={() => setQuery("")}
        >
          <X />
        </Button>
      )}
    </div>
  );
}
