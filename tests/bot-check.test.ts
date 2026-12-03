import { beforeEach, describe, expect, it, vi } from "vitest";

const checkBotId = vi.fn();
vi.mock("botid/server", () => ({ checkBotId: () => checkBotId() }));

const { isBot } = await import("@/lib/bot-check");

describe("bot check", () => {
  beforeEach(() => {
    checkBotId.mockReset();
  });

  it("follows the BotID verdict", async () => {
    checkBotId.mockResolvedValue({ isBot: true });
    expect(await isBot()).toBe(true);
    checkBotId.mockResolvedValue({ isBot: false });
    expect(await isBot()).toBe(false);
  });

  it("lets the visitor through when the check itself fails", async () => {
    checkBotId.mockImplementation(async () => {
      throw new Error("down");
    });
    expect(await isBot()).toBe(false);
  });

  it("is told human in development", async () => {
    const real = await vi.importActual<typeof import("botid/server")>("botid/server");
    expect((await real.checkBotId()).isBot).toBe(false);
  });
});
