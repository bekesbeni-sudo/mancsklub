import { Suspense } from "react";
import { OwnerShell } from "@/components/owner-shell";
import { ViewingBanner } from "./viewing-banner";

// Private pages read the login on every request, so they cannot be instant.
export const instant = false;

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <OwnerShell
      banner={
        <Suspense fallback={null}>
          <ViewingBanner />
        </Suspense>
      }
    >
      {children}
    </OwnerShell>
  );
}
