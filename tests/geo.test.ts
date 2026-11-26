import { describe, expect, it } from "vitest";
import { distanceKm, formatLocation, parseLocation } from "@/lib/geo";

describe("clinic location", () => {
  it("reads coordinates copied from Google Maps", () => {
    expect(parseLocation("47.49791, 19.04023")).toEqual({ lat: 47.49791, lng: 19.04023 });
    expect(parseLocation(" 47.5 19.1 ")).toEqual({ lat: 47.5, lng: 19.1 });
    expect(parseLocation("")).toBeNull();
  });

  it("refuses what is not a location", () => {
    expect(parseLocation("Budapest")).toBe("invalid");
    expect(parseLocation("47,5")).toBe("invalid");
    expect(parseLocation("95, 19")).toBe("invalid");
  });

  it("writes it back the same way", () => {
    expect(formatLocation(47.5, 19.1)).toBe("47.5, 19.1");
    expect(formatLocation(null, null)).toBe("");
  });

  it("measures distance in km", () => {
    // Deák Ferenc tér to Nyugati pályaudvar is about 1.3 km.
    expect(distanceKm({ lat: 47.4979, lng: 19.0547 }, { lat: 47.5103, lng: 19.0567 })).toBeCloseTo(1.39, 1);
  });
});
