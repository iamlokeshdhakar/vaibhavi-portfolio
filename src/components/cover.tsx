"use client";
import { cn } from "@/lib/util";
import { Act } from "./act";

export function Cover() {
  return (
    <Act id="top" label="Start" look="oxblood" draw={["tangle", "phone"]} frame="right" screens={2.8}>
      {(step) => (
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
          <p aria-hidden="true" className={cn("absolute bottom-[0.6em] left-0 text-lg text-soft transition-opacity duration-300 wide:text-xl", step ? "opacity-0" : "opacity-100")}>Scroll to untangle it</p>
        </div>
      )}
    </Act>
  );
}
