"use client";
import { useInView } from "motion/react";
import { useRef, type CSSProperties } from "react";
import { cn } from "@/lib/util";

/** A heading whose lines come up one after another, once. */
export function Rise({ as: Tag = "h2", lines, className, id }: { as?: "h1" | "h2" | "h3" | "p"; lines: string[]; className?: string; id?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  return (
    <Tag ref={ref} id={id} data-in={seen} className={cn("display rise", className)}>
      {lines.map((l, i) => (
        <span key={l}>
          <span style={{ "--i": i } as CSSProperties}>{l} </span>
        </span>
      ))}
    </Tag>
  );
}
