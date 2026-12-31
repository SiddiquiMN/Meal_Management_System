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
    <header className="sticky top-0 z-20 border-b border-orange-100/80 bg-white/90 shadow-sm backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/meals" className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="food-gradient flex h-9 w-9 items-center justify-center rounded-xl text-lg shadow-sm">🍱</span>
          <span>Meal<span className="text-orange-600">Mate</span></span>
        </Link>
        <nav className="flex flex-wrap gap-4 text-sm">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="font-medium text-slate-600 hover:text-orange-600">
              {l.label}
            </Link>
          ))}
          {user.role === "HR" && (
            <Link href="/admin" className="font-semibold text-violet-600 hover:text-violet-700">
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
            <button className="rounded-lg border border-orange-200 px-3 py-1.5 font-medium text-orange-700 hover:bg-orange-50">Logout</button>
          </form>
        </div>
      </div>
    </header>
  );
}
