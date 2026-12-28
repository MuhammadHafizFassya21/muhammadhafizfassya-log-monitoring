import { describe, it, expect } from "vitest";
import { isValidCoordinate } from "./coordinates";

describe("isValidCoordinate", () => {
  it("accepts valid coordinates", () => {
    expect(isValidCoordinate({ latitude: -6.9533, longitude: 107.6372, accuracy: 15 })).toBe(true);
    expect(isValidCoordinate({ latitude: 0, longitude: 0, accuracy: 1 })).toBe(true);
    expect(isValidCoordinate({ latitude: 90, longitude: 180, accuracy: 9999 })).toBe(true);
  });

  it("rejects out-of-range values", () => {
    expect(isValidCoordinate({ latitude: 91, longitude: 0, accuracy: 10 })).toBe(false);
    expect(isValidCoordinate({ latitude: 0, longitude: 181, accuracy: 10 })).toBe(false);
    expect(isValidCoordinate({ latitude: 0, longitude: 0, accuracy: 0 })).toBe(false);
    expect(isValidCoordinate({ latitude: 0, longitude: 0, accuracy: -5 })).toBe(false);
  });

  it("rejects non-finite and wrong types", () => {
    expect(isValidCoordinate({ latitude: NaN, longitude: 0, accuracy: 10 })).toBe(false);
    expect(isValidCoordinate({ latitude: Infinity, longitude: 0, accuracy: 10 })).toBe(false);
    expect(isValidCoordinate({ latitude: "0", longitude: 0, accuracy: 10 })).toBe(false);
    expect(isValidCoordinate({ longitude: 0, accuracy: 10 })).toBe(false);
    expect(isValidCoordinate(null)).toBe(false);
    expect(isValidCoordinate("nope")).toBe(false);
  });
});
