"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { t } from "@/messages";
import { Icon, type IconName } from "./owner-icons";
import { OwnerWordmark } from "./owner-ui";

// The five tabs. The chosen pet (?kedvenc=) travels along, so switching tabs keeps the same pet.
export function OwnerNav() {
  const pathname = usePathname();
  const pet = useSearchParams().get("kedvenc");
  const n = t.portal.owner.nav;
  const query = pet ? `?kedvenc=${encodeURIComponent(pet)}` : "";
  const tabs: { href: string; label: string; icon: IconName; on: boolean }[] = [
    { href: "/gazdi", label: n.home, icon: "home", on: pathname === "/gazdi" },
    { href: "/gazdi/rendelok", label: n.clinics, icon: "pin", on: pathname.startsWith("/gazdi/rendelok") },
    { href: "/gazdi/egeszseg", label: n.health, icon: "folder", on: pathname.startsWith("/gazdi/egeszseg") },
    { href: "/gazdi/kedvezmenyek", label: n.perks, icon: "gift", on: pathname.startsWith("/gazdi/kedvezmenyek") },
    { href: "/gazdi/profil", label: n.profile, icon: "user", on: pathname.startsWith("/gazdi/profil") || pathname.startsWith("/gazdi/tagsag") },
  ];
  return (
    <nav className="mk-o-nav mk-o-glass mk-o-glass--dark" aria-label={t.portal.owner.area}>
      {/* Shown only on a computer, where the tab bar becomes a sidebar. */}
      <Link href={`/gazdi${query}`} className="mk-o-nav__brand"><OwnerWordmark /></Link>
      {tabs.map((tab) => (
        <Link key={tab.href} href={tab.href + query} aria-current={tab.on ? "page" : undefined}>
          <Icon name={tab.icon} size={21} strokeWidth={tab.on ? 1.9 : 1.8} />
          <span>{tab.label}</span>
        </Link>
      ))}
    </nav>
  );
}
