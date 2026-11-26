import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/portal";
import { OwnerLoginFrame } from "@/components/owner-shell";
import { OwnerWordmark } from "@/components/owner-ui";
import { t } from "@/messages";
import { requestPasswordLink } from "../../actions";

export const metadata: Metadata = { title: t.portal.owner.passwordLink.title, robots: { index: false } };

// First login and forgotten password: both get a link that sets the password.
export default function OwnerPasswordLinkPage() {
  const p = t.portal.owner.passwordLink;
  return (
    <OwnerLoginFrame>
      <OwnerWordmark />
      <h1 className="mk-o-h1">{p.title}</h1>
      <p className="mk-o-sub">{p.lead}</p>
      <ActionForm action={requestPasswordLink} submit={p.submit}>
        <label className="mk-label">
          {t.portal.owner.login.email}
          <input className="mk-input" name="email" type="email" autoComplete="email" autoCapitalize="none" required />
        </label>
      </ActionForm>
      <p className="mk-o-login__foot">
        <Link href="/gazdi/belepes" className="mk-o-link">{p.back}</Link>
      </p>
    </OwnerLoginFrame>
  );
}
