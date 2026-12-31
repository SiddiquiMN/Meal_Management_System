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
    <div className="mx-auto mt-10 max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-semibold">Sign in</h1>
      <p className="mt-1 text-sm text-slate-500">Use your email or employee code.</p>
      <div className="mt-4">
        <Flash err={sp.err} />
      </div>
      <form action={loginAction} className="space-y-4">
        <Field label="Email or employee code" name="identifier" required autoComplete="username" />
        <Field label="Password" name="password" type="password" required autoComplete="current-password" />
        <button className={`${primaryButton} w-full py-2.5`}>Sign in</button>
      </form>
    </div>
  );
}
