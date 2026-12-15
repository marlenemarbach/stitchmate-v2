import { mock } from "bun:test";

// server-only throws outside a React Server Components build.
mock.module("server-only", () => ({}));
