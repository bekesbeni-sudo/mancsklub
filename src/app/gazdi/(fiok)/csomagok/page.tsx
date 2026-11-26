import { connection } from "next/server";
import Link from "next/link";
import { Icon } from "@/components/owner-icons";
import { pickPet } from "@/components/owner-ui";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ownerPets } from "@/lib/owner";
import { getPackages } from "@/lib/queries";
import { t } from "@/messages";
import { PackagePicker } from "./package-picker";

export const instant = false;

// The packages and prices come from the database, as everything price-related. No tab bar (mk-o-full).
export default async function OwnerPackagesPage({ searchParams }: PageProps<"/gazdi/csomagok">) {
  await connection();
  const owner = await requireOwner();
  const db = await getDb();
  const [pets, packages, { kedvenc }] = await Promise.all([ownerPets(db, owner.id), getPackages(db), searchParams]);
  const pet = pickPet(pets, kedvenc);
  const p = t.portal.owner.packages;
  return (
    <div className="mk-o-full" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <Link href={`/gazdi/profil${pet ? `?kedvenc=${encodeURIComponent(pet.pet_id)}` : ""}`} className="mk-o-icon-btn mk-o-btn--glass" aria-label={t.portal.owner.back}>
          <Icon name="back" size={20} strokeWidth={2.2} />
        </Link>
        <div>
          <h1 className="mk-o-h1" style={{ fontSize: 26 }}>{p.title}</h1>
          {pet && <p className="mk-o-sub" style={{ margin: 0 }}>{p.sub(pet.name)}</p>}
        </div>
      </div>
      <PackagePicker packages={packages} species={pet?.species ?? "dog"} current={pet?.state === "active" ? pet.package_code : null} />
    </div>
  );
}
