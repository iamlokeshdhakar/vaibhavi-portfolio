"use client";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav } from "@/content/site";
import { cn } from "@/lib/util";
import { DOTTED } from "@/world/drawings";
import { PageLink } from "./page-link";

const href = (id: string) => (id === "top" ? "/" : `/#${id}`);
const MENU_ART = ["phone", "signature", "umbrella", "knot2", "lasso4", "eye", "envelope"];

/** The visit as a length of thread, with a loop where each section starts. */
function Rail({ at }: { at: number }) {
  const { scrollYProgress } = useScroll();
  const run = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  const gap = 44;
  const d = nav.map((_, i) => `V${i * gap + 14} c0 9 -13 11 -13 2 s13 -5 13 6`).join(" ") + ` V${nav.length * gap}`;
  return (
    <nav aria-label="Sections" className="over fixed top-1/2 right-3 z-40 hidden -translate-y-1/2 lg:block" data-tone="dark">
      <svg viewBox={`-20 0 28 ${nav.length * gap}`} width="28" height={nav.length * gap} className="absolute top-0 right-0" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
        <path d={`M0 0 ${d}`} strokeWidth="1.500" opacity="0.4" />
        <motion.path d={`M0 0 ${d}`} strokeWidth="3" style={{ pathLength: run }} />
      </svg>
      <ul className="relative">
        {nav.map((n, i) => (
          <li key={n.id}>
            <a href={`#${n.id}`} aria-current={i === at ? "true" : undefined} className="group flex h-11 w-full items-center justify-end pr-9 pl-4">
              <span className="opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{n.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Header() {
  const path = usePathname();
  const home = path === "/";
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const [hot, setHot] = useState(0);
  const [desk, setDesk] = useState(false);
  useEffect(() => {
    const q = matchMedia("(min-width: 64rem)");
    const read = () => setDesk(q.matches);
    read();
    q.addEventListener("change", read);
    return () => q.removeEventListener("change", read);
  }, []);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);

  // Read which section is under the bar and under the rail, and take their text colour.
  useEffect(() => {
    let wait = 0;
    const read = () => {
      wait = 0;
      const tones = [...document.querySelectorAll<HTMLElement>("[data-tone].act, section[data-tone]")].map((el) => ({ tone: el.dataset.tone!, r: el.getBoundingClientRect() }));
      const toneAt = (y: number) => tones.find(({ r }) => r.top <= y && r.bottom > y)?.tone ?? "dark";
      if (bar.current) bar.current.dataset.tone = toneAt(36);
      const rail = document.querySelector<HTMLElement>("nav.over");
      if (rail) rail.dataset.tone = toneAt(innerHeight / 2);
      let k = 0;
      nav.forEach((n, i) => {
        const el = document.getElementById(n.id);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.45) k = i;
      });
      setAt(k);
    };
    const soon = () => {
      wait ||= requestAnimationFrame(read);
    };
    read();
    addEventListener("scroll", soon, { passive: true });
    addEventListener("resize", soon);
    return () => {
      cancelAnimationFrame(wait);
      removeEventListener("scroll", soon);
      removeEventListener("resize", soon);
    };
  }, [path]);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    panel.current?.querySelector("a")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
      if (e.key === "Tab") {
        const f = [button.current!, ...panel.current!.querySelectorAll<HTMLElement>("a")];
        const i = f.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    };
    addEventListener("keydown", key);
    return () => {
      document.documentElement.style.overflow = "";
      removeEventListener("keydown", key);
    };
  }, [open]);

  const art = DOTTED[MENU_ART[hot]];
  return (
    <>
      <header ref={bar} data-tone="dark" className={cn("over pointer-events-none fixed inset-x-0 top-0 z-60 flex items-center justify-between px-5 pt-4 sm:px-10 wide:px-[4.5vw] wide:pt-6", open && "text-[#fff3ea]!")}>
        <PageLink href="/" onClick={(e) => { setOpen(false); if (home) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); } }} className="pointer-events-auto flex min-h-11 items-center text-lg font-medium">
          Vaibhavi Tembhekar
        </PageLink>
        <button ref={button} type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)} className="group pointer-events-auto flex min-h-11 items-center gap-3 text-lg font-medium">
          {open ? "Close" : "Menu"}
          <svg viewBox="0 0 34 20" width="34" height="20" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" aria-hidden="true">
            <motion.path initial={false} animate={{ d: open ? "M2 10 C8 10 10 10 17 10 C17 10 17 10 17 10 C17 10 17 10 17 10 C24 10 26 10 32 10" : "M2 15 C10 15 20 15 22 9 C23 3 14 1 13 7 C12 14 20 16 32 14" }} transition={{ duration: 0.45, ease: [0.22, 0.8, 0.2, 1] }} />
          </svg>
        </button>
      </header>
      {home && desk && <Rail at={at} />}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panel}
            id="menu"
            className="fixed inset-0 z-50 flex items-center overflow-y-auto bg-[#b40f1b] px-5 pt-20 pb-6 text-[#fff3ea] sm:px-10 wide:px-[4.5vw]"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.6, 0, 0.1, 1] }}
          >
            <svg viewBox="-380 -340 760 680" className="pointer-events-none absolute top-1/2 right-[3vw] h-[74vh] w-[50vw] -translate-y-1/2 overflow-visible [clip-path:inset(-50vh_-50vw_-50vh_2vw)] max-lg:hidden" aria-hidden="true">
              <g transform={`scale(${art.scale ?? 1}) translate(${art.shift ?? [0, 0]})`}>
                <motion.path key={hot} d={art.d} fill="none" stroke="#fff0e4" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: [0.3, 0, 0.2, 1] }} />
              </g>
            </svg>
            <nav aria-label="Menu" className="relative">
              <ul>
                {nav.map((n, i) => (
                  <li key={n.id} className="overflow-clip">
                    <motion.div initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: 0.16 + i * 0.045, duration: 0.8, ease: [0.22, 0.8, 0.2, 1] }}>
                      <PageLink href={href(n.id)} onClick={(e) => { setOpen(false); if (n.id === "top" && home) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); } }} onPointerEnter={() => setHot(i)} onFocus={() => setHot(i)} className={cn("display block py-[0.4vh] text-[min(15vw,10.500vh)] transition-[translate,color] duration-500 ease-cord hover:translate-x-[0.2em] focus-visible:outline-offset-[-4px]", hot !== i && "text-[#ffc4b6]")}>
                        {n.name}
                      </PageLink>
                    </motion.div>
                  </li>
                ))}
              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
