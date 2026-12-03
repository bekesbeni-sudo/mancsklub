"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/owner-icons";
import { t } from "@/messages";

type Perk = (typeof t.portal.owner.demo.perks)[number];

// "[Partner tápbolt]" to "PT": shown until the partner's logo file is in place.
const initials = (name: string) =>
  name.replace(/[[\]]/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

function Logo({ perk }: { perk: Perk }) {
  const p = t.portal.owner.perks;
  return perk.logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="mk-o-logo" src={perk.logo} alt={p.logo(perk.partner)} />
  ) : (
    <span className="mk-o-logo mk-o-logo--initials" style={{ background: perk.color }} aria-hidden="true">{initials(perk.partner)}</span>
  );
}

// Member perks with placeholder partners. The filter and the code reveal work; the codes are not real yet.
export function PerksView() {
  const p = t.portal.owner.perks;
  const d = t.portal.owner.demo;
  const [category, setCategory] = useState(d.perkCategories[0]);
  const [open, setOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const all = category === d.perkCategories[0];
  const clinics = d.perkCategories[1];
  const perks = d.perks.filter((perk) => all || perk.category === category);
  const count = (name: string) => (name === d.perkCategories[0] ? d.perks.length + 1 : name === clinics ? 1 : d.perks.filter((perk) => perk.category === name).length);

  async function copy(perk: Perk) {
    if (!perk.code) return;
    try {
      await navigator.clipboard.writeText(perk.code);
      setCopied(perk.id);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // Copying can be blocked; the code is on screen to type in.
    }
  }

  return (
    <>
      {/* Plain text until chosen, then a soft pill; the number says how many offers each holds */}
      <div className="mk-o-chipseg" role="group" aria-label={p.categories}>
        {d.perkCategories.map((name) => (
          <button key={name} type="button" aria-pressed={name === category} onClick={() => setCategory(name)} className="mk-o-chipseg__btn">
            {name}
            <span className="mk-o-chipseg__n">{count(name)}</span>
          </button>
        ))}
      </div>

      {(all || category === clinics) && (
        <section className="mk-o-feature mk-o-acc">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="mk-o-feature__img" src="/mascots/nozi-sit.webp" alt="" />
          <span className="mk-o-label" style={{ color: "rgba(255,255,255,.7)" }}>{d.featured.eyebrow}</span>
          <h2 className="mk-o-feature__title"><span className="mk-o-feature__value">{d.featured.value}</span> {d.featured.title}</h2>
          <p>{d.featured.text}</p>
          <Link href="/gazdi/rendelok" className="mk-o-btn mk-o-btn--primary">
            <Icon name="pin" size={18} />
            {d.featured.link}
          </Link>
        </section>
      )}

      {perks.length > 0 ? (
        <ul className="mk-o-offers">
          {perks.map((perk) => {
            const shown = open === perk.id;
            return (
              <li key={perk.id} className="mk-o-offer mk-o-glass">
                {/* Logo, partner and a short discount ("-15%") on one line; a worded deal goes below */}
                <div className="mk-o-offer__top">
                  <Logo perk={perk} />
                  <span className="mk-o-offer__partner">
                    <b>{perk.partner}</b>
                    <span>{perk.category}, {p.where[perk.where].toLowerCase()}</span>
                  </span>
                  {perk.value.length <= 6 && <span className="mk-o-offer__value">{perk.value}</span>}
                </div>
                <div className="mk-o-offer__deal">
                  {perk.value.length > 6 && <span className="mk-o-offer__value is-long">{perk.value}</span>}
                  <span className="mk-o-offer__title">{perk.title}</span>
                  {perk.valid && <span className="mk-o-small">{p.validUntil(perk.valid)}</span>}
                </div>
                {perk.action === "soon" ? (
                  <span className="mk-o-btn mk-o-btn--glass mk-o-btn--block" aria-disabled="true">{t.portal.owner.soon}</span>
                ) : shown && perk.code ? (
                  <div className="mk-o-code">
                    <span className="mk-o-code__label">{p.codeLabel}</span>
                    <span className="mk-o-code__value">{perk.code}</span>
                    <button type="button" className="mk-o-btn mk-o-btn--primary" onClick={() => copy(perk)} aria-live="polite">
                      <Icon name={copied === perk.id ? "check" : "copy"} size={16} strokeWidth={2} />
                      {copied === perk.id ? p.copied : p.copy}
                    </button>
                    <button type="button" className="mk-o-code__hide" onClick={() => setOpen(null)}>{p.hideCode}</button>
                  </div>
                ) : (
                  <button type="button" className="mk-o-btn mk-o-btn--primary mk-o-btn--block" onClick={() => setOpen(perk.id)}>{p.showCode}</button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        category !== clinics && <p className="mk-o-empty mk-o-glass">{p.none}</p>
      )}

      <section className="mk-o-howbox">
        <h2 className="mk-o-sectitle">{p.how}</h2>
        <ol className="mk-o-how mk-o-glass">
          {p.steps.map((step, i) => (
            <li key={step}><span className="mk-o-how__n">{i + 1}</span>{step}</li>
          ))}
        </ol>
      </section>

      {all && (
        <Link href="/gazdi/profil" className="mk-o-invite mk-o-glass">
          <span className="mk-o-tile"><Icon name="gift" size={20} /></span>
          <span className="mk-o-row__text">
            <span className="mk-o-row__title">{d.invite.title}</span>
            <span className="mk-o-row__sub">{d.invite.text}</span>
          </span>
          <Icon name="chevron" size={18} />
        </Link>
      )}
    </>
  );
}
