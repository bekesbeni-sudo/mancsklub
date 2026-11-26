import { connection } from "next/server";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { partnerClinics } from "@/lib/owner";
import { ClinicList } from "./clinic-list";

export const instant = false;

export default async function OwnerClinicsPage() {
  await connection();
  await requireOwner();
  const clinics = await partnerClinics(await getDb());
  return <ClinicList clinics={clinics} />;
}
