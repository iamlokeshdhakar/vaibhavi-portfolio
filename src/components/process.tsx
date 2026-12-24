"use client";
import { method } from "@/content/site";
import { Act, Step } from "./act";

export function Process() {
  return (
    <Act id="process" label="Process" look="blush" draw={method.map((m) => m.draw)} frame="center" screens={5.2}>
      {(step, goTo) => (
        <>
          <h2 className="absolute short:sr-only flat:sr-only top-[54svh] left-5 text-lg sm:left-10 wide:top-[14svh] wide:left-[4.5vw] wide:text-xl">How a knot comes out</h2>
          <p aria-hidden="true" className="absolute short:sr-only flat:sr-only top-[54svh] right-5 text-lg text-soft sm:right-10 wide:top-[14svh] wide:right-[4.5vw] wide:text-xl">{method[step].left}</p>
          <ol className="absolute inset-x-5 bottom-[11svh] grid sm:inset-x-10 wide:inset-x-[4.5vw] wide:bottom-[12svh]">
            {method.map((m, i) => (
              <li key={m.name} className="col-start-1 row-start-1 flex flex-col justify-end">
                <Step i={i} at={step} className="wide:grid wide:grid-cols-[1.35fr_1fr] wide:items-end wide:gap-[4vw]">
                  <h3 className="display text-[min(17vw,10svh)] wide:text-[min(9.600vw,20svh)]">{m.name}</h3>
                  <div className="mt-[2svh] max-w-[30rem] wide:pb-[1.500svh]">
                    <p className="display text-[1.5rem] leading-[1.15] text-soft wide:text-[clamp(1.4rem,2.1vw,2.2rem)]">“{m.quote}”</p>
                    <p className="mt-2 text-[1.05rem] wide:mt-3 wide:text-[clamp(1rem,1.250vw,1.3rem)]">{m.line}</p>
                  </div>
                </Step>
              </li>
            ))}
          </ol>
          <div className="absolute inset-x-5 bottom-[3svh] flex gap-2 sm:inset-x-10 wide:inset-x-[4.5vw]">
            {method.map((m, i) => (
              <button key={m.name} type="button" onClick={() => goTo(i)} aria-label={`Step ${i + 1}: ${m.name}`} aria-current={i === step ? "step" : undefined} className="group h-11 flex-1">
                <span className="block h-[3px] origin-left rounded-full bg-line transition-[transform,opacity] duration-500 ease-cord group-hover:opacity-100" style={{ transform: `scaleY(${i === step ? 2.6 : 1})`, opacity: i <= step ? 1 : 0.35 }} />
              </button>
            ))}
          </div>
        </>
      )}
    </Act>
  );
}
