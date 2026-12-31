import { KitchenSummary } from "@/components/kitchen-summary";
import { Flash, PageHeader, PeriodNav } from "@/components/ui";
import { PrintButton } from "@/components/print-button";
import { getMealTypes, getOrdersInRange } from "@/lib/queries";
import { addDays, formatDate, isYmd, taka, upcomingWeekStart, weekDays, weekStartOf } from "@/lib/time";

export default async function WeeklyReportPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const ws = isYmd(sp.week) ? weekStartOf(sp.week) : upcomingWeekStart();
  const days = weekDays(ws);
  const mealTypes = getMealTypes(false);
  const orders = getOrdersInRange(ws, addDays(ws, 5));
  const total = orders.reduce((s, o) => s + o.price, 0);

  const byEmployee = new Map<
    number,
    { code: string; name: string; dept: string | null; days: Map<string, string[]>; amount: number }
  >();
  for (const o of orders) {
    const e =
      byEmployee.get(o.user_id) ??
      { code: o.employee_code, name: o.name, dept: o.department, days: new Map<string, string[]>(), amount: 0 };
    const list = e.days.get(o.order_date) ?? [];
    list.push(o.meal_name);
    e.days.set(o.order_date, list);
    e.amount += o.price;
    byEmployee.set(o.user_id, e);
  }
  const employees = [...byEmployee.values()].sort((a, b) => a.code.localeCompare(b.code));

  return (
    <>
      <PageHeader title="Weekly order report">
        <div className="flex flex-wrap items-center gap-3">
          <PeriodNav
            basePath="/admin/reports/weekly"
            param="week"
            prev={addDays(ws, -7)}
            next={addDays(ws, 7)}
            label={`${formatDate(ws)} – ${formatDate(addDays(ws, 5))}`}
          />
          <PrintButton />
        </div>
      </PageHeader>
      <Flash ok={sp.ok} err={sp.err} />

      <div>
        <h2 className="mb-2 font-semibold">1. Kitchen count</h2>
        <KitchenSummary days={days} mealTypes={mealTypes} orders={orders} />

        <h2 className="mb-2 mt-8 font-semibold">2. Employee-wise order</h2>
        {employees.length === 0 ? (
          <p className="text-sm text-slate-500">No orders for this week.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[900px] text-xs sm:text-sm">
              <thead className="bg-slate-50 text-left text-slate-600">
                <tr>
                  <th className="p-2 font-medium">Code</th>
                  <th className="p-2 font-medium">Employee</th>
                  {days.map((d) => (
                    <th key={d.date} className="p-2 font-medium">
                      {d.name.slice(0, 3)}
                      <div className="font-normal">{formatDate(d.date).slice(0, 6)}</div>
                    </th>
                  ))}
                  <th className="p-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((e) => (
                  <tr key={e.code} className="border-t border-slate-100 align-top">
                    <td className="p-2">{e.code}</td>
                    <td className="p-2 font-medium">
                      {e.name}
                      <div className="font-normal text-slate-500">{e.dept ?? ""}</div>
                    </td>
                    {days.map((d) => (
                      <td key={d.date} className="p-2">
                        {(e.days.get(d.date) ?? []).join(", ") || "–"}
                      </td>
                    ))}
                    <td className="p-2 text-right font-semibold">{taka(e.amount)}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold">
                  <td className="p-2" colSpan={2}>
                    Total ({employees.length} employees, {orders.length} meals)
                  </td>
                  {days.map((d) => (
                    <td key={d.date} className="p-2" />
                  ))}
                  <td className="p-2 text-right">{taka(total)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
