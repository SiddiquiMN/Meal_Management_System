import Link from "next/link";
import type { InputHTMLAttributes, ReactNode } from "react";

export const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm shadow-sm focus:border-[#e51c46] focus:outline-none focus:ring-4 focus:ring-[#e51c46]/10";

export const primaryButton =
  "rounded-md bg-[#e51c46] px-4 py-2 text-sm font-medium text-white shadow-sm shadow-[#e51c46]/20 hover:bg-[#c9143b]";

export const secondaryButton =
  "rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:border-[#e51c46]/40 hover:bg-rose-50 hover:text-[#c9143b]";

export function Field({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-slate-700">{label}</span>
      <input {...props} className={inputClass} />
    </label>
  );
}

export function Flash({ ok, err }: { ok?: string; err?: string }) {
  if (!ok && !err) return null;
  return (
    <div
      className={`mb-4 rounded-lg border px-4 py-3 text-sm print:hidden ${
        err ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"
      }`}
    >
      {err ?? ok}
    </div>
  );
}

export function PeriodNav({
  basePath,
  param,
  prev,
  next,
  label,
}: {
  basePath: string;
  param: string;
  prev: string;
  next: string;
  label: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <Link className={secondaryButton} href={`${basePath}?${param}=${prev}`}>
        ← Previous
      </Link>
      <span className="px-2 text-sm font-medium text-slate-800">{label}</span>
      <Link className={secondaryButton} href={`${basePath}?${param}=${next}`}>
        Next →
      </Link>
    </div>
  );
}

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h1 className="page-title text-2xl font-extrabold text-slate-900 md:text-3xl">{title}</h1>
      {children}
    </div>
  );
}

export function Card({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="surface-card group relative overflow-hidden p-5 transition duration-200 hover:-translate-y-0.5">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#e51c46] via-[#f26363] to-[#ffb199]" />
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{value}</div>
      {sub && <div className="mt-1 text-xs font-medium text-slate-500">{sub}</div>}
    </div>
  );
}
