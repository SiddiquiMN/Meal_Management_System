export type LunchPlan = { menu: string; price: number };

export const DEFAULT_LUNCH_PLAN: LunchPlan[] = [
  { menu: "Morog Polao", price: 150 },
  { menu: "Vat / Alu Vorta / Chicken Curry", price: 90 },
  { menu: "Vat / Dal / Rui Curry / Vegetables", price: 100 },
  { menu: "Vat / Dal / Beef Vuna", price: 190 },
  { menu: "Vat / Vorta / Dim Vuna Curry", price: 60 },
  { menu: "Vat / Dal / Vorta / Chicken Pakistani", price: 110 },
];

export const defaultLunchForDay = (dayIndex: number): LunchPlan =>
  DEFAULT_LUNCH_PLAN[dayIndex] ?? DEFAULT_LUNCH_PLAN[0];
