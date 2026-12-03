"use client";

import { useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/owner-icons";
import { site } from "@/config/site";
import { t } from "@/messages";

const noop = () => () => {};

// The owner's invite link: copy it, or hand it to the phone's share sheet where there is one.
export function InviteCard({ code, signups, members }: { code: string; signups: number; members: number }) {
  const i = t.portal.owner.profile.invite;
  const url = `https://${site.domain}/?ajanlo=${code}`;
  const [copied, setCopied] = useState(false);
  // False on the server and in the first paint, so the page hydrates cleanly.
  const canShare = useSyncExternalStore(noop, () => "share" in navigator, () => false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Some browsers refuse the clipboard; the code is still on screen.
    }
  }

  return (
    <section className="mk-o-box mk-o-glass mk-o-refer" aria-labelledby="mk-o-refer-title">
      <div className="mk-o-toggle-row">
        <span className="mk-o-tile mk-o-tile--sm"><Icon name="gift" size={20} /></span>
        <span className="mk-o-row__text">
          <h2 className="mk-o-box__title" id="mk-o-refer-title">{i.title}</h2>
          <span className="mk-o-row__sub">{i.text}</span>
        </span>
      </div>
      <div className="mk-o-refer__code">
        <span className="mk-o-small">{i.code}</span>
        <b>{code}</b>
      </div>
      <div className="mk-o-refer__actions">
        <button type="button" className="mk-o-btn mk-o-btn--primary" onClick={copy}>
          <Icon name={copied ? "check" : "copy"} size={16} strokeWidth={2} />
          {copied ? i.copied : i.copy}
        </button>
        {canShare && (
          <button
            type="button"
            className="mk-o-btn mk-o-btn--glass"
            onClick={() => navigator.share({ text: i.shareText(site.name), url }).catch(() => {})}
          >
            <Icon name="share" size={16} strokeWidth={2} />
            {i.share}
          </button>
        )}
      </div>
      <p className="mk-o-small">{i.count(signups, members)}</p>
    </section>
  );
}
