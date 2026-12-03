import { connection } from "next/server";
import Link from "next/link";
import QRCode from "qrcode";
import { Icon, type IconName } from "@/components/owner-icons";
import { CalendarLink, OwnerWordmark, PetAvatar, monthDate, petLine, petQuery, pickPet, showSamples } from "@/components/owner-ui";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatDateText, formatFt } from "@/lib/format";
import { getEntitlements, type Entitlement } from "@/lib/ledger";
import { ownerSavingsThisYear } from "@/lib/engagement";
import { ownerPets, ownerVisits, partnerClinics } from "@/lib/owner";
import { t } from "@/messages";
import { PetNameSwitch } from "@/components/owner-pet-switch";
import { PetPhotoPicker } from "@/components/owner-pet-photo";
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

// How many items of the allowance show on the home screen; the rest are one tap away.
const ALLOWANCE_PREVIEW = 4;

export default async function OwnerHomePage({ searchParams }: PageProps<"/gazdi">) {
  await connection();
  const owner = await requireOwner();
  const db = await getDb();
  const [pets, clinics, savings, { kedvenc }] = await Promise.all([ownerPets(db, owner.id), partnerClinics(db), ownerSavingsThisYear(db, owner.id), searchParams]);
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
  // The home screen shows a few items: a forint allowance with money left goes first, since its bar says the most.
  const isMoneyLeft = (item: Entitlement) => item.quantity === null && isLeft(item);
  const preview = [...allowance.filter(isMoneyLeft), ...allowance.filter((item) => !isMoneyLeft(item))].slice(0, ALLOWANCE_PREVIEW);
  const query = petQuery(pet?.pet_id);
  const qr = pet?.member_code
    ? await QRCode.toString(pet.member_code, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#141110", light: "#ffffff" } })
    : null;
  const pins = clinics.flatMap((c) => (c.latitude !== null && c.longitude !== null ? [{ id: c.id, name: c.name, town: c.town, lat: c.latitude, lng: c.longitude }] : []));
  // The partner clinics' discount on unplanned care, as "12%" or "10–15%".
  const percents = clinics.flatMap((c) => (c.discount_percent ? [Number(c.discount_percent)] : []));
  const lo = Math.min(...percents);
  const hi = Math.max(...percents);
  const discountRange = percents.length === 0 ? "" : lo === hi ? ` (${lo}%)` : ` (${lo}–${hi}%)`;
  const samples = showSamples();
  const sample = o.demo.pets[pet?.species ?? "dog"].events[0];
  const left = summary ? summary.total - summary.used : 0;
  // Shown under the pet's name when the membership is not running.
  const status = !pet ? null : !pet.membership_id ? h.headNoMembership : !active ? h.headState(o.state[pet.state!]) : null;

  // The partner clinics' discount as a bare figure for the row on the right: "12%" or "10–15%".
  const discountText = percents.length === 0 ? null : lo === hi ? `${lo}%` : `${lo}–${hi}%`;

  return (
    <>
      {/* The top of the sheet is the pet: photo, name, package and how the membership stands. With
          more than one pet in the account, an arrow by the name opens the pet switch. */}
      {pet ? (
        <header className="mk-o-hero">
          <div className="mk-o-hero__pet">
            <PetPhotoPicker key={pet.pet_id} petId={pet.pet_id} species={pet.species} fallback={samples ? o.demo.petPhotos[pet.species] : null} size={104} />
            <div className="mk-o-hero__text">
              <PetNameSwitch
                pets={pets.map((p) => ({ pet_id: p.pet_id, name: p.name, species: p.species, photo: samples ? o.demo.petPhotos[p.species] : null }))}
                current={pet.pet_id}
                base="/gazdi"
              />
              <p className="mk-o-hero__line">{[pet.package_name ? h.cardPackage(pet.package_name) : null, petLine(pet)].filter(Boolean).join(" · ")}</p>
              {status && <p className="mk-o-hero__state">{status}</p>}
            </div>
          </div>
          {!pet.membership_id && (
            <Link href={`/gazdi/csomagok${query}`} className="mk-o-btn mk-o-btn--primary mk-o-btn--lg">{h.choosePackage}</Link>
          )}
        </header>
      ) : (
        <h1 className="mk-o-hero__name">{h.headNoPet}</h1>
      )}

      {/* This year's allowance as one card: how many services are left, and a stamp-card meter. */}
      {summary && (
        <section className="mk-o-tallycard" aria-label={h.allowance}>
          <div className="mk-o-tallycard__top">
            <h2 className="mk-o-tallycard__label">{h.allowance}</h2>
            <p className="mk-o-tallycard__num">
              {/* The number counts up from zero once (CSS, owner.css); the real number is in the text for screen readers. */}
              <span className="mk-o-tally__n" style={{ "--n": left } as React.CSSProperties}><span>{left}</span></span>
              <span className="mk-o-tallycard__of">/{summary.total}</span>
            </p>
          </div>
          <p className="mk-o-tallycard__sub">{h.tallyLabel}</p>
          {/* One segment per included service, like a stamp card: green while it is still there. */}
          <div className="mk-o-meter" role="img" aria-label={h.meterAria(left, summary.total)}>
            {Array.from({ length: summary.total }, (_, i) => (
              <span key={i} className={i < left ? "is-left" : undefined} style={{ "--i": i } as React.CSSProperties} />
            ))}
          </div>
        </section>
      )}

      {!pet && (
        <div className="mk-o-empty mk-o-glass">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/mascots/nozi-sit.webp" alt="" width={64} height={64} />
          <p>{h.noPets}</p>
        </div>
      )}

      <div className="mk-o-cols">
        <div className="mk-o-col">
          {pet?.membership_id && (
            <div className="mk-o-statrow">
              {pet.last_day && (
                <div>
                  <span>{h.validUntil}</span>
                  <span className="mk-o-statrow__v">
                    {formatDateText(pet.last_day)}
                    <CalendarLink href={`/gazdi/naptar/tagsag/${pet.membership_id}`} what={o.calendar.membershipButton} compact />
                  </span>
                </div>
              )}
              {pet.monthly_fee_ft !== null && (
                <div>
                  <span>{h.fee}</span>
                  <span className="mk-o-statrow__v">{formatFt(pet.monthly_fee_ft)}<small>{h.perMonth}</small></span>
                </div>
              )}
              {savings.savedFt > 0 ? (
                <Link href={`/gazdi/tagsag/${pet.membership_id}`}>
                  <span>{h.savedRow}</span>
                  <span className="mk-o-statrow__v is-ok">{formatFt(savings.savedFt)}</span>
                </Link>
              ) : (
                discountText && (
                  <Link href={`/gazdi/rendelok${query}`}>
                    <span>{h.discountRow}</span>
                    <span className="mk-o-statrow__v is-ok">{discountText}</span>
                  </Link>
                )
              )}
            </div>
          )}

          {pet?.membership_id && pet.member_code && (
            <Link href={`/gazdi/tagsag/${pet.membership_id}/kartya`} className="mk-o-member mk-o-member--home mk-o-acc" aria-label={h.cardAria(pet.name)}>
              <span className="mk-o-member__top">
                <OwnerWordmark />
                <span className="mk-o-label" style={{ color: "rgba(255,255,255,.7)" }}>{pet.package_name ? h.cardPackage(pet.package_name) : h.cardTitle}</span>
              </span>
              {/* The SVG comes from our own QR library and holds only the member code. */}
              {qr && <span className="mk-o-member__qr" aria-hidden="true" dangerouslySetInnerHTML={{ __html: qr }} />}
              <span className="mk-o-member__body">
                <span style={{ minWidth: 0 }}>
                  <span className="mk-o-member__tier">{pet.name}</span>
                  <span className="mk-o-member__code">{pet.member_code}</span>
                </span>
                <span className="mk-o-member__go" aria-hidden="true"><Icon name="chevron" size={20} strokeWidth={2.2} /></span>
              </span>
              <span className="mk-o-member__hint">{h.cardHint}</span>
            </Link>
          )}
        </div>

        <div className="mk-o-col">
          {summary && pet?.membership_id && (
            <>
              <SectionLink href={`/gazdi/tagsag/${pet.membership_id}`}>{h.allowance}</SectionLink>
              <ul className="mk-o-allow mk-o-glass" aria-label={h.allowance}>
                {preview.map((item) => {
                  const itemLeft = isLeft(item);
                  const money = item.quantity === null;
                  const share = money && item.allowanceFt ? Math.max(item.allowanceLeftFt ?? 0, 0) / item.allowanceFt : 0;
                  return (
                    <li key={item.serviceCode} className={`mk-o-allow__item${itemLeft ? "" : " is-used"}`}>
                      <span className="mk-o-tile mk-o-tile--sm"><Icon name={itemLeft ? serviceIcon(item.serviceCode) : "check"} size={19} /></span>
                      <span className="mk-o-allow__text">
                        <span className="mk-o-allow__name">{item.serviceName}</span>
                        <span className="mk-o-allow__left">
                          {!itemLeft ? h.usedUp : money ? h.ftLeft(formatFt(item.allowanceLeftFt ?? 0)) : h.left(item.quantityLeft ?? 0)}
                        </span>
                        {money && itemLeft && <span className="mk-o-bar mk-o-bar--thin" role="presentation"><span style={{ width: `${Math.round(share * 100)}%` }} /></span>}
                      </span>
                    </li>
                  );
                })}
                {allowance.length > ALLOWANCE_PREVIEW && (
                  <li className="mk-o-allow__more">
                    <Link href={`/gazdi/tagsag/${pet.membership_id}`} className="mk-o-more">{h.allAllowance(allowance.length)}<Icon name="chevron" size={16} strokeWidth={2} /></Link>
                  </li>
                )}
              </ul>
            </>
          )}

          <SectionLink href={`/gazdi/rendelok${query}`}>{h.mapTitle}</SectionLink>
          <Link href={`/gazdi/rendelok${query}`} className="mk-o-mapcard mk-o-glass">
            {pins.length > 0 ? <ClinicPreview clinics={pins} /> : <span className="mk-o-minimap" aria-hidden="true" />}
            <span className="mk-o-mapcard__bar mk-o-glass mk-o-glass--dark">
              <span className="mk-o-tile mk-o-tile--sm"><Icon name="pin" size={20} /></span>
              <span className="mk-o-row__text">
                <span className="mk-o-row__title">{h.mapSub(clinics.length)}</span>
                {discountText && <span className="mk-o-row__sub">{h.savedEmpty(discountRange)}</span>}
              </span>
            </span>
          </Link>

          {pet?.membership_id && (
            <>
              <SectionLink href={`/gazdi/tagsag/${pet.membership_id}`}>{h.visits}</SectionLink>
              <section className="mk-o-box mk-o-glass" aria-label={h.visits}>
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
                          <span>{formatDateText(v.service_date)}, {v.clinic_name}</span>
                        </div>
                        {v.allowance_used_ft > 0 && <span className="mk-o-rows__amount">{o.membership.fromAllowance(formatFt(v.allowance_used_ft))}</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}

          {/* Placeholder teasers, in development only, like the screens they lead to. */}
          {samples && (
            <>
              <SectionLink href={`/gazdi/egeszseg${query}`}>{h.healthTitle}</SectionLink>
              <Link href={`/gazdi/egeszseg${query}`} className="mk-o-teaser mk-o-glass">
                <span className="mk-o-teaser__body">
                  <span className="mk-o-tile mk-o-tile--sm"><Icon name={sample.icon as IconName} size={19} /></span>
                  <span className="mk-o-row__text">
                    <span className="mk-o-row__title">{sample.title}</span>
                    <span className="mk-o-row__sub">{monthDate(sample.on)}, {sample.type}</span>
                  </span>
                  <span className="mk-o-chip">{h.sampleTag}</span>
                </span>
              </Link>
              <Link href={`/gazdi/kedvezmenyek${query}`} className="mk-o-teaser mk-o-acc">
                <span className="mk-o-teaser__head">
                  <span className="mk-o-label" style={{ color: "rgba(255,255,255,.7)" }}>{h.perksTitle}</span>
                  <span className="mk-o-chip">{h.sampleTag}</span>
                </span>
                <span className="mk-o-teaser__title">{o.demo.featured.title} {o.demo.featured.value}</span>
                <span className="mk-o-teaser__text">{o.demo.featured.text}</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}

// A section title that is also a link to the full list, with a chevron ("Portfolio >" in banking apps).
function SectionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="mk-o-seclink">
      <h2>{children}</h2>
      <Icon name="chevron" size={24} strokeWidth={2} />
    </Link>
  );
}
