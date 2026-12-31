import { ensureMenuPriceColumn, getDb } from "./db";
import { defaultLunchForDay } from "./menu";

export type MealType = {
  id: number;
  name: string;
  price: number;
  sort_order: number;
  active: number;
};

export type WeekRow = {
  start_date: string;
  locked: number;
  deadline_override: string | null;
};

export type UserRow = {
  id: number;
  employee_code: string;
  name: string;
  email: string;
  phone: string | null;
  department: string | null;
  role: "EMPLOYEE" | "HR";
  active: number;
};

export type OrderRow = {
  user_id: number;
  order_date: string;
  meal_type_id: number;
  meal_name: string;
  price: number;
  name: string;
  employee_code: string;
  department: string | null;
};

export type AuditRow = {
  id: number;
  action: string;
  details: string;
  created_at: string;
  actor_name: string | null;
};

export function getMealTypes(activeOnly = true): MealType[] {
  return getDb()
    .prepare(
      `SELECT id, name, price, sort_order, active FROM meal_types
       ${activeOnly ? "WHERE active = 1" : ""} ORDER BY sort_order, id`,
    )
    .all() as MealType[];
}

export function getWeek(weekStart: string): WeekRow | undefined {
  return getDb()
    .prepare("SELECT start_date, locked, deadline_override FROM weeks WHERE start_date = ?")
    .get(weekStart) as WeekRow | undefined;
}

// Keyed by `${dayIndex}:${mealTypeId}`
export type MenuCell = { text: string; price: number };

export function getMenu(weekStart: string): Record<string, MenuCell> {
  const db = getDb();
  ensureMenuPriceColumn(db);
  const rows = db
    .prepare(
      `SELECT mi.day_index, mi.meal_type_id, mi.menu, mi.price, mt.name AS meal_name, mt.price AS base_price
       FROM menu_items mi JOIN meal_types mt ON mt.id = mi.meal_type_id
       WHERE mi.week_start = ?`,
    )
    .all(weekStart) as {
    day_index: number;
    meal_type_id: number;
    menu: string;
    price: number | null;
    meal_name: string;
    base_price: number;
  }[];
  const result: Record<string, MenuCell> = {};
  const activeMeals = getMealTypes(true);
  for (const meal of activeMeals) {
    for (let day = 0; day < 6; day++) {
      const row = rows.find((r) => r.day_index === day && r.meal_type_id === meal.id);
      const fallback = meal.name.toLowerCase() === "lunch" ? defaultLunchForDay(day) : { menu: "", price: meal.price };
      result[`${day}:${meal.id}`] = {
        text: row?.menu || fallback.menu,
        price: row?.price ?? fallback.price ?? row?.base_price ?? meal.price,
      };
    }
  }
  return result;
}

export function getOrdersInRange(from: string, to: string, userId?: number): OrderRow[] {
  const userClause = userId !== undefined ? "AND o.user_id = ?" : "";
  const params = userId !== undefined ? [from, to, userId] : [from, to];
  return getDb()
    .prepare(
      `SELECT o.user_id, o.order_date, o.meal_type_id, o.price,
              m.name AS meal_name, u.name, u.employee_code, u.department
       FROM meal_orders o
       JOIN users u ON u.id = o.user_id
       JOIN meal_types m ON m.id = o.meal_type_id
       WHERE o.order_date BETWEEN ? AND ? ${userClause}
       ORDER BY u.employee_code, o.order_date, m.sort_order`,
    )
    .all(...params) as OrderRow[];
}

export function getUsers(): UserRow[] {
  return getDb()
    .prepare(
      "SELECT id, employee_code, name, email, phone, department, role, active FROM users ORDER BY employee_code",
    )
    .all() as UserRow[];
}

export function getUserById(id: number): UserRow | undefined {
  return getDb()
    .prepare(
      "SELECT id, employee_code, name, email, phone, department, role, active FROM users WHERE id = ?",
    )
    .get(id) as UserRow | undefined;
}

export function getAuditLogs(limit = 300): AuditRow[] {
  return getDb()
    .prepare(
      `SELECT a.id, a.action, a.details, a.created_at, u.name AS actor_name
       FROM audit_logs a LEFT JOIN users u ON u.id = a.actor_id
       ORDER BY a.id DESC LIMIT ?`,
    )
    .all(limit) as AuditRow[];
}
