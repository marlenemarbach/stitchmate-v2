import { act, startTransition } from "react";
import { type MockInstance, afterEach, beforeEach, expect, test, vi } from "vitest";
import { type Root, createRoot } from "react-dom/client";
import { toast } from "sonner";
import type { CountDirection } from "../types/counter";

type Save = { succeed: () => void; reject: () => void; refuse: () => void };
let saves: Save[];
let savedCount: number;

const updateProjectCount = vi.fn(
  (direction: CountDirection) =>
    new Promise((resolve, reject) => {
      saves.push({
        succeed: () => {
          savedCount += direction;
          // In a transition, like Next applies the data an action sends back.
          startTransition(renderPage);
          resolve({ success: true });
        },
        reject: () => reject(new Error("offline")),
        refuse: () => resolve({ success: false, message: "refused" }),
      });
    }),
);
const updateProject = vi.fn(async (data: { count?: number }) => ({
  success: data.count !== 150,
}));

// Replaces only the server actions; the limits stay the real ones.
vi.doMock("@/features/projects/actions/projectActions", () => ({
  updateProject,
  updateProjectCount,
  updateSubCounter: vi.fn(),
  createProject: vi.fn(),
  deleteProject: vi.fn(),
}));

const { CountProvider, useCount } = await import("./CountContext");

// Not Testing Library: it loads the other React version in this monorepo.
let root: Root;
let container: HTMLElement;
let initialDirection: CountDirection;

function Screen() {
  const { count, countRow, changeDirection } = useCount();
  return (
    <>
      <button id="tap" onClick={countRow}>
        {count}
      </button>
      <button id="down" onClick={() => changeDirection(-1)} />
      <SetCount value={12} />
      <SetCount value={150} />
    </>
  );
}

function SetCount({ value }: { value: number }) {
  const { setCount } = useCount();
  return (
    <button
      id={`set-${value}`}
      onClick={async (e) => {
        const button = e.currentTarget;
        button.textContent = String(await setCount(value));
      }}
    />
  );
}

function renderPage() {
  root.render(
    <CountProvider
      project={{ id: 7, count: savedCount, direction: initialDirection }}
    >
      <Screen />
    </CountProvider>,
  );
}

async function open(count: number, direction: CountDirection = 1) {
  savedCount = count;
  initialDirection = direction;
  await act(async () => renderPage());
}

const button = (id: string) => container.querySelector<HTMLElement>(`#${id}`)!;
const click = (id: string) => act(async () => button(id).click());
const shown = () => Number(button("tap").textContent);

let toastError: MockInstance<typeof toast.error>;

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  container = document.body.appendChild(document.createElement("div"));
  root = createRoot(container);
  saves = [];
  updateProjectCount.mockClear();
  updateProject.mockClear();
  toastError = vi.spyOn(toast, "error").mockImplementation(() => "");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(async () => {
  // React holds back every later transition while one is still pending.
  await act(async () => saves.forEach((save) => save.succeed()));
  await act(async () => root.unmount());
  container.remove();
  vi.restoreAllMocks();
});

test.each([
  { count: 99, direction: 1 },
  { count: 1, direction: -1 },
] as const)(
  "a tap at $count in direction $direction changes and saves nothing",
  async ({ count, direction }) => {
    await open(count, direction);
    await click("tap");
    expect(shown()).toBe(count);
    expect(updateProjectCount).not.toHaveBeenCalled();
  },
);

test("quick taps show at once and stop at the limit", async () => {
  await open(97);
  await click("tap");
  await click("tap");
  await click("tap");
  expect(shown()).toBe(99);
  expect(updateProjectCount.mock.calls).toEqual([
    [1, 7],
    [1, 7],
  ] as never);
});

test.each(["reject", "refuse"] as const)(
  "goes back to the saved count when one of several taps fails (%s)",
  async (failure) => {
    await open(5);
    await click("tap");
    await click("tap");
    await click("tap");
    expect(shown()).toBe(8);

    await act(async () => {
      saves[0].succeed();
      saves[1][failure]();
      saves[2].succeed();
    });

    expect(shown()).toBe(7);
    expect(toastError).toHaveBeenCalledTimes(1);
  },
);

test("counts in the direction that was just chosen", async () => {
  await open(5);
  await click("down");
  await click("tap");
  expect(shown()).toBe(4);
  expect(updateProject).toHaveBeenCalledWith({ direction: -1 } as never, 7);
});

test("setCount reports whether the count was saved", async () => {
  await open(5);
  await click("set-12");
  await click("set-150");
  expect(button("set-12").textContent).toBe("true");
  expect(button("set-150").textContent).toBe("false");
});
