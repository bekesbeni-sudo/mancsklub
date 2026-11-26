import { site } from "@/config/site";
import { pickPet, showSamples } from "@/components/owner-ui";
import { getOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { icsResponse } from "@/lib/ics-response";
import { ownerPets } from "@/lib/owner";
import { t } from "@/messages";

// An upcoming vaccine or check-up from the health folder's sample content. Development only, like the folder.
export async function GET(request: Request, ctx: RouteContext<"/gazdi/naptar/minta/[index]">) {
  if (!showSamples()) return new Response("Not found", { status: 404 });
  const owner = await getOwner();
  if (!owner) return Response.redirect(new URL("/gazdi/belepes", request.url), 303);
  const pets = await ownerPets(await getDb(), owner.id);
  const pet = pickPet(pets, new URL(request.url).searchParams.get("kedvenc") ?? undefined);
  const { index } = await ctx.params;
  const item = pet ? t.portal.owner.demo.pets[pet.species].upcoming[Number(index)] : undefined;
  if (!pet || !item) return new Response("Not found", { status: 404 });
  return icsResponse(
    {
      uid: `sample-${pet.pet_id}-${item.on}@${site.domain}`,
      date: item.on,
      title: t.portal.owner.calendar.eventTitle(pet.name, item.title),
      description: item.sub,
      remindDaysBefore: 1,
    },
    "esemeny.ics",
  );
}
