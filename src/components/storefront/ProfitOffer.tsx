"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { DemoImg } from "@/components/sections/demo/DemoImg";

/**
 * ClickPost Profit: partner brands' offers on the store's thank-you page. Another
 * brand pays to reach the shopper, and the store earns on every claim. "Next Offer"
 * steps through them, as the tracking demo's offer card does. The brands are shown
 * by name in their own colours (no logo files).
 */
type Offer = {
  brand: string;
  /** the brand's name, drawn in its own style */
  mark: React.ReactNode;
  headline: string;
  body: string;
  image: string;
  code: string;
};

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=600&q=80&auto=format&fit=crop`;

const OFFERS: Offer[] = [
  {
    brand: "Calm",
    mark: (
      <span className="text-[34px] leading-none" style={{ color: "#3f6bd8", fontFamily: "'Segoe Script', 'Brush Script MT', 'Snell Roundhand', cursive" }}>
        Calm
      </span>
    ),
    headline: "Your purchase Unlocked 30 days of Calm Premium Free!",
    body: "Experience Calm Premium with full access to the entire library.",
    image: photo("1501785888041-af3ef285b470"),
    code: "Calm",
  },
  {
    brand: "Booking.com",
    mark: (
      <span className="text-[24px] font-extrabold leading-none tracking-[-0.02em]" style={{ color: "#003580" }}>
        Booking<span style={{ color: "#009fe3" }}>.com</span>
      </span>
    ),
    headline: "Your purchase Unlocked 10% off your next stay with Booking.com!",
    body: "Save on hotels, homes and more, in over 220 countries.",
    image: photo("1566073771259-6a8506099945"),
    code: "Booking.com",
  },
  {
    brand: "Uber Eats",
    mark: (
      <span className="text-[24px] font-bold leading-none tracking-[-0.02em] text-black">
        Uber <span style={{ color: "#06c167" }}>Eats</span>
      </span>
    ),
    headline: "Your purchase Unlocked $15 off your next Uber Eats order!",
    body: "Your favourite restaurants and groceries, delivered to your door.",
    image: photo("1504674900247-0877df9cc836"),
    code: "Uber Eats",
  },
];

/** The partner offer card: copy on the left, a photo strip on the right, "Powered by ClickPost" under the copy. */
export function ProfitOffer({ className = "", style, square = false }: { className?: string; style?: React.CSSProperties; square?: boolean }) {
  const [at, setAt] = useState(0);
  const [claimed, setClaimed] = useState<Set<number>>(new Set());
  const offer = OFFERS[at];
  const done = claimed.has(at);

  return (
    <div
      className={`cp-rise grid grid-cols-[minmax(0,3fr)_minmax(0,1fr)] overflow-hidden border border-neutral-200 bg-white shadow-sm ${square ? "" : "rounded-2xl"} ${className}`}
      style={style}
    >
      <div className="flex flex-col">
        <div key={at} className="cp-fade flex flex-1 flex-col p-4 sm:p-5">
          <div className="mb-3 flex h-[34px] items-center justify-center">{offer.mark}</div>
          <div className="text-[15px] font-bold leading-snug text-neutral-900">{offer.headline}</div>
          <p className="mt-1.5 text-[13px] leading-snug text-neutral-600">{offer.body}</p>
          <span className="mt-1.5 text-[11px] text-neutral-500 underline">Terms &amp; Conditions</span>

          <div className="mt-4 flex items-center gap-4">
            <button
              type="button"
              onClick={() => setClaimed((c) => new Set(c).add(at))}
              disabled={done}
              className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2.5 text-[13px] font-semibold text-white transition-colors ${
                done ? "bg-emerald-600" : "bg-neutral-900 hover:bg-neutral-800"
              }`}
            >
              {done ? <><Check className="size-4 shrink-0" strokeWidth={3} /> Claimed</> : "Claim Offer"}
            </button>
            <button
              type="button"
              onClick={() => setAt((at + 1) % OFFERS.length)}
              className="shrink-0 whitespace-nowrap text-[13px] text-neutral-700 underline underline-offset-2 hover:text-neutral-900"
            >
              Next Offer
            </button>
          </div>
          {done && <p className="mt-2 text-[12px] text-emerald-700">Check your email for your {offer.code} code.</p>}
        </div>
        <div className="flex items-center justify-center gap-1.5 whitespace-nowrap border-t border-neutral-100 py-2 text-[11px] text-neutral-500">
          Powered by <span className="font-bold tracking-wide text-neutral-800">CLICKPOST</span>
          <span className="text-neutral-300">|</span>
          <span className="underline">Privacy Policy</span>
        </div>
      </div>
      <div className="relative">
        <DemoImg key={offer.image} src={offer.image} alt="" className="cp-fade absolute inset-0 size-full object-cover" />
      </div>
    </div>
  );
}

/**
 * The offer as an overlay: a moment after the thank-you page opens, the same card
 * pops up over it: a square-cornered box on a dimmed, blurred backdrop, with the page
 * behind it held still. Close it with the X, Escape or a click outside.
 */
export function ProfitOverlay({ delay = 1200 }: { delay?: number }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setOpen(true), delay);
    return () => window.clearTimeout(t);
  }, [delay]);
  // the page behind stays put while the offer is up
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const before = [root.style.overflow, document.body.style.overflow];
    root.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => { [root.style.overflow, document.body.style.overflow] = before; };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  if (!open) return null;
  return (
    <div className="cp-fade fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-black/40 p-4 backdrop-blur-[6px]" onClick={() => setOpen(false)}>
      <div role="dialog" aria-modal="true" aria-label="A partner offer" className="relative w-full max-w-[560px]" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          aria-label="Close"
          onClick={() => setOpen(false)}
          className="absolute -right-3 -top-3 z-10 flex size-8 items-center justify-center rounded-full bg-white text-neutral-700 shadow-md ring-1 ring-black/10 hover:text-black"
        >
          <X className="size-4" strokeWidth={2.4} />
        </button>
        <ProfitOffer square className="shadow-2xl" />
      </div>
    </div>
  );
}
