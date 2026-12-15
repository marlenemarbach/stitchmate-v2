"use client";

import { Button } from "@stitchmate/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioIndicator,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@stitchmate/ui/DropdownMenu";
import { ArrowDownUp } from "lucide-react";
import { useProjectList } from "../contexts/ProjectListContext";
import {
  PROJECT_LIST_GROUPS,
  PROJECT_LIST_SORTS,
  type ProjectListGroup,
  type ProjectListOrder,
  type ProjectListSort,
} from "../lib/projectList";

const SORT_LABELS: Record<ProjectListSort, string> = {
  created: "Date created",
  updated: "Last updated",
  name: "Name",
};

const GROUP_LABELS: Record<ProjectListGroup, string> = {
  status: "Status",
  month: "Month",
};

function getOrderLabels(
  sort: ProjectListSort,
): Record<ProjectListOrder, string> {
  return sort === "name"
    ? { asc: "A to Z", desc: "Z to A" }
    : { desc: "Newest first", asc: "Oldest first" };
}

function Item({ value, label }: { value: string; label: string }) {
  return (
    <DropdownMenuRadioItem
      value={value}
      onSelect={(e) => e.preventDefault()}
      className="grid-cols-[1fr_1rem]"
    >
      {label}
      <DropdownMenuRadioIndicator />
    </DropdownMenuRadioItem>
  );
}

export function ProjectViewMenu() {
  const { view, setView } = useProjectList();
  const orderLabels = getOrderLabels(view.sort);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 data-[state=open]:bg-foreground/10"
          aria-label="Sort and group"
        >
          <ArrowDownUp />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="bottom" align="end" className="w-52">
        <DropdownMenuRadioGroup
          value={view.sort}
          onValueChange={(value) => {
            const sort = value as ProjectListSort;
            setView({ sort, order: sort === "name" ? "asc" : "desc" });
          }}
        >
          <DropdownMenuLabel>Sort by</DropdownMenuLabel>
          {PROJECT_LIST_SORTS.map((sort) => (
            <Item key={sort} value={sort} label={SORT_LABELS[sort]} />
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          value={view.order}
          onValueChange={(value) =>
            setView({ order: value as ProjectListOrder })
          }
        >
          <DropdownMenuLabel>Order</DropdownMenuLabel>
          {(Object.keys(orderLabels) as ProjectListOrder[]).map((order) => (
            <Item key={order} value={order} label={orderLabels[order]} />
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          value={view.group}
          onValueChange={(value) =>
            setView({ group: value as ProjectListGroup })
          }
        >
          <DropdownMenuLabel>Group by</DropdownMenuLabel>
          {PROJECT_LIST_GROUPS.map((group) => (
            <Item key={group} value={group} label={GROUP_LABELS[group]} />
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
