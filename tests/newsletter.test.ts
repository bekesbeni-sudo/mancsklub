import { describe, expect, it } from "vitest";
import { newsletterEmailHtml, newsletterEmailText } from "@/lib/email-template";
import { t } from "@/messages";

describe("newsletter email", () => {
  const url = "{{{RESEND_UNSUBSCRIBE_URL}}}";

  it("has the survey button and the unsubscribe link, in HTML and plain text", () => {
    const html = newsletterEmailHtml(url);
    expect(html).toContain(`href="${t.newsletter.buttonUrl}"`);
    expect(html).toContain(`href="${url}"`);
    const text = newsletterEmailText(url);
    expect(text).toContain(t.newsletter.buttonUrl);
    expect(text).toContain(url);
  });

  it("turns **stars** into bold in HTML and drops them from plain text", () => {
    expect(newsletterEmailHtml(url)).toContain("<strong");
    expect(newsletterEmailHtml(url)).not.toContain("**");
    expect(newsletterEmailText(url)).not.toContain("**");
  });

  it("uses no em dashes in the text", () => {
    expect(newsletterEmailHtml(url)).not.toContain("—");
    expect(newsletterEmailText(url)).not.toContain("—");
  });
});
