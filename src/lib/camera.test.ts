import { describe, it, expect } from "vitest";
import { cameraErrorMessage } from "./camera";

describe("cameraErrorMessage", () => {
  it("maps known DOMException names", () => {
    expect(cameraErrorMessage("NotAllowedError")).toMatch(/ditolak/i);
    expect(cameraErrorMessage("NotFoundError")).toMatch(/tidak ada kamera/i);
    expect(cameraErrorMessage("NotReadableError")).toMatch(/dipakai/i);
    expect(cameraErrorMessage("OverconstrainedError")).toMatch(/pengaturan/i);
  });
  it("falls back for unknown names", () => {
    expect(cameraErrorMessage("WeirdError")).toBe("Tidak bisa mengakses kamera.");
    expect(cameraErrorMessage("")).toBe("Tidak bisa mengakses kamera.");
  });
});
