import { describe, it, expect } from "vitest";
import { validateCapturedAt } from "./timestamp";

const NOW = Date.parse("2026-06-15T12:00:00.000Z");

describe("validateCapturedAt", () => {
  it("returns null for undefined", () => {
    expect(validateCapturedAt(undefined, NOW)).toBeNull();
  });
  it("returns null for unparseable input", () => {
    expect(validateCapturedAt("yesterday", NOW)).toBeNull();
  });
  it("accepts a recent timestamp and normalizes to ISO", () => {
    expect(validateCapturedAt("2026-06-15T11:59:30.000Z", NOW)).toBe("2026-06-15T11:59:30.000Z");
  });
  it("rejects far-future timestamps", () => {
    expect(validateCapturedAt("2026-06-15T12:10:00.000Z", NOW)).toBeNull();
  });
  it("rejects timestamps older than 24h", () => {
    expect(validateCapturedAt("2026-06-13T12:00:00.000Z", NOW)).toBeNull();
  });
});
