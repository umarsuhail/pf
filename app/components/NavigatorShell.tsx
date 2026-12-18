"use client";

import type { ReactNode } from "react";

// Where an instrument sits. Nothing more.
//
// This used to be the thing that decided how much room a navigator was
// allowed: both instruments sat at roughly half size and swelled under the
// hand, with a chevron tab beside them to pin one open. Two problems. A
// hand passing over the dial on its way somewhere else is not a request to
// resize it, so the growing fired constantly and never when it was wanted;
// and the dial already resizes by pinch — the one gesture that means "make
// this bigger" without also meaning "turn me" — so the shell's scaling was
// a second, worse answer to a question already settled.
//
// So the instruments stay the size they are drawn at, and the only way to
// resize the dial is the pinch (and ctrl-wheel, which is a trackpad pinch)
// it handles itself.

export default function NavigatorShell({
  placement = "margin",
  children,
}: {
  /**
   * "margin" puts the instrument in the right-hand margin itself, which is
   * where the drum lives. "inline" positions nothing: the bezel brings its
   * own container — it moves to the bottom of the screen on a phone.
   */
  placement?: "margin" | "inline";
  children: ReactNode;
}) {
  return (
    <div
      className={
        placement === "margin"
          ? "pointer-events-none fixed right-2 top-1/2 z-50 -translate-y-1/2 lg:right-4"
          : "pointer-events-none"
      }
    >
      <div className="pointer-events-auto flex items-center justify-end">
        {children}
      </div>
    </div>
  );
}
