import { connection } from "next/server";
import { getDb } from "@/lib/db";
import { t } from "@/messages";
import { devOwnerLogin } from "../actions";

// One button per owner, on the developer's own computer only. The live site renders nothing here.
export async function DevLogin() {
  if (process.env.NODE_ENV !== "development") return null;
  await connection();
  const d = t.portal.owner.dev;
  const owners = await (await getDb()).query<{ id: string; full_name: string; pets: string | null }>(
    `select o.id, o.full_name, string_agg(p.name, ', ' order by p.name) as pets
     from owners o left join pets p on p.owner_id = o.id
     group by o.id order by count(p.id) desc, o.full_name limit 8`,
  );
  return (
    <section className="mk-o-dev" aria-label={d.title}>
      <p className="mk-o-label">{d.title}</p>
      <p className="mk-o-small">{d.lead}</p>
      {owners.length === 0 && <p className="mk-o-small">{d.none}</p>}
      {owners.map((owner) => (
        <form key={owner.id} action={devOwnerLogin}>
          <input type="hidden" name="owner" value={owner.id} />
          <button type="submit" className="mk-o-btn mk-o-btn--glass mk-o-btn--block">
            {d.enter(owner.full_name)}
            {owner.pets && <span className="mk-o-small">({owner.pets})</span>}
          </button>
        </form>
      ))}
    </section>
  );
}
