import Link from "next/link";
import { notFound } from "next/navigation";
import { MonthlyStatement } from "@/components/monthly-statement";
import { PageHeader, PeriodNav, secondaryButton } from "@/components/ui";
import { getOrdersInRange, getUserById } from "@/lib/queries";
import { addMonths, currentMonth, isMonth, monthLabel, monthRange } from "@/lib/time";

export default async function EmployeeStatementPage({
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

  const month = isMonth(sp.month) ? sp.month : currentMonth();
  const { from, to } = monthRange(month);

  return (
    <>
      <PageHeader title="Employee statement">
        <div className="flex flex-wrap items-center gap-3">
          <Link className={secondaryButton} href={`/admin/reports/monthly?month=${month}`}>
            ← All employees
          </Link>
          <PeriodNav
            basePath={`/admin/reports/monthly/${user.id}`}
            param="month"
            prev={addMonths(month, -1)}
            next={addMonths(month, 1)}
            label={monthLabel(month)}
          />
        </div>
      </PageHeader>
      <MonthlyStatement
        employee={user}
        periodLabel={monthLabel(month)}
        orders={getOrdersInRange(from, to, user.id)}
      />
    </>
  );
}
