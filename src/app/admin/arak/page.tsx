import { connection } from "next/server";
import { ActionForm } from "@/components/portal";
import { PageHead } from "@/components/shell";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { familyDiscountPercent } from "@/lib/engagement";
import { listPrices, listServices } from "@/lib/portal-queries";
import { t } from "@/messages";
import { addPrice, saveFamilyDiscount } from "../actions";
import { PriceForm } from "../price-form";
import { PriceTable } from "../price-table";

export const instant = false;

export default async function PricesPage() {
  await connection();
  await requireAdmin();
  const a = t.portal.admin.prices;
  const db = await getDb();
  const [prices, services, family] = await Promise.all([listPrices(db, null), listServices(db), familyDiscountPercent(db)]);
  return (
    <>
      <PageHead title={a.title} sub={a.sub} />
      <section className="mk-panel">
        <h2 className="mk-h">{a.familyTitle}</h2>
        <p className="mk-muted" style={{ marginTop: -8, marginBottom: 16 }}>{a.familyHint}</p>
        <ActionForm action={saveFamilyDiscount} submit={a.familySave} variant="secondary">
          <label className="mk-label" style={{ maxWidth: 200 }}>
            {a.familyLabel}
            <input className="mk-input" name="percent" type="number" min={0} max={50} step={0.5} defaultValue={family} required />
          </label>
        </ActionForm>
      </section>
      <section className="mk-panel">
        <h2 className="mk-h">{a.addTitle}</h2>
        <PriceForm action={addPrice.bind(null, null)} services={services} />
      </section>
      <section className="mk-panel">
        <PriceTable rows={prices} />
      </section>
    </>
  );
}
