"use client";
import { useState } from "react";
import { draft, site } from "@/content/site";
import { cn } from "@/lib/util";
import { Act } from "./act";
import { pluck } from "./world-canvas";

export function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = () =>
    navigator.clipboard?.writeText(site.email).then(
      () => {
        setCopied(true);
        pluck();
        setTimeout(() => setCopied(false), 2400);
      },
      () => undefined,
    );
  return (
    <Act id="contact" label="Contact" look="oxblood" draw={["tangle", "envelope"]} frame="left" screens={2.9}>
      {(step) => (
        <div className="absolute inset-x-5 bottom-[4svh] sm:inset-x-10 wide:right-[4.5vw] wide:bottom-[14svh] wide:left-[58vw]">
          <h2 className="display text-[min(14vw,8.500svh)] wide:text-[min(5.700vw,15svh)]">
            <span className="block">Got a tangle?</span>
            <span className={cn("block transition-[opacity,translate] duration-700 ease-cord", step ? "opacity-100" : "translate-y-[0.25em] opacity-0")}>Send it over.</span>
          </h2>
          <a href={`mailto:${site.email}`} className="pull mt-[3.500svh] max-w-full px-6 text-[clamp(0.9rem,4vw,1.1rem)] wide:mt-[5svh] wide:text-[clamp(1rem,1.350vw,1.4rem)]">
            {site.email}
          </a>
          <div className="mt-[1.500svh] flex gap-8 text-lg">
            <button type="button" onClick={copy} className="cord">
              <span aria-live="polite">{copied ? "Copied" : "Copy the address"}</span>
            </button>
            <a href={site.linkedin} target="_blank" rel="noreferrer" className="cord">
              LinkedIn
            </a>
          </div>
          <p className="flat:hidden mt-[2svh] text-soft wide:mt-[3svh]">
            Vaibhavi Tembhekar, Pimpri-Chinchwad, Pune.
            {draft && " Draft: the three sample projects are stand-ins."}
          </p>
        </div>
      )}
    </Act>
  );
}
