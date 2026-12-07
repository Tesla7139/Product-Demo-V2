// What the demo shows, picked on the start screen with one switch per feature:
// order editing, upsells, ClickPost Profit, any mix of them. Kept in
// sessionStorage so the store copy and its checkout (same origin, same tab)
// read the same choice.

export type DemoFeature = "edit" | "upsell" | "profit";
export type DemoFeatures = DemoFeature[];

export const ALL_FEATURES: DemoFeature[] = ["edit", "upsell", "profit"];
const DEFAULT_FEATURES: DemoFeatures = ["edit", "upsell"];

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
