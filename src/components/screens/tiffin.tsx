"use client";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Big, Phone } from "./phone";

const FOOD = [
  { name: "Rice", c: "#fff6e6", t: "#2a0509" },
  { name: "Dal", c: "#e98a15", t: "#2a0509" },
  { name: "Roti", c: "#c98d55", t: "#2a0509" },
  { name: "Sabzi", c: "#5f7d2c", t: "#ffffff" },
  { name: "Curd", c: "#e3ece8", t: "#2a0509" },
  { name: "Salad", c: "#a9c65a", t: "#2a0509" },
];
const MAX = 4;

export function TiffinScreen() {
  const [tiers, setTiers] = useState<string[]>(["Rice", "Dal", "Sabzi"]);
  const [shut, setShut] = useState(false);
  const toggle = (n: string) => {
    setShut(false);
    setTiers((t) => (t.includes(n) ? t.filter((x) => x !== n) : t.length < MAX ? [...t, n] : t));
  };
  const spring = { type: "spring", stiffness: 420, damping: 24 } as const;
  return (
    <Phone ground="#fdf0dc" ink="#2a0509" label="Tiffin, a working sample screen">
      <p className="display text-[3.400em]">{shut ? "Packed." : "Pack lunch."}</p>
      <p className="mt-[0.4em] text-[1.1em]" aria-live="polite">{shut ? "On its way to your desk" : tiers.length === MAX ? "Full. Close the lid." : `${tiers.length} of ${MAX} tiers`}</p>
      <div className="relative flex flex-1 flex-col items-center justify-end pb-[1em]">
        <motion.svg viewBox="0 0 220 84" className="relative z-1 w-[13em] overflow-visible" initial={false} animate={{ y: shut ? "0.3em" : "-0.6em", rotate: shut ? 0 : -6 }} transition={{ type: "spring", stiffness: 420, damping: 16 }} aria-hidden="true">
          <path d="M30 78V46Q30 8 68 8H152Q190 8 190 46V78" fill="none" stroke="#a4161f" strokeWidth="9" strokeLinecap="round" />
          <path d="M16 80Q18 44 60 44H160Q202 44 204 80Z" fill="#d3121f" />
        </motion.svg>
        <ul className="flex w-[12.500em] flex-col-reverse">
          <AnimatePresence initial={false}>
            {tiers.map((n) => {
              const f = FOOD.find((x) => x.name === n)!;
              return (
                <motion.li key={n} layout initial={{ y: "-6em", opacity: 0, rotate: -8 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ x: "9em", opacity: 0, rotate: 18 }} transition={spring} className="mt-[0.200em] flex h-[2.900em] items-center justify-center rounded-t-[0.3em] rounded-b-[1.100em] font-semibold shadow-[inset_0_-0.4em_0_rgb(0_0_0/0.1),0_0_0_1px_rgb(42_5_9/0.14)]" style={{ background: f.c, color: f.t }}>
                  {n}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </div>
      <div className="grid grid-cols-3 gap-[0.450em]">
        {FOOD.map((f) => {
          const on = tiers.includes(f.name);
          return (
            <button key={f.name} type="button" aria-pressed={on} disabled={!on && tiers.length === MAX} onClick={() => toggle(f.name)} className="flex h-[2.900em] items-center justify-center rounded-[0.9em] font-medium shadow-[inset_0_0_0_1px_rgb(42_5_9/0.3)] transition-colors disabled:opacity-45 aria-pressed:bg-[#2a0509] aria-pressed:text-white">
              {f.name}
            </button>
          );
        })}
      </div>
      <Big disabled={!tiers.length} aria-pressed={shut} className="mt-[0.8em] bg-[#c40d1b] text-white" onClick={() => setShut(!shut)}>{shut ? "Open it again" : "Close the lid"}</Big>
    </Phone>
  );
}
