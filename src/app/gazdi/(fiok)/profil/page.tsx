import { connection } from "next/server";
import Link from "next/link";
import QRCode from "qrcode";
import { Icon, type IconName } from "@/components/owner-icons";
import { OwnerWordmark, PetAvatar, PetSegments, petLine, petQuery, pickPet } from "@/components/owner-ui";
import { site } from "@/config/site";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatDateText, formatFt } from "@/lib/format";
import { ownerPets } from "@/lib/owner";
import { t } from "@/messages";
import { ownerLogout } from "../../actions";

export const instant = false;

function LinkRow({ href, icon, title, sub }: { href: string; icon: IconName; title: string; sub: string }) {
  return (
    <Link href={href} className="mk-o-row">
      <span className="mk-o-tile mk-o-tile--sm"><Icon name={icon} /></span>
      <span className="mk-o-row__text">
        <span className="mk-o-row__title">{title}</span>
        <span className="mk-o-row__sub">{sub}</span>
      </span>
      <span className="mk-o-row__end"><Icon name="chevron" size={18} strokeWidth={2} /></span>
    </Link>
  );
}

export default async function OwnerProfilePage({ searchParams }: PageProps<"/gazdi/profil">) {
  await connection();
  const owner = await requireOwner();
  const db = await getDb();
  const [pets, { kedvenc }] = await Promise.all([ownerPets(db, owner.id), searchParams]);
  const pet = pickPet(pets, kedvenc);
  const p = t.portal.owner.profile;
  const query = petQuery(pet?.pet_id);
  const qr = pet?.member_code
    ? await QRCode.toString(pet.member_code, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#141110", light: "#ffffff" } })
    : null;

  return (
    <>
      <header className="mk-o-head">
        <h1 className="mk-o-h1">{p.title}</h1>
      </header>

      <PetSegments pets={pets} current={pet?.pet_id} base="/gazdi/profil" />

      <div className="mk-o-cols">
      <div className="mk-o-col">
      {pet && (
        <div className="mk-o-profile">
          <PetAvatar species={pet.species} size={96} />
          <div>
            <h2 className="mk-o-profile__name">{pet.name}</h2>
            <p className="mk-o-sub">{petLine(pet)}</p>
          </div>
        </div>
      )}

      {pet?.membership_id && pet.member_code ? (
        <>
          <section className="mk-o-member mk-o-acc" aria-label={p.membershipCard}>
            <div className="mk-o-member__top">
              <OwnerWordmark />
              <span className="mk-o-label" style={{ color: "rgba(255,255,255,.7)" }}>{p.membershipCard}</span>
            </div>
            <div className="mk-o-member__body">
              <div style={{ minWidth: 0 }}>
                <span className="mk-o-member__tier">{pet.package_name}</span>
                <span className="mk-o-member__code">{pet.member_code}</span>
                {pet.last_day && <span className="mk-o-member__valid">{p.validUntil(formatDateText(pet.last_day))}</span>}
                <span className={`mk-o-chip ${pet.state === "active" ? "mk-o-chip--ok" : "mk-o-chip--warn"}`}>
                  ● {t.portal.owner.state[pet.state!]}
                </span>
              </div>
              {/* The SVG comes from our own QR library and holds only the member code. */}
              {qr && <div className="mk-o-member__qr" aria-hidden="true" dangerouslySetInnerHTML={{ __html: qr }} />}
            </div>
            <Link href={`/gazdi/tagsag/${pet.membership_id}/kartya`} className="mk-o-btn mk-o-btn--block">
              <Icon name="qr" size={18} strokeWidth={2} />
              {p.showCard}
            </Link>
          </section>
        </>
      ) : null}
      </div>

      <div className="mk-o-col">
      {pet?.membership_id && pet.member_code ? (
        <>
          <h2 className="mk-o-h2">{p.membership}</h2>
          <div className="mk-o-list mk-o-glass">
            <div className="mk-o-kv">
              <span>{p.package}</span>
              <span>{pet.package_name}<Link href={`/gazdi/csomagok${query}`}>{p.change}</Link></span>
            </div>
            {pet.monthly_fee_ft !== null && (
              <div className="mk-o-kv"><span>{p.fee}</span><span>{formatFt(pet.monthly_fee_ft)}{p.perMonth}</span></div>
            )}
            <div className="mk-o-kv"><span>{p.memberCode}</span><span style={{ fontFamily: "var(--o-mono)" }}>{pet.member_code}</span></div>
            <LinkRow href={`/gazdi/tagsag/${pet.membership_id}`} icon="card" title={p.usage} sub={pet.package_name ?? ""} />
          </div>
        </>
      ) : (
        pet && (
          <div className="mk-o-row mk-o-glass">
            <span className="mk-o-row__text"><span className="mk-o-row__title">{p.noMembership}</span></span>
            <Link href={`/gazdi/csomagok${query}`} className="mk-o-btn mk-o-btn--primary">{t.portal.owner.home.choosePackage}</Link>
          </div>
        )
      )}

      <h2 className="mk-o-h2">{p.health}</h2>
      <div className="mk-o-list mk-o-glass">
        <LinkRow href={`/gazdi/egeszseg${query ? `${query}&` : "?"}szures=oltas`} icon="syringe" title={p.vaccines} sub={p.vaccinesSub} />
        <LinkRow href="/gazdi/egeszseg/korlap" icon="folder" title={p.records} sub={p.recordsSub} />
      </div>

      <h2 className="mk-o-h2">{p.account}</h2>
      <div className="mk-o-list mk-o-glass">
        <LinkRow href="/gazdi" icon="paw" title={p.myPets} sub={p.myPetsSub(pets.length)} />
        <LinkRow href={`mailto:${site.contactEmail}`} icon="help" title={p.help} sub={p.helpSub(site.contactEmail)} />
      </div>

      <form action={ownerLogout}>
        <button type="submit" className="mk-o-btn mk-o-btn--glass mk-o-btn--lg mk-o-btn--block">
          <Icon name="logout" size={18} />
          {p.logout}
        </button>
      </form>
      </div>
      </div>
    </>
  );
}
