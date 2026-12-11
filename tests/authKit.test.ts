import { describe, expect, it } from "vitest";
import {
  AuthSessionCache,
  MemoryAuthStorage,
  authStatePath,
  defaultVisualDiff,
  mockResponseFor,
  routeMatches,
} from "../src/authKit";

describe("AuthSessionCache", () => {
  it("saves and loads fresh state", async () => {
    const cache = new AuthSessionCache(new MemoryAuthStorage(), "auth", 1000);
    await cache.save({ cookies: [], origins: [] }, 1000);
    expect(await cache.isFresh(1500)).toBe(true);
    expect(await cache.isFresh(2500)).toBe(false);
  });

  it("builds safe auth paths", () => {
    expect(authStatePath("e2e/", "Bad User!")).toBe("e2e/Bad-User-.auth.json");
  });
});

describe("mock routes and visual config", () => {
  it("matches routes by URL and method", () => {
    const route = { pattern: "/api/me", method: "GET", response: { id: 1 } };
    expect(routeMatches(route, "https://app.test/api/me")).toBe(true);
    expect(routeMatches(route, "https://app.test/api/me", "POST")).toBe(false);
    expect(mockResponseFor([route], "https://app.test/api/me")).toEqual({ status: 200, body: { id: 1 } });
  });

  it("defaults visual diff tightly", () => {
    expect(defaultVisualDiff()).toMatchObject({ threshold: 0.2, animations: "disabled" });
  });
});
