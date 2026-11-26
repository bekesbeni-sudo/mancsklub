import { site } from "@/config/site";
import { buildIcs, type CalendarEvent } from "./ics";

// Sent as a download: phones offer to add it to their calendar.
export function icsResponse(event: CalendarEvent, filename: string): Response {
  return new Response(buildIcs(event, site.name), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
