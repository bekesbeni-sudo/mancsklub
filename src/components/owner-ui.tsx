import Link from "next/link";
import { site } from "@/config/site";
import type { OwnerPet } from "@/lib/owner";
import { t } from "@/messages";
import { Icon } from "./owner-icons";

// Small shared pieces of the owner app.

// The pet's picture everywhere in the app: its photo once owners can add one, until then a paw on a soft colour.
export function PetAvatar({ species, photo, size }: { species: "dog" | "cat"; photo?: string | null; size: number }) {
  return (
    <span className={`mk-o-avatar mk-o-avatar--${species}`} style={{ width: size, height: size }} aria-hidden="true">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" />
      ) : (
        <Icon name="paw" size={Math.round(size * 0.5)} strokeWidth={1.6} />
      )}
    </span>
  );
}

// The pet picked with ?kedvenc=, else the first one. The id is matched against the owner's own pets only.
export function pickPet<T extends { pet_id: string }>(pets: T[], wanted: string | string[] | undefined): T | undefined {
  return pets.find((pet) => pet.pet_id === wanted) ?? pets[0];
}

export function petQuery(petId: string | undefined) {
  return petId ? `?kedvenc=${encodeURIComponent(petId)}` : "";
}

// Whole years from the birth date, counted in Budapest time.
export function ageInYears(birthDate: string, today = new Date()): number {
  const [y, m, d] = birthDate.slice(0, 10).split("-").map(Number);
  const now = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Budapest" }).format(today).split("-").map(Number);
  let years = now[0] - y;
  if (now[1] < m || (now[1] === m && now[2] < d)) years -= 1;
  return Math.max(years, 0);
}

// "2026-11-12" to "2026. nov. 12."
export function monthDate(iso: string) {
  return `${iso.slice(0, 4)}. ${t.portal.owner.health.months[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}.`;
}

// "Keverék kutya · 3 éves", leaving out what we do not know.
export function petLine(pet: Pick<OwnerPet, "species" | "breed" | "birth_date">) {
  const o = t.portal.owner;
  const kind = pet.breed ? `${pet.breed} ${o.species[pet.species]}` : t.portal.species[pet.species];
  return [kind, pet.birth_date ? o.age(ageInYears(pet.birth_date)) : null].filter(Boolean).join(" · ");
}

// The brand name in text, in two colours. The parts come from the site config.
export function OwnerWordmark() {
  const [first, second] = site.wordmark;
  return (
    <span className="mk-o-wordmark" aria-label={site.name}>
      {first}
      <span>{second}</span>
    </span>
  );
}

// The pet's own photo. Owners cannot upload one yet, so for now it is an empty frame with a "coming soon" button.
// When uploads (or generated stickers) arrive, pass the picture's address as photo.
export function PetPhoto({ name, species, photo }: { name: string; species: "dog" | "cat"; photo?: string | null }) {
  const h = t.portal.owner.home;
  return (
    <figure className={`mk-o-photo mk-o-photo--${species}`}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt={h.photo(name)} />
      ) : (
        <span className="mk-o-photo__empty">
          <Icon name="paw" size={52} strokeWidth={1.4} />
          <span>{h.photoEmpty(name)}</span>
        </span>
      )}
      <span className="mk-o-photo__add" role="button" aria-disabled="true" aria-label={`${h.photoAdd} (${t.portal.owner.soon})`} title={t.portal.owner.soon}>
        <Icon name="camera" size={18} />
      </span>
    </figure>
  );
}

// "Naptárba": downloads a calendar file, which the phone offers to add to its calendar.
// compact shows only the icon (the label is then read out to screen readers).
export function CalendarLink({ href, what, compact = false }: { href: string; what: string; compact?: boolean }) {
  const c = t.portal.owner.calendar;
  return (
    <a href={href} download className={`mk-o-cal-btn${compact ? " mk-o-cal-btn--icon" : ""}`} aria-label={c.addAria(what)}>
      <Icon name="calendar" size={compact ? 18 : 16} strokeWidth={2} />
      {!compact && <span>{c.add}</span>}
    </a>
  );
}

// One glass pill per pet with its mascot. Each is a link, so the choice lives in the address.
export function PetPicker({ pets, current, base }: { pets: OwnerPet[]; current?: string; base: string }) {
  if (pets.length < 2) return null;
  return (
    <nav className="mk-o-pets" aria-label={t.portal.owner.pets}>
      {pets.map((pet) => (
        <Link
          key={pet.pet_id}
          href={base + petQuery(pet.pet_id)}
          className="mk-o-pet-pill mk-o-glass"
          aria-current={pet.pet_id === current ? "true" : undefined}
        >
          <PetAvatar species={pet.species} size={32} />
          {pet.name}
        </Link>
      ))}
    </nav>
  );
}

// The same choice as a segmented control, used on the inner pages.
export function PetSegments({ pets, current, base }: { pets: { pet_id: string; name: string }[]; current?: string; base: string }) {
  if (pets.length < 2) return null;
  return (
    <nav className="mk-o-seg mk-o-glass" aria-label={t.portal.owner.pets}>
      {pets.map((pet) => (
        <Link key={pet.pet_id} href={base + petQuery(pet.pet_id)} aria-current={pet.pet_id === current ? "true" : undefined}>
          {pet.name}
        </Link>
      ))}
    </nav>
  );
}

// The placeholder screens (health folder, record, perks) show only in development.
// On the live site they say "coming soon" until they have real data behind them.
export const showSamples = () => process.env.NODE_ENV !== "production";

export function ComingSoon({ title }: { title: string }) {
  const o = t.portal.owner;
  return (
    <>
      <h1 className="mk-o-h1">{title}</h1>
      <div className="mk-o-empty mk-o-glass">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/mascots/makos-sit.webp" alt="" width={64} height={64} />
        <p>{o.comingSoon}</p>
      </div>
    </>
  );
}

// Said on every screen that shows placeholder content instead of real data.
export function SampleNote() {
  return (
    <p className="mk-o-note" role="note">
      <Icon name="info" size={16} />
      {t.portal.owner.sample}
    </p>
  );
}
