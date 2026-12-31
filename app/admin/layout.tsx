import Link from "next/link";
import { requireHR } from "@/lib/auth";

const tabs = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/menu", label: "Weekly menu" },
  { href: "/admin/meal-types", label: "Meals & prices" },
  { href: "/admin/users", label: "Employees" },
  { href: "/admin/reports/weekly", label: "Weekly report" },
  { href: "/admin/reports/monthly", label: "Monthly report" },
  { href: "/admin/audit", label: "Audit log" },
];

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireHR();

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2 print:hidden">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm hover:border-emerald-500 hover:text-emerald-700"
          >
            {t.label}
          </Link>
        ))}
      </div>
      {children}
    </div>
  );
}
