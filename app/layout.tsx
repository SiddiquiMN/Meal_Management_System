import type { Metadata } from "next";
import "./globals.css";
import { AppNav } from "@/components/app-nav";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Office Meal Management",
  description: "Weekly office meal on/off, menu, and billing",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();

  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {user && <AppNav user={user} />}
        <main className="mx-auto max-w-6xl p-4 md:p-6">{children}</main>
      </body>
    </html>
  );
}
