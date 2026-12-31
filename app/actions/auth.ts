"use server";

import { redirect } from "next/navigation";
import { createSession, destroySession, requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { pageUrl } from "@/lib/url";

export async function loginAction(formData: FormData) {
  const identifier = String(formData.get("identifier") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const user = getDb()
    .prepare(
      "SELECT id, password_hash FROM users WHERE active = 1 AND (lower(email) = ? OR lower(employee_code) = ?)",
    )
    .get(identifier, identifier) as { id: number; password_hash: string } | undefined;

  if (!user || !verifyPassword(password, user.password_hash)) {
    redirect(pageUrl("/login", { err: "Wrong email/employee code or password" }));
  }

  await createSession(user.id);
  redirect("/meals");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

export async function changePasswordAction(formData: FormData) {
  const user = await requireUser();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  const row = getDb().prepare("SELECT password_hash FROM users WHERE id = ?").get(user.id) as {
    password_hash: string;
  };

  if (!verifyPassword(current, row.password_hash)) {
    redirect(pageUrl("/account", { err: "Current password is wrong" }));
  }
  if (next.length < 6) {
    redirect(pageUrl("/account", { err: "New password must be at least 6 characters" }));
  }
  if (next !== confirm) {
    redirect(pageUrl("/account", { err: "New passwords do not match" }));
  }

  getDb().prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(next), user.id);
  redirect(pageUrl("/account", { ok: "Password changed" }));
}
