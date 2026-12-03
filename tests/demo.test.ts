import { afterEach, describe, expect, it, vi } from "vitest";
import { demoCheckoutOpen } from "@/lib/demo";

describe("test checkout switch", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is open locally and on preview links", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(demoCheckoutOpen()).toBe(true);
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(demoCheckoutOpen()).toBe(true);
  });

  it("is never open on the live site", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "production");
    expect(demoCheckoutOpen()).toBe(false);
    vi.stubEnv("VERCEL_ENV", "");
    expect(demoCheckoutOpen()).toBe(false);
  });
});
