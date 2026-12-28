import { describe, it, expect } from "vitest";
import { parseUserAgent } from "./ua";

describe("parseUserAgent", () => {
  it("desktop Chrome on Windows", () => {
    expect(parseUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"
    )).toEqual({ deviceType: "desktop", browser: "Chrome", os: "Windows" });
  });

  it("Android phone Chrome", () => {
    expect(parseUserAgent(
      "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36"
    )).toEqual({ deviceType: "mobile", browser: "Chrome", os: "Android" });
  });

  it("iPhone Safari", () => {
    expect(parseUserAgent(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
    )).toEqual({ deviceType: "mobile", browser: "Safari", os: "iOS" });
  });

  it("iPad is tablet", () => {
    expect(parseUserAgent(
      "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/604.1"
    ).deviceType).toBe("tablet");
  });

  it("Edge beats Chrome", () => {
    expect(parseUserAgent(
      "Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/120.0 Safari/537.36 Edg/120.0"
    ).browser).toBe("Edge");
  });

  it("empty/unknown UA", () => {
    expect(parseUserAgent("")).toEqual({ deviceType: "desktop", browser: "Unknown", os: "Unknown" });
    expect(parseUserAgent(null).os).toBe("Unknown");
  });
});
