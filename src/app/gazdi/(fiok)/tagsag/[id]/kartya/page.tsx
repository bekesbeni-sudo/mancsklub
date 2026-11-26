import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { Icon } from "@/components/owner-icons";
import { PetAvatar, petQuery } from "@/components/owner-ui";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { lookupMember } from "@/lib/ledger";
import { ownerMembership, ownerPets } from "@/lib/owner";
import { t } from "@/messages";

export const instant = false;

// The membership card on its own screen, to show at the clinic's desk. No tab bar here (mk-o-full).
export default async function OwnerCardPage({ params }: PageProps<"/gazdi/tagsag/[id]/kartya">) {
  await connection();
  const owner = await requireOwner();
  const { id } = await params;
  const db = await getDb();
  const membership = await ownerMembership(db, owner.id, id);
  if (!membership) notFound();
  const [pets, status, qr] = await Promise.all([
    ownerPets(db, owner.id),
    lookupMember(db, membership.member_code),
    QRCode.toString(membership.member_code, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#141110", light: "#ffffff" } }),
  ]);
  const pet = pets.find((p) => p.membership_id === membership.id);
  const withCard = pets.filter((p) => p.membership_id);
  const c = t.portal.owner.card;
  const o = t.portal.owner;

  return (
    <div className="mk-o-full mk-o-narrow" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="mk-o-titlebar">
        <Link href={`/gazdi${petQuery(pet?.pet_id)}`} className="mk-o-icon-btn mk-o-btn--glass" aria-label={o.close}>
          <Icon name="close" size={20} strokeWidth={2.2} />
        </Link>
        <h1 className="mk-o-titlebar__title">{c.title}</h1>
        <span />
      </div>

      {withCard.length > 1 && (
        <nav className="mk-o-seg mk-o-glass" aria-label={o.pets}>
          {withCard.map((p) => (
            <Link key={p.pet_id} href={`/gazdi/tagsag/${p.membership_id}/kartya`} aria-current={p.membership_id === membership.id ? "true" : undefined}>
              {p.name}
            </Link>
          ))}
        </nav>
      )}

      <section className="mk-o-qrcard" aria-label={c.title}>
        <div className="mk-o-qrcard__who">
          <PetAvatar species={pet?.species ?? "dog"} size={48} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <span className="mk-o-qrcard__name">{membership.pet_name}</span>
            <span className="mk-o-qrcard__tier">{membership.package_name}</span>
          </div>
          {status?.isValidToday ? (
            <span className="mk-o-chip mk-o-chip--ok">● {o.active}</span>
          ) : (
            <span className="mk-o-chip mk-o-chip--warn" role="alert">{c.notValid}</span>
          )}
        </div>
        {/* The SVG comes from our own QR library and holds only the member code. */}
        <div className="mk-o-qrcard__qr" role="img" aria-label={c.qr(membership.member_code)} dangerouslySetInnerHTML={{ __html: qr }} />
        <span className="mk-o-qrcard__code">{membership.member_code}</span>
        <p className="mk-o-qrcard__hint">{c.hint} {c.dictate}</p>
      </section>
    </div>
  );
}
