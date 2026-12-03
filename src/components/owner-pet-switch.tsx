"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { t } from "@/messages";
import { Icon } from "./owner-icons";
import { PetAvatar, petQuery } from "./owner-ui";

type SwitchPet = { pet_id: string; name: string; species: "dog" | "cat"; photo: string | null };

// The pet's name on the home page. With more than one pet it is a button with a small arrow that opens
// a sheet from the bottom listing the pets; tapping one switches the whole page to it.
export function PetNameSwitch({ pets, current, base }: { pets: SwitchPet[]; current: string; base: string }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const s = t.portal.owner.petSwitch;
  const pet = pets.find((p) => p.pet_id === current) ?? pets[0];

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  if (pets.length < 2) return <h1 className="mk-o-hero__name">{pet.name}</h1>;
  return (
    <>
      <h1 className="mk-o-hero__name">
        <button ref={button} type="button" className="mk-o-hero__switch" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}>
          {pet.name}
          <span className="mk-o-hero__chev" aria-hidden="true"><Icon name="chevron" size={22} strokeWidth={2.2} /></span>
          <span className="sr-only">{s.open}</span>
        </button>
      </h1>
      {open && (
        <div className="mk-o-petsheet" role="dialog" aria-modal="true" aria-label={s.title} onClick={(event) => event.target === event.currentTarget && close()}>
          <div className="mk-o-petsheet__panel">
            <span className="mk-o-petsheet__grip" aria-hidden="true" />
            <div className="mk-o-petsheet__head">
              <h2>{s.title}</h2>
              <button type="button" className="mk-o-petsheet__close" onClick={close} aria-label={s.close} autoFocus>
                <Icon name="close" size={22} />
              </button>
            </div>
            <ul className="mk-o-petsheet__list">
              {pets.map((p) => {
                const on = p.pet_id === pet.pet_id;
                return (
                  <li key={p.pet_id}>
                    <Link href={base + petQuery(p.pet_id)} className="mk-o-petsheet__row" aria-current={on ? "true" : undefined} onClick={() => setOpen(false)}>
                      <PetAvatar species={p.species} photo={p.photo} size={56} />
                      <span className="mk-o-petsheet__name">{p.name}</span>
                      <span className={`mk-o-petsheet__radio${on ? " is-on" : ""}`} aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
