import Link from "next/link";
import { createUserAction } from "@/app/actions/admin";
import { Field, Flash, PageHeader, primaryButton, secondaryButton, inputClass } from "@/components/ui";
import { getUsers } from "@/lib/queries";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const users = getUsers();

  return (
    <>
      <PageHeader title={`Employees (${users.filter((u) => u.active).length} active)`} />
      <Flash ok={sp.ok} err={sp.err} />

      <div className="mb-8 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="p-3 font-medium">Code</th>
              <th className="p-3 font-medium">Name</th>
              <th className="p-3 font-medium">Department</th>
              <th className="p-3 font-medium">Email</th>
              <th className="p-3 font-medium">Phone</th>
              <th className="p-3 font-medium">Role</th>
              <th className="p-3 font-medium">Status</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className={`border-t border-slate-100 ${u.active ? "" : "text-slate-400"}`}>
                <td className="p-3">{u.employee_code}</td>
                <td className="p-3 font-medium">{u.name}</td>
                <td className="p-3">{u.department ?? "—"}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">{u.phone ?? "—"}</td>
                <td className="p-3">{u.role === "HR" ? <span className="font-medium text-rose-600">HR</span> : "Employee"}</td>
                <td className="p-3">{u.active ? "Active" : "Inactive"}</td>
                <td className="p-3 text-right">
                  <Link className={secondaryButton} href={`/admin/users/${u.id}`}>
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form action={createUserAction} className="max-w-3xl space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Add employee</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Employee code *" name="employee_code" required />
          <Field label="Full name *" name="name" required />
          <Field label="Email *" name="email" type="email" required />
          <Field label="Phone" name="phone" />
          <Field label="Department" name="department" />
          <Field label="Initial password * (min 6)" name="password" type="password" required minLength={6} />
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Role</span>
            <select name="role" defaultValue="EMPLOYEE" className={inputClass}>
              <option value="EMPLOYEE">Employee</option>
              <option value="HR">HR Admin</option>
            </select>
          </label>
        </div>
        <button className={primaryButton}>Add employee</button>
      </form>
    </>
  );
}
