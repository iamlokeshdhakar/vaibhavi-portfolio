import type { ReactNode } from "react";

/** A phone sized to fit the loop the thread makes (--ph is its height). Everything inside scales with it: 1em is 1/22 of its width. */
export function Phone({ label, ground, ink, children }: { label: string; ground: string; ink: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="relative flex flex-col overflow-hidden shadow-[0_2em_4em_-1em_rgb(0_0_0/0.45)] transition-colors duration-500" style={{ height: "var(--ph)", width: "calc(var(--ph) * 0.535)", fontSize: "calc(var(--ph) * 0.0243)", borderRadius: "calc(var(--ph) * 0.088)", background: ground, color: ink }}>
      <div className="flex h-[3em] shrink-0 items-center justify-between px-[1.9em] pt-[0.5em] text-[0.8em] font-semibold" aria-hidden="true">
        <span>6:00</span>
        <span className="h-[1.300em] w-[5em] rounded-full bg-current" />
        <span>82%</span>
      </div>
      <div className="relative flex flex-1 flex-col px-[1.4em] pt-[1em] pb-[1.5em] leading-[1.25]">{children}</div>
    </div>
  );
}
export const Big = ({ children, className = "", ...rest }: { children: ReactNode; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" className={`h-[3.300em] w-full rounded-[1.200em] font-semibold transition-transform active:scale-[0.97] disabled:opacity-45 ${className}`} {...rest}>
    {children}
  </button>
);
