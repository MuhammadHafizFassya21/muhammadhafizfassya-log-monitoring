import { describe, it, expect } from "vitest";
import { isUuid } from "./uuid";
import { isActivityEvent } from "@/lib/activity-events";

describe("isUuid", () => {
  it("accepts valid UUIDs", () => {
    expect(isUuid("00000000-0000-0000-0000-000000000001")).toBe(true);
    expect(isUuid("A1B2C3D4-E5F6-7890-ABCD-EF1234567890")).toBe(true);
  });
  it("rejects invalid", () => {
    expect(isUuid("not-a-uuid")).toBe(false);
    expect(isUuid("00000000-0000-0000-0000-00000000000")).toBe(false);
    expect(isUuid("")).toBe(false);
  });
});

describe("isActivityEvent", () => {
  it("accepts known events", () => {
    expect(isActivityEvent("VISIT_OPENED")).toBe(true);
    expect(isActivityEvent("CONSENT_DECLINED")).toBe(true);
  });
  it("rejects unknown", () => {
    expect(isActivityEvent("DROP_TABLE")).toBe(false);
    expect(isActivityEvent("visit_opened")).toBe(false);
  });
});
