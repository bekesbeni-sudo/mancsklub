import { initBotId } from "botid/client/core";
import { botProtectedPages } from "@/config/bot-protection";

// Vercel BotID: an invisible bot check on the public forms. Skipped in development.
initBotId({ protect: botProtectedPages.map((path) => ({ path, method: "POST" })) });
