import { connection } from "next/server";
import Link from "next/link";
import QRCode from "qrcode";
import { Icon, type IconName } from "@/components/owner-icons";
import { CalendarLink, OwnerWordmark, PetPhoto, PetAvatar, PetPicker, monthDate, petLine, petQuery, pickPet, showSamples } from "@/components/owner-ui";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatDateText, formatFt } from "@/lib/format";
import { getEntitlements, type Entitlement } from "@/lib/ledger";
import { ownerPets, ownerVisits, partnerClinics } from "@/lib/owner";
import { t } from "@/messages";
import { ClinicPreview } from "./clinic-preview";

export const instant = false;

// Counts single pieces: 2 check-ups are 2 items, a forint allowance is 1 item that is used once it runs out.
function allowanceSummary(entitlements: Entitlement[]) {
  let total = 0;
  let used = 0;
  for (const item of entitlements) {
    if (item.quantity !== null) {
      total += item.quantity;
      used += item.quantity - Math.max(item.quantityLeft ?? 0, 0);
    } else {
      total += 1;
      if ((item.allowanceLeftFt ?? 0) <= 0) used += 1;
    }
  }
  return { total, used };
}

// One picture per kind of care. Unknown services get the paw.
function serviceIcon(code: string): IconName {
  if (code.startsWith("VAX")) return "syringe";
  if (["BLOOD_BASIC", "BLOOD_EXTENDED", "URINE", "STOOL"].includes(code)) return "flask";
  if (["ULTRASOUND_ABD", "XRAY"].includes(code)) return "scan";
  const icons: Record<string, IconName> = { EXAM: "steth", SICK_VISIT: "steth", FOLLOWUP: "steth", NAILS: "scissors", PARASITE: "pill", DENTAL: "tooth", BLOOD_PRESSURE: "heart", EAR_CLEAN: "heart" };
  return icons[code] ?? "paw";
}

const isLeft = (item: Entitlement) => (item.quantity !== null ? (item.quantityLeft ?? 0) > 0 : (item.allowanceLeftFt ?? 0) > 0);

const budapestHour = () => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Budapest", hour: "2-digit", hourCycle: "h23" }).format(new Date()));

