import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/portal";
import { OwnerLoginFrame } from "@/components/owner-shell";
import { OwnerWordmark } from "@/components/owner-ui";
import { t } from "@/messages";
import { setOwnerPassword } from "../../actions";

export const instant = false;

export const metadata: Metadata = {
  title: t.portal.owner.setPassword.title,
  referrer: "same-origin",
  robots: { index: false },
};

// The link is used up only when the form is sent, not on opening it: mail scanners open links on their own.
export default async function SetOwnerPasswordPage({ searchParams }: PageProps<"/gazdi/belepes/link">) {
  const { token } = await searchParams;
  const s = t.portal.owner.setPassword;
  return (
    <OwnerLoginFrame>
      <OwnerWordmark />
      <h1 className="mk-o-h1">{s.title}</h1>
      <p className="mk-o-sub">{s.lead}</p>
      <ActionForm action={setOwnerPassword} submit={s.submit}>
        <input type="hidden" name="token" value={typeof token === "string" ? token : ""} />
        <label className="mk-label">
          {s.password}
          <input className="mk-input" name="password" type="password" autoComplete="new-password" minLength={10} maxLength={200} required />
        </label>
        <label className="mk-label">
          {s.again}
          <input className="mk-input" name="again" type="password" autoComplete="new-password" minLength={10} maxLength={200} required />
        </label>
      </ActionForm>
      <p className="mk-o-login__foot">
        <Link href="/gazdi/belepes/jelszo" className="mk-o-link">{s.again2}</Link>
      </p>
    </OwnerLoginFrame>
  );
}
