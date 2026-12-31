import { MonthlyStatement } from "@/components/monthly-statement";
import { PageHeader, PeriodNav } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getOrdersInRange } from "@/lib/queries";
import { addMonths, currentMonth, isMonth, monthLabel, monthRange } from "@/lib/time";

export default async function BillPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const month = isMonth(sp.month) ? sp.month : currentMonth();
  const { from, to } = monthRange(month);

  return (
    <>
      <PageHeader title="My monthly bill">
        <PeriodNav
          basePath="/bill"
          param="month"
          prev={addMonths(month, -1)}
          next={addMonths(month, 1)}
          label={monthLabel(month)}
        />
      </PageHeader>
      <MonthlyStatement
        employee={user}
        periodLabel={monthLabel(month)}
        orders={getOrdersInRange(from, to, user.id)}
      />
    </>
  );
}
