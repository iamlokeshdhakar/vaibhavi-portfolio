"use client";
import { route } from "@/content/site";
import { Act, Step } from "./act";

export function Route() {
  return (
    <Act id="route" label="Experience" look="oxblood" draw={route.map((r) => r.draw)} frame="left" screens={5.2}>
      {(step) => (
        <>
          <h2 className="absolute top-[54svh] left-5 text-lg text-soft sm:left-10 wide:top-[14svh] wide:left-[58vw] wide:text-xl">Experience and study</h2>
          <div aria-hidden="true" className="display absolute top-[30lvh] left-1/2 grid -translate-x-1/2 -translate-y-1/2 text-[min(27vw,15svh)] wide:top-[48lvh] wide:left-[26.5%] wide:text-[min(12vw,23svh)]">
            {route.map((r, i) => (
              <Step key={r.place} i={i} at={step} className="col-start-1 row-start-1 text-center">
                {r.year}
              </Step>
            ))}
          </div>
          <ol className="absolute inset-x-5 bottom-[9svh] grid sm:inset-x-10 wide:right-[4.5vw] wide:bottom-[20svh] wide:left-[58vw]">
            {route.map((r, i) => (
              <li key={r.place} className="col-start-1 row-start-1 flex flex-col justify-end">
                <Step i={i} at={step}>
                  <h3 className="display text-[min(12vw,7svh)] wide:text-[min(5vw,12svh)]">{r.place}</h3>
                  <p className="mt-[2svh] text-xl wide:mt-[3.500svh] wide:text-[clamp(1.200rem,1.700vw,1.750rem)]">{r.what}</p>
                  <p className="mt-1 text-soft wide:text-[clamp(1rem,1.300vw,1.350rem)]">
                    {r.when}
                    <br />
                    {r.where}
                  </p>
                </Step>
              </li>
            ))}
          </ol>
        </>
      )}
    </Act>
  );
}
