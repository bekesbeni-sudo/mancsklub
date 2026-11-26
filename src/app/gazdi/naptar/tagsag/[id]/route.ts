import { site } from "@/config/site";
import { getOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { icsResponse } from "@/lib/ics-response";
import { ownerMembership } from "@/lib/owner";
import { t } from "@/messages";

// The last day of one of the owner's own memberships, as a calendar entry with a reminder a week before.
export async function GET(request: Request, ctx: RouteContext<"/gazdi/naptar/tagsag/[id]">) {
  const owner = await getOwner();
  if (!owner) return Response.redirect(new URL("/gazdi/belepes", request.url), 303);
  const { id } = await ctx.params;
  // The owner check is part of the query, so another owner's membership is not found.
  const membership = await ownerMembership(await getDb(), owner.id, id).catch(() => null);
  if (!membership) return new Response("Not found", { status: 404 });
  const c = t.portal.owner.calendar;
  return icsResponse(
    {
      uid: `membership-${membership.id}-end@${site.domain}`,
      date: membership.last_day,
      title: c.membershipTitle(membership.pet_name, membership.package_name),
      description: c.membershipText,
      remindDaysBefore: 7,
    },
    "tagsag.ics",
  );
}
