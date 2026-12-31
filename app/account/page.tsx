import { changePasswordAction } from "@/app/actions/auth";
import { requireUser } from "@/lib/auth";
import { Field, Flash, PageHeader, primaryButton } from "@/components/ui";

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const user = await requireUser();
  const sp = await searchParams;

  return (
    <div className="max-w-md">
      <PageHeader title="Account" />
      <Flash ok={sp.ok} err={sp.err} />

      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 text-sm shadow-sm">
        <div>
          <span className="text-slate-500">Name:</span> {user.name}
        </div>
        <div>
          <span className="text-slate-500">Employee code:</span> {user.employee_code}
        </div>
        <div>
          <span className="text-slate-500">Email:</span> {user.email}
        </div>
        <div>
          <span className="text-slate-500">Department:</span> {user.department ?? "—"}
        </div>
      </div>

      <form action={changePasswordAction} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Change password</h2>
        <Field label="Current password" name="current" type="password" required autoComplete="current-password" />
        <Field label="New password (min 6 characters)" name="next" type="password" required minLength={6} autoComplete="new-password" />
        <Field label="Confirm new password" name="confirm" type="password" required minLength={6} autoComplete="new-password" />
        <button className={primaryButton}>Update password</button>
      </form>
    </div>
  );
}
