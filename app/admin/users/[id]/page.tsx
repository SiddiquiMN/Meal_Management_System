import Link from "next/link";
import { notFound } from "next/navigation";
import { updateUserAction } from "@/app/actions/admin";
import { requireHR } from "@/lib/auth";
import { Field, Flash, PageHeader, primaryButton, secondaryButton, inputClass } from "@/components/ui";
import { getUserById } from "@/lib/queries";

export default async function EditUserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const hr = await requireHR();
  const { id } = await params;
  const sp = await searchParams;
  const user = getUserById(Number(id));
  if (!user) notFound();

  return (
    <div className="max-w-3xl">
      <PageHeader title={`Edit · ${user.name}`}>
        <Link className={secondaryButton} href="/admin/users">
          ← Back to employees
        </Link>
      </PageHeader>
      <Flash ok={sp.ok} err={sp.err} />

      <form action={updateUserAction} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <input type="hidden" name="id" value={user.id} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Employee code *" name="employee_code" required defaultValue={user.employee_code} />
          <Field label="Full name *" name="name" required defaultValue={user.name} />
          <Field label="Email *" name="email" type="email" required defaultValue={user.email} />
          <Field label="Phone" name="phone" defaultValue={user.phone ?? ""} />
          <Field label="Department" name="department" defaultValue={user.department ?? ""} />
          <Field label="New password (leave empty to keep)" name="password" type="password" minLength={6} autoComplete="new-password" />
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Role</span>
            <select name="role" defaultValue={user.role} className={inputClass}>
              <option value="EMPLOYEE">Employee</option>
              <option value="HR">HR Admin</option>
            </select>
          </label>
          <label className="flex items-center gap-2 self-end pb-2 text-sm">
            <input type="checkbox" name="active" defaultChecked={!!user.active} className="h-4 w-4" disabled={user.id === hr.id} />
            Active (can log in)
            {user.id === hr.id && <input type="hidden" name="active" value="on" />}
          </label>
        </div>
        <button className={primaryButton}>Save employee</button>
      </form>
    </div>
  );
}
