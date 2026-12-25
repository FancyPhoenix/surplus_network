import { describe, expect, it } from "vitest";
import { findStep } from "./onboarding";

describe("findStep", () => {
  it("finds each role's steps", () => {
    expect(findStep("food", "1")).toMatchObject({ role: "food", number: 1 });
    expect(findStep("shop", "3")).toMatchObject({ role: "shop", number: 3 });
  });

  it.each([["food", "0"], ["food", "4"], ["food", "01"], ["shop", "x"], ["admin", "1"], ["toString", "1"]])(
    "has no /welcome/%s/%s",
    (role, step) => expect(findStep(role, step)).toBeNull(),
  );
});
