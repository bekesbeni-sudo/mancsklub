"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { site } from "@/config/site";
import { t } from "@/messages";
import { Icon, type IconName } from "./owner-icons";
import { OwnerWordmark } from "./owner-ui";

// How far a finger moves before a press counts as a drag rather than a tap.
const DRAG_START_PX = 6;

// The four tabs, plus a round button beside them that opens a tile menu (profile lives there and in the
// top bar). The chosen pet (?kedvenc=) travels along, so switching tabs keeps the same pet.
// On a phone the bar is a glass pill with a glass "lens" over the current tab. The lens slides to a tapped tab,
// and it can be dragged along the bar with a finger: it follows the finger and opens the tab it is let go over.
export function OwnerNav() {
  const pathname = usePathname();
  const router = useRouter();
  const pet = useSearchParams().get("kedvenc");
  const n = t.portal.owner.nav;
  const query = pet ? `?kedvenc=${encodeURIComponent(pet)}` : "";
  const tabs: { href: string; label: string; icon: IconName; on: boolean }[] = [
    { href: "/gazdi", label: n.home, icon: "home", on: pathname === "/gazdi" },
    { href: "/gazdi/rendelok", label: n.clinics, icon: "pin", on: pathname.startsWith("/gazdi/rendelok") },
    { href: "/gazdi/egeszseg", label: n.health, icon: "folder", on: pathname.startsWith("/gazdi/egeszseg") },
    { href: "/gazdi/kedvezmenyek", label: n.perks, icon: "gift", on: pathname.startsWith("/gazdi/kedvezmenyek") },
  ];
  const profileOn = pathname.startsWith("/gazdi/profil") || pathname.startsWith("/gazdi/tagsag");
  const [menu, setMenu] = useState(false);
  // The menu closes when a page opens, and with Escape; the page behind it does not scroll meanwhile.
  useEffect(() => setMenu(false), [pathname]);
  useEffect(() => {
    if (!menu) return;
    const key = (event: KeyboardEvent) => event.key === "Escape" && setMenu(false);
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = "";
    };
  }, [menu]);
  const current = tabs.findIndex((tab) => tab.on);

  // A tapped tab, shown at once while its page loads. It only counts on the page it was tapped on.
  const [pending, setPending] = useState<{ index: number; from: string } | null>(null);
  // The lens position while a finger drags it, in tabs (0 to 4, fractions in between).
  const [drag, setDrag] = useState<number | null>(null);
  const start = useRef<{ x: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);
  const bar = useRef<HTMLElement>(null);

  const settled = pending && pending.from === pathname ? pending.index : current;
  const position = drag ?? settled;

  // Where along the bar a finger is, in tabs.
  function tabAt(clientX: number): number {
    const links = bar.current?.querySelectorAll<HTMLElement>("a[data-tab]");
    if (!links?.length) return 0;
    const first = links[0].getBoundingClientRect();
    const last = links[links.length - 1].getBoundingClientRect();
    const width = (last.right - first.left) / links.length;
    return Math.min(Math.max((clientX - first.left) / width - 0.5, 0), links.length - 1);
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    // The computer sidebar has no lens; a mouse press there is a plain click.
    if (event.button !== 0 || window.matchMedia("(min-width: 960px)").matches) return;
    start.current = { x: event.clientX, moved: false };
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const s = start.current;
    if (!s) return;
    if (!s.moved) {
      if (Math.abs(event.clientX - s.x) < DRAG_START_PX) return;
      s.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setDrag(tabAt(event.clientX));
  }

  function onPointerEnd(event: PointerEvent<HTMLElement>) {
    const s = start.current;
    start.current = null;
    if (!s?.moved) return;
    const index = Math.round(tabAt(event.clientX));
    setDrag(null);
    justDragged.current = true;
    setPending({ index, from: pathname });
    if (index !== current) router.push(tabs[index].href + query);
  }

  function onPointerCancel() {
    start.current = null;
    setDrag(null);
  }

  return (
    <>
    <nav
      ref={bar}
      className={`mk-o-nav mk-o-glass mk-o-glass--dark${drag !== null ? " is-dragging" : ""}`}
      aria-label={t.portal.owner.area}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerCancel}
      // The click that ends a drag must not also open the link under the finger.
      onClickCapture={(event) => {
        if (justDragged.current) {
          justDragged.current = false;
          event.preventDefault();
        }
      }}
    >
      {/* Shown only on a computer, where the tab bar becomes a sidebar. */}
      <Link href={`/gazdi${query}`} className="mk-o-nav__brand"><OwnerWordmark /></Link>
      {position >= 0 && <span className="mk-o-nav__lens" style={{ "--pos": position } as CSSProperties} aria-hidden="true" />}
      {tabs.map((tab, index) => {
        const lit = drag !== null ? Math.round(drag) === index : settled === index;
        return (
          <Link
            key={tab.href}
            href={tab.href + query}
            data-tab
            aria-current={tab.on ? "page" : undefined}
            className={lit ? "is-lit" : undefined}
            onClick={() => setPending({ index, from: pathname })}
            draggable={false}
          >
            <Icon name={tab.icon} size={21} strokeWidth={lit ? 1.9 : 1.8} />
            <span>{tab.label}</span>
          </Link>
        );
      })}
      {/* On a computer the sidebar lists the profile too; on a phone it is in the top bar and the menu. */}
      <Link href={`/gazdi/profil${query}`} className="mk-o-nav__profile" aria-current={profileOn ? "page" : undefined}>
        <Icon name="user" size={21} strokeWidth={1.8} />
        <span>{n.profile}</span>
      </Link>
    </nav>
    <button type="button" className="mk-o-menu-btn" onClick={() => setMenu(true)} aria-label={t.portal.owner.menu.open} aria-expanded={menu}>
      <Icon name="grid" size={24} strokeWidth={1.8} />
    </button>
    {menu && <TileMenu query={query} onClose={() => setMenu(false)} />}
    </>
  );
}

