"use client";

import {
  createContext,
  startTransition,
  use,
  useMemo,
  useOptimistic,
  useState,
} from "react";
import { toast } from "sonner";
import { MAX_COUNT, MIN_COUNT } from "@/features/projects/lib/projectSchema";
import { type Project } from "@/features/projects/types/project";
import { updateProject, updateProjectCount } from "@/features/projects/actions/projectActions";
import { type CountDirection } from "../types/counter";

type CountContextValue = {
  /** The count on screen, including rows that are still being saved. */
  count: number;
  direction: CountDirection;
  /** Counts one row in the current direction. Does nothing at the limits. */
  countRow: () => void;
  /** Saves an exact count. Resolves to whether it was saved. */
  setCount: (count: number) => Promise<boolean>;
  changeDirection: (direction: CountDirection) => void;
};

const CountContext = createContext<CountContextValue | null>(null);

function stepCount(count: number, direction: CountDirection) {
  return Math.min(Math.max(count + direction, MIN_COUNT), MAX_COUNT);
}

export function CountProvider({
  project,
  children,
}: React.PropsWithChildren<{
  project: Pick<Project, "id" | "count" | "direction">;
}>) {
  const { id: projectId } = project;
  const [count, stepOptimisticCount] = useOptimistic(project.count, stepCount);
  const [direction, setDirection] = useState(
    project.direction as CountDirection,
  );

  const value = useMemo<CountContextValue>(
    () => ({
      count,
      direction,
      countRow: () => {
        if (stepCount(count, direction) === count) return;

        startTransition(async () => {
          stepOptimisticCount(direction);
          try {
            const result = await updateProjectCount(direction, projectId);
            if (result.success) return;
            console.error("Update count failed:", result.message);
          } catch (e) {
            console.error("Update count error:", e);
          }
          // The id keeps several failed taps from stacking up.
          toast.error(
            "Your last row couldn’t be saved. Check the count before you continue.",
            { id: "count-not-saved" },
          );
        });
      },
      setCount: async (newCount) => {
        try {
          const result = await updateProject({ count: newCount }, projectId);
          return result.success;
        } catch (e) {
          console.error("Set count error:", e);
          return false;
        }
      },
      changeDirection: (newDirection) => {
        setDirection(newDirection);
        startTransition(async () => {
          try {
            await updateProject({ direction: newDirection }, projectId);
          } catch (e) {
            // Not shown and not reverted: counting still works in the chosen
            // direction, it just isn't remembered.
            console.error("Update direction error:", e);
          }
        });
      },
    }),
    [count, direction, projectId, stepOptimisticCount],
  );

  return <CountContext value={value}>{children}</CountContext>;
}

export function useCount() {
  const ctx = use(CountContext);
  if (!ctx) throw new Error("Must be used within CountProvider");
  return ctx;
}
