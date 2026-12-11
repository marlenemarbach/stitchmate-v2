"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import { getProjectListPage } from "@/actions/projectList";
import {
  EMPTY_FILTERS,
  OPEN_LIST_PARAM,
  type ProjectListCursor,
  type ProjectListFilters,
  type ProjectListPage,
  type ProjectListPageItem,
} from "@/lib/projectList";

export const PAGE_SIZE = 30;
const SIDEBAR_KEY = "stitchmate:sidebar";

type ListState = {
  items: ProjectListPageItem[];
  cursor: ProjectListCursor | null;
  summary: Omit<ProjectListPage, "items" | "nextCursor"> | null;
  status: "idle" | "loading" | "error";
  announcement: string;
};

type ProjectListContextValue = {
  filters: ProjectListFilters;
  setQuery: (query: string) => void;
  setFilters: (patch: Partial<ProjectListFilters>) => void;
  clearFilters: () => void;
  clearAll: () => void;
  list: ListState & { hasMore: boolean };
  loadMore: () => void;
  retry: () => void;
  timeZone: string;
  now: Date;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
};

const ProjectListContext = createContext<ProjectListContextValue | null>(null);

function useDebounced<T>(value: T, ms: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

// TODO: replace with SWR (useSWRInfinite) for the rows and a small store for search and filters.
// Every component using this context re-renders on any change to it.
export function ProjectListProvider({
  version,
  children,
}: React.PropsWithChildren<{ version: string }>) {
  const [filters, setFiltersState] = useState(EMPTY_FILTERS);
  const query = useDebounced(filters.query, 150);
  const [list, setList] = useState<ListState>({
    items: [],
    cursor: null,
    summary: null,
    status: "loading",
    announcement: "",
  });
  const [, startTransition] = useTransition();
  const [sidebarOpen, setSidebarOpenState] = useState(true);
  const [now, setNow] = useState(() => new Date());
  const timeZone = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    [],
  );

  const requestId = useRef(0);
  const loadedCount = useRef(0);
  loadedCount.current = list.items.length;

  const request = useMemo(
    () => ({
      query,
      statuses: filters.statuses,
      updated: filters.updated,
      created: filters.created,
      timeZone,
    }),
    [query, filters.statuses, filters.updated, filters.created, timeZone],
  );

  const fetchPage = useCallback(
    (cursor: ProjectListCursor | null, limit: number, append: boolean) => {
      const id = ++requestId.current;
      setList((current) => ({ ...current, status: "loading" }));
      startTransition(async () => {
        try {
          const page = await getProjectListPage({ ...request, cursor, limit });
          if (id !== requestId.current) return;
          const { items, nextCursor, ...summary } = page;
          setNow((current) =>
            Date.now() - current.getTime() < 60_000 ? current : new Date(),
          );
          setList((current) => {
            const known = new Set(
              append ? current.items.map((item) => item.id) : [],
            );
            const added = items.filter((i) => !known.has(i.id));
            return {
              items: append ? [...current.items, ...added] : items,
              cursor: nextCursor,
              summary,
              status: "idle",
              announcement: append
                ? `${added.length} more ${added.length === 1 ? "project" : "projects"} loaded`
                : current.announcement,
            };
          });
        } catch (error) {
          if (id !== requestId.current) return;
          console.error("Project list error:", error);
          setList((current) => ({ ...current, status: "error" }));
        }
      });
    },
    [request],
  );

  useEffect(() => {
    fetchPage(null, PAGE_SIZE, false);
  }, [fetchPage]);

  const firstVersion = useRef(version);
  useEffect(() => {
    if (version === firstVersion.current) return;
    firstVersion.current = version;
    fetchPage(null, Math.max(PAGE_SIZE, loadedCount.current), false);
  }, [version, fetchPage]);

  useEffect(() => {
    const url = new URL(window.location.href);
    const [key, value] = OPEN_LIST_PARAM.split("=");
    if (url.searchParams.get(key) === value) {
      url.searchParams.delete(key);
      window.history.replaceState(window.history.state, "", url);
      setSidebarOpenState(true);
      try {
        localStorage.setItem(SIDEBAR_KEY, "open");
      } catch {}
      return;
    }
    try {
      const stored = localStorage.getItem(SIDEBAR_KEY);
      if (stored !== null) setSidebarOpenState(stored === "open");
    } catch {}
  }, []);

  const setSidebarOpen = useCallback((open: boolean) => {
    setSidebarOpenState(open);
    try {
      localStorage.setItem(SIDEBAR_KEY, open ? "open" : "closed");
    } catch {}
  }, []);

  const value = useMemo<ProjectListContextValue>(() => {
    const hasMore = list.cursor !== null;
    return {
      filters,
      setQuery: (q) => setFiltersState((f) => ({ ...f, query: q })),
      setFilters: (patch) => setFiltersState((f) => ({ ...f, ...patch })),
      clearFilters: () =>
        setFiltersState((f) => ({ ...EMPTY_FILTERS, query: f.query })),
      clearAll: () => setFiltersState(EMPTY_FILTERS),
      list: { ...list, hasMore },
      loadMore: () => {
        if (list.status !== "idle" || !hasMore) return;
        fetchPage(list.cursor, PAGE_SIZE, true);
      },
      retry: () =>
        list.items.length
          ? fetchPage(list.cursor, PAGE_SIZE, true)
          : fetchPage(null, PAGE_SIZE, false),
      timeZone,
      now,
      sidebarOpen,
      setSidebarOpen,
    };
  }, [filters, list, fetchPage, timeZone, now, sidebarOpen, setSidebarOpen]);

  return <ProjectListContext value={value}>{children}</ProjectListContext>;
}

export function useProjectList() {
  const ctx = use(ProjectListContext);
  if (!ctx) throw new Error("Must be used within ProjectListProvider");
  return ctx;
}

export function getActiveFilterCount(filters: ProjectListFilters) {
  return (
    filters.statuses.length +
    (filters.updated ? 1 : 0) +
    (filters.created ? 1 : 0)
  );
}
