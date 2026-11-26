import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/owner-icons";
import { CalendarLink } from "@/components/owner-ui";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatDateText, formatFt } from "@/lib/format";
import { getEntitlements, lookupMember } from "@/lib/ledger";
import { ownerDiscountVisits, ownerMembership, ownerVisits } from "@/lib/owner";
import { t } from "@/messages";

export const instant = false;

export default async function OwnerMembershipPage({ params }: PageProps<"/gazdi/tagsag/[id]">) {
  await connection();
  const owner = await requireOwner();
  const { id } = await params;
  const db = await getDb();
  const membership = await ownerMembership(db, owner.id, id);
  if (!membership) notFound();
  const [status, entitlements, visits, discounts] = await Promise.all([
    lookupMember(db, membership.member_code),
    getEntitlements(db, id),
    ownerVisits(db, id),
    ownerDiscountVisits(db, id),
  ]);
  const m = t.portal.owner.membership;
  const saved = discounts.reduce((sum, d) => sum + d.discount_ft, 0);
  return (
    <>
      <div className="mk-o-titlebar">
        <Link href="/gazdi/profil" className="mk-o-icon-btn mk-o-btn--glass" aria-label={t.portal.owner.back}>
          <Icon name="back" size={20} strokeWidth={2.2} />
        </Link>
        <h1 className="mk-o-titlebar__title">{membership.pet_name}</h1>
        <span />
      </div>

      <section className="mk-o-member mk-o-acc" aria-label={m.title}>
        <div>
          <span className="mk-o-member__tier">{membership.package_name}</span>
          <span className="mk-o-member__code">{membership.member_code}</span>
          {status?.isValidToday ? (
            <span className="mk-o-member__valid">
              {m.valid} {formatDateText(membership.last_day)}
              <CalendarLink href={`/gazdi/naptar/tagsag/${membership.id}`} what={t.portal.owner.calendar.membershipButton} />
            </span>
          ) : (
            <span className="mk-o-member__valid" role="alert">{t.portal.owner.card.notValid}</span>
          )}
        </div>
        <Link href={`/gazdi/tagsag/${membership.id}/kartya`} className="mk-o-btn">
          <Icon name="qr" size={18} strokeWidth={2} />
          {t.portal.owner.home.card}
        </Link>
      </section>

      <h2 className="mk-o-h2">{m.left}</h2>
      <ul className="mk-o-ent">
        {entitlements.map((item) => {
          const isMoney = item.allowanceLeftFt !== null;
          const amount = isMoney ? item.allowanceLeftFt! : item.quantityLeft!;
          return (
            <li key={item.serviceCode} className={`mk-o-glass${amount <= 0 ? " is-used" : ""}`}>
              <span>{item.serviceName}</span>
              <span className="mk-o-ent__left">
                {amount <= 0 ? m.none : isMoney ? formatFt(amount) : `${amount} ${m.pieces}`}
              </span>
            </li>
          );
        })}
      </ul>

      <h2 className="mk-o-h2">{m.visits}</h2>
      {visits.length === 0 ? (
        <p className="mk-o-none">{m.noVisits}</p>
      ) : (
        <ul className="mk-o-rows mk-o-glass">
          {visits.map((v) => (
            <li key={v.id}>
              <div>
                <b>{v.service_name}</b>
                <span>{formatDateText(v.service_date)} · {v.clinic_name}</span>
              </div>
              {v.allowance_used_ft > 0 && <span className="mk-o-rows__amount">{m.fromAllowance(formatFt(v.allowance_used_ft))}</span>}
            </li>
          ))}
        </ul>
      )}

      <h2 className="mk-o-h2">{m.discounts}</h2>
      <p className="mk-o-small">{m.discountsHint}</p>
      {discounts.length === 0 ? (
        <p className="mk-o-none">{m.noDiscounts}</p>
      ) : (
        <>
          <p className="mk-o-saved">{m.saved(formatFt(saved))}</p>
          <ul className="mk-o-rows mk-o-glass">
            {discounts.map((d) => (
              <li key={d.id}>
                <div>
                  <b>{d.clinic_name}</b>
                  <span>{formatDateText(d.visit_date)} · {m.amount} {formatFt(d.amount_ft)}</span>
                </div>
                <div className="mk-o-rows__end">
                  <span className="mk-o-rows__amount">{m.paidAmount(formatFt(d.amount_ft - d.discount_ft))}</span>
                  <span className="mk-o-chip mk-o-chip--ok">−{formatFt(d.discount_ft)}</span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
