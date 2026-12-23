import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";
import { Button } from "./Button";
import { Form, FormError, FormField } from "./Form";
import { Input } from "./Input";

/**
 * `Form` lays out its fields in a column. Wrap each label and input in a
 * `FormField`, and show a validation or server message with `FormError`.
 */
const meta = preview.meta({
  component: Form,
  args: { onSubmit: fn() },
  render: ({ onSubmit, ...args }) => (
    <Form
      {...args}
      className="w-80"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(event);
      }}
    >
      <FormField>
        <label htmlFor="name" className="text-sm font-medium">
          Name
        </label>
        <Input id="name" name="name" defaultValue="Autumn cardigan" />
      </FormField>
      <FormField>
        <label htmlFor="pattern" className="text-sm font-medium">
          Pattern
        </label>
        <Input id="pattern" name="pattern" placeholder="Pattern name" />
      </FormField>
      {args.children}
      <Button type="submit">Save</Button>
    </Form>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(args.onSubmit).toHaveBeenCalledOnce();
  },
});

export const WithError = meta.story({
  args: {
    children: <FormError>An error occurred while saving your project</FormError>,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("An error occurred while saving your project"),
    ).toBeVisible();
  },
});
