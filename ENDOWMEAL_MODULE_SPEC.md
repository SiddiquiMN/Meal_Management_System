# EndowMeal Module Specification

## 1. Module overview

**EndowMeal** is an office lunch management module for Endow Portal. It allows office employees to choose whether they want lunch on each working day, while HR/Admin manages the weekly menu, daily lunch price, employees, deadlines, reports and audit history.

The office work week is **Saturday to Thursday**. Friday is an automatic weekly off-day.

The module is responsive and can be used from desktop browsers and mobile browsers.

---

## 2. Current business rules

### Working week

| Rule | Value |
|---|---|
| First working day | Saturday |
| Last working day | Thursday |
| Weekly off-day | Friday |
| Timezone | Asia/Dhaka / Bangladesh time |
| Default order deadline | Thursday 23:59 before the meal week |
| Who can change after deadline | HR/Admin only |

Example:

- Week: Saturday 02/01/2027 to Thursday 07/01/2027
- Employee order deadline: Thursday 31/12/2026 at 23:59
- Friday 01/01/2027 is not a meal day

HR can lock a week manually or configure a custom deadline for a specific week.

### Meal policy

The current office policy has **one meal only: Lunch**.

The current default six-day lunch plan is:

| Day | Menu | Price |
|---|---|---:|
| Saturday | Morog Polao | ৳150 |
| Sunday | Vat / Alu Vorta / Chicken Curry | ৳90 |
| Monday | Vat / Dal / Rui Curry / Vegetables | ৳100 |
| Tuesday | Vat / Dal / Beef Vuna | ৳190 |
| Wednesday | Vat / Vorta / Dim Vuna Curry | ৳60 |
| Thursday | Vat / Dal / Vorta / Chicken Pakistani | ৳110 |

The menu and price are configurable by HR for every day of every week.

Important billing rule:

> The price is copied into the order when an employee turns Lunch ON. Later menu/price changes do not change an existing order or an old bill.

---

## 3. User roles

### Employee

Employees can:

- Login with email or employee code and password.
- View the upcoming/current six-day lunch plan.
- See the menu and price for each day.
- Turn Lunch ON or OFF for each day.
- See which days are selected.
- See the weekly total amount.
- View their monthly bill.
- Print their monthly bill.
- Change their own password.

Employees cannot:

- Edit menu or prices.
- Edit another employee's order.
- Change orders after the deadline.
- Access HR reports or audit logs.

### HR/Admin

HR/Admin has all employee permissions plus:

- View the HR dashboard.
- View weekly kitchen quantity/count.
- See employees who have not ordered yet.
- Lock or unlock a week.
- Set a custom weekly deadline.
- Add/edit the weekly lunch menu.
- Set the price for each day's lunch.
- Copy the previous week's menu.
- Add, edit or deactivate employee accounts.
- Reset employee passwords.
- Assign HR/Admin role.
- Edit any employee's lunch order at any time.
- Print weekly kitchen/order reports.
- Print monthly employee billing reports.
- View individual employee statements.
- View audit logs of administrative changes.

---

## 4. Main user flows

### 4.1 Employee weekly lunch flow

1. Employee logs in.
2. System identifies the relevant meal week.
3. System displays six rows: Saturday, Sunday, Monday, Tuesday, Wednesday and Thursday.
4. Each row displays:
   - Day name
   - Date in `dd/mm/yyyy` format
   - Lunch menu
   - Lunch price
   - Lunch ON/OFF toggle
5. Employee turns Lunch ON for the days they want lunch.
6. On ON:
   - An order record is created.
   - The day's current menu price is copied to the order.
7. On OFF:
   - The employee's order for that day is removed.
8. Once the deadline passes, the toggle becomes disabled.
9. HR can still edit the employee order after the deadline.

### 4.2 HR weekly setup flow

1. HR opens **Weekly Menu**.
2. HR selects the target Saturday-starting week.
3. HR enters or updates six menu items and prices.
4. HR saves the weekly menu.
5. Employees see the updated menu immediately.
6. HR can optionally copy the previous week's menu before editing.
7. HR can open the dashboard and monitor employees who have not ordered.
8. HR locks the week when final ordering is complete.

### 4.3 HR monthly billing flow

