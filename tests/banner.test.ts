import { describe, it, expect } from "vitest";
import { createBanner } from "../src/core/banner.js";

describe("UAH Banner", () => {
  it("should display the correct version", () => {
    expect(createBanner("0.1.0"))
      .toBe("Universal Agent Harness v0.1.0");
  });
});
