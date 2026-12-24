"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { LOOKS, type Look } from "@/content/looks";
import { glide } from "@/lib/glide";
import type { DrawingName } from "@/world/drawings";
import { LineWorld } from "@/world/line";
import { load3d } from "@/world/load";
import type { Frame, Thread } from "@/world/thread";

let world: Thread | null = null;
const root = () => document.documentElement.classList;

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
    if (world) return world.bind(stages());
    let live = true;
    const box = ref.current!.parentElement!;
    /** The 2D thread. Every phone gets it, and any computer where 3D doesn't work out. */
    const light = () => {
      world?.destroy();
      world = null;
      root().remove("full", "has-world");
      try {
        world = new LineWorld(box, () => root().add("has-line"));
        world.bind(stages());
      } catch {
        // Not even a canvas: the SVG drawings stay up and the page works as it is.
      }
    };
    if (!root().contains("full")) light();
    else
      load3d()
        .then((ThreadWorld) => {
          if (!live || world || !ref.current) return;
          world = new ThreadWorld(ref.current, () => root().add("has-world"), light);
          world.bind(stages());
        })
        .catch(light);
    return () => {
      live = false;
    };
  }, [path]);
  useEffect(glide, []);
  useEffect(() => {
    const tap = (e: MouseEvent) => {
      if (!(e.target as Element).closest("a, button, input")) pluck();
    };
    addEventListener("click", tap);
    return () => {
      removeEventListener("click", tap);
      world?.destroy();
      world = null;
      root().remove("has-world", "has-line");
    };
  }, []);
  return (
    <div className="world" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
