"use client";
import { motion, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/util";
import { Act } from "./act";

function Hint({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [0.01, 0.1], [1, 0]);
  return (
    <motion.p aria-hidden="true" style={{ opacity }} className="absolute bottom-[0.6em] left-0 text-lg text-soft wide:text-xl">
      Scroll to untangle it
    </motion.p>
  );
}

export function Cover() {
  return (
    <Act id="top" label="Start" look="oxblood" draw={["tangle", "phone"]} frame="right" screens={2.8}>
      {(step, _, progress) => (
        <div className="absolute inset-x-5 bottom-[7svh] sm:inset-x-10 wide:inset-x-[4.5vw] wide:bottom-[12svh]">
          <p className="mb-[2svh] text-lg leading-snug wide:mb-[4svh] wide:text-[clamp(1rem,1.5vw,1.5rem)]">
            Vaibhavi Tembhekar
            <br />
            <span className="text-soft">UI/UX designer, Axy</span>
          </p>
          <h1 className="display text-[min(11.700vw,8svh)] wide:text-[min(6.600vw,15svh)]">
            <span className="block">Complex ideas</span>
            <span className={cn("block transition-[opacity,translate] duration-700 ease-cord", step ? "opacity-100" : "translate-y-[0.25em] opacity-0")}>drawn in one line.</span>
          </h1>
          <Hint progress={progress} />
        </div>
      )}
    </Act>
  );
}
