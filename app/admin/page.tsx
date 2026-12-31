import { saveWeekSettingsAction } from "@/app/actions/admin";
import { KitchenSummary } from "@/components/kitchen-summary";
import { Card, Field, Flash, PageHeader, PeriodNav, primaryButton } from "@/components/ui";
import { getMealTypes, getOrdersInRange, getUsers, getWeek } from "@/lib/queries";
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

export default async function AdminDashboard({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const ws = isYmd(sp.week) ? weekStartOf(sp.week) : upcomingWeekStart();
  const week = getWeek(ws);
  const open = isOpenForEmployees(ws, week);
  const deadline = deadlineOf(ws, week?.deadline_override ?? null);

  const days = weekDays(ws);
  const mealTypes = getMealTypes(true);
  const orders = getOrdersInRange(ws, addDays(ws, 5));
  const employees = getUsers().filter((u) => u.active && u.role === "EMPLOYEE");
  const orderedIds = new Set(orders.map((o) => o.user_id));
  const notOrdered = employees.filter((e) => !orderedIds.has(e.id));
  const total = orders.reduce((s, o) => s + o.price, 0);

  return (
    <>
      <PageHeader title="HR dashboard">
        <PeriodNav
          basePath="/admin"
          param="week"
          prev={addDays(ws, -7)}
          next={addDays(ws, 7)}
          label={`${formatDate(ws)} – ${formatDate(addDays(ws, 5))}`}
        />
      </PageHeader>
      <Flash ok={sp.ok} err={sp.err} />

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card label="Active employees" value={employees.length} />
        <Card label="Employees ordering" value={orderedIds.size} sub={`${notOrdered.length} not yet`} />
        <Card label="Total meals" value={orders.length} />
        <Card label="Total amount" value={taka(total)} />
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Week control</h2>
          <p className="mt-1 text-sm text-slate-600">
            Status:{" "}
            <span className={open ? "font-medium text-emerald-700" : "font-medium text-rose-700"}>
              {open ? "Open for employees" : "Closed for employees"}
            </span>
            {" · "}Deadline: {formatDeadline(deadline)}
          </p>
          <form action={saveWeekSettingsAction} className="mt-4 space-y-3">
            <input type="hidden" name="week_start" value={ws} />
            <Field
              label="Custom deadline (leave empty for default Thursday 23:59)"
              name="deadline"
              type="datetime-local"
              defaultValue={deadline.replace(" ", "T")}
            />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="locked" defaultChecked={!!week?.locked} className="h-4 w-4" />
              Lock this week now (employees cannot change anything)
            </label>
            <button className={primaryButton}>Save week settings</button>
          </form>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Not ordered yet ({notOrdered.length})</h2>
          {notOrdered.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">Everyone has selected meals for this week.</p>
          ) : (
            <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto text-sm">
              {notOrdered.map((e) => (
                <li key={e.id} className="flex justify-between border-b border-slate-100 py-1">
                  <span>
                    {e.name} <span className="text-slate-500">· {e.employee_code}</span>
                  </span>
                  <span className="text-slate-500">{e.department ?? ""}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <h2 className="mb-2 font-semibold">Kitchen count for this week</h2>
      <KitchenSummary days={days} mealTypes={mealTypes} orders={orders} />
    </>
  );
}
