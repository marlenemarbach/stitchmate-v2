import { Toaster } from "sonner";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { Button } from "./Button";
import { customToast } from "./CustomToast";

type ToastDemoProps = Parameters<typeof customToast>[0];

/**
 * `customToast()` shows a Stitchmate-styled toast through sonner. It needs a
 * `<Toaster />` mounted once in the app. Each button in `buttons` runs its
 * `onClick` and then dismisses the toast.
 */
function ToastDemo(props: ToastDemoProps) {
  return (
    <>
      <Toaster />
      <Button variant="secondary" onClick={() => customToast(props)}>
        Show toast
      </Button>
    </>
  );
}

const meta = preview.meta({
  component: ToastDemo,
  parameters: {
    a11y: { test: "error" },
    docs: { story: { inline: false, height: "320px" } },
  },
  args: {
    id: "guestToast",
    title: "🎉 Welcome to Stitchmate!",
    description:
      "Feel free to explore. Just a heads-up: Your projects will be lost when you leave. Remember to sign up before you go to save your progress.",
    duration: Infinity,
  },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Show toast" }));
    // sonner fades the toast in from opacity 0
    await waitFor(() =>
      expect(screen.getByText(args.description)).toBeVisible(),
    );
  },
});

export const WithoutTitle = meta.story({
  args: {
    id: "savedToast",
    title: undefined,
    description: "Your row count was saved.",
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Show toast" }));
    await waitFor(() =>
      expect(screen.getByText("Your row count was saved.")).toBeVisible(),
    );
  },
});

const onUndo = fn();

export const WithActions = meta.story({
  args: {
    id: "deletedToast",
    title: "Project deleted",
    description: "“Autumn cardigan” was deleted.",
    buttons: [
      { label: "Dismiss", variant: "ghost", size: "small" },
      { label: "Undo", variant: "secondary", size: "small", onClick: onUndo },
    ],
  },
  beforeEach: () => {
    onUndo.mockClear();
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Show toast" }));
    await userEvent.click(await screen.findByRole("button", { name: "Undo" }));
    await expect(onUndo).toHaveBeenCalledOnce();
  },
});

export const DismissedByKeyboard = meta.story({
  args: {
    id: "dismissedToast",
    title: undefined,
    description: "Your changes were saved.",
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Show toast" }));
    // toasts of earlier stories can still be on screen
    const toast = (await screen.findByText(args.description)).closest("li");
    const close = within(toast!).getByRole("button", { name: "Close" });
    // Tab, not focus(), so that :focus-visible applies
    for (let i = 0; i < 5 && document.activeElement !== close; i++) {
      await userEvent.tab();
    }
    await expect(close).toHaveFocus();
    await expect(getComputedStyle(close).outlineStyle).toBe("solid");
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(toast).not.toBeInTheDocument());
  },
});
