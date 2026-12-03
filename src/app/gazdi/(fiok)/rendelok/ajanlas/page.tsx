import { connection } from "next/server";
import Link from "next/link";
import { Icon } from "@/components/owner-icons";
import { ActionForm } from "@/components/portal";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ownerClinicInvites } from "@/lib/engagement";
import { formatDate } from "@/lib/format";
import { t } from "@/messages";
import { inviteClinic } from "../../../actions";

export const instant = false;

// "Invite my clinic": the owner names their own vet, and it lands in the admin's list of requested clinics.
export default async function OwnerClinicInvitePage() {
  await connection();
  const owner = await requireOwner();
  const earlier = await ownerClinicInvites(await getDb(), owner.id);
  const c = t.portal.owner.clinicInvite;
  return (
    <div className="mk-o-full mk-o-narrow" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <Link href="/gazdi/rendelok" className="mk-o-icon-btn mk-o-btn--glass" aria-label={c.back}>
          <Icon name="back" size={20} strokeWidth={2.2} />
        </Link>
        <h1 className="mk-o-h1" style={{ fontSize: 26 }}>{c.title}</h1>
      </div>
      <p className="mk-o-sub" style={{ margin: 0, fontSize: 15 }}>{c.lead}</p>
      <div className="mk-o-box mk-o-glass">
        <ActionForm action={inviteClinic} submit={c.send}>
          <label className="mk-label">
            {c.name}
            <input className="mk-input" name="name" maxLength={80} required autoComplete="off" />
          </label>
          <label className="mk-label">
            {c.town}
            <input className="mk-input" name="town" maxLength={80} autoComplete="address-level2" />
          </label>
        </ActionForm>
      </div>
      {earlier.length > 0 && (
        <section className="mk-o-box mk-o-glass" aria-labelledby="mk-o-invited">
          <h2 className="mk-o-box__title" id="mk-o-invited">{c.earlier}</h2>
          <ul className="mk-o-rows" style={{ background: "none", border: 0, boxShadow: "none", padding: 0 }}>
            {earlier.map((row, i) => (
              <li key={i} style={{ padding: "10px 0" }}>
                <div>
                  <b>{row.clinic_name}</b>
                  {row.town && <span>{row.town}</span>}
                </div>
                <span className="mk-o-small">{formatDate(new Date(row.created_at))}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
