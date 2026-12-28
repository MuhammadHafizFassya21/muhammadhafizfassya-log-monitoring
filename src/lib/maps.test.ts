import { describe, it, expect } from "vitest";
import { googleMapsUrl } from "./maps";

describe("googleMapsUrl", () => {
  it("builds a q= link from coordinates", () => {
    expect(googleMapsUrl(-6.9533, 107.6372)).toBe("https://www.google.com/maps?q=-6.9533,107.6372");
    expect(googleMapsUrl(0, 0)).toBe("https://www.google.com/maps?q=0,0");
  });
});
