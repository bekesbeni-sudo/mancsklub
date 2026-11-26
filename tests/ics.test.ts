import { describe, expect, it } from "vitest";
import { buildIcs } from "@/lib/ics";

const now = new Date("2026-11-23T10:00:00Z");

describe("calendar file", () => {
  it("makes an all-day event with a reminder at 9:00", () => {
    const ics = buildIcs({ uid: "a@b", date: "2026-11-30", title: "Oltás", remindDaysBefore: 7 }, "Teszt", now);
    expect(ics).toContain("DTSTART;VALUE=DATE:20261130\r\n");
    expect(ics).toContain("DTEND;VALUE=DATE:20261201\r\n");
    expect(ics).toContain("DTSTAMP:20261123T100000Z\r\n");
    expect(ics).toContain("TRIGGER:-P6DT15H\r\n");
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });

  it("rolls over the end of the year and leaves the reminder out when not asked", () => {
    const ics = buildIcs({ uid: "a@b", date: "2026-12-31", title: "X" }, "Teszt", now);
    expect(ics).toContain("DTEND;VALUE=DATE:20270101");
    expect(ics).not.toContain("VALARM");
  });

  it("escapes commas, semicolons and new lines", () => {
    const ics = buildIcs({ uid: "a@b", date: "2026-11-30", title: "Veszettség, kombinált; oltás", description: "egy\nkettő" }, "Teszt", now);
    expect(ics).toContain("SUMMARY:Veszettség\\, kombinált\; oltás");
    expect(ics).toContain("DESCRIPTION:egy\\nkettő");
  });

  it("folds long lines at 75 bytes without breaking accented letters", () => {
    const ics = buildIcs({ uid: "a@b", date: "2026-11-30", title: "ő".repeat(60) }, "Teszt", now);
    for (const line of ics.split("\r\n")) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
    expect(ics.replace(/\r\n /g, "")).toContain(`SUMMARY:${"ő".repeat(60)}`);
  });

  it("refuses a malformed date", () => {
    expect(() => buildIcs({ uid: "a@b", date: "2026-11-3", title: "X" }, "Teszt", now)).toThrow();
  });
});
