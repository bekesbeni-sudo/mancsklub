import { connection } from "next/server";
import { redirect } from "next/navigation";
import { petQuery, pickPet } from "@/components/owner-ui";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ownerPets } from "@/lib/owner";

export const instant = false;

// "Tagkártya" in the quick menu: opens the chosen pet's member card, or the packages when it has none.
export default async function OwnerCardShortcut({ searchParams }: PageProps<"/gazdi/kartya">) {
  await connection();
  const owner = await requireOwner();
  const db = await getDb();
  const [pets, { kedvenc }] = await Promise.all([ownerPets(db, owner.id), searchParams]);
  const pet = pickPet(pets, kedvenc);
  if (pet?.membership_id && pet.member_code) redirect(`/gazdi/tagsag/${pet.membership_id}/kartya`);
  redirect(`/gazdi/csomagok${petQuery(pet?.pet_id)}`);
}
