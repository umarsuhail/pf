"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

import { useHoldLoaderFor, useLoaderPhaseAtLeast } from "../lib/loader-phase";
import { stripLocale } from "../i18n/config";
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

// The same modules again, for the loader's hold: the bundler hands both the
// one chunk, so the mark waits for exactly what the cockpit mounts. The
// imports stay written out inside dynamic() above, where next/dynamic
// expects them.
const loadCockpitCommon = () => [
  import("./ScrollSound"),
  import("./CockpitTray"),
  import("./AutopilotStartToast"),
  import("./SoundPrompt"),
  import("./QuickContact"),
];
const loadCockpitWithDial = () =>
  Promise.all([...loadCockpitCommon(), import("./ScrollDial")]);
const loadCockpitWithRouteMap = () =>
  Promise.all([...loadCockpitCommon(), import("./RouteMap")]);

export default function ChromeBeforeMain() {
  // One navigator at a time. Both write the same navigation events, so the
  // flight never learns which is mounted — and only one is, so the gradient
  // ids they share inside the transport button cannot collide.
  const navigatorUi = useNavigatorUi();
  // The navigator steers the flight: its stops are the panels of `/`. On a
  // detail or off-flight page it has nothing to point at and sits over the
  // content, so it is only drawn on the flight itself.
  const isFlightRoute = stripLocale(usePathname()) === "/";
  // The cockpit is all behind the loader until the mark has formed, and
  // nobody can scroll or click until it shatters. Fetching, evaluating and
  // mounting it while the particles were still assembling is what made the
  // loader stutter on its first second; during the formed hold it costs a
  // frame or two of an image that is holding still.
  const cockpitReady = useLoaderPhaseAtLeast("formed");
  // The mark holds until every piece has arrived and mounted, so none of
  // them lands on Home's first seconds.
  useHoldLoaderFor(
    cockpitReady,
    navigatorUi === "cylinder" ? loadCockpitWithRouteMap : loadCockpitWithDial,
  );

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
          {isFlightRoute && (navigatorUi === "cylinder" ? <RouteMap /> : <ScrollDial />)}
        </>
      ) : null}
    </>
  );
}
