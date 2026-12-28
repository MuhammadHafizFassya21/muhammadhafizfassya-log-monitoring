// GPS coordinate validation — trust boundary for voluntarily submitted location data.
// Used by POST /api/location (PRD 5.4). Reject anything not a finite number in range.

export type Coordinate = { latitude: number; longitude: number; accuracy: number };

const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

export function isValidCoordinate(input: unknown): input is Coordinate {
  if (typeof input !== "object" || input === null) return false;
  const { latitude, longitude, accuracy } = input as Record<string, unknown>;
  return (
    finite(latitude) && latitude >= -90 && latitude <= 90 &&
    finite(longitude) && longitude >= -180 && longitude <= 180 &&
    finite(accuracy) && accuracy > 0
  );
}
