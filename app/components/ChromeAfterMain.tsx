"use client";

import dynamic from "next/dynamic";
import { useHoldLoaderFor, useLoaderPhaseAtLeast } from "../lib/loader-phase";

const HoloChat = dynamic(() => import("./HoloChat"), { ssr: false });
// The same chunk, for the loader's hold.
const loadHoloChat = () => import("./HoloChat");

export default function ChromeAfterMain() {
  // Held back with the rest of the cockpit (see ChromeBeforeMain), and the
  // mark stays up until it has arrived and mounted.
  const ready = useLoaderPhaseAtLeast("formed");
  useHoldLoaderFor(ready, loadHoloChat);
  return ready ? <HoloChat /> : null;
}
