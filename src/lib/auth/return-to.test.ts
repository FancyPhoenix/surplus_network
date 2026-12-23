import { describe, expect, it } from "vitest";
import { safeReturnPath } from "./return-to";

describe("safeReturnPath", () => {
  it("keeps paths inside the app, with their query and hash", () => {
    expect(safeReturnPath("/admin")).toBe("/admin");
    expect(safeReturnPath("/admin/reports?x=1#top")).toBe("/admin/reports?x=1#top");
    expect(safeReturnPath("/shops/abc")).toBe("/shops/abc");
  });

  it.each([
    ["another site", "https://evil.com"],
    ["a protocol-relative link", "//evil.com"],
    ["a backslash trick", "/\\evil.com"],
    ["a javascript: link", "javascript:alert(1)"],
    ["a relative path", "admin"],
    ["a control character", "/admin\n"],
    ["a sign-in page (loop)", "/sign-in"],
    ["the seller sign-in page", "/seller/sign-in?next=/x"],
    ["an API route", "/api/admin/admins"],
    ["an empty value", ""],
    ["a very long value", "/" + "a".repeat(600)],
  ])("rejects %s", (_label, value) => {
    expect(safeReturnPath(value)).toBeNull();
  });

  it("rejects missing values", () => {
    expect(safeReturnPath(null)).toBeNull();
    expect(safeReturnPath(undefined)).toBeNull();
  });
});
