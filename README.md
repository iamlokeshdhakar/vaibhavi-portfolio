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

- `src/lib/mode.ts`: picks 2D or 3D before the first paint. Computers with a mouse or trackpad and a graphics card get 3D, ordinary laptops included. Phones, tablets, very old computers, data saving and reduced motion get 2D and never download Three.js. Add `?look=full` or `?look=light` to an address to see either one.
- `src/world/thread.ts`: where the thread is. A thousand points are pulled from one drawing to the next as you scroll. It also watches the frame rate: when frames come slowly it gives up quality in small steps, the least noticeable first, and gives it back when there is room.
- `src/world/line.ts`: the thread painted in 2D, with its shadow. Phones get four coats of paint, computers nine and smooth curves.
- `src/world/world.ts`: the same thread as a lit 3D cord, for computers. If it turns out too slow, the page switches to 2D by itself.
- `src/lib/glide.ts`: turns the steps of a mouse wheel into one even movement. Trackpads, touch, keyboard, scrollbar, links and find in page work as the browser made them.
- `src/lib/scroll.ts`: the eased scroll position that the thread and the words follow, on every device. `EASE` sets how calmly they catch up with the page, `TOP` the fastest they ever play.
- `src/components/act.tsx`: a section that holds still while you scroll through it. It names the drawings it wants and swaps its text as they change. At its edges the next section wipes over the words, so nothing slides under the header or across the line. Sections far from the screen are not kept in memory.
- `src/components/*`: the pages. All text is real HTML. An SVG copy of each drawing is in the page itself, so there is a picture before any script runs.

Fonts: Fraunces and Onest, both under the SIL Open Font License.
