import { checkBotId } from "botid/server";

// True when Vercel BotID says the request came from a bot. Locally it always says human.
// If the check itself fails, the visitor is let through: a broken check must not lock out real people.
export async function isBot(): Promise<boolean> {
  try {
    return (await checkBotId()).isBot;
  } catch (error) {
    console.error("Bot check failed", error);
    return false;
  }
}
