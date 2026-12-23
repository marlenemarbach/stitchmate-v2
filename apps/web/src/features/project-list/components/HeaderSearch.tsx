"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { StatusBadge } from "@design-system/StatusBadge";
import { Search, X } from "lucide-react";
import { cn } from "@/shared/utils";
import { useProjectList } from "../contexts/ProjectListContext";
import { getProjectListPage } from "../actions/projectListActions";
import { type ProjectListPage, getCreatedAtLabel } from "../lib/projectList";

const RESULT_LIMIT = 7;

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

export function HeaderSearch() {
  const { filters, setQuery, sidebarOpen, setSidebarOpen, timeZone, now } =
    useProjectList();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [results, setResults] = useState<ProjectListPage | null>(null);
  const [, startTransition] = useTransition();
  const showResults = open && !sidebarOpen;

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const shortcut =
        (e.key === "k" && (e.metaKey || e.ctrlKey)) ||
        (e.key === "/" && !isTyping(e.target));
      if (!shortcut) return;
      e.preventDefault();
      inputRef.current?.focus();
      setOpen(true);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!showResults) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      startTransition(async () => {
        const page = await getProjectListPage({
          query: filters.query,
          limit: RESULT_LIMIT,
          timeZone,
        });
        if (!cancelled) {
          setResults(page);
          setActive(0);
        }
      });
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [showResults, filters.query, timeZone]);

  const items = showResults ? (results?.items ?? []) : [];

  function openProject(id: number) {
    setOpen(false);
    if (!sidebarOpen) setQuery("");
    inputRef.current?.blur();
    router.push(`/projects/${id}`);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      if (filters.query) setQuery("");
      else {
        setOpen(false);
        inputRef.current?.blur();
      }
      return;
    }
    if (!showResults || !items.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + items.length) % items.length);
    }
    if (e.key === "Enter") {
      e.preventDefault();
      openProject(items[active].id);
    }
  }

  return (
    <div
      className="relative hidden w-full max-w-md lg:block"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className="flex h-9 items-center gap-2 rounded-lg bg-foreground/6 pr-1 pl-3 inset-ring inset-ring-foreground/8 focus-within:inset-ring-foreground/35">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showResults}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            showResults && items[active]
              ? `${listboxId}-${items[active].id}`
              : undefined
          }
          aria-label="Search projects by name"
          placeholder="Search projects"
          value={filters.query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          className="min-w-0 flex-1 bg-transparent text-sm font-medium outline-none pointer-coarse:text-base pointer-coarse:font-normal placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        {filters.query ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:ring-[1.5px] focus-visible:ring-ring focus-visible:outline-none"
          >
            <X className="size-4" />
          </button>
        ) : (
          <kbd className="mr-1 rounded-md px-1.5 font-display text-xs text-muted-foreground inset-ring inset-ring-foreground/12">
            ⌘K
          </kbd>
        )}
      </div>

      {showResults && (
        <div className="absolute inset-x-0 top-11 z-50 rounded-xl border border-border bg-popup shadow-2xl">
          <p className="px-3 pt-2.5 pb-1 text-xs text-muted-foreground">
            Projects
          </p>
          <ul
            id={listboxId}
            role="listbox"
            aria-label="Projects"
            className="px-1"
          >
            {items.map((item, i) => (
              <li
                key={item.id}
                id={`${listboxId}-${item.id}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => openProject(item.id)}
                onMouseMove={() => setActive(i)}
                className={cn(
                  "flex min-h-12 cursor-default flex-col justify-center gap-0.5 rounded-lg px-2.5 py-1.5",
                  i === active && "bg-foreground/7",
                )}
              >
                <span className="truncate text-sm font-medium">
                  {item.name}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <StatusBadge className="size-3.5" status={item.status} />
                  {item.status} · {getCreatedAtLabel(item, now, timeZone)}
                </span>
              </li>
            ))}
          </ul>
          {results && filters.query && items.length === 0 && (
            <p className="px-3 pb-3 text-sm text-muted-foreground">
              No project name matches “{filters.query}”
            </p>
          )}
          <div className="mt-1 flex items-center justify-between border-t border-border px-3 py-1.5 text-xs text-muted-foreground">
            <span>↑↓ move · ↵ open · Esc close</span>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setOpen(false);
                setSidebarOpen(true);
              }}
              className="rounded px-1 py-1 text-foreground underline underline-offset-3 focus-visible:ring-[1.5px] focus-visible:ring-ring focus-visible:outline-none"
            >
              {filters.query && results
                ? `Show all ${results.matching} in project list`
                : "Open project list"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
