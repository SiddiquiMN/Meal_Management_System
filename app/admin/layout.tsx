import { requireHR } from "@/lib/auth";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireHR();

  return <div>{children}</div>;
}
