import type { OrderRow } from "@/lib/queries";
import { taka } from "@/lib/time";

type Props = {
  days: { name: string; date: string }[];
  mealTypes: { id: number; name: string }[];
  orders: Pick<OrderRow, "order_date" | "meal_type_id" | "price">[];
};

// Count of each meal per day, plus the money per day. Used by the kitchen and by HR dashboard.
export function KitchenSummary({ days, mealTypes, orders }: Props) {
  const counts = new Map<string, number>();
  const dayAmount = new Map<string, number>();
  for (const o of orders) {
    const k = `${o.order_date}|${o.meal_type_id}`;
    counts.set(k, (counts.get(k) ?? 0) + 1);
    dayAmount.set(o.order_date, (dayAmount.get(o.order_date) ?? 0) + o.price);
  }

  const grandTotal = orders.reduce((s, o) => s + o.price, 0);

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-slate-50 text-left text-slate-600">
          <tr>
            <th className="p-3 font-medium">Meal</th>
            {days.map((d) => (
              <th key={d.date} className="p-3 text-center font-medium">
                {d.name.slice(0, 3)}
              </th>
            ))}
            <th className="p-3 text-center font-medium">Total</th>
          </tr>
        </thead>
        <tbody>
          {mealTypes.map((mt) => {
            const rowTotal = days.reduce((s, d) => s + (counts.get(`${d.date}|${mt.id}`) ?? 0), 0);
            return (
              <tr key={mt.id} className="border-t border-slate-100">
                <td className="p-3 font-medium">{mt.name}</td>
                {days.map((d) => (
                  <td key={d.date} className="p-3 text-center">
                    {counts.get(`${d.date}|${mt.id}`) ?? 0}
                  </td>
                ))}
                <td className="p-3 text-center font-semibold">{rowTotal}</td>
              </tr>
            );
          })}
          <tr className="border-t-2 border-slate-200 bg-slate-50">
            <td className="p-3 font-semibold">Amount (৳)</td>
            {days.map((d) => (
              <td key={d.date} className="p-3 text-center">
                {taka(dayAmount.get(d.date) ?? 0)}
              </td>
            ))}
            <td className="p-3 text-center font-semibold">{taka(grandTotal)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