1. HR opens **Monthly Report**.
2. System groups orders by employee.
3. System displays:
   - Employee code
   - Employee name
   - Number of Lunch orders
   - Total amount
4. HR can open an employee's detailed statement.
5. HR can print the complete report or an individual statement.

### 4.4 HR kitchen report flow

1. HR opens **Weekly Report**.
2. System displays the total Lunch count for each day.
3. System displays the employee-wise weekly order list.
4. Kitchen/HR can print the report for food preparation.

---

## 5. Current route/page map

These are the current EndowMeal routes. When integrating into Endow Portal, they can be moved under `/office-management/meals` or another portal prefix.

### Public/auth routes

| Current route | Purpose |
|---|---|
| `/login` | Employee/HR login |
| `/` | Redirects to login or meals |

### Employee routes

| Current route | Purpose |
|---|---|
| `/meals` | Weekly Lunch ON/OFF screen |
| `/bill` | Employee's monthly Lunch bill |
| `/account` | Profile summary and password change |

### HR/Admin routes

| Current route | Purpose |
|---|---|
| `/admin` | HR dashboard and week control |
| `/admin/orders` | All employee weekly orders |
| `/admin/orders/[id]` | Edit one employee's weekly order |
| `/admin/menu` | Configure six-day menu and daily price |
| `/admin/meal-types` | Lunch price/settings screen |
| `/admin/users` | Employee list and add employee |
| `/admin/users/[id]` | Edit/deactivate employee and reset password |
| `/admin/reports/weekly` | Weekly kitchen and employee report |
| `/admin/reports/monthly` | Monthly employee billing report |
| `/admin/reports/monthly/[id]` | Individual monthly statement |
| `/admin/audit` | Administrative audit history |

---

## 6. Current technology

| Area | Current implementation |
|---|---|
| Frontend | React 19 + Next.js App Router |
| Framework | Next.js 16 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 + custom CSS |
| Database | SQLite via `better-sqlite3` |
| Authentication | JWT session cookie using `jose` |
| Password hashing | `bcryptjs` |
| Mutations | Next.js Server Actions |
| Reports | HTML print layout using browser print |
| Timezone logic | Bangladesh/Dhaka time calculations |
| Branding | EndowMeal / Endow-style dark sidebar and red accent theme |

---

## 7. Data model

### `users`

Stores employees and HR/Admin users.

| Field | Description |
|---|---|
| `id` | Primary key |
| `employee_code` | Unique employee ID/code |
| `name` | Employee full name |
| `email` | Unique login email |
| `phone` | Optional phone |
| `department` | Optional department |
| `password_hash` | Bcrypt password hash |
| `role` | `EMPLOYEE` or `HR` |
| `active` | Login/access status |
| `created_at` | Creation timestamp |

### `meal_types`

Keeps the meal type definition. The current active meal type is Lunch.

| Field | Description |
|---|---|
| `id` | Primary key |
| `name` | Currently `Lunch` |
| `price` | Base/fallback price |
| `sort_order` | Display order |
| `active` | Whether the meal is available |

### `weeks`

Stores weekly lock and deadline configuration.

| Field | Description |
|---|---|
| `start_date` | Saturday date; primary key |
| `locked` | `0` or `1` |
| `deadline_override` | Optional custom Dhaka deadline |

### `menu_items`

Stores a day-specific menu and day-specific Lunch price for a week.

| Field | Description |
|---|---|
| `week_start` | Saturday-starting week |
| `day_index` | `0` Saturday through `5` Thursday |
| `meal_type_id` | Reference to Lunch |
| `menu` | Menu text |
| `price` | Price for that day's menu |

Unique key:

```text
(week_start, day_index, meal_type_id)
```

### `meal_orders`

Stores actual employee Lunch orders.

| Field | Description |
|---|---|
| `id` | Primary key |
| `user_id` | Employee reference |
| `order_date` | Actual date of Lunch |
| `meal_type_id` | Lunch reference |
| `price` | Frozen price at order time |
| `created_by` | Employee or HR actor |
| `created_at` | Order timestamp |

Unique key:

```text
(user_id, order_date, meal_type_id)
```

### `audit_logs`

Tracks HR/Admin actions.

Examples:

