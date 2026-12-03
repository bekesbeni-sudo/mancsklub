import { connection } from "next/server";
import { ComingSoon, PetSegments, SampleNote, pickPet, showSamples } from "@/components/owner-ui";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ownerPets } from "@/lib/owner";
import { t } from "@/messages";
import { HealthView, type HealthFilter } from "./health-view";

export const instant = false;

// ?szures=oltas opens the timeline on vaccines (the profile page links here like that).
const filters: Record<string, HealthFilter> = { vizsgalat: "visit", oltas: "vaccine", labor: "lab", recept: "prescription" };
const filterFromQuery = (value: string | string[] | undefined): HealthFilter => (typeof value === "string" && filters[value]) || "all";

// Health folder. No medical records are stored yet, so this shows placeholder content on the owner's real pets.
export default async function OwnerHealthPage({ searchParams }: PageProps<"/gazdi/egeszseg">) {
  await connection();
  const owner = await requireOwner();
  const h = t.portal.owner.health;
  if (!showSamples()) return <ComingSoon title={h.title} />;
  const db = await getDb();
  const [pets, { kedvenc, szures }] = await Promise.all([ownerPets(db, owner.id), searchParams]);
  const pet = pickPet(pets, kedvenc);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Budapest" }).format(new Date());

  return (
    <>
      <header className="mk-o-head mk-o-health-area">
        <div>
          <h1 className="mk-o-h1">{h.title}</h1>
          <p className="mk-o-sub">{h.sub}</p>
        </div>
      </header>
      <PetSegments pets={pets} current={pet?.pet_id} base="/gazdi/egeszseg" />
      <SampleNote />
      {pet && (
        <HealthView
          key={pet.pet_id}
          pet={{ id: pet.pet_id, name: pet.name, species: pet.species }}
          today={today}
          initialFilter={filterFromQuery(szures)}
        />
      )}
    </>
  );
}
