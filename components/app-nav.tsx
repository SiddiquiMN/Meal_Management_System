"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import type { CurrentUser } from "@/lib/auth";

const employeeLinks = [
  { href: "/meals", label: "My Meals", icon: "🍽️" },
  { href: "/bill", label: "My Bill", icon: "▣" },
  { href: "/account", label: "Account", icon: "◉" },
];

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: "⌂" },
  { href: "/admin/orders", label: "Orders", icon: "☷" },
  { href: "/admin/menu", label: "Weekly menu", icon: "▤" },
  { href: "/admin/meal-types", label: "Lunch price", icon: "৳" },
  { href: "/admin/users", label: "Employees", icon: "♙" },
  { href: "/admin/reports/weekly", label: "Weekly report", icon: "▥" },
  { href: "/admin/reports/monthly", label: "Monthly report", icon: "▦" },
  { href: "/admin/audit", label: "Audit log", icon: "◌" },
];

function NavItem({ href, label, icon, active }: { href: string; label: string; icon: string; active: boolean }) {
  return (
    <Link
      href={href}
      className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
        active
          ? "bg-teal-50 text-teal-800 shadow-sm ring-1 ring-teal-100"
          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
      }`}
    >
      <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-sm ${active ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-500 group-hover:bg-orange-50 group-hover:text-orange-600"}`}>
        {icon}
      </span>
      {label}
    </Link>
  );
}

export function AppNav({ user }: { user: CurrentUser }) {
  const pathname = usePathname();
  const isAdmin = user.role === "HR";

  return (
    <aside className="relative z-30 border-b border-slate-200 bg-white md:fixed md:inset-y-0 md:left-0 md:flex md:w-64 md:flex-col md:border-b-0 md:border-r print:hidden">
      <div className="flex items-center justify-between px-4 py-4 md:block md:px-5 md:py-6">
        <Link href="/meals" className="flex items-center gap-3">
          <span className="endow-logo">🍱</span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">Endow<span className="text-teal-600">Meal</span></span>
        </Link>
        <span className="hidden pt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400 md:block">Office dining platform</span>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:block md:flex-1 md:space-y-1 md:overflow-y-auto md:px-3 md:pb-4">
        <p className="hidden px-3 pb-2 pt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 md:block">Workspace</p>
        {employeeLinks.map((link) => <NavItem key={link.href} {...link} active={pathname === link.href} />)}

        {isAdmin && (
          <>
            <p className="hidden px-3 pb-2 pt-7 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 md:block">Administration</p>
            {adminLinks.map((link) => <NavItem key={link.href} {...link} active={pathname === link.href || (link.href !== "/admin" && pathname.startsWith(`${link.href}/`))} />)}
          </>
        )}
      </nav>

      <div className="hidden border-t border-slate-100 p-4 md:block">
        <div className="mb-3 rounded-xl bg-slate-50 px-3 py-2.5">
          <div className="truncate text-sm font-semibold text-slate-800">{user.name}</div>
          <div className="truncate text-xs text-slate-500">{user.employee_code} · {isAdmin ? "HR Admin" : "Employee"}</div>
        </div>
        <form action={logoutAction}>
          <button className="w-full rounded-xl border border-orange-200 px-3 py-2 text-sm font-semibold text-orange-700 hover:bg-orange-50">Sign out</button>
        </form>
      </div>
      <div className="flex items-center gap-3 px-3 pb-3 md:hidden">
        <span className="text-xs text-slate-500">{user.name} · {isAdmin ? "HR" : "Employee"}</span>
        <form action={logoutAction}><button className="rounded-lg border border-orange-200 px-3 py-1 text-xs font-semibold text-orange-700">Sign out</button></form>
      </div>
    </aside>
  );
}
