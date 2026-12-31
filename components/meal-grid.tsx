"use client";

import { useMemo, useOptimistic, useTransition } from "react";
import { setDayMealsAction, toggleMealAction } from "@/app/actions/meals";
import { formatDayDate, taka } from "@/lib/time";

type Day = { index: number; name: string; date: string };
type MealType = { id: number; name: string; price: number };
type MenuCell = { text: string; price: number };

type Props = {
  days: Day[];
  mealTypes: MealType[];
  menu: Record<string, MenuCell>;
  selected: string[];
  editable: boolean;
  targetUserId?: number;
};

const keyOf = (date: string, mealTypeId: number) => `${date}|${mealTypeId}`;

type Change = { keys: string[]; on: boolean };

export function MealGrid({ days, mealTypes, menu, selected, editable, targetUserId }: Props) {
  const [isPending, startTransition] = useTransition();
  const base = useMemo(() => new Set(selected), [selected]);

  const [current, applyOptimistic] = useOptimistic(base, (state: Set<string>, change: Change) => {
    const next = new Set(state);
    for (const k of change.keys) {
      if (change.on) next.add(k);
      else next.delete(k);
    }
    return next;
  });

  function toggle(date: string, mealTypeId: number) {
    const k = keyOf(date, mealTypeId);
    const on = !current.has(k);
    startTransition(async () => {
      applyOptimistic({ keys: [k], on });
      const res = await toggleMealAction(date, mealTypeId, targetUserId);
      if (!res.ok) alert(res.error);
    });
  }

  function setDay(date: string, on: boolean) {
    const keys = mealTypes.map((m) => keyOf(date, m.id));
    startTransition(async () => {
      applyOptimistic({ keys, on });
      const res = await setDayMealsAction(date, on, targetUserId);
      if (!res.ok) alert(res.error);
    });
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[900px] text-sm">
        <thead className="bg-slate-50 text-left text-slate-600">
          <tr>
            <th className="p-3 font-medium">Day</th>
            {mealTypes.map((m) => <th key={`menu-head-${m.id}`} className="p-3 font-medium">{m.name} Menu</th>)}
            {mealTypes.map((m) => <th key={`action-head-${m.id}`} className="p-3 font-medium">{m.name} On/Off</th>)}
            <th className="p-3 text-right font-medium">Day total</th>
          </tr>
        </thead>
        <tbody>
          {days.map((day) => {
            const onMeals = mealTypes.filter((m) => current.has(keyOf(day.date, m.id)));
            const dayAmount = onMeals.reduce((s, m) => s + (menu[`${day.index}:${m.id}`]?.price ?? m.price), 0);
            return (
              <tr key={day.date} className="border-t border-slate-100 align-top">
                <td className="p-3">
                  <div className="font-medium">{day.name}</div>
                  <div className="text-xs font-medium text-orange-600">{formatDayDate(day.date)}</div>
                </td>
                {mealTypes.map((m) => {
                  const menuCell = menu[`${day.index}:${m.id}`];
                  return (
                    <td key={`menu-${m.id}`} className="p-3">
                      <div className="mb-2 min-h-8 text-xs text-slate-600">
                        <div>{menuCell?.text || "—"}</div>
                        <div className="mt-0.5 font-semibold text-orange-600">৳{menuCell?.price ?? m.price}</div>
                      </div>
                    </td>
                  );
                })}
                {mealTypes.map((m) => {
                  const on = current.has(keyOf(day.date, m.id));
                  return (
                    <td key={`action-${m.id}`} className="p-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={on}
                          aria-label={`${day.name} ${m.name}`}
                          disabled={!editable}
                          onClick={() => toggle(day.date, m.id)}
                          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition ${
                            on ? "bg-emerald-500" : "bg-slate-300"
                          } disabled:cursor-not-allowed disabled:opacity-60`}
                        >
                          <span
                            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                              on ? "translate-x-6" : "translate-x-1"
                            }`}
                          />
                        </button>
                        <span className={`text-xs font-medium ${on ? "text-emerald-700" : "text-slate-400"}`}>
                          {on ? "ON" : "OFF"}
                        </span>
                      </div>
                      {editable && (
                        <div className="mt-2 flex gap-1 print:hidden">
                          <button type="button" disabled={isPending} onClick={() => setDay(day.date, true)} className="rounded border border-emerald-200 px-2 py-0.5 text-xs text-emerald-700 hover:bg-emerald-50 disabled:opacity-50">
                            All on
                          </button>
                          <button type="button" disabled={isPending} onClick={() => setDay(day.date, false)} className="rounded border border-rose-200 px-2 py-0.5 text-xs text-rose-700 hover:bg-rose-50 disabled:opacity-50">
                            All off
                          </button>
                        </div>
                      )}
                    </td>
                  );
                })}
                <td className="p-3 text-right">
                  <div className="font-medium">{taka(dayAmount)}</div>
                  <div className="text-xs text-slate-500">{onMeals.length} meal(s)</div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
