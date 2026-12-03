import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ActionForm } from "@/components/portal";
import { OwnerLoginFrame } from "@/components/owner-shell";
import { OwnerWordmark } from "@/components/owner-ui";
import { Suspense } from "react";
import { t } from "@/messages";
import { DevLogin } from "./dev-login";
import { ownerLogin } from "../actions";

export const metadata: Metadata = { title: t.portal.owner.login.title };

export default function OwnerLoginPage() {
  const l = t.portal.owner.login;
  return (
    <OwnerLoginFrame>
      <OwnerWordmark />
      <div className="mk-login__pets">
        <Image src="/mascots/nozi-sit.webp" alt="" width={52} height={52} />
        <Image src="/mascots/makos-sit.webp" alt="" width={52} height={52} />
      </div>
      <h1 className="mk-o-h1">{l.title}</h1>
      <p className="mk-o-sub">{l.lead}</p>
      <ActionForm action={ownerLogin} submit={l.submit}>
        <label className="mk-label">
          {l.email}
          <input className="mk-input" name="email" type="email" autoComplete="email" autoCapitalize="none" required />
        </label>
        <label className="mk-label">
          {l.password}
          <input className="mk-input" name="password" type="password" autoComplete="current-password" required maxLength={200} />
        </label>
      </ActionForm>
      <p className="mk-o-login__foot">
        {l.noAccount} <Link href="/gazdi/regisztracio" className="mk-o-link">{l.signup}</Link>
      </p>
      <p className="mk-o-login__foot" style={{ marginTop: 8 }}>
        {l.first} <Link href="/gazdi/belepes/jelszo" className="mk-o-link">{l.firstLink}</Link>
      </p>
      <p className="mk-o-login__foot" style={{ marginTop: 8 }}>
        <Link href="/belepes" className="mk-o-link">{l.staff}</Link>
      </p>
      <Suspense fallback={null}>
        <DevLogin />
      </Suspense>
    </OwnerLoginFrame>
  );
}
