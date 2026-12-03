"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/owner-icons";
import { formatFt } from "@/lib/format";
import type { Package } from "@/lib/queries";
import { t } from "@/messages";

type Species = "dog" | "cat";

// Pick a package and see the choice. A pet without a membership goes on to the summary and the test
// payment where that is open (checkoutFor). Switching an active membership is not open: its rules are not decided.
export function PackagePicker({
  packages,
  species,
  current,
  familyPercent,
  extraPet,
  checkoutFor,
}: {
  packages: Package[];
  species: Species;
  current: string | null;
  familyPercent: number;
  extraPet: boolean;
  checkoutFor: string | null;
}) {
  const p = t.portal.owner.packages;
  const [kind, setKind] = useState<Species>(species);
  const [chosen, setChosen] = useState(current ?? packages[0]?.code);
  const selected = packages.find((pkg) => pkg.code === chosen) ?? packages[0];
  // The same rounding as when the membership is created (createMembership).
  const familyFee = (fee: number) => Math.round(fee * (1 - familyPercent / 100));
  const showFamily = extraPet && familyPercent > 0;

  return (
    <>
      <div className="mk-o-seg mk-o-glass" role="group" aria-label={p.species}>
        {(["dog", "cat"] as const).map((value) => (
          <button key={value} type="button" aria-pressed={value === kind} onClick={() => setKind(value)}>
            {t.portal.species[value]}
          </button>
        ))}
      </div>

      {familyPercent > 0 && <p className="mk-o-note mk-o-note--plain">{p.family(familyPercent)}</p>}

      <div className="mk-o-plans">
        {packages.map((pkg) => {
          const on = pkg.code === selected?.code;
          const items = pkg.items.filter((item) => item.species === null || item.species === kind).map((item) => item.name);
          return (
            <button key={pkg.code} type="button" className="mk-o-plan mk-o-glass" aria-pressed={on} onClick={() => setChosen(pkg.code)}>
              <span className="mk-o-plan__radio" aria-hidden="true">{on && <Icon name="check" size={14} strokeWidth={3} />}</span>
              <span className="mk-o-plan__body">
                <span className="mk-o-plan__top">
                  <span className="mk-o-plan__name">{pkg.name}</span>
                  <span className="mk-o-plan__price">{formatFt(pkg.monthlyFeeFt)}<small>{p.perMonth}</small></span>
                </span>
                {showFamily && pkg.code !== current && (
                  <span className="mk-o-plan__family">{p.familyPrice(`${formatFt(familyFee(pkg.monthlyFeeFt))}${p.perMonth}`)}</span>
                )}
                <span className="mk-o-plan__items">{items.join(", ")}</span>
                {pkg.code === current && <span className="mk-o-chip mk-o-chip--tan" style={{ alignSelf: "flex-start" }}>{p.current}</span>}
              </span>
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="mk-o-choice mk-o-glass">
          <div>
            <span className="mk-o-small">{p.selected}</span>
            <span className="mk-o-choice__name">{selected.name} · {formatFt(selected.monthlyFeeFt)}{p.perMonth}</span>
          </div>
          {checkoutFor ? (
            <Link
              href={`/gazdi/csomagok/fizetes?kedvenc=${encodeURIComponent(checkoutFor)}&csomag=${encodeURIComponent(selected.code)}`}
              className="mk-o-btn mk-o-btn--primary mk-o-btn--lg mk-o-btn--block"
            >
              {p.next}
              <Icon name="chevron" size={18} strokeWidth={2} />
            </Link>
          ) : (
            <>
              <button type="button" className="mk-o-btn mk-o-btn--primary mk-o-btn--lg mk-o-btn--block" disabled aria-describedby="mk-o-switch-soon">
                {p.next}
                <Icon name="chevron" size={18} strokeWidth={2} />
              </button>
              <p id="mk-o-switch-soon" className="mk-o-small">{p.nextSoon}</p>
            </>
          )}
        </div>
      )}
    </>
  );
}
