import { site } from "@/config/site";
import { t } from "@/messages";

// The app's loading animation (2026-12-02): the paw logo breathing, and paw prints walking under it.
// People who turn motion off see it standing still.
export function OwnerLoader({ label }: { label?: string }) {
  return (
    <div className="mk-o-loader" role="status" aria-live="polite">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="mk-o-loader__mark" src={site.mark} alt="" width={88} height={88} />
      <div className="mk-o-loader__trail" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <svg key={i} className="mk-o-loader__paw" style={{ "--i": i } as React.CSSProperties} viewBox="0 0 24 24" width="18" height="18">
            <circle cx="6.5" cy="9.5" r="2" />
            <circle cx="10" cy="5.5" r="2" />
            <circle cx="14" cy="5.5" r="2" />
            <circle cx="17.5" cy="9.5" r="2" />
            <path d="M12 11c-2.6 0-5 3.2-5 5.6 0 1.6 1.2 2.4 2.6 2.4 1 0 1.6-.5 2.4-.5s1.4.5 2.4.5c1.4 0 2.6-.8 2.6-2.4C17 14.2 14.6 11 12 11z" />
          </svg>
        ))}
      </div>
      <p className="mk-o-loader__label">{label ?? t.portal.owner.loader.loading}</p>
    </div>
  );
}
