import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import type { CurrentUser } from "@/lib/auth";

export function AppNav({ user }: { user: CurrentUser }) {
  const links = [
    { href: "/meals", label: "My Meals" },
    { href: "/bill", label: "My Bill" },
    { href: "/account", label: "Account" },
  ];

  return (
    <header className="border-b border-slate-200 bg-white print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/meals" className="font-semibold text-emerald-700">
          Meal System
        </Link>
        <nav className="flex flex-wrap gap-4 text-sm">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-slate-700 hover:text-emerald-700">
              {l.label}
            </Link>
          ))}
          {user.role === "HR" && (
            <Link href="/admin" className="font-medium text-rose-600 hover:text-rose-700">
              HR Admin
            </Link>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          <span className="text-slate-600">
            {user.name}
            {user.role === "HR" && " (HR)"}
          </span>
          <form action={logoutAction}>
            <button className="rounded-md border border-slate-300 px-3 py-1 hover:bg-slate-100">Logout</button>
          </form>
        </div>
      </div>
    </header>
  );
}