// The tile menu behind the round button: a board of quick actions that pops up tile by tile.
function TileMenu({ query, onClose }: { query: string; onClose: () => void }) {
  const m = t.portal.owner.menu;
  const tile = (href: string, icon: IconName, title: string, sub?: string, extra = "") => (
    <Link href={href} onClick={onClose} className={`mk-o-tilemenu__tile${extra}`}>
      <span className="mk-o-tilemenu__ic"><Icon name={icon} size={20} /></span>
      <span>
        {title}
        {sub && <span className="mk-o-tilemenu__sub">{sub}</span>}
      </span>
    </Link>
  );
  return (
    <div className="mk-o-tilemenu" role="dialog" aria-modal="true" aria-label={m.label} onClick={(event) => event.target === event.currentTarget && onClose()}>
      <nav className="mk-o-tilemenu__grid" aria-label={m.label}>
        {tile(`/gazdi/kartya${query}`, "qr", m.card, m.cardSub, " is-wide is-card")}
        {tile(`/gazdi/rendelok${query}`, "pin", m.clinics, m.clinicsSub, " is-tall is-blue")}
        {tile(`/gazdi/egeszseg${query}`, "folder", m.health, m.healthSub, " is-wide is-sage")}
        {tile(`/gazdi/profil${query}`, "user", m.profile, m.profileSub, " is-wide")}
        <a href={`mailto:${site.contactEmail}`} className="mk-o-tilemenu__tile">
          <span className="mk-o-tilemenu__ic"><Icon name="help" size={20} /></span>
          <span>{m.help}</span>
        </a>
      </nav>
      <button type="button" className="mk-o-menu-btn mk-o-menu-btn--close" onClick={onClose} aria-label={m.close} autoFocus>
        <Icon name="close" size={24} strokeWidth={2} />
      </button>
    </div>
  );
}


// On the home page only (2026-12-02): a "find a clinic" bar on the background video, above the white
// sheet. The profile is in the tile menu. Other pages start with their own title.
export function OwnerTopBar() {
  const pathname = usePathname();
  const pet = useSearchParams().get("kedvenc");
  const query = pet ? `?kedvenc=${encodeURIComponent(pet)}` : "";
  const o = t.portal.owner;
  if (pathname !== "/gazdi") return null;
  return (
    // The bar sits on the background video (owner-light.css).
    <div className="mk-o-topbar mk-o-topbar--home">
      <Link href={`/gazdi/rendelok${query}`} className="mk-o-topbar__search">
        <Icon name="search" size={22} />
        <span>{o.topSearch}</span>
      </Link>
    </div>
  );
}
