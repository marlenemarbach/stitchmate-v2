import {
  SegmentedControl,
  SegmentedControlItem,
} from "@stitchmate/ui/SegmentedControl";
import { Minus, Plus } from "lucide-react";
import { useCount } from "../contexts/CountContext";

type CountDirectionToggleProps = {
  onDirectionChange?: () => void;
};

export function CountDirectionToggle({
  onDirectionChange,
}: CountDirectionToggleProps) {
  const { direction, changeDirection } = useCount();

  return (
    <SegmentedControl
      className="h-fit py-1"
      defaultValue={direction === 1 ? "up" : "down"}
      onValueChange={(value) => {
        changeDirection(value === "up" ? 1 : -1);
        onDirectionChange?.();
      }}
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
