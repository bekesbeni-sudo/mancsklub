import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { t } from "@/messages";

// The phone app's offline page is plain HTML, so it repeats the texts from hu.ts. Keep them in step.
describe("phone app offline page", () => {
  const html = readFileSync("mobile/www/offline.html", "utf8");

  it("uses the texts from hu.ts", () => {
    expect(html).toContain(`<h1>${t.app.offlineTitle}</h1>`);
    expect(html).toContain(`<title>${t.app.offlineTitle}</title>`);
    expect(html).toContain(t.app.offlineText);
    expect(html).toContain(`>${t.app.retry}</button>`);
  });
});