- `MENU_SAVE`
- `MENU_COPY`
- `WEEK_SETTINGS`
- `USER_CREATE`
- `USER_UPDATE`
- `ORDER_ADDED`
- `ORDER_REMOVED`
- `DAY_ON`
- `DAY_OFF`

### `app_meta`

Stores one-time migration flags, including the lunch-only migration.

---

## 8. Integration into Endow Portal

### Recommended approach

Integrate EndowMeal as a native module inside the existing Endow Portal rather than using an iframe.

Suggested navigation:

```text
Office Management
└── Meal Management
    ├── Dashboard
    ├── My Lunch
    ├── Weekly Menu
    ├── Orders
    ├── Weekly Report
    ├── Monthly Report
    └── Employees
```

Suggested route prefix:

```text
/office-management/meals
/office-management/meals/menu
/office-management/meals/orders
/office-management/meals/reports/weekly
/office-management/meals/reports/monthly
```

### Authentication integration

The current standalone application has its own JWT login. In Endow Portal integration, this should be replaced with the portal's existing authentication/session system.

Recommended behavior:

1. Portal authenticates the user.
2. Meal module reads the authenticated portal user.
3. Employee identity is mapped using a stable user/employee ID.
4. HR permission is checked using the portal's permission/role system.
5. The module does not create a second login session.

Required permission examples:

```text
meal.view
meal.order.self
meal.order.manage
meal.menu.manage
meal.price.manage
meal.employee.manage
meal.report.view
meal.report.print
meal.audit.view
```

### Employee data integration

If Endow Portal already has an employee table, use it as the source of truth.

Do not duplicate:

- Name
- Email
- Employee code
- Department
- Active/inactive status
- Password
- HR/Admin role

The meal module should only keep `user_id`/`employee_id` references.

### Database integration options

#### Option A: Same database, recommended

Move the Meal tables into the Endow Portal database. Keep the existing portal user table and use foreign keys/reference IDs where supported.

Recommended tables:

```text
meal_weeks
meal_menu_items
meal_orders
meal_audit_logs
```

#### Option B: Separate meal database

Keep the current SQLite/Postgres database separate and connect using an internal service/API. This is useful if the portal and meal module are deployed separately, but requires user sync and API authentication.

#### Option C: Separate application with SSO

Keep EndowMeal as a separate application and use portal SSO. This is suitable only when the two systems must be deployed independently.

For a single Endow Portal, Option A is the cleanest long-term design.

---

## 9. Recommended integration refactor

The current standalone app uses Next.js Server Actions directly. During integration:

### Move business logic into service functions

Suggested services:

```text
MealWeekService
MealMenuService
MealOrderService
MealReportService
MealAuditService
```

Example methods:

```ts
getMealWeek(weekStart)
getWeeklyMenu(weekStart)
saveWeeklyMenu(actorId, weekStart, items)
getEmployeeOrders(employeeId, from, to)
toggleLunch(employeeId, date, actorId)
getWeeklyKitchenReport(weekStart)
getMonthlyBillingReport(month)
```

### Use portal authentication

Replace:

```text
createSession()
getCurrentUser()
requireUser()
requireHR()
```

with the Endow Portal's existing session and authorization helpers.

### Use portal design system

Keep the EndowMeal module visually consistent with Endow Portal:

- Same sidebar
- Same logo
- Same typography
- Same button/input components
- Same toast/notification system
- Same modal and table components
- Same responsive breakpoints

Only keep the meal-specific colors/labels where useful.

---

## 10. Suggested API contract for a future integration

If the portal needs API endpoints, the following contract is recommended.

### Employee endpoints

```http
GET    /api/meal-management/weeks/current
GET    /api/meal-management/weeks/:weekStart/menu
GET    /api/meal-management/me/orders?from=YYYY-MM-DD&to=YYYY-MM-DD
POST   /api/meal-management/me/orders/toggle
GET    /api/meal-management/me/bill?month=YYYY-MM
```

### HR endpoints

