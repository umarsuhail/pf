"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function SoundPrompt() {
  const [shown, setShown] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const onAutopilotState = (event: Event) => {
      const detail = (
        event as CustomEvent<{ running?: boolean; paused?: boolean }>
      ).detail;
      setShown(Boolean(detail?.running) && !detail?.paused);
    };
    const onMuteState = (event: Event) => {
      const next = (event as CustomEvent<{ muted?: boolean }>).detail?.muted;
      if (typeof next === "boolean") setMuted(next);
    };

    window.addEventListener(
      "flight-autopilot-state",
      onAutopilotState as EventListener,
    );
    window.addEventListener("flight-sound-mute", onMuteState as EventListener);
    return () => {
      window.removeEventListener(
        "flight-autopilot-state",
        onAutopilotState as EventListener,
      );
      window.removeEventListener(
        "flight-sound-mute",
        onMuteState as EventListener,
      );
    };
  }, []);

  const toggleSound = () => {
    window.dispatchEvent(new CustomEvent("flight-sound-toggle"));
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center sm:top-24">
      <AnimatePresence>
        {shown && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: -10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            onClick={toggleSound}
            aria-pressed={muted}
            aria-label={muted ? "Turn soundtrack on" : "Mute soundtrack"}
            className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/85 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-100 shadow-[0_16px_40px_rgba(2,8,23,0.55)] transition-colors hover:border-sky-300/40 hover:bg-sky-400/15"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d={
                  muted
                    ? "M3 9v6h4l5 5V4L7 9zm16.07-4.07-1.41 1.41A7.5 7.5 0 0 1 17.66 17.66l1.41 1.41a9.5 9.5 0 0 0 0-14.14M4.27 3 3 4.27 19.73 21 21 19.73z"
                    : "M3 9v6h4l5 5V4L7 9zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05A4.47 4.47 0 0 0 16.5 12"
                }
              />
            </svg>
            {muted ? "No sound" : "Mute"}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
