import { copyMenuAction, saveMenuAction } from "@/app/actions/admin";
import { Flash, PageHeader, PeriodNav, primaryButton, secondaryButton } from "@/components/ui";
import { getMealTypes, getMenu } from "@/lib/queries";
import { addDays, formatDate, formatDayDate, isYmd, upcomingWeekStart, weekDays, weekStartOf } from "@/lib/time";

export default async function AdminMenuPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const ws = isYmd(sp.week) ? weekStartOf(sp.week) : upcomingWeekStart();
  const days = weekDays(ws);
  const mealTypes = getMealTypes(true);
  const menu = getMenu(ws);

  return (
    <>
      <PageHeader title="Weekly menu">
        <PeriodNav
          basePath="/admin/menu"
          param="week"
          prev={addDays(ws, -7)}
          next={addDays(ws, 7)}
          label={`${formatDate(ws)} – ${formatDate(addDays(ws, 5))}`}
        />
      </PageHeader>
      <Flash ok={sp.ok} err={sp.err} />

      <form action={copyMenuAction} className="mb-4 flex flex-wrap items-center gap-3 text-sm">
        <input type="hidden" name="week_start" value={ws} />
        <span className="text-slate-600">Start from last week&apos;s menu:</span>
        <button className={secondaryButton}>Copy previous week</button>
      </form>

      <form action={saveMenuAction} className="space-y-4">
        <input type="hidden" name="week_start" value={ws} />
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[800px] text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                  <th className="p-3 font-medium">Day</th>
                {mealTypes.map((m) => (
                  <th key={m.id} className="p-3 font-medium">
                    {m.name} Menu
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map((day) => (
                <tr key={day.date} className="border-t border-slate-100">
                  <td className="whitespace-nowrap p-3 font-medium">
                    {day.name}
                    <div className="text-xs font-normal text-orange-600">{formatDayDate(day.date)}</div>
                  </td>
                  {mealTypes.map((m) => (
                    <td key={m.id} className="p-2">
                      <input
                        name={`m_${day.index}_${m.id}`}
                        defaultValue={menu[`${day.index}:${m.id}`]?.text ?? ""}
                        placeholder="e.g. Rice, dal, chicken"
                        maxLength={300}
                        className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
                      />
                      <label className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                        ৳
                        <input
                          name={`p_${day.index}_${m.id}`}
                          type="number"
                          min={0}
                          step={1}
                          defaultValue={menu[`${day.index}:${m.id}`]?.price ?? m.price}
                          className="w-24 rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
                        />
                      </label>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">Friday is always off, so there is no Friday row.</p>
        <button className={primaryButton}>Save menu</button>
      </form>
    </>
  );
}
