import { startTransition } from "react";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@stitchmate/ui/SegmentedControl";
import { Minus, Plus } from "lucide-react";
import { updateProject } from "@/features/projects";
import { useCountDirection } from "../contexts/CountDirectionContext";

type CountDirectionToggleProps = {
  projectId: number;
  onDirectionChange?: () => void;
};

export function CountDirectionToggle({
  projectId,
  onDirectionChange,
}: CountDirectionToggleProps) {
  const [direction, toggleDirection] = useCountDirection();

  function handleUpdateDirection(newDirection: string) {
    const numDirection = newDirection === "up" ? 1 : -1;

    // optimistic update via context. In this case we don't want to revert to the previous value if the operation fails.
    toggleDirection();
    startTransition(async () => {
      try {
        await updateProject({ direction: numDirection }, projectId);
      } catch (e) {
        // ignore this error since it's not critical if the newDirection isn't actually saved
        console.error("UpdateProject error:", e);
      }
    });

    onDirectionChange?.();
  }

  return (
    <SegmentedControl
      className="h-fit py-1"
      defaultValue={direction === 1 ? "up" : "down"}
      onValueChange={(value) => handleUpdateDirection(value)}
    >
      <SegmentedControlItem value="up" className="size-7">
        <Plus />
      </SegmentedControlItem>
      <SegmentedControlItem value="down" className="size-7">
        <Minus />
      </SegmentedControlItem>
    </SegmentedControl>
  );
}
