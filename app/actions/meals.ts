"use server";

import { revalidatePath } from "next/cache";
import { type CurrentUser, requireUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { getWeek } from "@/lib/queries";
import { dayIndexOf, dhakaStamp, isOpenForEmployees, isYmd, weekStartOf } from "@/lib/time";
import { defaultLunchForDay } from "@/lib/menu";

type Result = { ok: true } | { ok: false; error: string };
type Access = { ok: true; user: CurrentUser; userId: number; date: string } | { ok: false; error: string };

// Employees can change only their own meals, only before the week's deadline.
// HR can change any employee's meals at any time.
async function checkAccess(date: string, targetUserId: number | undefined): Promise<Access> {
  const user = await requireUser();
  if (!isYmd(date)) return { ok: false, error: "Invalid date" };

  const weekStart = weekStartOf(date);
  const idx = dayIndexOf(date, weekStart);
  if (idx < 0 || idx > 5) return { ok: false, error: "Friday is not a meal day" };

  const isHR = user.role === "HR";
  const userId = isHR && targetUserId !== undefined ? targetUserId : user.id;

  if (!isHR && !isOpenForEmployees(weekStart, getWeek(weekStart))) {
    return { ok: false, error: "Ordering for this week is closed (deadline passed)" };
  }

  if (userId !== user.id) {
    const exists = getDb().prepare("SELECT 1 FROM users WHERE id = ? AND active = 1").get(userId);
    if (!exists) return { ok: false, error: "Employee not found" };
  }

  return { ok: true, user, userId, date };
}

export async function toggleMealAction(date: string, mealTypeId: number, targetUserId?: number): Promise<Result> {
  const access = await checkAccess(date, targetUserId);
  if (!access.ok) return access;

  const db = getDb();
  const meal = db
    .prepare("SELECT id, name, price, active FROM meal_types WHERE id = ?")
    .get(mealTypeId) as { id: number; name: string; price: number; active: number } | undefined;
  if (!meal) return { ok: false, error: "Meal not found" };
  const menuRow = db
    .prepare("SELECT price FROM menu_items WHERE week_start = ? AND day_index = ? AND meal_type_id = ?")
    .get(weekStartOf(date), dayIndexOf(date, weekStartOf(date)), mealTypeId) as { price: number | null } | undefined;
  const orderPrice = menuRow?.price ?? (meal.name.toLowerCase() === "lunch" ? defaultLunchForDay(dayIndexOf(date, weekStartOf(date))).price : meal.price);

  const existing = db
    .prepare("SELECT id FROM meal_orders WHERE user_id = ? AND order_date = ? AND meal_type_id = ?")
    .get(access.userId, date, mealTypeId) as { id: number } | undefined;

  if (existing) {
    db.prepare("DELETE FROM meal_orders WHERE id = ?").run(existing.id);
  } else {
    if (!meal.active) return { ok: false, error: "This meal is not available" };
    db.prepare(
      "INSERT OR IGNORE INTO meal_orders (user_id, order_date, meal_type_id, price, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    ).run(access.userId, date, mealTypeId, orderPrice, access.user.id, dhakaStamp());
  }

  if (access.userId !== access.user.id) {
    logAudit(
      access.user.id,
      existing ? "ORDER_REMOVED" : "ORDER_ADDED",
      `${date} · ${meal.name} · employee #${access.userId}`,
    );
  }

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function setDayMealsAction(date: string, on: boolean, targetUserId?: number): Promise<Result> {
  const access = await checkAccess(date, targetUserId);
  if (!access.ok) return access;

  const db = getDb();
  db.transaction(() => {
    if (on) {
      const meals = db.prepare("SELECT id, name, price FROM meal_types WHERE active = 1").all() as {
        id: number;
        name: string;
        price: number;
      }[];
      const insert = db.prepare(
        "INSERT OR IGNORE INTO meal_orders (user_id, order_date, meal_type_id, price, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      );
      for (const meal of meals) {
        const idx = dayIndexOf(date, weekStartOf(date));
        const price = meal.name.toLowerCase() === "lunch" ? defaultLunchForDay(idx).price : meal.price;
        insert.run(access.userId, date, meal.id, price, access.user.id, dhakaStamp());
      }
    } else {
      db.prepare("DELETE FROM meal_orders WHERE user_id = ? AND order_date = ?").run(access.userId, date);
    }
  })();

  if (access.userId !== access.user.id) {
    logAudit(access.user.id, on ? "DAY_ON" : "DAY_OFF", `${date} · all meals · employee #${access.userId}`);
  }

  revalidatePath("/", "layout");
  return { ok: true };
}
