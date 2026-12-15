import { mock } from "bun:test";
import { GlobalRegistrator } from "@happy-dom/global-registrator";

GlobalRegistrator.register();

// `server-only` throws outside a React Server Components build, so every test
// that imports server code would fail at import time.
mock.module("server-only", () => ({}));
