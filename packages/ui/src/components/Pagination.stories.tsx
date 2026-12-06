import { ChevronLeft, ChevronRight } from "lucide-react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { Button } from "./Button";
import { Pagination, PaginationItem } from "./Pagination";

function pageItems(currentPage: number, pageCount: number) {
  return (
    <>
      <PaginationItem>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Previous page"
          disabled={currentPage <= 1}
        >
          <ChevronLeft />
        </Button>
      </PaginationItem>
      <PaginationItem>
        <span>{`${currentPage} of ${pageCount}`}</span>
      </PaginationItem>
      <PaginationItem>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Next page"
          disabled={currentPage >= pageCount}
        >
          <ChevronRight />
        </Button>
      </PaginationItem>
    </>
  );
}

/**
 * Page navigation for a list. Pass `PaginationItem`s as children; on `sm`
 * screens and up the bar sticks to the bottom of the viewport.
 */
const meta = preview.meta({
  component: Pagination,
  parameters: { layout: "fullscreen" },
  argTypes: { children: { control: false } },
});

export const MiddlePage = meta.story({
  args: { children: pageItems(2, 5) },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("navigation", { name: "pagination" }),
    ).toBeVisible();
    await expect(canvas.getByText("2 of 5")).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Previous page" }),
    ).toBeEnabled();
    await expect(canvas.getByRole("button", { name: "Next page" })).toBeEnabled();
  },
});

export const FirstPage = meta.story({
  args: { children: pageItems(1, 5) },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Previous page" }),
    ).toBeDisabled();
  },
});

export const LastPage = meta.story({
  args: { children: pageItems(5, 5) },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Next page" }),
    ).toBeDisabled();
  },
});
