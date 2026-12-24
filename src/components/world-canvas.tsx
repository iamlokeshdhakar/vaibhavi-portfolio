"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { LOOKS, type Look } from "@/content/looks";
import type { DrawingName } from "@/world/drawings";
import type { Frame, ThreadWorld } from "@/world/world";

let world: ThreadWorld | null = null;

/** Show one drawing of a section now, whatever the scroll says. null lets go. */
export const pick = (from: Element, step: number | null) => world?.pick(from.closest<HTMLElement>("[data-act]"), step);
export const pluck = () => world?.pluck();

const stages = () =>
  [...document.querySelectorAll<HTMLElement>("[data-act]")].map((el) => {
    const { ground, line } = LOOKS[el.dataset.look as Look];
    return { el, ground, line, steps: el.dataset.act!.split(" ") as DrawingName[], frame: el.dataset.frame as Frame };
  });

export function WorldCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const path = usePathname();
  useEffect(() => {
    let live = true;
    if (world) world.bind(stages());
    else
      import("@/world/world")
        .then(({ ThreadWorld }) => {
          if (!live || !ref.current || world) return;
          world = new ThreadWorld(ref.current, () => document.documentElement.classList.add("has-world"));
          world.bind(stages());
        })
        // No WebGL here: the flat drawings stay up and the page works as it is.
        .catch(() => document.documentElement.classList.add("no-world"));
    return () => {
      live = false;
    };
  }, [path]);
  useEffect(() => {
    const tap = (e: MouseEvent) => {
      if (!(e.target as Element).closest("a, button, input")) pluck();
    };
    addEventListener("click", tap);
    return () => {
      removeEventListener("click", tap);
      world?.destroy();
      world = null;
      document.documentElement.classList.remove("has-world");
    };
  }, []);
  return (
    <div className="world" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
