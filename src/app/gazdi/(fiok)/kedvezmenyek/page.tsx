import { connection } from "next/server";
import { ComingSoon, SampleNote, showSamples } from "@/components/owner-ui";
import { requireOwner } from "@/lib/auth";
import { t } from "@/messages";
import { PerksView } from "./perks-view";

export const instant = false;

// Member perks. No partner offers are agreed yet, so this shows placeholder content.
export default async function OwnerPerksPage() {
  await connection();
  await requireOwner();
  const p = t.portal.owner.perks;
  if (!showSamples()) return <ComingSoon title={p.title} />;
  return (
    <>
      <header>
        <h1 className="mk-o-h1">{p.title}</h1>
        <p className="mk-o-sub">{p.sub}</p>
      </header>
      <SampleNote />
      <PerksView />
    </>
  );
}
