import type { CSSProperties } from "react";

/** Wall colour, thread colour and text colour. Each section has its own set. */
export const LOOKS = {
  oxblood: { ground: "#4a0a11", line: "#d3121f", page: "#2a0509", text: "#ffe9df", soft: "#f0b9ab", tone: "dark" },
  bone: { ground: "#f2dfd0", line: "#cc0f1c", page: "#f3e2d6", text: "#2a0509", soft: "#8a2a2c", tone: "light" },
  scarlet: { ground: "#c40d1b", line: "#fff0e4", page: "#b40f1b", text: "#fff3ea", soft: "#ffd9cb", tone: "dark" },
  blush: { ground: "#f0b3a5", line: "#c40d1b", page: "#efb9ab", text: "#2a0509", soft: "#7a1218", tone: "light" },
  rain: { ground: "#0d3f4d", line: "#ffb84d", page: "#0b2f3a", text: "#e9fbf7", soft: "#9fd8d6", tone: "dark" },
  lunch: { ground: "#f3a51c", line: "#b80d1b", page: "#f0ab36", text: "#2a0509", soft: "#6d1a0b", tone: "light" },
  night: { ground: "#231a55", line: "#ff7d6b", page: "#1a1440", text: "#f3edff", soft: "#c5b8f5", tone: "dark" },
} as const;

export type Look = keyof typeof LOOKS;
const shade = (hex: string, k: number) => "#" + [1, 3, 5].map((i) => Math.round(Math.min(255, parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, "0")).join("");
export const paint = (k: Look) => ({ "--lit": shade(LOOKS[k].ground, 1.06), "--dim": shade(LOOKS[k].ground, LOOKS[k].tone === "light" ? 0.84 : 0.62), "--ground": LOOKS[k].page, "--line": LOOKS[k].line, "--text": LOOKS[k].text, "--soft": LOOKS[k].soft }) as CSSProperties;
