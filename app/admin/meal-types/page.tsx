import { createMealTypeAction, saveMealTypesAction } from "@/app/actions/admin";
import { Field, Flash, PageHeader, primaryButton, inputClass } from "@/components/ui";
import { getMealTypes } from "@/lib/queries";

export default async function MealTypesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const mealTypes = getMealTypes(false);

  return (
    <>
      <PageHeader title="Meals & prices" />
      <Flash ok={sp.ok} err={sp.err} />
      <p className="mb-4 text-sm text-slate-600">
        Set the price (৳) of each meal. Price changes apply to orders made after the change; old orders keep their price.
        Turn a meal off to hide it from employees.
      </p>

      <form action={saveMealTypesAction} className="mb-8 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[600px] text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="p-3 font-medium">Meal name</th>
              <th className="p-3 font-medium">Price (৳)</th>
              <th className="p-3 font-medium">Order</th>
              <th className="p-3 font-medium">Active</th>
            </tr>
          </thead>
          <tbody>
            {mealTypes.map((m) => (
              <tr key={m.id} className="border-t border-slate-100">
                <td className="p-2">
                  <input type="hidden" name="id" value={m.id} />
                  <input name={`name_${m.id}`} defaultValue={m.name} maxLength={60} required className={inputClass} />
                </td>
                <td className="p-2">
                  <input name={`price_${m.id}`} type="number" min={0} step={1} defaultValue={m.price} className={inputClass} />
                </td>
                <td className="p-2">
                  <input name={`sort_${m.id}`} type="number" min={0} defaultValue={m.sort_order} className={`${inputClass} w-24`} />
                </td>
                <td className="p-2">
                  <input name={`active_${m.id}`} type="checkbox" defaultChecked={!!m.active} className="h-5 w-5" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="border-t border-slate-100 p-3">
          <button className={primaryButton}>Save changes</button>
        </div>
      </form>

      <form action={createMealTypeAction} className="max-w-xl space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Add a new meal</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Meal name" name="name" required maxLength={60} placeholder="e.g. Late Dinner" />
          <Field label="Price (৳)" name="price" type="number" min={0} step={1} defaultValue={0} />
          <Field label="Order" name="sort_order" type="number" min={0} defaultValue={mealTypes.length + 1} />
        </div>
        <button className={primaryButton}>Add meal</button>
      </form>
    </>
  );
}
