"use client";
import { Act } from "./act";
import { Rise } from "./rise";

export function About() {
  return (
    <Act id="about" label="About" look="bone" draw={["signature"]} frame="center" screens={1.9}>
      {() => (
        <div className="absolute inset-x-5 bottom-[6svh] grid gap-[3svh] sm:inset-x-10 wide:inset-x-[4.5vw] wide:bottom-[9svh] wide:grid-cols-[1.25fr_1fr] wide:items-end wide:gap-[6vw]">
          <Rise lines={["A UI/UX designer", "who trained in", "commercial art."]} className="text-[min(10.500vw,6svh)] wide:text-[min(4.600vw,9svh)]" />
          <div className="text-[1.05rem] leading-relaxed wide:text-[clamp(1rem,1.3vw,1.35rem)]">
            <blockquote className="flat:hidden">“I've developed the ability to adapt quickly, think critically, and design with empathy.”</blockquote>
            <p className="mt-3 text-soft wide:mt-5">Based in Pimpri-Chinchwad, Pune. UI/UX designer at Axy since February 2026.</p>
          </div>
        </div>
      )}
    </Act>
  );
}
