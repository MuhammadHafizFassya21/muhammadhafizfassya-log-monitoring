import { describe, it, expect } from "vitest";
import { isPublicIp } from "./ipinfo";

describe("isPublicIp", () => {
  it("accepts public IPs", () => {
    expect(isPublicIp("8.8.8.8")).toBe(true);
    expect(isPublicIp("103.10.20.30")).toBe(true);
  });
  it("rejects private / loopback / link-local / empty", () => {
    expect(isPublicIp("10.0.0.5")).toBe(false);
    expect(isPublicIp("192.168.1.1")).toBe(false);
    expect(isPublicIp("172.16.0.1")).toBe(false);
    expect(isPublicIp("172.32.0.1")).toBe(true); // outside 16-31 range
    expect(isPublicIp("127.0.0.1")).toBe(false);
    expect(isPublicIp("169.254.1.1")).toBe(false);
    expect(isPublicIp("::1")).toBe(false);
    expect(isPublicIp(null)).toBe(false);
    expect(isPublicIp("")).toBe(false);
  });
});
