import { describe, expect, it } from "vitest";
import { shouldWelcome, WELCOMED_COOKIE } from "./welcome";

const firstVisit = { pathname: "/", search: "", destination: "document", cookieNames: [] };

describe("shouldWelcome", () => {
  it("introduces the app to someone opening the home page for the first time", () => {
    expect(shouldWelcome(firstVisit)).toBe(true);
  });

  it.each([
    ["they have seen it before", { cookieNames: [WELCOMED_COOKIE] }],
    ["they are signed in", { cookieNames: ["__Secure-neon-auth.session_token"] }],
    ["they opened a shared page", { pathname: "/food/1" }],
    ["they opened a search or tab", { search: "?tab=free" }],
    ["they are moving around inside the app", { destination: "empty" }],
    ["the browser doesn't say what it is loading", { destination: null }],
  ])("doesn't interrupt when %s", (_reason, change) => {
    expect(shouldWelcome({ ...firstVisit, ...change })).toBe(false);
  });
});
