// A calendar file (.ics) with one all-day event, for the "Naptárba" buttons.
// Phones open it in their own calendar app. Nothing is stored or sent anywhere.

export type CalendarEvent = {
  uid: string;
  /** The day, as "2026-11-24". */
  date: string;
  title: string;
  description?: string;
  /** Remind this many days before, at 9:00. Leave out for no reminder. */
  remindDaysBefore?: number;
};

const escape = (text: string) => text.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

// Lines longer than 75 bytes are folded, without cutting a multi-byte letter (á, ő) in half.
function fold(line: string): string {
  const parts: string[] = [];
  let current = "";
  let bytes = 0;
  for (const char of line) {
    const size = Buffer.byteLength(char);
    const limit = parts.length === 0 ? 75 : 74;
    if (bytes + size > limit) {
      parts.push(current);
      current = "";
      bytes = 0;
    }
    current += char;
    bytes += size;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

const compact = (date: string) => date.replaceAll("-", "");

function nextDay(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function buildIcs(event: CalendarEvent, product: string, now = new Date()): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(event.date)) throw new Error("bad date");
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${escape(product)}//HU`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(event.date)}`,
    `DTEND;VALUE=DATE:${compact(nextDay(event.date))}`,
    `SUMMARY:${escape(event.title)}`,
    ...(event.description ? [`DESCRIPTION:${escape(event.description)}`] : []),
    "TRANSP:TRANSPARENT",
  ];
  if (event.remindDaysBefore !== undefined) {
    // An all-day event starts at midnight: 15 hours before that is 9:00 the day before.
    const days = Math.max(event.remindDaysBefore - 1, 0);
    lines.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${escape(event.title)}`, `TRIGGER:-P${days}DT15H`, "END:VALARM");
  }
  lines.push("END:VEVENT", "END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