```http
GET    /api/meal-management/admin/dashboard?week=YYYY-MM-DD
GET    /api/meal-management/admin/orders?week=YYYY-MM-DD
PUT    /api/meal-management/admin/menu/:weekStart
PUT    /api/meal-management/admin/weeks/:weekStart/settings
PUT    /api/meal-management/admin/orders/:employeeId
GET    /api/meal-management/admin/reports/weekly?week=YYYY-MM-DD
GET    /api/meal-management/admin/reports/monthly?month=YYYY-MM
GET    /api/meal-management/admin/audit
```

### Toggle request example

```json
{
  "date": "2027-01-02",
  "mealType": "LUNCH",
  "enabled": true
}
```

Server-side authorization and deadline checks must always run inside the endpoint/service. They must not depend only on hidden UI buttons.

---

## 11. Reports

### Weekly kitchen report

Contains:

- Week range
- Lunch count for Saturday through Thursday
- Total quantity for kitchen preparation
- Total weekly amount
- Employee-wise menu/order details

### Monthly employee report

Contains:

- Employee code
- Employee name
- Department
- Lunch count
- Total amount
- Optional count grouped by meal type
- Individual printable statement

### Print behavior

Reports are currently print-ready HTML pages using the browser's print dialog. In the integrated portal, this can later be upgraded to:

- PDF generation
- Excel/CSV export
- Scheduled email
- Downloadable monthly statement

---

## 12. Security requirements for integration

- Reuse Endow Portal authentication instead of maintaining duplicate credentials.
- Check authentication on every server action/API request.
- Check HR permissions on every admin operation.
- Never trust employee IDs sent from the browser.
- Employees can only mutate their own orders.
- HR can mutate any order only if the permission allows it.
- Keep password hashes out of meal-module queries.
- Use parameterized SQL/ORM queries.
- Keep an audit record for menu, price, deadline, employee and HR order changes.
- Use the portal's CSRF/session protection for mutations.
- Set secure, HTTP-only cookies in production.
- Use Asia/Dhaka timezone consistently for deadline calculations.
- Back up the database before migration.

---

## 13. Migration checklist

### Before integration

- [ ] Confirm Endow Portal framework and version.
- [ ] Confirm existing authentication/session provider.
- [ ] Confirm employee/user table and stable user ID.
- [ ] Confirm role/permission model.
- [ ] Confirm primary database engine.
- [ ] Confirm existing sidebar/layout/design system.
- [ ] Back up the portal database.

### During integration

- [ ] Create meal module database migration.
- [ ] Map `meal_orders.user_id` to the portal employee/user ID.
- [ ] Move meal business logic into service functions.
- [ ] Replace standalone JWT session with portal session.
- [ ] Add portal permissions.
- [ ] Add module navigation under Office Management.
- [ ] Import the initial six-day Lunch menu and prices.
- [ ] Add audit logging to the portal audit system if available.
- [ ] Add weekly/monthly report routes.
- [ ] Add print/PDF export as required.

### After integration

- [ ] Test employee ordering before deadline.
- [ ] Test ordering after deadline.
- [ ] Test HR override after deadline.
- [ ] Test week locking.
- [ ] Test price changes and old bill preservation.
- [ ] Test inactive employee access.
- [ ] Test timezone around Thursday 23:59.
- [ ] Test desktop and mobile layouts.
- [ ] Test report totals against raw order data.
- [ ] Test audit log entries.

---

## 14. Important implementation notes

1. A week always starts on Saturday. Do not calculate the week using the default Sunday/Monday convention.
2. Friday must not accept Lunch orders.
3. The deadline must be evaluated using Dhaka time, not the server's local timezone.
4. The menu price must be frozen into `meal_orders.price` when the order is created.
5. A menu edit should not rewrite existing order prices.
6. Deactivating an employee must prevent new login/orders but must not delete historical billing data.
7. Reports should use the stored order price, not the current menu price.
8. HR override must remain possible after employee ordering closes.
9. If the portal already has a user/employee record, do not create a duplicate employee account for EndowMeal.
10. The current standalone app is a functional reference implementation; the integrated version should follow Endow Portal's existing architecture and conventions.

---

## 15. Current standalone setup reference

The current project runs as:

```bash
npm install
npm run dev
```

Default development HR account on a fresh database:

```text
Email: hr@office.local
Password: ChangeMe123
```

The password should be changed immediately after first login. In the integrated Endow Portal, this standalone login should be removed and the portal's authentication should be used.
