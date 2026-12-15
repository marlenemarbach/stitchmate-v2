import { relations, sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { PROJECT_STATUSES } from "./projectStatuses";

export const users = sqliteTable(
  "users",
  {
    id: text().primaryKey(),
    role: text({ enum: ["user", "guest"] })
      .default("user")
      .notNull(),
    email: text().notNull(),
    password: text().notNull(),
    createdAt: text()
      .notNull()
      .default(sql`(current_timestamp)`),
    updatedAt: text()
      .notNull()
      .default(sql`(current_timestamp)`)
      .$onUpdate(() => sql`(current_timestamp)`),
  },
  (table) => [
    uniqueIndex("users_email_unique")
      .on(table.email)
      .where(sql`role IS NOT 'guest'`),
  ],
);

export const userRelations = relations(users, ({ many }) => ({
  projects: many(projects),
}));

export const projects = sqliteTable(
  "projects",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    count: integer().notNull().default(1),
    direction: integer().notNull().default(1),
    name: text({ length: 30 }).notNull(),
    createdAt: text()
      .notNull()
      .default(sql`(current_timestamp)`),
    updatedAt: text()
      .notNull()
      .default(sql`(current_timestamp)`)
      .$onUpdate(() => sql`(current_timestamp)`),
    status: text({ enum: PROJECT_STATUSES }).notNull().default("wip"),
  },
  (table) => [index("projects_user_id_idx").on(table.userId)],
);

export const projectRelations = relations(projects, ({ one }) => ({
  subCounter: one(subCounters),
  user: one(users, {
    fields: [projects.userId],
    references: [users.id],
  }),
}));

export const subCounters = sqliteTable("sub_counters", {
  id: integer().primaryKey({ autoIncrement: true }),
  projectId: integer()
    .notNull()
    .unique()
    .references(() => projects.id, { onDelete: "cascade" }),
  interval: integer().notNull().default(2),
  createdAt: text()
    .notNull()
    .default(sql`(current_timestamp)`),
  updatedAt: text()
    .notNull()
    .default(sql`(current_timestamp)`)
    .$onUpdate(() => sql`(current_timestamp)`),
  startRow: integer().notNull().default(1),
  active: integer({ mode: "boolean" }).notNull().default(false),
});

export const subCounterRelations = relations(subCounters, ({ one }) => ({
  project: one(projects, {
    fields: [subCounters.projectId],
    references: [projects.id],
  }),
}));
