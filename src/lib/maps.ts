// Google Maps link from voluntarily shared coordinates (PRD 5.5).
// Coordinates must already be validated (isValidCoordinate) before display.
export function googleMapsUrl(latitude: number, longitude: number): string {
  return `https://www.google.com/maps?q=${latitude},${longitude}`;
}
