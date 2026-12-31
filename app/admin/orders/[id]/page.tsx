import Link from "next/link";
import { notFound } from "next/navigation";
import { MealGrid } from "@/components/meal-grid";
import { Flash, PageHeader, PeriodNav, secondaryButton } from "@/components/ui";
import { getMealTypes, getMenu, getOrdersInRange, getUserById, getWeek } from "@/lib/queries";
import {
  addDays,
  deadlineOf,
  formatDate,
  formatDeadline,
  isOpenForEmployees,
  isYmd,
  taka,
  upcomingWeekStart,
  weekDays,
  weekStartOf,
} from "@/lib/time";

export default async function AdminEmployeeOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const user = getUserById(Number(id));
  if (!user) notFound();

  const ws = isYmd(sp.week) ? weekStartOf(sp.week) : upcomingWeekStart();
  const week = getWeek(ws);
  const open = isOpenForEmployees(ws, week);
  const deadline = deadlineOf(ws, week?.deadline_override ?? null);

  const orders = getOrdersInRange(ws, addDays(ws, 5), user.id);
  const total = orders.reduce((s, o) => s + o.price, 0);

  return (
    <>
      <PageHeader title={`${user.name} · ${user.employee_code}`}>
        <PeriodNav
          basePath={`/admin/orders/${user.id}`}
          param="week"
          prev={addDays(ws, -7)}
          next={addDays(ws, 7)}
          label={`${formatDate(ws)} – ${formatDate(addDays(ws, 5))}`}
        />
      </PageHeader>
      <Flash ok={sp.ok} err={sp.err} />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">
        <span>
          Employee deadline: {formatDeadline(deadline)} ·{" "}
          {open ? <b className="text-emerald-700">open</b> : <b className="text-rose-700">closed</b>} — as HR you can edit
          anytime.
        </span>
        <span className="flex gap-2">
          <span className="font-medium">
            {orders.length} meals · {taka(total)}
          </span>
          <Link className={secondaryButton} href={`/admin/reports/monthly/${user.id}`}>
            Monthly statement
          </Link>
        </span>
      </div>

      <MealGrid
        days={weekDays(ws)}
        mealTypes={getMealTypes(true)}
        menu={getMenu(ws)}
        selected={orders.map((o) => `${o.order_date}|${o.meal_type_id}`)}
        editable
        targetUserId={user.id}
      />
    </>
  );
}
