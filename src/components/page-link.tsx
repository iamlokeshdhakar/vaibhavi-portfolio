"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";

const Go = createContext<(href: string) => void>(() => {});

/** Changing page: a thick thread crosses the screen, the page swaps behind it, and it pulls out the other side. */
export function Crossing({ children }: { children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [state, setState] = useState<"idle" | "in" | "out">("idle");
  const busy = useRef(false);
  const go = useCallback(
    (href: string) => {
      if (busy.current) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return router.push(href);
      busy.current = true;
      setState("in");
      setTimeout(() => router.push(href), 640);
      // If the page is slow or is the same one, never leave the cover up.
      setTimeout(() => {
        busy.current = false;
        setState((s) => (s === "in" ? "out" : s));
      }, 2600);
    },
    [router],
  );
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const id = setTimeout(() => {
      busy.current = false;
      setState((s) => (s === "in" ? "out" : s));
    }, 260);
    return () => clearTimeout(id);
  }, [path]);
  return (
    <Go.Provider value={go}>
      {children}
      <svg className="crossing" data-state={state} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength="1" d="M-30 6 H100 C140 6 140 48 100 48 H0 C-40 48 -40 92 0 92 H130" />
      </svg>
    </Go.Provider>
  );
}

export function PageLink({ href, onClick, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const go = useContext(Go);
  const path = usePathname();
  return (
    <Link
      href={href}
      onClick={(e) => {
        onClick?.(e);
        const [to] = href.split("#");
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || !to || to === path) return;
        e.preventDefault();
        go(href);
      }}
      {...rest}
    />
  );
}
