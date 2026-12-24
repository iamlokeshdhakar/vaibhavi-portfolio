"use client";
import { paint } from "@/content/looks";
import { projects, tag, type Project } from "@/content/work";
import { Act, Step } from "./act";
import { PageLink } from "./page-link";
import { Rise } from "./rise";
import { Live } from "./screens";
import { Wireframe } from "./wireframe";

const words = "absolute inset-x-5 bottom-[7svh] sm:inset-x-10 wide:inset-x-[4.5vw] wide:bottom-[14svh]";
const body = "text-lg leading-snug wide:text-[clamp(1.1rem,1.550vw,1.6rem)]";

export function CasePage({ p }: { p: Project }) {
  const next = projects[(projects.findIndex((x) => x.slug === p.slug) + 1) % projects.length];
  return (
    <article>
      <Act label={p.title} look={p.look} draw={[p.draw]} frame="right" screens={1.5}>
        {() => (
          <div className={`${words} wide:max-w-[46vw]`}>
            {tag[p.kind] && <p className="inline-block rounded-full border border-current px-4 py-1.5">{tag[p.kind]}</p>}
            <Rise as="h1" lines={p.title.split(" ")} className="mt-[2svh] text-[min(19vw,11svh)] wide:text-[min(10.500vw,23svh)]" />
            <p className={`${body} mt-[2.500svh] max-w-[27rem]`}>{p.hook}</p>
            {p.kind === "sample" && <p className="mt-3 text-soft">Made for this site as a stand-in. Not Vaibhavi's work.</p>}
          </div>
        )}
      </Act>

      <Act label="Problem and aim" look={p.look === "bone" ? "blush" : "bone"} draw={["knot5", "knot1"]} frame="left" screens={2.6}>
        {(step) => (
          <div className={`${words} grid wide:left-[58vw]`}>
            {[
              { h: "The problem", t: p.problem },
              { h: "The aim", t: p.objective },
            ].map((x, i) => (
              <Step key={x.h} i={i} at={step} className="col-start-1 row-start-1 self-end">
                <h2 className="display text-[min(13vw,8svh)] wide:text-[min(5.600vw,13svh)]">{x.h}</h2>
                <p className={`${body} mt-[2.500svh] max-w-[34rem]`}>{x.t}</p>
              </Step>
            ))}
          </div>
        )}
      </Act>

      <Act label="Role and research" look="oxblood" draw={["pencil", "eye"]} frame="right" screens={2.6}>
        {(step) => (
          <div className={`${words} grid wide:max-w-[44vw]`}>
            {[
              { h: "The role", t: p.role },
              { h: "The research", t: p.research },
            ].map((x, i) => (
              <Step key={x.h} i={i} at={step} className="col-start-1 row-start-1 self-end">
                <h2 className="text-lg text-soft wide:text-xl">{x.h}</h2>
                <p className="display mt-[2svh] text-[min(6.600vw,3.700svh)] leading-[1.14] wide:text-[min(2.900vw,5.600svh)]">{x.t}</p>
              </Step>
            ))}
          </div>
        )}
      </Act>

      {p.drafts && (
        <section data-tone="light" aria-label="Rough layouts" className="relative z-1 overflow-clip bg-ground px-5 py-24 text-text sm:px-10 wide:px-[4.5vw] wide:py-36" style={paint("blush")}>
          {/* Keeps this scrolling page clear of the header. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-1">
            <div className="sticky top-0 h-28 bg-linear-to-b from-ground from-65% to-transparent" />
          </div>
          <Rise lines={["Rough, one line", "at a time."]} className="text-[min(12vw,4.500rem)] wide:text-[min(6.400vw,14svh)]" />
          <div className="mt-16 grid gap-24 sm:grid-cols-2 sm:gap-8 wide:mt-24">
            <Wireframe {...p.drafts[0]} dropped />
            <Wireframe {...p.drafts[1]} />
          </div>
        </section>
      )}

      <Act label="Decisions" look="scarlet" draw={["knot3", "knot2", "knot1"]} frame="center" screens={3.6}>
        {(step) => (
          <>
            <h2 className="absolute short:sr-only flat:sr-only top-[54svh] left-5 text-lg text-soft sm:left-10 wide:top-[14svh] wide:left-[4.5vw] wide:text-xl">Three decisions</h2>
            <ol className={`${words} grid wide:bottom-[10svh]`}>
              {p.decisions.map((d, i) => (
                <li key={d.title} className="col-start-1 row-start-1 self-end">
                  <Step i={i} at={step} className="wide:grid wide:grid-cols-[1.35fr_1fr] wide:items-end wide:gap-[4vw]">
                    <h3 className="display text-[min(13vw,8svh)] wide:text-[min(6.600vw,14svh)]">{d.title}</h3>
                    <p className={`${body} mt-[2.500svh] max-w-[32rem]`}>{d.why}</p>
                  </Step>
                </li>
              ))}
            </ol>
          </>
        )}
      </Act>

      {p.live && (
        <Act label={`${p.title}, the screen`} look={p.look} draw={["frame"]} frame="full" screens={1.5}>
          {() => (
            <>
              <div className={`${words} hidden wide:block wide:max-w-[40vw]`}>
                <h2 className="display text-[min(8vw,17svh)]">Try it.</h2>
                <p className={`${body} mt-[2.500svh] max-w-[25rem]`}>This one works. {p.live === "monsoon" ? "Slide the umbrella through the evening." : p.live === "tiffin" ? "Pack a lunch and close the lid." : "Say who is coming and watch the berth move."}</p>
              </div>
              <h2 className="sr-only wide:hidden">Try it</h2>
              <div className="held" data-frame="full">
                <Live name={p.live!} />
              </div>
            </>
          )}
        </Act>
      )}

      {p.images && (
        <section data-tone="light" aria-label="Screens" className="relative z-1 grid gap-6 bg-ground px-5 py-24 text-text sm:px-10 wide:grid-cols-2 wide:px-[4.5vw]" style={paint("bone")}>
          {p.images.map((m) => (
            <img key={m.src} src={m.src} alt={m.alt} width={m.width} height={m.height} loading="lazy" className="h-auto w-full rounded-3xl" />
          ))}
        </section>
      )}

      <Act label="Outcome" look={p.look === "bone" ? "blush" : "bone"} draw={["knot0"]} frame="center" screens={1.5}>
        {() => (
          <div className="absolute inset-x-5 top-[41lvh] sm:inset-x-10 wide:inset-x-[4.5vw] wide:top-[46lvh]">
            <Rise lines={["What came", "of it"]} className="text-[min(15vw,9svh)] wide:text-[min(9vw,18svh)]" />
            <p className={`${body} mt-[3svh] max-w-[34rem]`}>{p.outcome}</p>
          </div>
        )}
      </Act>

      <Act label="Next" look={next.look === "bone" ? "scarlet" : next.look} draw={[next.draw]} frame="right" screens={1.4}>
        {() => (
          <div className={`${words} wide:max-w-[48vw]`}>
            <p className="text-lg text-soft wide:text-xl">Next</p>
            <PageLink href={`/work/${next.slug}`} className="group mt-[1svh] block">
              <Rise lines={next.title.split(" ")} className="text-[min(18vw,11svh)] transition-transform duration-700 ease-cord group-hover:translate-x-[0.12em] wide:text-[min(10vw,21svh)]" />
            </PageLink>
            <PageLink href="/#work" className="cord mt-[3svh] text-lg">
              Back to all work
            </PageLink>
          </div>
        )}
      </Act>
    </article>
  );
}
