import type { Metadata } from "next";
import { OwnerStartFrame } from "@/components/owner-shell";
import { formsOpen } from "@/config/site";
import { t } from "@/messages";
import { SignupSteps } from "./signup-steps";

export const metadata: Metadata = { title: t.portal.owner.signup.title, robots: { index: false } };

// The app's signup: the pet first, then the account. Payment comes later, with the company.
export default function OwnerSignupPage() {
  return (
    <OwnerStartFrame>
      {formsOpen() ? <SignupSteps /> : <p className="mk-o-signup__closed">{t.forms.closed}</p>}
    </OwnerStartFrame>
  );
}