export default async function OwnerHomePage({ searchParams }: PageProps<"/gazdi">) {
  await connection();
  const owner = await requireOwner();
  const db = await getDb();
  const [pets, clinics, { kedvenc }] = await Promise.all([ownerPets(db, owner.id), partnerClinics(db), searchParams]);
  const pet = pickPet(pets, kedvenc);
  const o = t.portal.owner;
  const h = o.home;
  const active = pet?.state === "active";
  const [entitlements, visits] = pet?.membership_id
    ? await Promise.all([active ? getEntitlements(db, pet.membership_id) : Promise.resolve([]), ownerVisits(db, pet.membership_id)])
    : [[], []];
  const summary = entitlements.length ? allowanceSummary(entitlements) : null;
  // What is still there first, then what is used up.
  const allowance = [...entitlements].sort((a, b) => Number(isLeft(b)) - Number(isLeft(a)));
  const query = petQuery(pet?.pet_id);
  const qr = pet?.member_code
    ? await QRCode.toString(pet.member_code, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#141110", light: "#ffffff" } })
    : null;
  const pins = clinics.flatMap((c) => (c.latitude !== null && c.longitude !== null ? [{ id: c.id, name: c.name, town: c.town, lat: c.latitude, lng: c.longitude }] : []));
  const samples = showSamples();
  const sample = o.demo.pets[pet?.species ?? "dog"].events[0];

  return (
    <>
      <header className="mk-o-greet">
        <span className="mk-o-greet__brand"><OwnerWordmark /></span>
        <p className="mk-o-greet__hello">{h.greeting(budapestHour())},</p>
        <h1 className="mk-o-greet__name">{owner.full_name}</h1>
      </header>

      <PetPicker pets={pets} current={pet?.pet_id} base="/gazdi" />

      <div className={`mk-o-bento${samples ? "" : " mk-o-bento--live"}`}>
        {!pet ? (
          <div className="mk-o-empty mk-o-glass mk-o-bento__wide">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/mascots/nozi-sit.webp" alt="" width={64} height={64} />
            <p>{h.noPets}</p>
          </div>
        ) : (
          <section className="mk-o-hero mk-o-glass mk-o-glass--solid" aria-label={pet.name}>
            <div className={`mk-o-hero__blob${pet.species === "cat" ? " mk-o-hero__blob--cat" : ""}`} aria-hidden="true" />
            <PetPhoto name={pet.name} species={pet.species} />
            <div className="mk-o-hero__text">
              <span className="mk-o-eyebrow">{h.yourPet}</span>
              <h2 className={`mk-o-hero__name${pet.name.length > 10 ? " mk-o-hero__name--long" : pet.name.length > 6 ? " mk-o-hero__name--mid" : ""}`}>{pet.name}</h2>
              <span className="mk-o-small" style={{ fontWeight: 500 }}>{petLine(pet)}</span>
              {pet.package_name ? (
                <span className={`mk-o-chip ${active ? "mk-o-chip--tan" : "mk-o-chip--warn"}`}>
                  ● {pet.package_name} · {o.state[pet.state!]}
                </span>
              ) : (
                <span className="mk-o-chip">{h.noMembership}</span>
              )}
              {pet.membership_id ? (
                <dl className="mk-o-stats">
                  {pet.last_day && (
                    <div>
                      <dt>{h.validUntil}</dt>
                      <dd className="mk-o-stats__cal">
                        {formatDateText(pet.last_day)}
                        <CalendarLink href={`/gazdi/naptar/tagsag/${pet.membership_id}`} what={o.calendar.membershipButton} compact />
                      </dd>
                    </div>
                  )}
                  {pet.monthly_fee_ft !== null && (
                    <div className="mk-o-stats__wide"><dt>{h.fee}</dt><dd>{formatFt(pet.monthly_fee_ft)}<small>{h.perMonth}</small></dd></div>
                  )}
                </dl>
              ) : (
                <Link href={`/gazdi/csomagok${query}`} className="mk-o-btn mk-o-btn--primary">{h.choosePackage}</Link>
              )}
            </div>
          </section>
        )}

        {pet?.membership_id && pet.member_code && (
          <Link href={`/gazdi/tagsag/${pet.membership_id}/kartya`} className="mk-o-member mk-o-member--home mk-o-acc" aria-label={h.cardAria(pet.name)}>
            <span className="mk-o-member__top">
              <OwnerWordmark />
              <span className="mk-o-label" style={{ color: "rgba(255,255,255,.7)" }}>{h.cardTitle}</span>
            </span>
            {/* The SVG comes from our own QR library and holds only the member code. */}
            {qr && <span className="mk-o-member__qr" aria-hidden="true" dangerouslySetInnerHTML={{ __html: qr }} />}
            <span className="mk-o-member__body">
              <span style={{ minWidth: 0 }}>
                <span className="mk-o-member__tier">{pet.name} · {pet.package_name}</span>
                <span className="mk-o-member__code">{pet.member_code}</span>
              </span>
              <span className="mk-o-member__go" aria-hidden="true"><Icon name="chevron" size={20} strokeWidth={2.2} /></span>
            </span>
            <span className="mk-o-member__hint">{h.cardHint}</span>
          </Link>
        )}

        {summary && pet?.membership_id && (
          <section className="mk-o-box mk-o-glass" aria-labelledby="mk-o-allow-title">
            <div className="mk-o-box__head">
              <h2 className="mk-o-box__title" id="mk-o-allow-title">{h.allowance}</h2>
              <span className="mk-o-small" style={{ fontWeight: 600 }}>{h.used(summary.used, summary.total)}</span>
            </div>
            <div className="mk-o-bar" role="presentation">
              <span style={{ width: `${summary.total ? Math.round((summary.used / summary.total) * 100) : 0}%` }} />
            </div>
            <ul className="mk-o-allow">
              {allowance.map((item) => {
                const left = isLeft(item);
                const money = item.quantity === null;
                const share = money && item.allowanceFt ? Math.max(item.allowanceLeftFt ?? 0, 0) / item.allowanceFt : 0;
                return (
                  <li key={item.serviceCode} className={`mk-o-allow__item${left ? "" : " is-used"}`}>
                    <span className="mk-o-tile mk-o-tile--sm"><Icon name={left ? serviceIcon(item.serviceCode) : "check"} size={19} /></span>
                    <span className="mk-o-allow__text">
                      <span className="mk-o-allow__name">{item.serviceName}</span>
                      <span className="mk-o-allow__left">
                        {!left ? h.usedUp : money ? h.ftLeft(formatFt(item.allowanceLeftFt ?? 0)) : h.left(item.quantityLeft ?? 0)}
                      </span>
                      {money && left && <span className="mk-o-bar mk-o-bar--thin" role="presentation"><span style={{ width: `${Math.round(share * 100)}%` }} /></span>}
                    </span>
                  </li>
                );
              })}
            </ul>
            <Link href={`/gazdi/tagsag/${pet.membership_id}`} className="mk-o-row__end" style={{ alignSelf: "flex-start" }}>
              {h.details}<Icon name="chevron" size={16} strokeWidth={2} />
            </Link>
          </section>
        )}

        <Link href={`/gazdi/rendelok${query}`} className="mk-o-mapcard mk-o-glass">
          {pins.length > 0 ? <ClinicPreview clinics={pins} /> : <span className="mk-o-minimap" aria-hidden="true" />}
          <span className="mk-o-mapcard__bar mk-o-glass mk-o-glass--dark">
            <span className="mk-o-tile mk-o-tile--sm"><Icon name="pin" size={20} /></span>
            <span className="mk-o-row__text">
              <span className="mk-o-row__title">{h.mapTitle}</span>
              <span className="mk-o-row__sub">{h.mapSub(clinics.length)}</span>
            </span>
            <span className="mk-o-row__end"><span className="mk-o-mapcard__open">{h.mapOpen}</span><Icon name="chevron" size={18} strokeWidth={2} /></span>
          </span>
        </Link>

        {pet?.membership_id && (
          <section className="mk-o-box mk-o-glass mk-o-bento__visits" aria-labelledby="mk-o-visits-title">
            <div className="mk-o-box__head">
              <h2 className="mk-o-box__title" id="mk-o-visits-title">{h.visits}</h2>
              {visits.length > 3 && (
                <Link href={`/gazdi/tagsag/${pet.membership_id}`} className="mk-o-row__end">{h.allVisits}<Icon name="chevron" size={16} strokeWidth={2} /></Link>
              )}
            </div>
            {visits.length === 0 ? (
              <div className="mk-o-nothing">
                <PetAvatar species={pet.species} size={56} />
                <p className="mk-o-small">{h.noVisits}</p>
              </div>
            ) : (
              <ul className="mk-o-rows">
                {visits.slice(0, 3).map((v) => (
                  <li key={v.id}>
                    <div>
                      <b>{v.service_name}</b>
                      <span>{formatDateText(v.service_date)} · {v.clinic_name}</span>
                    </div>
                    {v.allowance_used_ft > 0 && <span className="mk-o-rows__amount">{o.membership.fromAllowance(formatFt(v.allowance_used_ft))}</span>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Placeholder teasers, in development only, like the screens they lead to. */}
        {samples && (
          <div className="mk-o-bento__side">
            <Link href={`/gazdi/egeszseg${query}`} className="mk-o-teaser mk-o-glass">
              <span className="mk-o-teaser__head">
                <span className="mk-o-label">{h.healthTitle}</span>
                <span className="mk-o-chip">{h.sampleTag}</span>
              </span>
              <span className="mk-o-teaser__body">
                <span className="mk-o-tile mk-o-tile--sm"><Icon name={sample.icon as IconName} size={19} /></span>
                <span className="mk-o-row__text">
                  <span className="mk-o-row__title">{sample.title}</span>
                  <span className="mk-o-row__sub">{monthDate(sample.on)} · {sample.type}</span>
                </span>
              </span>
              <span className="mk-o-row__end">{h.healthLink}<Icon name="chevron" size={16} strokeWidth={2} /></span>
            </Link>
            <Link href={`/gazdi/kedvezmenyek${query}`} className="mk-o-teaser mk-o-acc">
              <span className="mk-o-teaser__head">
                <span className="mk-o-label" style={{ color: "rgba(255,255,255,.7)" }}>{h.perksTitle}</span>
                <span className="mk-o-chip">{h.sampleTag}</span>
              </span>
              <span className="mk-o-teaser__title">{o.demo.featured.title} {o.demo.featured.value}</span>
              <span className="mk-o-teaser__text">{o.demo.featured.text}</span>
              <span className="mk-o-row__end" style={{ color: "#e8c9a0" }}>{h.perksLink}<Icon name="chevron" size={16} strokeWidth={2} /></span>
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
