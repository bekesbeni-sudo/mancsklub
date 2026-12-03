import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { OwnerStartFrame } from "@/components/owner-shell";
import { getOwner } from "@/lib/auth";
import { t } from "@/messages";
import { WelcomeSlides } from "./welcome-slides";

export const metadata: Metadata = { title: t.portal.owner.welcome.title, robots: { index: false } };

// Where the app opens for someone who is not logged in: three slides, then sign up or log in.
export default function OwnerWelcomePage() {
  return (
    <OwnerStartFrame>
      <Suspense fallback={null}>
        <SkipWhenLoggedIn />
      </Suspense>
      <WelcomeSlides />
    </OwnerStartFrame>
  );
}

// A logged-in owner goes straight to the app.
async function SkipWhenLoggedIn() {
  if (await getOwner()) redirect("/gazdi");
  return null;
}
