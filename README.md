# Vaibhavi Tembhekar, portfolio (the thread)

A UI/UX portfolio in which one red 3D thread runs from the first screen to the last and redraws itself for every section. Next.js 16, React 19, TypeScript, Tailwind 4, Motion and Three.js.

## Run it

```
npm install
npm run dev        # http://localhost:3000
npm run build      # writes a static site to /out
npm start          # serves /out
```

## Change the words and the work

| What | Where |
| --- | --- |
| Name, email, process, experience, skills | `src/content/site.ts` |
| Projects | `src/content/work.ts` |
| Colour of each section | `src/content/looks.ts` |
| Line drawings | `src/world/drawings.ts` |

**Adding a real project.** Add an entry to `real` in `src/content/work.ts` with `kind: "real"`, and put its screens in `public/work`. As soon as there is one, the three samples leave the site.

**Adding a drawing.** A drawing is one SVG path that starts at x = -1500, draws its subject in a 640 by 640 square around 0,0 and ends at x = 1500, without lifting the pen. Add it to `DRAWINGS` and use its name in any section.

**Going live.** Build with `NEXT_PUBLIC_DRAFT=0` and `NEXT_PUBLIC_SITE_URL=https://your-domain`. That removes the Axy and Vettel Tech placeholders and lets search engines in.

## What is a stand-in

- **Monsoon, Tiffin and Night Train** were made for this site. They are not Vaibhavi's work, and each one says so.
- **Axy and Vettel Tech** are pages waiting for projects that can be shown in public. They hold questions, not claims.
- **Process:** the quoted phrases are from Vaibhavi's profile. The step names and the sentences beside them are drafts for Vaibhavi to correct.

## How it is put together

- `src/world/world.ts`: the thread. A thousand points are pulled from one drawing to the next as you scroll, and wrapped in a tube on every frame. Each section is lit in its own colours, so the thread changes colour exactly where two sections meet.
- `src/components/act.tsx`: a pinned section. It names the drawings it wants and swaps its text as they change.
- `src/components/*`: the pages. All text is real HTML on top of the canvas.
- Slower devices lose the soft shadow and some sharpness first, never the movement. Without 3D, flat versions of the same drawings take over. With reduced motion, the thread changes shape without travelling.

Fonts: Fraunces and Onest, both under the SIL Open Font License.
