import { redirect } from "next/navigation";
import { loginAction } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth";
import { Field, Flash, primaryButton } from "@/components/ui";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  if (await getCurrentUser()) redirect("/meals");
  const sp = await searchParams;

  return (
    <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-4xl items-center gap-8 py-8 md:grid-cols-2">
      <div className="hidden overflow-hidden rounded-3xl p-8 text-white shadow-xl md:block food-gradient">
        <div className="mb-12 text-5xl">🍛</div>
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.24em] text-orange-100">Office dining, simplified</p>
        <h1 className="text-4xl font-black leading-tight">Good food.<br />Better workdays.</h1>
        <p className="mt-5 max-w-xs text-sm leading-6 text-orange-50">Plan your six-day office meals, see the menu, and keep every bill clear in one place.</p>
        <div className="mt-10 flex gap-2 text-xs font-medium">
          <span className="rounded-full bg-white/20 px-3 py-1.5">Sat–Thu</span>
          <span className="rounded-full bg-white/20 px-3 py-1.5">Easy meal toggles</span>
        </div>
      </div>
      <div className="rounded-3xl border border-orange-100 bg-white p-7 shadow-xl shadow-orange-100/50">
        <div className="mb-7 flex items-center gap-3 md:hidden">
          <span className="food-gradient flex h-11 w-11 items-center justify-center rounded-2xl text-xl">🍱</span>
          <span className="text-xl font-bold">Meal<span className="text-orange-600">Mate</span></span>
        </div>
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-orange-600">Welcome back</p>
        <h1 className="text-3xl font-black accent-heading">Sign in</h1>
        <p className="mt-2 text-sm text-slate-500">Use your email or employee code.</p>
        <div className="mt-5">
          <Flash err={sp.err} />
        </div>
        <form action={loginAction} className="space-y-4">
          <Field label="Email or employee code" name="identifier" required autoComplete="username" />
          <Field label="Password" name="password" type="password" required autoComplete="current-password" />
          <button className={`${primaryButton} food-gradient w-full rounded-xl py-3 text-base shadow-lg shadow-orange-200 hover:-translate-y-0.5`}>
            Sign in to MealMate →
          </button>
        </form>
      </div>
    </div>
  );
}
