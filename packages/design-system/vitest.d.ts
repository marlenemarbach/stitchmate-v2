import type { TestingLibraryMatchers } from "@testing-library/jest-dom/matchers";

// jest-dom's own vitest types augment "vitest", but Vitest 5 declares Assertion in "@vitest/expect".
declare module "@vitest/expect" {
  interface Assertion<T = any> extends TestingLibraryMatchers<any, T> {}
}
