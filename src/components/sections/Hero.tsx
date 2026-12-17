"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Container } from "@/components/primitives/Container";
import { DemoUrlInput } from "./demo/DemoUrlInput";
import { hostOf, StorefrontViewer } from "@/components/storefront/StorefrontViewer";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { saveDemoFeatures, saveProfitStyle, type DemoFeature, type DemoFeatures, type ProfitStyle } from "@/lib/demoMode";

// what the demo shows, one switch per feature under the field: any mix of them
const FEATURES: { feature: DemoFeature; label: string }[] = [
  { feature: "edit", label: "Order editing" },
  { feature: "upsell", label: "Upsells" },
  { feature: "profit", label: "ClickPost Profit" },
  { feature: "protect", label: "Shipping protection" },
];

// store URL -> path slug (its domain), e.g. "https://www.gullylabs.com/x" -> "gullylabs.com"
function slugFor(url: string) {
  return url.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").split("/")[0] || url.trim();
}

export function Hero() {
  const [url, setUrl] = useState("");
  // the store currently open in the full-screen copy (null = closed)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  // what the demo shows after payment; both by default
  const [features, setFeatures] = useState<DemoFeatures>(["edit", "upsell", "protect"]);
  // how ClickPost Profit's offer shows: in the thank-you page (default) or over it
  const [profitStyle, setProfitStyle] = useState<ProfitStyle>("embedded");
  // a switch flips its feature; the last one left on stays on (the demo needs something to show)
  const flip = (f: DemoFeature) =>
    setFeatures((cur) => (cur.includes(f) ? (cur.length > 1 ? cur.filter((x) => x !== f) : cur) : [...cur, f]));

  // the "Product Tour" nav link fires this to nudge the store-URL input
  useEffect(() => {
    const onShake = () => setShake((n) => n + 1);
    window.addEventListener("demo:shake", onShake);
    if (window.location.hash === "#demo") onShake();
    return () => window.removeEventListener("demo:shake", onShake);
  }, []);

  // Warm the preview while the URL is still being typed: once the field holds a
  // plausible domain (and typing pauses), the server starts picking the product
  // page and pre-fetching it, so the preview opens on work that's already done.
  useEffect(() => {
    if (previewUrl) return;
    const host = hostOf(url);
    const isBareDomain = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(host) && !/^[^/?#]+[/?#]./.test(url.trim().replace(/^https?:\/\//i, ""));
    if (!isBareDomain) return;
    const t = window.setTimeout(() => {
      fetch(`/api/clone-start?host=${encodeURIComponent(host)}&warm=1`).catch(() => {});
    }, 600);
    return () => window.clearTimeout(t);
  }, [url, previewUrl]);

  // shareable deep link: /product-demo/gullylabs.com auto-opens that store
  // (also supports the legacy ?store= query param)
  useEffect(() => {
    const m = window.location.pathname.match(/^\/product-demo\/(.+)$/);
    const shared = m ? decodeURIComponent(m[1]) : new URLSearchParams(window.location.search).get("store");
    if (shared) {
      /* eslint-disable react-hooks/set-state-in-effect -- read once from the URL on mount */
      setUrl(shared);
      setPreviewUrl(shared);
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, []);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = url.trim();
    if (!v) return;
    saveDemoFeatures(features);
    saveProfitStyle(profitStyle);
    // reflect the store in the address bar so it can be copied/shared directly
    window.history.replaceState(null, "", `/product-demo/${slugFor(v)}`);
    setPreviewUrl(v);
  };

  const close = useCallback(() => {
    setPreviewUrl(null);
    setUrl("");
    window.history.replaceState(null, "", "/");
  }, []);

  return (
    <section
      id="demo"
      className="relative flex min-h-[100svh] flex-col overflow-hidden pb-8 pt-2 md:pt-3"
      style={{ background: "#ffffff" }}
    >
      <Container className="flex flex-1 items-center py-4 lg:items-start lg:pt-[8vh]">
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          animate="show"
          className="mx-auto flex w-full max-w-4xl flex-col items-center text-center animate-fade-in lg:max-w-5xl 2xl:max-w-6xl"
        >
          <motion.h1
            variants={fadeUp}
            className="text-balance font-semibold tracking-tight text-foreground"
            style={{ fontFamily: "var(--font-display), sans-serif", fontSize: "clamp(2rem, 5vw, 5.25rem)", lineHeight: 1.04, letterSpacing: "-0.022em" }}
          >
            Reduce Support Tickets and Add Thousands in{" "}
            <span className="text-[#155FFF]">Upsell Revenue</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-4 text-muted-foreground md:mt-6"
            style={{ fontSize: "clamp(1rem, 1.5vw, 1.4rem)" }}
          >
            Enter your store URL to have a personalized demo tailored to your store.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-5 w-full max-w-xl md:mt-7 lg:max-w-2xl">
            <DemoUrlInput
              url={url}
              setUrl={setUrl}
              onSubmit={onSubmit}
              loading={false}
              align="center"
              shake={shake}
            />
          </motion.div>

          {/* one switch per feature: turn on any mix before pressing the CTA */}
          <motion.div variants={fadeUp} className="mt-5">
            <div
              role="group"
              aria-label="What the demo shows"
              className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full bg-white p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(21,95,255,0.18)] ring-1 ring-[#0f172a]/[0.08]"
            >
              {FEATURES.map(({ feature, label }) => {
                const on = features.includes(feature);
                return (
                  <button
                    key={feature}
                    type="button"
                    role="switch"
                    aria-checked={on}
                    onClick={() => flip(feature)}
                    className={`flex items-center gap-2.5 rounded-full py-2 pl-2.5 pr-4 text-[0.85rem] font-semibold tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#155FFF]/20 lg:text-[0.92rem] ${
                      on ? "bg-[#155FFF]/[0.07] text-[#155FFF]" : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900"
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`relative h-[18px] w-8 shrink-0 rounded-full transition-colors duration-200 ${on ? "bg-gradient-to-b from-[#3d7bff] to-[#155FFF]" : "bg-neutral-200"}`}
                    >
                      <span
                        className={`absolute left-[2px] top-[2px] size-[14px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.25)] transition-transform duration-200 ${on ? "translate-x-[14px]" : ""}`}
                      />
                    </span>
                    {label}
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* with ClickPost Profit on: its offer in the thank-you page, or over it */}
          {features.includes("profit") && (
            <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 flex items-center gap-2.5">
              <span className="text-[0.8rem] font-medium text-neutral-500">ClickPost Profit offer:</span>
              <div role="radiogroup" aria-label="How the ClickPost Profit offer shows" className="inline-flex rounded-full bg-white p-1 ring-1 ring-[#0f172a]/[0.08]">
                {(["embedded", "overlay"] as const).map((s) => {
                  const on = profitStyle === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setProfitStyle(s)}
                      className={`rounded-full px-3.5 py-1.5 text-[0.8rem] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#155FFF]/20 ${
                        on ? "bg-gradient-to-b from-[#3d7bff] to-[#155FFF] text-white shadow-[0_4px_12px_-6px_rgba(21,95,255,0.7)]" : "text-neutral-500 hover:text-neutral-900"
                      }`}
                    >
                      {s === "embedded" ? "Embedded" : "Overlay"}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </motion.div>
      </Container>

      {/* full-screen copy of the store's own website */}
      <StorefrontViewer url={previewUrl} onClose={close} />
    </section>
  );
}
