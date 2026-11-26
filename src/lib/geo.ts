// Map helpers, safe to use in the browser too.

export type LatLng = { lat: number; lng: number };

// Reads "47.4979, 19.0402" as copied from Google Maps (right click on a place, then click the numbers).
// Empty gives null (no location); anything else that does not read gives "invalid".
export function parseLocation(input: string): LatLng | null | "invalid" {
  const value = input.trim();
  if (!value) return null;
  // Both numbers need decimals, so a Hungarian "47,5" is not read as two numbers.
  const match = value.match(/^(-?\d{1,2}\.\d+)\s*[,;\s]\s*(-?\d{1,3}\.\d+)$/);
  if (!match) return "invalid";
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return "invalid";
  return { lat, lng };
}

export function formatLocation(lat: number | null, lng: number | null): string {
  return lat === null || lng === null ? "" : `${lat}, ${lng}`;
}

// Distance along the earth's surface in kilometres.
export function distanceKm(a: LatLng, b: LatLng): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
