import { PageHeader } from "@/components/ui";
import { getAuditLogs } from "@/lib/queries";

export default async function AuditPage() {
  const logs = getAuditLogs(300);

  return (
    <>
      <PageHeader title="Audit log (latest 300)" />
      <p className="mb-3 text-sm text-slate-600">
        Records every HR change: menu, prices, employees, week lock/deadline, and orders changed by HR.
      </p>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="p-3 font-medium">Time (Dhaka)</th>
              <th className="p-3 font-medium">By</th>
              <th className="p-3 font-medium">Action</th>
              <th className="p-3 font-medium">Details</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 && (
              <tr>
                <td className="p-6 text-center text-slate-500" colSpan={4}>
                  No activity yet.
                </td>
              </tr>
            )}
            {logs.map((l) => (
              <tr key={l.id} className="border-t border-slate-100">
                <td className="whitespace-nowrap p-3 text-slate-600">{l.created_at}</td>
                <td className="p-3">{l.actor_name ?? "System"}</td>
                <td className="p-3 font-mono text-xs">{l.action}</td>
                <td className="p-3">{l.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
