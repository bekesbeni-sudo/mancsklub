import { connection } from "next/server";
import { getOwner } from "@/lib/auth";
import { t } from "@/messages";
import { ownerLogout } from "../actions";

// Shown when an admin looks at the owner area as an owner, with the way back to the admin.
export async function ViewingBanner() {
  await connection();
  const owner = await getOwner();
  if (!owner?.viewedBy) return null;
  return (
    <div className="mk-o-viewing" role="status">
      <span>{t.portal.owner.viewing(owner.full_name)}</span>
      <form action={ownerLogout}>
        <button type="submit" className="mk-o-viewing__back">{t.portal.owner.viewingBack}</button>
      </form>
    </div>
  );
}
