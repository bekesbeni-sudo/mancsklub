"use client";

// The pet's photo (2026-12-03). On the profile page it can be changed (editable): a camera button and a
// text button pick one from the phone. Elsewhere, such as the home page, it only shows the photo.
// For now the picture stays on this phone only (browser storage, shrunk to 480px): it shows how the
// feature will work before photos are stored on the server, which needs decisions first.
import { useId, useState, useSyncExternalStore } from "react";
import { t } from "@/messages";
import { Icon } from "./owner-icons";
import { PetAvatar } from "./owner-ui";

const key = (petId: string) => `mk-pet-photo:${petId}`;
const SIZE = 480;
const EVENT = "mk-pet-photo";

// Follows the stored photo, also when another tab or this page changes it.
function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

function readPhoto(petId: string): string | null {
  try {
    return localStorage.getItem(key(petId));
  } catch {
    return null;
  }
}

// Square-crops and shrinks the picture, so it fits easily in the browser's storage.
async function shrink(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  canvas.getContext("2d")!.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export function PetPhotoPicker({
  petId,
  species,
  fallback,
  size,
  editable = false,
}: {
  petId: string;
  species: "dog" | "cat";
  fallback: string | null;
  size: number;
  editable?: boolean;
}) {
  const s = t.portal.owner.petPhoto;
  const inputId = useId();
  const stored = useSyncExternalStore(subscribe, () => readPhoto(petId), () => null);
  // Shown when the browser will not store the picture (private mode, storage full).
  const [unsaved, setUnsaved] = useState<string | null>(null);
  const photo = unsaved ?? stored;

  const pick = async (file: File | undefined) => {
    if (!file) return;
    try {
      const data = await shrink(file);
      try {
        localStorage.setItem(key(petId), data);
        setUnsaved(null);
        window.dispatchEvent(new Event(EVENT));
      } catch {
        // Storage full or blocked: the photo still shows until the page is left.
        setUnsaved(data);
      }
    } catch (error) {
      console.error("Pet photo could not be read", error);
    }
  };

  const avatar = <PetAvatar species={species} photo={photo ?? fallback} size={size} />;
  if (!editable) return avatar;

  return (
    <div className="mk-o-petphoto-edit">
      <div className="mk-o-petphoto">
        {avatar}
        <label htmlFor={inputId} className="mk-o-petphoto__btn" aria-hidden="true">
          <Icon name="camera" size={18} strokeWidth={2} />
        </label>
      </div>
      <div className="mk-o-petphoto-edit__text">
        <label htmlFor={inputId} className="mk-o-btn mk-o-btn--glass">
          <Icon name="camera" size={18} strokeWidth={2} />
          {photo ? s.change : s.add}
        </label>
        <p className="mk-o-small">{s.note}</p>
      </div>
      <input
        id={inputId}
        className="sr-only"
        type="file"
        accept="image/*"
        onChange={(event) => {
          void pick(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
    </div>
  );
}
