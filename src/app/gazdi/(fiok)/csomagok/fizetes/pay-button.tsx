"use client";

import { useActionState } from "react";
import { t } from "@/messages";
import { demoCheckout } from "../../../actions";

export function PayButton({ petId, packageCode, label }: { petId: string; packageCode: string; label: string }) {
  const [state, action, pending] = useActionState(demoCheckout, {});
  return (
    <form action={action} className="mk-o-checkout__pay">
      <input type="hidden" name="pet" value={petId} />
      <input type="hidden" name="package" value={packageCode} />
      {state.error && (
        <p className="mk-msg mk-msg--err" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="mk-o-btn mk-o-btn--primary mk-o-btn--lg mk-o-btn--block" disabled={pending}>
        {pending ? t.portal.owner.checkout.paying : label}
      </button>
    </form>
  );
}
