"use client";
import { useState } from "react";
import { skills } from "@/content/site";
import { cn } from "@/lib/util";
import { Act } from "./act";
import { pick } from "./world-canvas";

export function Skills() {
  const [held, setHeld] = useState<number | null>(null);
  const hold = (el: Element, i: number | null) => {
    setHeld(i);
    pick(el, i);
  };
  return (
    <Act id="skills" label="Skills" look="scarlet" draw={skills.map((s) => s.draw)} frame="right" screens={6.6}>
      {(step, goTo) => {
        const on = held ?? step;
        return (
          <div className="absolute inset-x-5 bottom-[4svh] sm:inset-x-10 wide:inset-x-[4.5vw] wide:top-[13svh] flat:top-[17svh] wide:bottom-[10svh] wide:flex wide:max-w-[48vw] wide:flex-col wide:justify-between">
            <h2 className="sr-only text-lg text-soft wide:not-sr-only flat:sr-only wide:text-xl">Skills, pick one to draw it</h2>
            <ul onPointerLeave={(e) => hold(e.currentTarget, null)}>
              {skills.map((s, i) => (
                <li key={s.name}>
                  <button
                    type="button"
                    aria-pressed={i === on}
                    onPointerEnter={(e) => e.pointerType === "mouse" && hold(e.currentTarget, i)}
                    onClick={(e) => {
                      hold(e.currentTarget, null);
                      goTo(i);
                    }}
                    className={cn("display flex h-[4.900svh] min-h-7 w-full items-center gap-[0.35em] text-left text-[min(8vw,4.200svh)] transition-colors duration-300 wide:h-[7.400svh] wide:text-[min(4.200vw,7svh)]", i === on ? "text-text" : "text-[#ffb3a4]")}
                  >
                    <span aria-hidden="true" className="h-[0.09em] shrink-0 origin-left rounded-full bg-current transition-[width] duration-500 ease-cord" style={{ width: i === on ? "1.1em" : 0, marginRight: i === on ? 0 : "-0.35em" }} />
                    {s.name}
                  </button>
                </li>
              ))}
            </ul>
            <p aria-live="polite" className="mt-[1.500svh] min-h-[3em] max-w-[28rem] leading-snug wide:min-h-[1.500em] wide:max-w-none wide:text-[clamp(1rem,1.350vw,1.400rem)]">{skills[on].from}</p>
          </div>
        );
      }}
    </Act>
  );
}
