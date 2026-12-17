// What the demo shows, picked on the start screen with one switch per feature:
// order editing, upsells, ClickPost Profit, shipping protection, any mix of them. Kept in
// sessionStorage so the store copy and its checkout (same origin, same tab)
// read the same choice.

export type DemoFeature = "edit" | "upsell" | "profit" | "protect";
export type DemoFeatures = DemoFeature[];

export const ALL_FEATURES: DemoFeature[] = ["edit", "upsell", "profit", "protect"];
const DEFAULT_FEATURES: DemoFeatures = ["edit", "upsell", "protect"];

const KEY = "cp-mode";

/** The features switched on, in a fixed order. A stored older choice ("both", "edit", "upsell") still reads. */
export function readDemoFeatures(): DemoFeatures {
  try {
    const v = sessionStorage.getItem(KEY);
    if (v === "both") return ["edit", "upsell"];
    if (v) {
      const picked = ALL_FEATURES.filter((f) => v.split(",").includes(f));
      if (picked.length) return picked;
    }
  } catch {
    /* storage blocked */
  }
  return DEFAULT_FEATURES;
}

export function saveDemoFeatures(features: DemoFeatures) {
  try {
    sessionStorage.setItem(KEY, ALL_FEATURES.filter((f) => features.includes(f)).join(","));
  } catch {
    /* storage blocked */
  }
}

export const showsEditing = (f: DemoFeatures) => f.includes("edit");
export const showsUpsells = (f: DemoFeatures) => f.includes("upsell");
export const showsProfit = (f: DemoFeatures) => f.includes("profit");
export const showsProtection = (f: DemoFeatures) => f.includes("protect");

/**
 * Shipping protection's price for an order: 3% of the items, at least 2.00.
 * public/checkout-snapshot.js prices it the same way on the captured checkout.
 */
export const protectionFee = (subtotal: number) => Math.max(2, Math.round(subtotal * 0.03 * 100) / 100);

/** The order line shipping protection adds (its id marks it, so offers and edits leave it be). */
export const PROTECTION_ID = "cp-protection";
export const isProtection = (line: { id: string }) => /(^|-)cp-protection$/.test(line.id);

/** How ClickPost Profit's offer shows on the thank-you page: in the page, or over it. */
export type ProfitStyle = "embedded" | "overlay";
const STYLE_KEY = "cp-profit-style";

export function readProfitStyle(): ProfitStyle {
  try {
    if (sessionStorage.getItem(STYLE_KEY) === "overlay") return "overlay";
  } catch {
    /* storage blocked */
  }
  return "embedded";
}

export function saveProfitStyle(style: ProfitStyle) {
  try {
    sessionStorage.setItem(STYLE_KEY, style);
  } catch {
    /* storage blocked */
  }
}
