"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireHR } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { getMealTypes } from "@/lib/queries";
import { addDays, isYmd, weekStartOf } from "@/lib/time";
import { pageUrl } from "@/lib/url";

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

const wholeNumber = (fd: FormData, key: string) => {
  const n = parseInt(str(fd, key), 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
};

type UserInput = {
  employee_code: string;
  name: string;
  email: string;
  phone: string | null;
  department: string | null;
  role: "EMPLOYEE" | "HR";
};

function readUser(fd: FormData): UserInput | string {
  const employee_code = str(fd, "employee_code");
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  if (!employee_code || !name || !email.includes("@")) {
    return "Employee code, name and a valid email are required";
  }
  return {
    employee_code,
    name,
    email,
    phone: str(fd, "phone") || null,
    department: str(fd, "department") || null,
    role: str(fd, "role") === "HR" ? "HR" : "EMPLOYEE",
  };
}

// ---------- Menu ----------

export async function saveMenuAction(formData: FormData) {
  const hr = await requireHR();
  const ws = str(formData, "week_start");
  if (!isYmd(ws) || weekStartOf(ws) !== ws) redirect(pageUrl("/admin/menu", { err: "Invalid week" }));

  const db = getDb();
  const upsert = db.prepare(
    `INSERT INTO menu_items (week_start, day_index, meal_type_id, menu, price) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(week_start, day_index, meal_type_id) DO UPDATE SET menu = excluded.menu, price = excluded.price`,
  );
  const mealTypes = getMealTypes(true);

  db.transaction(() => {
    for (let day = 0; day < 6; day++) {
      for (const mt of mealTypes) {
        const price = Math.max(0, parseInt(str(formData, `p_${day}_${mt.id}`), 10) || 0);
        upsert.run(ws, day, mt.id, str(formData, `m_${day}_${mt.id}`).slice(0, 300), price);
      }
    }
  })();

  logAudit(hr.id, "MENU_SAVE", `Menu saved for week starting ${ws}`);
  revalidatePath("/", "layout");
  redirect(pageUrl("/admin/menu", { week: ws, ok: "Menu saved" }));
}

export async function copyMenuAction(formData: FormData) {
  const hr = await requireHR();
  const ws = str(formData, "week_start");
  if (!isYmd(ws) || weekStartOf(ws) !== ws) redirect(pageUrl("/admin/menu", { err: "Invalid week" }));

  const from = addDays(ws, -7);
  const result = getDb()
    .prepare(
      `INSERT INTO menu_items (week_start, day_index, meal_type_id, menu, price)
       SELECT ?, day_index, meal_type_id, menu, price FROM menu_items WHERE week_start = ?
       ON CONFLICT(week_start, day_index, meal_type_id) DO UPDATE SET menu = excluded.menu, price = excluded.price`,
    )
    .run(ws, from);

  logAudit(hr.id, "MENU_COPY", `Menu copied from ${from} to ${ws}`);
  revalidatePath("/", "layout");
  redirect(
    pageUrl("/admin/menu", {
      week: ws,
      ok: result.changes > 0 ? "Menu copied from previous week" : "Previous week has no menu to copy",
    }),
  );
}

// ---------- Meal types & prices ----------

export async function saveMealTypesAction(formData: FormData) {
  const hr = await requireHR();
  const db = getDb();
  const ids = formData.getAll("id").map((v) => Number(v)).filter((n) => Number.isInteger(n));
  const update = db.prepare("UPDATE meal_types SET name = ?, price = ?, sort_order = ?, active = ? WHERE id = ?");

  db.transaction(() => {
    for (const id of ids) {
      const name = str(formData, `name_${id}`);
      if (!name) continue;
      update.run(
        name.slice(0, 60),
        wholeNumber(formData, `price_${id}`),
        wholeNumber(formData, `sort_${id}`),
        formData.get(`active_${id}`) ? 1 : 0,
        id,
      );
    }
  })();

  logAudit(hr.id, "MEAL_TYPE_UPDATE", "Meal names/prices/status updated");
  revalidatePath("/", "layout");
  redirect(pageUrl("/admin/meal-types", { ok: "Meal settings saved" }));
}

export async function createMealTypeAction(formData: FormData) {
  const hr = await requireHR();
  const name = str(formData, "name").slice(0, 60);
  if (!name) redirect(pageUrl("/admin/meal-types", { err: "Meal name is required" }));

  getDb()
    .prepare("INSERT INTO meal_types (name, price, sort_order, active) VALUES (?, ?, ?, 1)")
    .run(name, wholeNumber(formData, "price"), wholeNumber(formData, "sort_order"));

  logAudit(hr.id, "MEAL_TYPE_CREATE", `${name}`);
  revalidatePath("/", "layout");
  redirect(pageUrl("/admin/meal-types", { ok: `${name} added` }));
}

// ---------- Week settings (lock / deadline override) ----------

export async function saveWeekSettingsAction(formData: FormData) {
  const hr = await requireHR();
  const ws = str(formData, "week_start");
  if (!isYmd(ws) || weekStartOf(ws) !== ws) redirect(pageUrl("/admin", { err: "Invalid week" }));

  const locked = formData.get("locked") ? 1 : 0;
  const rawDeadline = str(formData, "deadline");
  const deadline = rawDeadline ? rawDeadline.replace("T", " ").slice(0, 16) : null;
  if (deadline && !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(deadline)) {
    redirect(pageUrl("/admin", { week: ws, err: "Invalid deadline" }));
  }

  getDb()
    .prepare(
      `INSERT INTO weeks (start_date, locked, deadline_override) VALUES (?, ?, ?)
       ON CONFLICT(start_date) DO UPDATE SET locked = excluded.locked, deadline_override = excluded.deadline_override`,
    )
    .run(ws, locked, deadline);

  logAudit(hr.id, "WEEK_SETTINGS", `Week ${ws}: locked=${locked}, deadline=${deadline ?? "default"}`);
  revalidatePath("/", "layout");
  redirect(pageUrl("/admin", { week: ws, ok: "Week settings saved" }));
}

// ---------- Users ----------

export async function createUserAction(formData: FormData) {
  const hr = await requireHR();
  const input = readUser(formData);
  if (typeof input === "string") redirect(pageUrl("/admin/users", { err: input }));

  const password = str(formData, "password");
  if (password.length < 6) redirect(pageUrl("/admin/users", { err: "Password must be at least 6 characters" }));

  let error: string | null = null;
  try {
    getDb()
      .prepare(
        "INSERT INTO users (employee_code, name, email, phone, department, role, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?)",
      )
      .run(
        input.employee_code,
        input.name,
        input.email,
        input.phone,
        input.department,
        input.role,
        hashPassword(password),
      );
  } catch {
    error = "Employee code or email already exists";
  }
  if (error) redirect(pageUrl("/admin/users", { err: error }));

  logAudit(hr.id, "USER_CREATE", `${input.employee_code} · ${input.name} (${input.role})`);
  revalidatePath("/", "layout");
  redirect(pageUrl("/admin/users", { ok: `${input.name} added` }));
}

export async function updateUserAction(formData: FormData) {
  const hr = await requireHR();
  const id = Number(str(formData, "id"));
  if (!Number.isInteger(id)) redirect(pageUrl("/admin/users", { err: "Invalid user" }));

  const back = pageUrl(`/admin/users/${id}`, {});
  const input = readUser(formData);
  if (typeof input === "string") redirect(pageUrl(back, { err: input }));

  const active = formData.get("active") ? 1 : 0;
  if (id === hr.id && (!active || input.role !== "HR")) {
    redirect(pageUrl(back, { err: "You cannot deactivate or demote your own account" }));
  }

  const password = str(formData, "password");
  if (password && password.length < 6) redirect(pageUrl(back, { err: "Password must be at least 6 characters" }));

  const db = getDb();
  let error: string | null = null;
  try {
    db.prepare(
      "UPDATE users SET employee_code = ?, name = ?, email = ?, phone = ?, department = ?, role = ?, active = ? WHERE id = ?",
    ).run(input.employee_code, input.name, input.email, input.phone, input.department, input.role, active, id);
    if (password) {
      db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(password), id);
    }
  } catch {
    error = "Employee code or email already exists";
  }
  if (error) redirect(pageUrl(back, { err: error }));

  logAudit(
    hr.id,
    "USER_UPDATE",
    `#${id} ${input.name} · role=${input.role} · active=${active}${password ? " · password reset" : ""}`,
  );
  revalidatePath("/", "layout");
  redirect(pageUrl("/admin/users", { ok: "User updated" }));
}
