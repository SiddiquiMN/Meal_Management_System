import Link from "next/link";
import { Flash, PageHeader, PeriodNav, secondaryButton } from "@/components/ui";
import { PrintButton } from "@/components/print-button";
import { getMealTypes, getOrdersInRange } from "@/lib/queries";
import { addMonths, currentMonth, isMonth, monthLabel, monthRange, taka } from "@/lib/time";

export default async function MonthlyReportPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const month = isMonth(sp.month) ? sp.month : currentMonth();
  const { from, to } = monthRange(month);
  const mealTypes = getMealTypes(false);
  const orders = getOrdersInRange(from, to);

  type Row = {
    id: number;
    code: string;
    name: string;
    dept: string | null;
    counts: Map<number, number>;
    meals: number;
    amount: number;
  };
  const rows = new Map<number, Row>();
  for (const o of orders) {
    const r =
      rows.get(o.user_id) ??
      { id: o.user_id, code: o.employee_code, name: o.name, dept: o.department, counts: new Map(), meals: 0, amount: 0 };
    r.counts.set(o.meal_type_id, (r.counts.get(o.meal_type_id) ?? 0) + 1);
    r.meals += 1;
    r.amount += o.price;
    rows.set(o.user_id, r);
  }
  const list = [...rows.values()].sort((a, b) => a.code.localeCompare(b.code));
  const grandTotal = list.reduce((s, r) => s + r.amount, 0);
  const grandMeals = list.reduce((s, r) => s + r.meals, 0);

  return (
    <>
      <PageHeader title="Monthly employee bill">
        <div className="flex flex-wrap items-center gap-3">
          <PeriodNav
            basePath="/admin/reports/monthly"
            param="month"
            prev={addMonths(month, -1)}
            next={addMonths(month, 1)}
            label={monthLabel(month)}
          />
          <PrintButton />
        </div>
      </PageHeader>
      <Flash ok={sp.ok} err={sp.err} />

      {list.length === 0 ? (
        <p className="text-sm text-slate-500">No meals recorded in {monthLabel(month)}.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm print:border-0">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="p-3 font-medium">Code</th>
                <th className="p-3 font-medium">Employee</th>
                {mealTypes.map((m) => (
                  <th key={m.id} className="p-3 text-center font-medium">
                    {m.name}
                  </th>
                ))}
                <th className="p-3 text-center font-medium">Meals</th>
                <th className="p-3 text-right font-medium">Amount</th>
                <th className="p-3 print:hidden" />
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id} className="border-t border-slate-100">
                  <td className="p-3">{r.code}</td>
                  <td className="p-3">
                    <div className="font-medium">{r.name}</div>
                    <div className="text-xs text-slate-500">{r.dept ?? ""}</div>
                  </td>
                  {mealTypes.map((m) => (
                    <td key={m.id} className="p-3 text-center">
                      {r.counts.get(m.id) ?? "–"}
                    </td>
                  ))}
                  <td className="p-3 text-center">{r.meals}</td>
                  <td className="p-3 text-right font-semibold">{taka(r.amount)}</td>
                  <td className="p-3 text-right print:hidden">
                    <Link className={secondaryButton} href={`/admin/reports/monthly/${r.id}?month=${month}`}>
                      Statement
                    </Link>
                  </td>
                </tr>
              ))}
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold">
                <td className="p-3" colSpan={2}>
                  Total ({list.length} employees)
                </td>
                {mealTypes.map((m) => (
                  <td key={m.id} className="p-3 text-center">
                    {list.reduce((s, r) => s + (r.counts.get(m.id) ?? 0), 0)}
                  </td>
                ))}
                <td className="p-3 text-center">{grandMeals}</td>
                <td className="p-3 text-right">{taka(grandTotal)}</td>
                <td className="print:hidden" />
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
