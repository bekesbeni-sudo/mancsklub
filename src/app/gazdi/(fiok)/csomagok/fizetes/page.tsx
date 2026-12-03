import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/owner-icons";
import { PetAvatar, petQuery, pickPet, showSamples } from "@/components/owner-ui";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { demoCheckoutOpen } from "@/lib/demo";
import { familyDiscountPercent } from "@/lib/engagement";
import { formatFt } from "@/lib/format";
import { ownerPets } from "@/lib/owner";
import { getPackages } from "@/lib/queries";
import { t } from "@/messages";
import { PayButton } from "./pay-button";

export const instant = false;

// The summary before the test payment: the package, the fee and what the year includes.
export default async function OwnerCheckoutPage({ searchParams }: PageProps<"/gazdi/csomagok/fizetes">) {
  await connection();
  const owner = await requireOwner();
  const db = await getDb();
  const [pets, packages, family, { kedvenc, csomag }] = await Promise.all([ownerPets(db, owner.id), getPackages(db), familyDiscountPercent(db), searchParams]);
  const pet = pickPet(pets, kedvenc);
  const pkg = packages.find((p) => p.code === csomag);
  if (!pet || !pkg || !demoCheckoutOpen()) redirect(`/gazdi/csomagok${petQuery(pet?.pet_id)}`);
  const c = t.portal.owner.checkout;
  // The same family discount and rounding as createMembership, which sets the real fee.
  const extraPet = pets.some((other) => other.pet_id !== pet.pet_id && other.state === "active");
  const percent = extraPet ? family : 0;
  const fee = Math.round(pkg.monthlyFeeFt * (1 - percent / 100));
  const items = pkg.items.filter((item) => item.species === null || item.species === pet.species);

  return (
    <div className="mk-o-full mk-o-checkout">
      <div className="mk-o-checkout__head">
        <Link href={`/gazdi/csomagok${petQuery(pet.pet_id)}`} className="mk-o-icon-btn mk-o-btn--glass" aria-label={t.portal.owner.back}>
          <Icon name="back" size={20} strokeWidth={2.2} />
        </Link>
        <h1 className="mk-o-h1">{c.title}</h1>
      </div>

      <div className="mk-o-checkout__pet">
        <PetAvatar species={pet.species} photo={showSamples() ? t.portal.owner.demo.petPhotos[pet.species] : null} size={64} />
        <div>
          <p className="mk-o-checkout__pkg">{pkg.name}</p>
          <p className="mk-o-sub">{c.sub(pet.name)}</p>
        </div>
      </div>

      <dl className="mk-o-checkout__rows">
        <div>
          <dt>{c.monthly}</dt>
          <dd>
            {formatFt(fee)}
            {t.portal.owner.packages.perMonth}
            {percent > 0 && <small>{c.familyNote(percent)}</small>}
          </dd>
        </div>
        <div>
          <dt>{c.term}</dt>
          <dd>{c.termValue}</dd>
        </div>
        <div>
          <dt>{c.start}</dt>
          <dd>{c.startValue}</dd>
        </div>
      </dl>

      <section className="mk-o-checkout__items" aria-label={c.included}>
        <h2>{c.included}</h2>
        <ul>
          {items.map((item) => (
            <li key={item.code}>
              <Icon name="check" size={16} strokeWidth={2.6} />
              <span>{item.quantity && item.quantity > 1 ? `${item.quantity}× ${item.name}` : item.name}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mk-o-checkout__test">
        <strong>{c.testTitle}</strong>
        <p>{c.testText}</p>
      </div>

      <PayButton petId={pet.pet_id} packageCode={pkg.code} label={c.pay(formatFt(fee))} />
    </div>
  );
}
