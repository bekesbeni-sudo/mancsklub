import { formatLocation } from "@/lib/geo";
import type { ClinicRow } from "@/lib/portal-queries";
import { t } from "@/messages";

export function ClinicFields({ clinic }: { clinic?: ClinicRow }) {
  const c = t.portal.admin.clinics;
  const input = (label: string, name: string, value?: string | null, type = "text") => (
    <label className="mk-label">
      {label}
      <input className="mk-input" name={name} type={type} defaultValue={value ?? ""} />
    </label>
  );
  return (
    <>
      <div className="mk-form__row">
        {input(c.name, "name", clinic?.name)}
        <label className="mk-label">
          {c.status}
          <select className="mk-input" name="status" defaultValue={clinic?.contract_status ?? "prospect"}>
            {Object.entries(t.portal.contract).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        {input(c.discount, "discount", clinic?.discount_percent)}
      </div>
      <div className="mk-form__row">
        {input(c.town, "town", clinic?.town)}
        {input(c.district, "district", clinic?.district)}
        {input(c.address, "address", clinic?.address)}
      </div>
      <label className="mk-label">
        {c.location}
        <input className="mk-input" name="location" inputMode="decimal" placeholder="47.4979, 19.0402" defaultValue={formatLocation(clinic?.latitude ?? null, clinic?.longitude ?? null)} />
        <span className="mk-muted" style={{ fontWeight: 400, fontSize: 13 }}>
          {c.locationHint}{" "}
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([clinic?.name, clinic?.address, clinic?.town].filter(Boolean).join(", ") || "Budapest")}`} target="_blank" rel="noopener noreferrer">
            {c.locationOpen}
          </a>
        </span>
      </label>
      <div className="mk-form__row">
        {input(c.contactName, "contactName", clinic?.contact_name)}
        {input(c.contactEmail, "contactEmail", clinic?.contact_email, "email")}
        {input(c.contactPhone, "contactPhone", clinic?.contact_phone, "tel")}
      </div>
      <label className="mk-label">
        {c.notes}
        <textarea className="mk-input" name="notes" rows={2} defaultValue={clinic?.notes ?? ""} />
      </label>
    </>
  );
}
