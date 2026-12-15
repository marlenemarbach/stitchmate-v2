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
import { getProjectListPage } from "../actions/projectListActions";
import {
  DEFAULT_VIEW,
  EMPTY_FILTERS,
  OPEN_LIST_PARAM,
  PROJECT_LIST_GROUPS,
  PROJECT_LIST_SORTS,
  type ProjectListCursor,
  type ProjectListFilters,
  type ProjectListPage,
  type ProjectListPageItem,
  type ProjectListView,
} from "../lib/projectList";

export const PAGE_SIZE = 30;
const SIDEBAR_KEY = "stitchmate:sidebar";
const VIEW_KEY = "stitchmate:list-view";

type StoredView = ProjectListView & { collapsed: string[] };

function readStoredView(): StoredView | null {
  try {
    const raw = localStorage.getItem(VIEW_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as Partial<StoredView>;
    return {
      sort: PROJECT_LIST_SORTS.includes(stored.sort!)
        ? stored.sort!
        : DEFAULT_VIEW.sort,
      order: stored.order === "asc" ? "asc" : "desc",
      group: PROJECT_LIST_GROUPS.includes(stored.group!)
        ? stored.group!
        : DEFAULT_VIEW.group,
      collapsed: Array.isArray(stored.collapsed)
        ? stored.collapsed.filter((c) => typeof c === "string")
        : [],
    };
  } catch {
    return null;
  }
}

// Month keys alone would be shared by "created" and "updated" groupings.
export function getCollapseKey(view: ProjectListView, group: string) {
  return view.group === "status"
    ? `status:${group}`
    : `month:${view.sort === "created" ? "created" : "updated"}:${group}`;
}

type ListState = {
  items: ProjectListPageItem[];
  cursor: ProjectListCursor | null;
  summary: Omit<ProjectListPage, "items" | "nextCursor"> | null;
  // The view the items were loaded with; until a new page arrives it differs from the selected one.
  view: ProjectListView;
  status: "idle" | "loading" | "error";
  announcement: string;
};

type ProjectListContextValue = {
  filters: ProjectListFilters;
  setQuery: (query: string) => void;
  setFilters: (patch: Partial<ProjectListFilters>) => void;
  clearFilters: () => void;
  clearAll: () => void;
  view: ProjectListView;
  setView: (patch: Partial<ProjectListView>) => void;
  isCollapsed: (group: string) => boolean;
  toggleCollapsed: (group: string) => void;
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
  const [view, setViewState] = useState(DEFAULT_VIEW);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [viewLoaded, setViewLoaded] = useState(false);
  const query = useDebounced(filters.query, 150);
  const [list, setList] = useState<ListState>({
    items: [],
    cursor: null,
    summary: null,
    view: DEFAULT_VIEW,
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
      view,
      timeZone,
    }),
    [query, filters.statuses, filters.updated, filters.created, view, timeZone],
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
              view: request.view,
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
    const stored = readStoredView();
    if (stored) {
      const { collapsed: storedCollapsed, ...storedView } = stored;
      setViewState(storedView);
      setCollapsed(new Set(storedCollapsed));
    }
    setViewLoaded(true);
  }, []);

  useEffect(() => {
    if (!viewLoaded) return;
    try {
      localStorage.setItem(
        VIEW_KEY,
        JSON.stringify({ ...view, collapsed: [...collapsed] }),
      );
    } catch {}
  }, [view, collapsed, viewLoaded]);

  // Waits for the stored view, so the first page isn't fetched twice.
  useEffect(() => {
    if (viewLoaded) fetchPage(null, PAGE_SIZE, false);
  }, [fetchPage, viewLoaded]);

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
      view,
      setView: (patch) => setViewState((v) => ({ ...v, ...patch })),
      isCollapsed: (group) => collapsed.has(getCollapseKey(list.view, group)),
      toggleCollapsed: (group) =>
        setCollapsed((current) => {
          const key = getCollapseKey(list.view, group);
          const next = new Set(current);
          if (!next.delete(key)) next.add(key);
          return next;
        }),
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
  }, [
    filters,
    view,
    collapsed,
    list,
    fetchPage,
    timeZone,
    now,
    sidebarOpen,
    setSidebarOpen,
  ]);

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
