import { useState, useTransition } from "react";
import { Button } from "@stitchmate/ui/Button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@stitchmate/ui/Dialog";
import { FormError } from "@stitchmate/ui/Form";
import {
  SpinButton,
  SpinButtonDecrement,
  SpinButtonError,
  SpinButtonField,
  SpinButtonGroup,
  SpinButtonIncrement,
  SpinButtonLabel,
} from "@stitchmate/ui/SpinButton";
import { IterationCw, Loader } from "lucide-react";
import { MAX_COUNT, MIN_COUNT } from "@/features/projects/lib/projectSchema";
import { useCount } from "../contexts/CountContext";

export function CountDialog({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogClose />
          <DialogTitle>Row Count</DialogTitle>
        </DialogHeader>
        <DialogDescription className="sr-only">
          Set your current row count or reset your counter to start from the
          beginning.
        </DialogDescription>
        <CountForm onClose={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

// Its own component, so closing the dialog unmounts it and drops an unsaved value.
function CountForm({ onClose }: { onClose: () => void }) {
  const { count, setCount } = useCount();
  const [value, setValue] = useState(count.toString());
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function submitCount() {
    startTransition(async () => {
      if (await setCount(parseInt(value))) onClose();
      else setMessage("An error occured while saving your row count");
    });
  }

  return (
    <>
      <div className="grid gap-3">
        <div className="flex items-center gap-4">
          <SpinButton
            id="rowCount"
            min={MIN_COUNT}
            max={MAX_COUNT}
            value={value}
            onValueChange={setValue}
          >
            <SpinButtonGroup>
              <SpinButtonLabel className="sr-only">
                currentCount
              </SpinButtonLabel>
              <SpinButtonDecrement title="decrement current count by 1" />
              <SpinButtonField />
              <SpinButtonIncrement title="increment current count by 1" />
            </SpinButtonGroup>
            <SpinButtonError />
          </SpinButton>
          <Button
            onClick={() => setValue(MIN_COUNT.toString())}
            type="button"
            variant="ghost"
            className="w-fit p-0 text-base text-muted-foreground hover:bg-transparent hover:text-foreground/80 focus-visible:text-foreground focus-visible:ring-transparent focus-visible:outline-none active:text-foreground dark:hover:bg-transparent"
          >
            <IterationCw className="size-4" />
            set to 1
          </Button>
        </div>
      </div>

      {message && <FormError>{message}</FormError>}
      <DialogFooter className="mt-6">
        <Button
          className="ml-auto w-[4.75rem]"
          onClick={onClose}
          variant="secondary"
          disabled={pending}
        >
          cancel
        </Button>
        <Button
          disabled={pending}
          onClick={submitCount}
          className="w-[4.75rem]"
        >
          {pending ? <Loader className="animate-spin" /> : "save"}
        </Button>
      </DialogFooter>
    </>
  );
}
