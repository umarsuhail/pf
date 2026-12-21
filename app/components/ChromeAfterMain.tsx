"use client";

import dynamic from "next/dynamic";
import { useLoaderPhaseAtLeast } from "../lib/loader-phase";

const HoloChat = dynamic(() => import("./HoloChat"), { ssr: false });

export default function ChromeAfterMain() {
  // Held back with the rest of the cockpit (see ChromeBeforeMain).
  return useLoaderPhaseAtLeast("formed") ? <HoloChat /> : null;
}
