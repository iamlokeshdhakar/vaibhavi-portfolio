"use client";
import { shown, tag, waiting, type Project } from "@/content/work";
import { cn } from "@/lib/util";
import { Act } from "./act";
import { PageLink } from "./page-link";
import { Rise } from "./rise";
import { Live } from "./screens";

/** The thread draws the subject, lets go, and comes back as the outline of the finished screen. */
function Teaser({ p, i }: { p: Project; i: number }) {
  return (
    <Act id={i ? undefined : "work"} label={p.title} look={p.look} draw={p.live ? [p.draw, "frame"] : [p.draw]} frame="right" screens={2.4}>
      {(step) => (
        <>
          <div className="absolute inset-x-5 bottom-[5svh] flex flex-col items-start sm:inset-x-10 wide:inset-x-[4.5vw] wide:bottom-[13svh] wide:max-w-[46vw]">
            <p className="text-soft wide:text-lg">
              {i + 1} of {shown.length}
              {tag[p.kind] && <span className="ml-3 rounded-full border border-current px-3 py-1 text-sm">{tag[p.kind]}</span>}
            </p>
            <Rise as="h3" lines={p.title.split(" ")} className={cn("mt-[1.500svh]", p.title.includes(" ") ? "row text-[min(15vw,9svh)]" : "text-[min(19vw,11svh)]", "wide:text-[min(11.500vw,24svh)]")} />
            <p className={cn("mt-[1.500svh] max-w-[26rem] text-lg leading-snug transition-opacity duration-300 wide:mt-[3svh] wide:text-[clamp(1.1rem,1.600vw,1.6rem)] max-sm:text-[1.05rem]")}>{p.hook}</p>
            <PageLink href={`/work/${p.slug}`} className="pull mt-[2.500svh] wide:mt-[4svh]">
              Open {p.title}
            </PageLink>
          </div>
          {p.live && (
            <PageLink href={`/work/${p.slug}`} tabIndex={-1} aria-hidden="true" className="held group block transition-opacity duration-300" data-on={step === 1} style={{ opacity: step === 1 ? 1 : 0, pointerEvents: step === 1 ? "auto" : "none", transitionDelay: step === 1 ? "0.25s" : "0s" }}>
              <div inert className="transition-transform duration-700 ease-cord group-hover:scale-[1.02]">
                <Live name={p.live} />
              </div>
            </PageLink>
          )}
        </>
      )}
    </Act>
  );
}

export function Work() {
  return (
    <>
      <h2 className="sr-only">Selected work</h2>
      {shown.map((p, i) => (
        <Teaser key={p.slug} p={p} i={i} />
      ))}
      {waiting.length > 0 && (
        <Act label="Real projects to come" look="scarlet" draw={["needle"]} frame="right" screens={1.7}>
          {() => (
            <div className="absolute inset-x-5 bottom-[6svh] sm:inset-x-10 wide:inset-x-[4.5vw] wide:bottom-[14svh] wide:max-w-[45vw]">
              <Rise as="h3" lines={["The next ones", "are real."]} className="text-[min(13vw,8svh)] wide:text-[min(6.200vw,14svh)]" />
              <p className="mt-[2svh] max-w-[27rem] text-lg leading-snug wide:mt-[4svh] wide:text-[clamp(1.1rem,1.500vw,1.5rem)]">The three before this were made for the site as stand-ins. These two pages are ready for projects Vaibhavi can show.</p>
              <p className="mt-[2svh] flex flex-wrap gap-x-8 text-xl wide:mt-[3svh] wide:text-2xl">
                {waiting.map((p) => (
                  <PageLink key={p.slug} href={`/work/${p.slug}`} className="cord">
                    {p.title}
                  </PageLink>
                ))}
              </p>
            </div>
          )}
        </Act>
      )}
    </>
  );
}
