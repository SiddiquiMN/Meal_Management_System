# Meal_Management_System

Office Meal Management System for weekly meal on/off activities.

## Features

**Employees (desktop + mobile, responsive)**
- Weekly meal plan, Saturday to Thursday (Friday off).
- Toggle each meal on/off per day, or "All on / All off" per day.
- Orders for next week close on Thursday 23:59 (Dhaka time) by default.
- See the weekly menu, the total amount, and a monthly bill (print-ready).
- Change own password.

**HR Admin**
- Dashboard: employee count, who has not ordered yet, kitchen count per meal per day, total amount.
- Lock a week, or set a custom deadline.
- Weekly menu per day and meal, with "copy previous week".
- Meals and prices: any number of meals, price per meal, enable/disable.
- Employees: add, edit, deactivate, reset password, HR role.
- Edit any employee's meals at any time.
- Reports (print-ready): weekly order (kitchen count + employee-wise), monthly bill (per employee and per-employee statement).
- Audit log of every HR change.

## Tech stack

- Next.js 16 (App Router, Server Actions), React 19, TypeScript
- Tailwind CSS 4
- SQLite via better-sqlite3 (file at `data/meal.db`, created automatically)
- Auth: bcryptjs password hashing, JWT session cookie (jose)

## Setup

```bash
npm install
cp .env.example .env.local      # Windows: copy .env.example .env.local
npm run dev                     # development: http://localhost:3000
```

First run creates the database and an HR account:
- Login ID: `hr@office.local`
- Password: `ChangeMe123` (or the value of `INITIAL_HR_PASSWORD` in `.env.local` before the first run)

**Change this password immediately** from the Account page.

For production:

```bash
npm run build
npm start
```

Set `SESSION_SECRET` to a long random string. Set `COOKIE_SECURE=true` only when served over HTTPS.
To serve on the office LAN, run `npm start -- -H 0.0.0.0` and open `http://<server-ip>:3000` from phones and PCs.

## Notes

- Deadline: default is the Thursday before the week starts, 23:59. HR can override it per week.
- Prices are copied into each order when it is made, so later price changes do not alter old bills.
- Meal names, menu and prices are editable from "Meals & prices" and "Weekly menu".
