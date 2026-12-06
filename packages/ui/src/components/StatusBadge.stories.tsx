import preview from "../../.storybook/preview";
import { type ProjectStatus, StatusBadge } from "./StatusBadge";

const statuses: ProjectStatus[] = ["planned", "wip", "completed", "frogged"];

const meta = preview.meta({
  component: StatusBadge,
  args: { status: "wip" },
  argTypes: {
    status: { control: "inline-radio", options: statuses },
  },
});

export const Planned = meta.story({ args: { status: "planned" } });
export const Wip = meta.story({ args: { status: "wip" }, name: "WIP" });
export const Completed = meta.story({ args: { status: "completed" } });
export const Frogged = meta.story({ args: { status: "frogged" } });

export const AllStatuses = meta.story({
  render: (args) => (
    <ul className="grid gap-2 text-sm">
      {statuses.map((status) => (
        <li key={status} className="flex items-center gap-2">
          <StatusBadge {...args} status={status} />
          {status}
        </li>
      ))}
    </ul>
  ),
});
