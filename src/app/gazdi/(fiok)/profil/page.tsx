import { connection } from "next/server";
import Link from "next/link";
import { Icon, type IconName } from "@/components/owner-icons";
import { PetPhotoPicker } from "@/components/owner-pet-photo";
import { PetSegments, petLine, petQuery, pickPet, showSamples } from "@/components/owner-ui";
import { site } from "@/config/site";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureReferralCode, referralCount, remindersOn } from "@/lib/engagement";
import { formatDateText, formatFt } from "@/lib/format";
import { ownerPets } from "@/lib/owner";
import { t } from "@/messages";
import { ownerLogout, toggleReminders } from "../../actions";
import { InviteCard } from "./invite-card";

export const instant = false;

// One line of the account menu: an icon, a title (and a quieter line under it), an optional value, and a
// chevron when it leads somewhere. Plain rows on the page, as in a banking app's account screen.
function MenuRow({ href, icon, title, sub, end }: { href?: string; icon: IconName; title: string; sub?: string; end?: React.ReactNode }) {
  const body = (
    <>
      <Icon name={icon} size={22} />
      <span className="mk-o-menurow__text">
        <span className="mk-o-menurow__title">{title}</span>
        {sub && <span className="mk-o-menurow__sub">{sub}</span>}
      </span>
      {end && <span className="mk-o-menurow__end">{end}</span>}
      {href && <Icon name="chevron" size={22} strokeWidth={2} />}
    </>
  );
  if (!href) return <div className="mk-o-menurow">{body}</div>;
  return href.startsWith("mailto:") ? <a href={href} className="mk-o-menurow">{body}</a> : <Link href={href} className="mk-o-menurow">{body}</Link>;
}

// "Teszt Gazdi" to "TG", for the round picture until owners can add a photo.
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

