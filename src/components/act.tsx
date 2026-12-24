"use client";
import { useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { LOOKS, paint, type Look } from "@/content/looks";
import { calm, cn } from "@/lib/util";
import { box, DOTTED, flatPath, type DrawingName } from "@/world/drawings";
import type { Frame } from "@/world/world";

type Props = {
  id?: string;
  label: string;
  look: Look;
  /** The drawings this section asks the thread for, in order. */
  draw: DrawingName[];
  frame: Frame;
  /** Section height in screens. One is pinned, the rest is the scroll that moves the thread. */
  screens: number;
  className?: string;
  children: (step: number, goTo: (i: number) => void) => ReactNode;
};

/** A pinned section. The thread draws behind it; a flat drawing stands in until it can. */
export function Act({ id, label, look, draw, frame, screens, className, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setStep(Math.max(0, Math.min(draw.length - 1, Math.floor(v * draw.length)))));
  const goTo = (i: number) => {
    const el = ref.current!;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + ((el.offsetHeight - innerHeight) * (i + 0.5)) / draw.length, behavior: calm() ? "instant" : "smooth" });
  };
  return (
    <section ref={ref} id={id} aria-label={label} data-act={draw.join(" ")} data-look={look} data-frame={frame} data-tone={LOOKS[look].tone} className="act" style={{ ...paint(look), height: `${screens * 100}svh` }}>
      <div className={cn("act-pin isolate", className)}>
        <Flat name={draw[step]} frame={draw[step] === "frame" && frame !== "full" ? "hold" : frame} />
        {children(step, goTo)}
      </div>
    </section>
  );
}

function Flat({ name, frame }: { name: DrawingName; frame: Frame }) {
  const [w, h] = box(name);
  const { scale = 1, shift = [0, 0], dots = [] } = DOTTED[name] ?? {};
  return (
    <svg className="art" data-frame={frame} viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} aria-hidden="true">
      <g transform={`scale(${scale}) translate(${shift})`}>
        <path d={flatPath(name)} strokeWidth={name === "tangle" ? 0.2 : 20} />
        {dots.map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="15" fill="var(--line)" />
        ))}
      </g>
    </svg>
  );
}

/** One of several panels that take turns in the same place. */
export function Step({ i, at, className, children }: { i: number; at: number; className?: string; children: ReactNode }) {
  return (
    <div className={cn("step", className)} data-on={i === at} data-past={i < at}>
      {children}
    </div>
  );
}
