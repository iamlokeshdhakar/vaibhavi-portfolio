import type { DrawingName } from "@/world/drawings";
import type { Look } from "./looks";
import { draft } from "./site";

type Rect = [x: number, y: number, w: number, h: number];

export type Project = {
  slug: string;
  /** "sample" pieces were made for this site and always say so. "empty" ones wait for a real project. "real" is Vaibhavi's work. */
  kind: "sample" | "empty" | "real";
  title: string;
  hook: string;
  look: Look;
  draw: DrawingName;
  live?: "monsoon" | "tiffin" | "night-train";
  /** Screens of a real project, from /public/work. */
  images?: { src: string; alt: string; width: number; height: number }[];
  problem: string;
  objective: string;
  role: string;
  research: string;
  decisions: { title: string; why: string }[];
  /** Two rough layouts, each drawn as one line, on a 100 by 175 grid. */
  drafts?: { note: string; rects: Rect[] }[];
  outcome: string;
};

const SAMPLE_ROLE = "Drawn and built for this website, to show how a project will sit here. It is not Vaibhavi's work, and it leaves when a real one arrives.";

const samples: Project[] = [
  {
    slug: "monsoon",
    kind: "sample",
    title: "Monsoon",
    hook: "A rain app that skips the forecast and tells you when to leave.",
    look: "rain",
    draw: "umbrella",
    live: "monsoon",
    problem: "Rain apps answer “will it rain?”. In a Pune July the answer is always yes. The useful question is when it stops for long enough to get home.",
    objective: "One screen that finds the next dry gap and says it as a time to leave.",
    role: SAMPLE_ROLE,
    research: "None was done. A real case study would show who was asked, what they said and what changed because of it.",
    decisions: [
      { title: "A time, not a percentage", why: "“70% chance” still leaves the sum to you. “Leave at 7:00” has done it." },
      { title: "The gap is the bright part", why: "Rain is drawn quiet and tall. The dry stretch is short and bright, so the eye lands there first." },
      { title: "Drag the umbrella", why: "One control. Slide it along the evening and the headline answers for that minute." },
    ],
    drafts: [
      { note: "First idea: a full forecast. Everything is there and nothing is said.", rects: [[8, 12, 84, 24], [8, 44, 38, 30], [54, 44, 38, 30], [8, 82, 38, 30], [54, 82, 38, 30], [8, 122, 84, 40]] },
      { note: "Kept: one answer on top, one picture of the evening, one button.", rects: [[14, 14, 72, 34], [8, 62, 84, 76], [8, 148, 84, 18]] },
    ],
    outcome: "Not tested and not shipped, so there is nothing to claim.",
  },
  {
    slug: "tiffin",
    kind: "sample",
    title: "Tiffin",
    hook: "Order lunch by packing the box, not by filling a cart.",
    look: "lunch",
    draw: "tiffin",
    live: "tiffin",
    problem: "A cart is a list of prices. Lunch is a box with a fixed number of tiers, and what matters is whether it is full and balanced.",
    objective: "Let people build a lunch the way it is carried: tier by tier, with the lid as checkout.",
    role: SAMPLE_ROLE,
    research: "None was done. A real case study would show who was asked, what they said and what changed because of it.",
    decisions: [
      { title: "The box is the cart", why: "Each tap drops a tier into the carrier. You see lunch, not a subtotal." },
      { title: "Four tiers is the limit", why: "The object sets the rule, so the app never has to explain a maximum." },
      { title: "The lid is the button", why: "Closing it is the natural end of packing. It only shuts when something is inside." },
    ],
    drafts: [
      { note: "First idea: a menu with plus and minus on every row.", rects: [[8, 12, 84, 18], [8, 38, 84, 20], [8, 64, 84, 20], [8, 90, 84, 20], [8, 116, 84, 20], [8, 148, 84, 18]] },
      { note: "Kept: the carrier in the middle, food within thumb reach.", rects: [[24, 34, 52, 18], [24, 52, 52, 18], [24, 70, 52, 18], [24, 88, 52, 18], [8, 122, 26, 16], [37, 122, 26, 16], [66, 122, 26, 16], [8, 148, 84, 18]] },
    ],
    outcome: "Not tested and not shipped, so there is nothing to claim.",
  },
  {
    slug: "night-train",
    kind: "sample",
    title: "Night Train",
    hook: "Say who is travelling. The train picks the berth.",
    look: "night",
    draw: "train",
    live: "night-train",
    problem: "Seat maps ask you to decode numbers. The thing people know is who is coming: a grandparent who can't climb, or someone who wakes at every station.",
    objective: "Turn “berth 27” into a reason a person would give.",
    role: SAMPLE_ROLE,
    research: "None was done. A real case study would show who was asked, what they said and what changed because of it.",
    decisions: [
      { title: "People before places", why: "The first question is who is travelling. The map answers it." },
      { title: "Every pick has a reason", why: "“Lower. No climbing.” is easier to trust than a highlighted square." },
      { title: "The map looks like the bay", why: "Three bunks stacked, two sides facing. You recognise it before you read it." },
    ],
    drafts: [
      { note: "First idea: the whole coach, numbered 1 to 72.", rects: [[8, 12, 84, 14], [8, 34, 24, 30], [38, 34, 24, 30], [68, 34, 24, 30], [8, 72, 24, 30], [38, 72, 24, 30], [68, 72, 24, 30], [8, 110, 24, 30], [38, 110, 24, 30], [68, 110, 24, 30], [8, 150, 84, 16]] },
      { note: "Kept: who, then one bay, then one answer.", rects: [[8, 36, 40, 14], [52, 36, 40, 14], [8, 62, 84, 70], [14, 70, 33, 16], [53, 70, 33, 16], [14, 108, 33, 16], [8, 148, 84, 18]] },
    ],
    outcome: "Not tested and not shipped, so there is nothing to claim.",
  },
];

const empty = (slug: string, title: string): Project => ({
  slug,
  kind: "empty",
  title,
  hook: `A project from ${title} goes here, once Vaibhavi picks one that can be shown in public.`,
  look: "bone",
  draw: "needle",
  problem: "What was going wrong, for whom, and how did you know?",
  objective: "What had to be true at the end? Name the constraint that made it hard.",
  role: "What was yours, and who else was on it?",
  research: "Who did you talk to or watch? What did you learn that surprised you?",
  decisions: [
    { title: "The first big choice", why: "What did you choose, what did you turn down, and why?" },
    { title: "The one you argued for", why: "Where did you disagree with someone, and what settled it?" },
    { title: "The one you'd change", why: "What would you do differently today?" },
  ],
  outcome: "What happened after it went out? Only numbers that can be shown.",
});

/** Add Vaibhavi's real projects here with kind "real". They replace the samples. */
const real: Project[] = [];

export const shown: Project[] = real.length ? real : samples;
export const waiting: Project[] = draft ? [empty("axy", "Axy"), empty("vettel-tech", "Vettel Tech")] : [];
export const projects: Project[] = [...shown, ...waiting];
export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
export const tag = { sample: "Sample project", empty: "Waiting for a real project", real: "" } as const;
