import { MealGrid } from "@/components/meal-grid";
import { Card, Flash, PageHeader, PeriodNav } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getMealTypes, getMenu, getOrdersInRange, getWeek } from "@/lib/queries";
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

export default async function MealsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const user = await requireUser();
  const sp = await searchParams;

  const ws = isYmd(sp.week) ? weekStartOf(sp.week) : upcomingWeekStart();
  const week = getWeek(ws);
  const editable = isOpenForEmployees(ws, week);
  const deadline = deadlineOf(ws, week?.deadline_override ?? null);

  const days = weekDays(ws);
  const mealTypes = getMealTypes(true);
  const menu = getMenu(ws);
  const orders = getOrdersInRange(ws, addDays(ws, 5), user.id);
  const selected = orders.map((o) => `${o.order_date}|${o.meal_type_id}`);
  const total = orders.reduce((s, o) => s + o.price, 0);

  return (
    <>
      <PageHeader title="My weekly meals">
        <PeriodNav
          basePath="/meals"
          param="week"
          prev={addDays(ws, -7)}
          next={addDays(ws, 7)}
          label={`${formatDate(ws)} – ${formatDate(addDays(ws, 5))}`}
        />
      </PageHeader>

      <Flash ok={sp.ok} err={sp.err} />

      <div className="mb-5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">
        {editable ? (
          <p>
            <span className="font-semibold text-emerald-700">Open.</span> Turn meals on or off before{" "}
            <b>{formatDeadline(deadline)}</b>. Friday is off.
          </p>
        ) : (
          <p>
            <span className="font-semibold text-rose-700">Closed.</span>{" "}
            {week?.locked ? "This week has been locked by HR." : `Deadline was ${formatDeadline(deadline)}.`}{" "}
            Contact HR for changes.
          </p>
        )}
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3">
        <Card label="Meals selected" value={orders.length} />
        <Card label="Total amount" value={taka(total)} />
        <Card label="Status" value={editable ? "Open" : "Closed"} />
      </div>

      <MealGrid
        days={days}
        mealTypes={mealTypes}
        menu={menu}
        selected={selected}
        editable={editable}
      />

      <p className="mt-3 text-xs text-slate-500">
        Each meal is charged at the price shown when you turn it on. The price list can be changed by HR for future orders.
      </p>
    </>
  );
}