export default async function OwnerProfilePage({ searchParams }: PageProps<"/gazdi/profil">) {
  await connection();
  const owner = await requireOwner();
  const db = await getDb();
  const [pets, { kedvenc }, code, invited, reminders] = await Promise.all([
    ownerPets(db, owner.id),
    searchParams,
    ensureReferralCode(db, owner.id),
    referralCount(db, owner.id),
    remindersOn(db, owner.id),
  ]);
  const pet = pickPet(pets, kedvenc);
  const p = t.portal.owner.profile;
  const query = petQuery(pet?.pet_id);

  const o = t.portal.owner;
  const cardHref = pet?.membership_id && pet.member_code ? `/gazdi/tagsag/${pet.membership_id}/kartya` : null;

  return (
    <>
      <header className="mk-o-acct">
        {/* The profile photo: uploading one is not built yet, so development shows a sample photo
            (same as the top bar); the live site shows the initials. */}
        {process.env.NODE_ENV === "development" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="mk-o-acct__avatar is-photo" src={t.portal.owner.demo.avatar} alt="" />
        ) : (
          <span className="mk-o-acct__avatar" aria-hidden="true">{initials(owner.full_name)}</span>
        )}
        <h1 className="mk-o-acct__name">{owner.full_name}</h1>
      </header>

      <div className="mk-o-acct__tiles">
        {cardHref ? (
          <Link href={cardHref} className="mk-o-acct__tile"><Icon name="qr" size={22} />{p.membershipCard}</Link>
        ) : (
          <Link href={`/gazdi/csomagok${query}`} className="mk-o-acct__tile"><Icon name="card" size={22} />{o.home.choosePackage}</Link>
        )}
        <a href={`mailto:${site.contactEmail}`} className="mk-o-acct__tile"><Icon name="help" size={22} />{p.help}</a>
      </div>

      <PetSegments pets={pets} current={pet?.pet_id} base="/gazdi/profil" />

      {pet && (
        <PetPhotoPicker
          key={pet.pet_id}
          petId={pet.pet_id}
          species={pet.species}
          fallback={showSamples() ? o.demo.petPhotos[pet.species] : null}
          size={84}
          editable
        />
      )}

      <div className="mk-o-cols">
        <div className="mk-o-col">
          {pet && (
            <section aria-labelledby="mk-o-pet-title">
              <h2 className="mk-o-menulabel" id="mk-o-pet-title">{p.membership}</h2>
              <div className="mk-o-menu">
                <MenuRow href="/gazdi" icon="paw" title={pet.name} sub={petLine(pet)} />
                {pet.membership_id ? (
                  <>
                    <MenuRow
                      href={`/gazdi/csomagok${query}`}
                      icon="card"
                      title={p.package}
                      sub={p.status(o.state[pet.state!], pet.last_day ? formatDateText(pet.last_day) : null)}
                      end={pet.package_name}
                    />
                    {pet.monthly_fee_ft !== null && <MenuRow icon="calendar" title={p.fee} end={`${formatFt(pet.monthly_fee_ft)}${p.perMonth}`} />}
                    {pet.member_code && <MenuRow icon="shield" title={p.memberCode} end={<span className="mk-o-menurow__code">{pet.member_code}</span>} />}
                    <MenuRow href={`/gazdi/tagsag/${pet.membership_id}`} icon="check" title={p.usage} />
                    {cardHref && <MenuRow href={cardHref} icon="qr" title={p.showCard} />}
                  </>
                ) : (
                  <MenuRow href={`/gazdi/csomagok${query}`} icon="card" title={p.noMembership} sub={o.home.choosePackage} />
                )}
              </div>
            </section>
          )}

          <section aria-labelledby="mk-o-health-title">
            <h2 className="mk-o-menulabel" id="mk-o-health-title">{p.health}</h2>
            <div className="mk-o-menu">
              <MenuRow href={`/gazdi/egeszseg${query ? `${query}&` : "?"}szures=oltas`} icon="syringe" title={p.vaccines} sub={p.vaccinesSub} />
              <MenuRow href="/gazdi/egeszseg/korlap" icon="folder" title={p.records} sub={p.recordsSub} />
            </div>
          </section>
        </div>

        <div className="mk-o-col">
          <InviteCard code={code} signups={invited.signups} members={invited.members} />

          <section aria-labelledby="mk-o-settings-title">
            <h2 className="mk-o-menulabel" id="mk-o-settings-title">{p.settings}</h2>
            <div className="mk-o-menu">
              <form action={toggleReminders} className="mk-o-menurow">
                <input type="hidden" name="on" value={reminders ? "0" : "1"} />
                <Icon name="bell" size={22} />
                <span className="mk-o-menurow__text">
                  <span className="mk-o-menurow__title" id="mk-o-reminders-title">{p.reminders.title}</span>
                  <span className="mk-o-menurow__sub">{owner.viewedBy ? p.reminders.viewOnly : p.reminders.text}</span>
                </span>
                <button
                  type="submit"
                  className="mk-o-switch"
                  role="switch"
                  aria-checked={reminders}
                  aria-labelledby="mk-o-reminders-title"
                  title={reminders ? p.reminders.on : p.reminders.off}
                  disabled={!!owner.viewedBy}
                >
                  <span />
                </button>
              </form>
              <MenuRow href="/gazdi" icon="paw" title={p.myPets} sub={p.myPetsSub(pets.length)} />
              <MenuRow href="/gazdi/rendelok/ajanlas" icon="pin" title={p.clinic.title} sub={p.clinic.sub} />
              <MenuRow href={`mailto:${site.contactEmail}`} icon="help" title={p.help} sub={p.helpSub(site.contactEmail)} />
              <form action={ownerLogout}>
                <button type="submit" className="mk-o-menurow mk-o-menurow--button">
                  <Icon name="logout" size={22} />
                  <span className="mk-o-menurow__text"><span className="mk-o-menurow__title">{p.logout}</span></span>
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
