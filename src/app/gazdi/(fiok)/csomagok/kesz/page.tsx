import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/owner-icons";
import { PetAvatar, petQuery, pickPet, showSamples } from "@/components/owner-ui";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ownerPets } from "@/lib/owner";
import { t } from "@/messages";

export const instant = false;

// After the (test) payment: the membership has started.
export default async function OwnerCheckoutDonePage({ searchParams }: PageProps<"/gazdi/csomagok/kesz">) {
  await connection();
  const owner = await requireOwner();
  const [pets, { kedvenc }] = await Promise.all([ownerPets(await getDb(), owner.id), searchParams]);
  const pet = pickPet(pets, kedvenc);
  if (!pet || pet.state !== "active" || !pet.package_name) redirect(`/gazdi${petQuery(pet?.pet_id)}`);
  const c = t.portal.owner.checkout;
  const query = petQuery(pet.pet_id);
  return (
    <div className="mk-o-full mk-o-done">
      <div className="mk-o-done__badge">
        <PetAvatar species={pet.species} photo={showSamples() ? t.portal.owner.demo.petPhotos[pet.species] : null} size={120} />
        <span className="mk-o-done__check" aria-hidden="true">
          <Icon name="check" size={22} strokeWidth={3} />
        </span>
      </div>
      <h1 className="mk-o-done__title">{c.doneTitle(pet.name)}</h1>
      <p className="mk-o-done__text">{c.doneText(pet.package_name)}</p>
      {pet.member_code && (
        <p className="mk-o-done__code">
          <span>{c.memberCode}</span>
          <strong>{pet.member_code}</strong>
        </p>
      )}
      <div className="mk-o-done__actions">
        <Link href={`/gazdi/kartya${query}`} className="mk-o-btn mk-o-btn--primary mk-o-btn--lg mk-o-btn--block">
          {c.openCard}
        </Link>
        <Link href={`/gazdi${query}`} className="mk-o-btn mk-o-btn--glass mk-o-btn--lg mk-o-btn--block">
          {c.home}
        </Link>
      </div>
    </div>
  );
}
