"use client";
import { useMotionValue, type MotionValue } from "motion/react";
import { memo, useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import { LOOKS, paint, type Look } from "@/content/looks";
import { eased, onScroll } from "@/lib/scroll";
import { calm, clamp, cn } from "@/lib/util";
import { box, DOTTED, flatPath, type DrawingName } from "@/world/drawings";
import type { Frame } from "@/world/thread";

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
  children: (step: number, goTo: (i: number) => void, progress: MotionValue<number>) => ReactNode;
};

/**
 * A section that holds still while you scroll through it. The thread draws behind it; a flat drawing stands in until it can.
 * At its edges the words stay where they are and the next section wipes over them, so nothing slides under the header or across the line.
 */
export function Act({ id, label, look, draw, frame, screens, className, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const progress = useMotionValue(0);
  const count = draw.length;
  useEffect(
    () =>
      onScroll(() => {
        // Between pages a frame can still come after the section has left the document.
        if (!ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const h = innerHeight;
        // Only sections on or near the screen are held in place, so a phone never keeps them all in memory.
        const near = r.top < h * 1.6 && r.bottom > h * -0.6;
        if (pin.current!.dataset.near !== String(near)) pin.current!.dataset.near = String(near);
        if (!near) return;
        // The words change with the drawing, so both follow the eased position. The section edges follow the page.
        const v = clamp((eased.y - scrollY - r.top) / Math.max(1, r.height - h));
        progress.set(v);
        setStep(Math.min(count - 1, Math.floor(v * count)));
        const shown = clamp((1 - r.top / h - 0.5) / 0.35) * clamp(1 - (1 - r.bottom / h) / 0.45);
        words.current!.style.opacity = shown.toFixed(2);
      }),
    [count, progress],
  );
  // Browsers don't scroll to something focused in a fixed layer, so bring the section in.
  const reveal = (e: FocusEvent) => {
    const r = ref.current!.getBoundingClientRect();
    if (e.target.matches(":focus-visible") && (r.top > 1 || r.bottom < innerHeight - 1)) goTo(0, true);
  };
  const goTo = (i: number, now = calm()) => {
    const el = ref.current!;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + ((el.offsetHeight - innerHeight) * (i + 0.5)) / draw.length, behavior: now ? "instant" : "smooth" });
  };
  return (
    <section ref={ref} id={id} aria-label={label} data-act={draw.join(" ")} data-look={look} data-frame={frame} data-tone={LOOKS[look].tone} onFocus={reveal} className="act" style={{ ...paint(look), height: `${screens * 100}svh` }}>
      <div ref={pin} className={cn("act-pin isolate", className)}>
        <div className="wall">
          <Flat name={draw[step]} frame={draw[step] === "frame" && frame !== "full" ? "hold" : frame} />
        </div>
        <div ref={words} className="absolute inset-0">
          {children(step, goTo, progress)}
        </div>
      </div>
    </section>
  );
}

/** The same picture as plain SVG with a painted shadow and shine. It is in the page itself, so it is there before any script runs. */
const Flat = memo(function Flat({ name, frame }: { name: DrawingName; frame: Frame }) {
  const [w, h] = box(name);
  const { scale = 1, shift = [0, 0], dots = [] } = DOTTED[name] ?? {};
  return (
    <svg className="art" data-frame={frame} viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} aria-hidden="true">
      <g transform={`scale(${scale}) translate(${shift})`}>
        {name === "tangle" ? <Cord d={flatPath(name)} u={0.01} /> : <Cord d={flatPath(name)} u={1} />}
        {dots.map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="15" fill="var(--line)" />
        ))}
      </g>
    </svg>
  );
});

function Cord({ d, u }: { d: string; u: number }) {
  return (
    <>
      <path d={d} strokeWidth={26 * u} stroke="#000" opacity="0.2" transform={`translate(${52 * u} ${112 * u})`} />
      <path d={d} strokeWidth={21 * u} />
      <path d={d} strokeWidth={5 * u} stroke="#fff" opacity="0.4" transform={`translate(${-3 * u} ${-4 * u})`} />
    </>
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
