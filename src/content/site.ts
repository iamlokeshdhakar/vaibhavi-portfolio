import type { DrawingName } from "@/world/drawings";

/** True until Vaibhavi's real projects are in. Shows the unfinished case studies and keeps search engines out. */
export const draft = process.env.NEXT_PUBLIC_DRAFT !== "0";

export const site = {
  name: "Vaibhavi Tembhekar",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  description: "UI/UX designer trained in commercial art. One red thread runs through the whole portfolio and draws every page of it.",
  email: "vaibhaviworkdata@gmail.com",
  linkedin: "https://www.linkedin.com/in/vaibhavi-t-99079b365",
};

export const nav = [
  { id: "top", name: "Start" },
  { id: "about", name: "About" },
  { id: "work", name: "Work" },
  { id: "process", name: "Process" },
  { id: "route", name: "Experience" },
  { id: "skills", name: "Skills" },
  { id: "contact", name: "Contact" },
] as const;

/** Every quoted phrase comes from the summary on Vaibhavi's own profile. The sentence after it is a draft for Vaibhavi to correct. */
export const method: { name: string; quote: string; line: string; draw: DrawingName; left: string }[] = [
  { name: "Find the end", quote: "solving real user problems", line: "Start with the person and what stops them, before any screen.", draw: "knot5", left: "One big knot" },
  { name: "Follow it", quote: "transforming complex ideas", line: "Lay every piece out and trace how one leads to the next.", draw: "knot3", left: "Three loops left" },
  { name: "Loosen it", quote: "creativity with strategy", line: "Sketch it rough, move things around, keep what earns its place.", draw: "knot2", left: "Two loops left" },
  { name: "Pull on it", quote: "think critically, and design with empathy", line: "Put it in front of people and see where it catches.", draw: "knot1", left: "One loop left" },
  { name: "Let it run", quote: "clean, functional, and intuitive", line: "Stop when nobody has to think about how it works.", draw: "knot0", left: "No knots" },
];

export const route: { place: string; what: string; when: string; where: string; year: string; draw: DrawingName }[] = [
  { place: "Abhinav Kala Maha Vidyalaya", what: "Commercial art and graphic design", when: "July 2019 to May 2024", where: "BKP Sabha's art college", year: "2019", draw: "lasso1" },
  { place: "Spark Multimedia Institute", what: "Graphic design", when: "June 2022 to March 2023", where: "Course", year: "2022", draw: "lasso2" },
  { place: "Midas multimedia institution", what: "UI/UX design", when: "July 2023 to July 2024", where: "Course", year: "2023", draw: "lasso3" },
  { place: "Vettel Tech", what: "UI/UX Designer", when: "November 2024 to January 2026", where: "Chicago", year: "2024", draw: "lasso4" },
  { place: "Axy", what: "UI/UX Designer", when: "February 2026 to now", where: "Geneva", year: "2026", draw: "lasso5" },
];

export const skills: { name: string; from: string; draw: DrawingName }[] = [
  { name: "Commercial art", from: "Studied at Abhinav Kala Maha Vidyalaya, 2019 to 2024.", draw: "pencil" },
  { name: "Graphic design", from: "Studied twice: at art college and at Spark Multimedia Institute.", draw: "shapes" },
  { name: "UI/UX design", from: "The day job at Axy, and at Vettel Tech before it.", draw: "cursor" },
  { name: "User-centered design", from: "One of three top skills on Vaibhavi's profile.", draw: "eye" },
  { name: "Test designing", from: "One of three top skills on Vaibhavi's profile.", draw: "check" },
  { name: "Graphics", from: "One of three top skills on Vaibhavi's profile.", draw: "picture" },
  { name: "English", from: "Professional working proficiency.", draw: "bubble" },
  { name: "Hindi", from: "Full professional proficiency.", draw: "bubble2" },
];
