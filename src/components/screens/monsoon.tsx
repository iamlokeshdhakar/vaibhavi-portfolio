"use client";
import { motion } from "motion/react";
import { useState } from "react";
import { Big, Phone } from "./phone";

// Rain per quarter hour from 5:00 to 9:00, invented for the sample.
const RAIN = [82, 90, 74, 66, 88, 96, 78, 52, 10, 6, 4, 8, 12, 9, 58, 84, 92];
const DRY = 20;
const time = (i: number) => `${5 + Math.floor(i / 4)}:${String((i % 4) * 15).padStart(2, "0")}`;

function advice(i: number) {
  if (RAIN[i] < DRY) {
    let end = i;
    while (end < RAIN.length && RAIN[end] < DRY) end++;
    return { head: "Leave now", big: time(i), note: `${(end - i) * 15} dry minutes left` };
  }
  let next = i;
  while (next < RAIN.length && RAIN[next] >= DRY) next++;
  if (next === RAIN.length) return { head: "Stay in", big: time(i), note: "No dry gap before 9" };
  return { head: "Leave at", big: time(next), note: `${(next - i) * 15} minutes from here` };
}

export function MonsoonScreen() {
  const [at, setAt] = useState(4);
  const [set, setSet] = useState(false);
  const a = advice(at);
  const dry = RAIN[at] < DRY;
  return (
    <Phone ground={dry ? "#ffc563" : "#d5efe9"} ink="#08303b" label="Monsoon, a working sample screen">
      <div aria-live="polite">
        <p className="text-[1.350em] font-medium">{a.head}</p>
        <p className="display text-[7.400em] leading-[0.95] tracking-[-0.05em]">{a.big}</p>
        <p className="mt-[0.3em] text-[1.1em]">{a.note}</p>
      </div>
      <div className="relative mt-[1em] flex-1">
        <div className="absolute inset-x-0 top-[4.500em] bottom-[2em] flex items-end gap-[0.2em]">
          {RAIN.map((r, i) => (
            <span key={i} className="flex-1 rounded-full transition-colors duration-300" style={{ height: `${Math.max(7, r)}%`, background: r < DRY ? "#d3121f" : i === at ? "#08303b" : dry ? "#c98a1e" : "#5fa9ae" }} />
          ))}
        </div>
        <motion.svg viewBox="0 0 70 84" className="pointer-events-none absolute top-0 w-[4em] overflow-visible" initial={false} animate={{ left: `calc(${((at + 0.5) / RAIN.length) * 100}% - 2em)`, rotate: dry ? 28 : 0, y: dry ? "3em" : 0 }} transition={{ type: "spring", stiffness: 260, damping: 20 }} aria-hidden="true">
          <path d="M35 6V70q0 8 8 8t8-8" fill="none" stroke="#08303b" strokeWidth="4.500" strokeLinecap="round" />
          <path d={dry ? "M28 38Q31 12 35 6Q39 12 42 38Z" : "M2 38Q8 6 35 5Q62 6 68 38Q59 30 51 38Q43 30 35 38Q27 30 19 38Q11 30 2 38Z"} fill="#d3121f" />
        </motion.svg>
        <div className="absolute inset-x-0 bottom-0 flex justify-between text-[0.95em] font-medium" aria-hidden="true"><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span></div>
        <input type="range" min={0} max={RAIN.length - 1} value={at} onChange={(e) => { setAt(+e.target.value); setSet(false); }} aria-label="Time of the evening" aria-valuetext={`${time(at)}. ${a.head} ${a.big}. ${a.note}`} className="absolute inset-0 size-full cursor-grab touch-pan-y opacity-0" />
      </div>
      <p className="my-[0.900em] text-[0.95em]">Slide the umbrella along the evening</p>
      <Big aria-pressed={set} onClick={() => setSet(!set)} className="bg-[#08303b] text-white">{set ? "Reminder set" : `Remind me at ${a.head === "Leave at" ? a.big : time(at)}`}</Big>
    </Phone>
  );
}
