"use client";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

type Rect = [number, number, number, number];

/** Links every block of a layout into one line, corner to corner. */
function oneLine(rects: Rect[]) {
  let d = "M-40 4 C-10 -6 0 2 2 2 H98 V173 H2 V2";
  for (const [x, y, w, h] of rects) {
    const r = Math.min(4, h / 3);
    d += ` C${x - 5} ${y - 6} ${x - 4} ${y - 2} ${x} ${y + r} Q${x} ${y} ${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r}`;
  }
  return d;
}

/** A rough layout that draws itself as you scroll. A dropped one gets scribbled out. */
export function Wireframe({ rects, note, dropped }: { rects: Rect[]; note: string; dropped?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "center 0.5"] });
  const draw = useTransform(scrollYProgress, [0, dropped ? 0.7 : 0.95], [0, 1]);
  const strike = useTransform(scrollYProgress, [0.72, 1], [0, 1]);
  const inked = useTransform(strike, [0, 0.01], [0, 1]);
  return (
    <figure ref={ref}>
      <svg viewBox="-6 -4 112 183" className="mx-auto block w-[min(17rem,64vw)] overflow-visible wide:w-[min(24rem,26vw)]" fill="none" stroke="var(--line)" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <motion.path d={oneLine(rects)} strokeWidth="2.200" style={{ pathLength: draw }} />
        {dropped && <motion.path d="M-14 128 C20 60 70 20 104 34 C60 60 20 110 14 138 C50 90 90 70 114 78 C80 100 50 130 44 158 C70 130 100 118 122 122" stroke="var(--text)" strokeWidth="3.600" style={{ pathLength: strike, opacity: inked }} />}
      </svg>
      <figcaption className="mx-auto mt-8 max-w-[24rem] text-lg leading-snug wide:text-xl">{note}</figcaption>
    </figure>
  );
}
