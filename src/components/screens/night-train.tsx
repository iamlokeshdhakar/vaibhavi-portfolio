"use client";
import { motion } from "motion/react";
import { useId, useState } from "react";
import { Big, Phone } from "./phone";

const WHO = [
  { name: "Grandparent", berth: 4, why: "Lower. No climbing." },
  { name: "Light sleeper", berth: 0, why: "Upper. Nobody walks past." },
  { name: "Tall", berth: 1, why: "Upper, with the end left open for feet." },
  { name: "Small child", berth: 5, why: "Lower, with you across the aisle." },
];
const ROWS = ["Upper", "Upper", "Middle", "Middle", "Lower", "Lower"];

export function NightTrainScreen() {
  const id = useId();
  const [who, setWho] = useState(0);
  const [held, setHeld] = useState(false);
  const w = WHO[who];
  return (
    <Phone ground="#15103a" ink="#f3edff" label="Night Train, a working sample screen">
      <p className="display text-[2.700em] leading-[1.02]">Who is travelling?</p>
      <div className="mt-[1.100em] grid grid-cols-2 gap-[0.450em]">
        {WHO.map((x, i) => (
          <button key={x.name} type="button" aria-pressed={i === who} onClick={() => { setWho(i); setHeld(false); }} className="h-[2.900em] rounded-full font-medium shadow-[inset_0_0_0_1px_rgb(243_237_255/0.35)] transition-colors aria-pressed:bg-[#f3edff] aria-pressed:text-[#15103a]">{x.name}</button>
        ))}
      </div>
      <div className="relative mt-[1.300em] grid flex-1 grid-cols-2 gap-x-[2.600em] gap-y-[0.500em] rounded-[1.600em] bg-[#2b2266] p-[0.800em]">
        <span aria-hidden="true" className="absolute inset-y-[1.200em] left-1/2 w-[0.900em] -translate-x-1/2 rounded-full bg-[#15103a]" />
        {ROWS.map((r, i) => {
          const on = i === w.berth;
          return (
            <div key={i} className="relative flex items-center gap-[0.500em] rounded-[0.900em] bg-[#40358a] px-[0.600em]">
              {on && <motion.span layoutId={id} className="absolute inset-0 rounded-[0.900em] bg-[#ff7d6b]" transition={{ type: "spring", stiffness: 380, damping: 28 }} />}
              <span className="relative h-[55%] w-[0.900em] shrink-0 rounded-[0.300em] bg-[#f3edff]" />
              <span className={`relative transition-colors ${on ? "font-semibold text-[#15103a]" : ""}`}>{r}</span>
            </div>
          );
        })}
      </div>
      <p className="my-[1em] min-h-[2.500em] text-[1.200em] font-medium" aria-live="polite">{held ? "Held for you." : w.why}</p>
      <Big aria-pressed={held} className="bg-[#ff7d6b] text-[#15103a]" onClick={() => setHeld(!held)}>{held ? "Let it go" : "Hold this berth"}</Big>
    </Phone>
  );
}
