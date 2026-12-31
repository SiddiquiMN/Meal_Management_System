import Link from "next/link";
import { Flash, PageHeader, PeriodNav, secondaryButton } from "@/components/ui";
import { getOrdersInRange, getUsers } from "@/lib/queries";
import { addDays, formatDate, isYmd, taka, upcomingWeekStart, weekDays, weekStartOf } from "@/lib/time";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const ws = isYmd(sp.week) ? weekStartOf(sp.week) : upcomingWeekStart();
  const days = weekDays(ws);
  const employees = getUsers().filter((u) => u.active && u.role === "EMPLOYEE");
  const orders = getOrdersInRange(ws, addDays(ws, 5));

  const perUserDay = new Map<string, number>();
  const perUserAmount = new Map<number, number>();
  for (const o of orders) {
    const k = `${o.user_id}|${o.order_date}`;
    perUserDay.set(k, (perUserDay.get(k) ?? 0) + 1);
    perUserAmount.set(o.user_id, (perUserAmount.get(o.user_id) ?? 0) + o.price);
  }

  return (
    <>
      <PageHeader title="Employee orders">
        <PeriodNav
          basePath="/admin/orders"
          param="week"
          prev={addDays(ws, -7)}
          next={addDays(ws, 7)}
          label={`${formatDate(ws)} – ${formatDate(addDays(ws, 5))}`}
        />
      </PageHeader>
      <Flash ok={sp.ok} err={sp.err} />
      <p className="mb-3 text-sm text-slate-600">Number of meals per day. Click Edit to change an employee&apos;s meals (HR can edit anytime).</p>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="p-3 font-medium">Code</th>
              <th className="p-3 font-medium">Employee</th>
              {days.map((d) => (
                <th key={d.date} className="p-3 text-center font-medium">
                  {d.name.slice(0, 3)}
                  <div className="text-xs font-normal">{formatDate(d.date).slice(0, 6)}</div>
                </th>
              ))}
              <th className="p-3 text-right font-medium">Amount</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id} className="border-t border-slate-100">
                <td className="p-3 text-slate-600">{e.employee_code}</td>
                <td className="p-3">
                  <div className="font-medium">{e.name}</div>
                  <div className="text-xs text-slate-500">{e.department ?? ""}</div>
                </td>
                {days.map((d) => {
                  const n = perUserDay.get(`${e.id}|${d.date}`) ?? 0;
                  return (
                    <td key={d.date} className={`p-3 text-center ${n ? "font-semibold text-emerald-700" : "text-slate-300"}`}>
                      {n || "–"}
                    </td>
                  );
                })}
                <td className="p-3 text-right">{taka(perUserAmount.get(e.id) ?? 0)}</td>
                <td className="p-3 text-right">
                  <Link className={secondaryButton} href={`/admin/orders/${e.id}?week=${ws}`}>
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
