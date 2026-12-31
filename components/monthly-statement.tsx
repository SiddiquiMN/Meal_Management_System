import type { OrderRow } from "@/lib/queries";
import { formatDate, taka } from "@/lib/time";
import { PrintButton } from "./print-button";

type Props = {
  employee: { name: string; employee_code: string; department: string | null };
  periodLabel: string;
  orders: Pick<OrderRow, "order_date" | "meal_name" | "price">[];
};

export function MonthlyStatement({ employee, periodLabel, orders }: Props) {
  const byDate = new Map<string, { names: string[]; amount: number }>();
  for (const o of orders) {
    const row = byDate.get(o.order_date) ?? { names: [], amount: 0 };
    row.names.push(o.meal_name);
    row.amount += o.price;
    byDate.set(o.order_date, row);
  }
  const dates = [...byDate.keys()].sort();
  const total = orders.reduce((s, o) => s + o.price, 0);

  const summary = new Map<string, { count: number; amount: number }>();
  for (const o of orders) {
    const s = summary.get(o.meal_name) ?? { count: 0, amount: 0 };
    s.count += 1;
    s.amount += o.price;
    summary.set(o.meal_name, s);
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm print:border-0 print:p-0 print:shadow-none">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Meal Bill · {periodLabel}</h2>
          <p className="text-sm text-slate-600">
            {employee.name} · {employee.employee_code}
            {employee.department ? ` · ${employee.department}` : ""}
          </p>
        </div>
        <PrintButton />
      </div>

      {dates.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">No meals recorded for this period.</p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 text-left text-slate-600">
                <tr>
                  <th className="py-2 font-medium">Date</th>
                  <th className="py-2 font-medium">Meals</th>
                  <th className="py-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {dates.map((date) => {
                  const row = byDate.get(date)!;
                  return (
                    <tr key={date} className="border-b border-slate-100">
                      <td className="py-2 whitespace-nowrap">{formatDate(date)}</td>
                      <td className="py-2">{row.names.join(", ")}</td>
                      <td className="py-2 text-right">{taka(row.amount)}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="font-semibold">
                  <td className="pt-3" colSpan={2}>
                    Total ({orders.length} meals)
                  </td>
                  <td className="pt-3 text-right">{taka(total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="mt-6">
            <h3 className="mb-2 text-sm font-semibold text-slate-700">Summary by meal</h3>
            <ul className="grid gap-1 text-sm sm:grid-cols-2">
              {[...summary.entries()].map(([name, s]) => (
                <li key={name} className="flex justify-between border-b border-slate-100 py-1">
                  <span>
                    {name} × {s.count}
                  </span>
                  <span>{taka(s.amount)}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
