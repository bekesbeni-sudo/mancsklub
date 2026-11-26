import { connection } from "next/server";
import Link from "next/link";
import { Icon } from "@/components/owner-icons";
import { ComingSoon, PetAvatar, SampleNote, showSamples } from "@/components/owner-ui";
import { requireOwner } from "@/lib/auth";
import { t } from "@/messages";

export const instant = false;

// One medical record, with placeholder content until clinics can upload records. No tab bar (mk-o-full).
export default async function OwnerRecordPage() {
  await connection();
  await requireOwner();
  const r = t.portal.owner.record;
  if (!showSamples()) return <ComingSoon title={r.title} />;
  const d = t.portal.owner.demo.record;
  const soon = t.portal.owner.soon;
  return (
    <div className="mk-o-full" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="mk-o-titlebar">
        <Link href="/gazdi/egeszseg" className="mk-o-icon-btn mk-o-btn--glass" aria-label={t.portal.owner.back}>
          <Icon name="back" size={20} strokeWidth={2.2} />
        </Link>
        <h1 className="mk-o-titlebar__title">{r.title}</h1>
        <span />
      </div>
      <SampleNote />

      <div className="mk-o-cols">
      <div className="mk-o-col">
      <section className="mk-o-box mk-o-glass mk-o-glass--solid">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <PetAvatar species="dog" size={52} />
          <div>
            <span className="mk-o-small" style={{ fontWeight: 700, color: "var(--o-accent)" }}>{d.heading}</span>
            <h2 className="mk-o-h2" style={{ margin: "2px 0 0", fontSize: 20 }}>{d.title}</h2>
          </div>
        </div>
        <div className="mk-o-chips">
          <span className="mk-o-chip">{d.date}</span>
          <span className="mk-o-chip mk-o-chip--ok">{r.inPackage}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="mk-o-tile mk-o-tile--sm"><Icon name="steth" /></span>
          <span className="mk-o-row__text">
            <span className="mk-o-row__title" style={{ fontSize: 13 }}>{r.uploadedBy}</span>
            <span className="mk-o-row__sub">{d.who}</span>
          </span>
        </div>
      </section>

      <div className="mk-o-sections mk-o-glass">
        {d.sections.map((s) => (
          <div key={s.label}>
            <span className="mk-o-label">{s.label}</span>
            <p>{s.text}</p>
          </div>
        ))}
      </div>

      </div>

      <div className="mk-o-col">
      <div className="mk-o-row mk-o-glass">
        <span className="mk-o-tile mk-o-tile--sm"><Icon name="calendar" /></span>
        <span className="mk-o-row__text"><span className="mk-o-row__title">{r.control}</span><span className="mk-o-row__sub">{r.controlSub}</span></span>
        <span className="mk-o-chip mk-o-chip--ok">{r.set}</span>
      </div>

      <h2 className="mk-o-h2">{r.attachments}</h2>
      <div className="mk-o-list mk-o-glass">
        {d.files.map((f) => (
          <div key={f.name} className="mk-o-row">
            <span className="mk-o-file">PDF</span>
            <span className="mk-o-row__text"><span className="mk-o-row__title" style={{ fontSize: 14 }}>{f.name}</span><span className="mk-o-row__sub">{f.sub}</span></span>
            <span className="mk-o-row__end"><Icon name="download" size={18} /></span>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <button type="button" className="mk-o-btn mk-o-btn--primary mk-o-btn--lg" style={{ flex: 1.4 }} disabled aria-label={`${r.download} (${soon})`}>
          <Icon name="download" size={18} strokeWidth={2} />{r.download}
        </button>
        <button type="button" className="mk-o-btn mk-o-btn--glass mk-o-btn--lg" style={{ flex: 1 }} disabled aria-label={`${r.share} (${soon})`}>
          <Icon name="share" size={18} strokeWidth={2} />{r.share}
        </button>
      </div>
      <p className="mk-o-small" style={{ textAlign: "center" }}>{r.foot}</p>
      </div>
      </div>
    </div>
  );
}
