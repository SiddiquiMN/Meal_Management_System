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
      <div className="endow-hero mb-7 p-5 text-white md:p-7">
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-rose-300">EndowMeal · Employee workspace</div>
            <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">Plan your lunch week</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">Choose the days you want lunch. Your menu and daily price are always visible before you switch it on.</p>
          </div>
          <div className="relative z-10 rounded-2xl border border-white/10 bg-white/[0.08] px-4 py-3 text-right backdrop-blur-sm">
            <div className="text-[10px] font-bold uppercase tracking-wider text-white/45">Week total</div>
            <div className="mt-1 text-2xl font-extrabold">{taka(total)}</div>
          </div>
        </div>
      </div>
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

      <div className="surface-card mb-5 px-4 py-3 text-sm">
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
