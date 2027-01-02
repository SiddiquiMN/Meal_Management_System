import type { Metadata } from "next";
import "./globals.css";
import { AppNav } from "@/components/app-nav";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "EndowMeal · Office Dining",
  description: "Weekly office meal on/off, menu, and billing",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();

  return (
    <html lang="en">
      <body className="min-h-screen text-slate-900 antialiased">
        {user && <AppNav user={user} />}
        <main className="app-main min-h-[calc(100vh-1px)] md:pl-64">
          <div className="mx-auto max-w-7xl p-4 md:p-8">{children}</div>
        </main>
      </body>
    </html>
  );
}
