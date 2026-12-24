"use client";
import { Act } from "./act";
import { PageLink } from "./page-link";

export function Lost() {
  return (
    <Act label="Page not found" look="oxblood" draw={["tangle"]} frame="right" screens={1}>
      {() => (
        <div className="absolute inset-x-5 bottom-[9svh] sm:inset-x-10 wide:inset-x-[4.5vw] wide:bottom-[14svh]">
          <h1 className="display text-[min(14vw,9svh)] wide:text-[min(7vw,16svh)]">Lost the thread.</h1>
          <p className="mt-4 text-xl">There is no page here. It may have moved.</p>
          <PageLink href="/" className="pull mt-8">
            Back to the start
          </PageLink>
        </div>
      )}
    </Act>
  );
}
