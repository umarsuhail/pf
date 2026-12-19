"use client";

import dynamic from "next/dynamic";

import { useLoaderPhaseAtLeast } from "../lib/loader-phase";
import { useNavigatorUi } from "../lib/navigator-ui";
import LanguageSwitcher from "./LanguageSwitcher";

const SmoothScroll = dynamic(() => import("./SmoothScroll"), { ssr: false });
const ScrollSound = dynamic(() => import("./ScrollSound"), { ssr: false });
const CockpitTray = dynamic(() => import("./CockpitTray"), { ssr: false });
const AutopilotStartToast = dynamic(() => import("./AutopilotStartToast"), {
  ssr: false,
});
const ScrollDial = dynamic(() => import("./ScrollDial"), { ssr: false });
const RouteMap = dynamic(() => import("./RouteMap"), { ssr: false });
const SoundPrompt = dynamic(() => import("./SoundPrompt"), { ssr: false });
const QuickContact = dynamic(() => import("./QuickContact"), { ssr: false });

export default function ChromeBeforeMain() {
  // One navigator at a time. Both write the same navigation events, so the
  // flight never learns which is mounted — and only one is, so the gradient
  // ids they share inside the transport button cannot collide.
  const navigatorUi = useNavigatorUi();
  // The cockpit is all behind the loader until the mark has formed, and
  // nobody can scroll or click until it shatters. Fetching, evaluating and
  // mounting it while the particles were still assembling is what made the
  // loader stutter on its first second; during the formed hold it costs a
  // frame or two of an image that is holding still.
  const cockpitReady = useLoaderPhaseAtLeast("formed");

  return (
    <>
      <SmoothScroll />
      <LanguageSwitcher />
      {cockpitReady ? (
        <>
          <ScrollSound />
          <CockpitTray />
          <AutopilotStartToast />
          <SoundPrompt />
          <QuickContact />
          {navigatorUi === "cylinder" ? <RouteMap /> : <ScrollDial />}
        </>
      ) : null}
    </>
  );
}
