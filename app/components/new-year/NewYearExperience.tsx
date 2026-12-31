"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DAWN_GLOW, DAWN_SKY, DEPARTURE_SKY } from "../../data/flightSky";
import { localePath, type Locale } from "../../i18n/config";
import { messages } from "../../i18n/messages";
import { CITIES, type NewYearCopy } from "../../i18n/newYear";
import { ArrowLeftIcon } from "../icons/arrow-left";
import ShootingStars from "../ShootingStars";
import SignatureName from "../SignatureName";
import SpaceParticles from "../SpaceParticles";
import Fireworks, { FIREWORK_EVENT } from "./Fireworks";
import StarDigits from "./StarDigits";
import { localMidnight, pad, phaseAt, split, zoneMidnight } from "./time";

const PREVIEW_SECONDS = 10;
const FINAL_SECONDS = 10;

const fill = (template: string, year: number) => template.replace("{year}", String(year));

/** The clock, a few times a second. Null until mounted: the server has no "now". */
function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick);
    const id = window.setInterval(tick, 200);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);
  return now;
}

export default function NewYearExperience({ locale, copy }: { locale: Locale; copy: NewYearCopy }) {
  const now = useNow();
  // "See midnight now": a stand-in midnight a few seconds away.
  const [preview, setPreview] = useState<number | null>(null);

  const phase = now === null ? null : phaseAt(now);
  const year = phase ? phase.year : null;
  const target = preview ?? (year === null ? 0 : localMidnight(year));
  const remaining = now === null ? null : Math.max(0, Math.ceil((target - now) / 1000));
  const arrived = preview === null ? Boolean(phase?.arrived) : remaining === 0;
  const finale = !arrived && remaining !== null && remaining <= FINAL_SECONDS;

  // At midnight the starfield rushes forward, as it does when the flight loops.
  useEffect(() => {
    if (arrived) window.dispatchEvent(new Event("flight-loop-rush"));
  }, [arrived]);

  const left = remaining === null ? null : split(remaining);
  const withDays = Boolean(left && left.days > 0);

  let figure = "";
  if (left && year !== null) {
    if (arrived) figure = String(year);
    else if (finale) figure = String(remaining);
    else {
      figure = [pad(left.hours), pad(left.minutes), pad(left.seconds)].join(":");
      if (withDays) figure = `${left.days}:${figure}`;
    }
  }

  const { days, hours, minutes, seconds } = copy.units;
  const labels = useMemo(
    () =>
      arrived || finale
        ? undefined
        : withDays
          ? [days, hours, minutes, seconds]
          : [hours, minutes, seconds],
    [arrived, finale, withDays, days, hours, minutes, seconds],
  );

  const world = useMemo(
    () =>
      year === null
        ? []
        : CITIES.map((city) => ({ ...city, at: zoneMidnight(year, city.zone) })).sort(
            (a, b) => a.at - b.at,
          ),
    [year],
  );

  const startPreview = () => {
    setPreview(Date.now() + PREVIEW_SECONDS * 1000);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden bg-[#01030a]">
        <div className="absolute inset-0" style={{ background: DEPARTURE_SKY }} />
        <div
          className="absolute inset-0 transition-opacity duration-[2400ms]"
          style={{ background: `${DAWN_GLOW}, ${DAWN_SKY}`, opacity: arrived ? 1 : finale ? 0.55 : 0 }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,_rgba(56,189,248,0.2)_0%,_rgba(79,70,229,0.12)_38%,_transparent_62%)]" />
        <SpaceParticles />
        <ShootingStars />
      </div>
      <Fireworks celebrating={arrived} />

      <div className="detail-page relative mx-auto w-full max-w-[80rem] px-4 pb-32 pt-24 text-center sm:px-8 sm:pt-28">
        <div className="text-start">
          <Link
            href={localePath(locale)}
            className="detail-back-link inline-flex items-center gap-2 text-sm font-semibold transition-colors"
          >
            <ArrowLeftIcon size={14} aria-hidden="true" className="rtl:-scale-x-100" />
            {messages[locale].navigation.backToFlight}
          </Link>
        </div>

        <section className="flex min-h-[calc(100svh-12rem)] flex-col items-center justify-center">
          <h1 className="detail-ink min-h-[1.2em] drop-shadow-[0_0_28px_rgba(125,211,252,0.45)]">
            {year === null ? "" : arrived ? copy.arrived : fill(copy.counting, year)}
          </h1>

          <div dir="ltr" className="mt-6 h-[clamp(150px,min(36vh,44vw),360px)] w-full">
            <StarDigits text={figure} labels={labels} gold={arrived || finale} burst={arrived ? 1 : 0} />
          </div>

          <p role="timer" className="sr-only">
            {left && !arrived
              ? `${left.days} ${days}, ${left.hours} ${hours}, ${left.minutes} ${minutes}, ${left.seconds} ${seconds}`
              : ""}
          </p>
          <p className="detail-accent min-h-7 text-lg font-semibold" aria-live="polite">
            {year === null ? "" : arrived ? fill(copy.welcome, year) : copy.untilMidnight}
          </p>

          <p className="detail-copy mt-6 max-w-[46ch] text-balance text-lg leading-relaxed">{copy.wish}</p>
          <SignatureName className="mt-4 max-w-xs text-4xl text-sky-100" />

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={startPreview}
              className="detail-action-primary inline-flex min-h-11 cursor-pointer items-center rounded-full px-6 py-3 text-sm font-semibold hover:-translate-y-0.5"
            >
              {preview === null ? copy.preview : copy.replay}
            </button>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(FIREWORK_EVENT))}
              className="detail-action-secondary inline-flex min-h-11 cursor-pointer items-center rounded-full px-6 py-3 text-sm font-semibold hover:-translate-y-0.5 motion-reduce:hidden"
            >
              {copy.firework}
            </button>
            {preview !== null ? (
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="detail-action-secondary inline-flex min-h-11 cursor-pointer items-center rounded-full px-6 py-3 text-sm font-semibold hover:-translate-y-0.5"
              >
                {copy.stopPreview}
              </button>
            ) : null}
          </div>
        </section>

        {now !== null && year !== null ? (
          <section className="mt-16 text-start">
            <h2 className="detail-ink text-3xl sm:text-4xl">{copy.worldTitle}</h2>
            <p className="detail-copy mt-2">{copy.worldLead}</p>
            {/* A route: the line runs through every city, lit where it is already next year. */}
            <ol className="mt-8 grid sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-5 lg:gap-x-0 lg:gap-y-10">
              {world.map(({ id, at }) => {
                const wait = Math.max(0, Math.ceil((at - now) / 1000));
                const there = wait === 0;
                const t = split(wait);
                return (
                  <li
                    key={id}
                    className={`relative border-s-2 py-3 ps-6 lg:border-s-0 lg:border-t-2 lg:pe-4 lg:ps-0 lg:pt-5 ${
                      there ? "border-teal-300/80" : "detail-line"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute -start-[7px] top-5 h-3 w-3 rounded-full lg:-top-[7px] lg:start-0 ${
                        there
                          ? "bg-amber-300 shadow-[0_0_14px_3px_rgba(252,211,77,0.65)]"
                          : "border-2 border-sky-300/60 bg-[#05182b]"
                      }`}
                    />
                    <h3 className="detail-ink text-xl">{copy.cities[id]}</h3>
                    <p dir="ltr" className={`text-2xl font-semibold tabular-nums rtl:text-end ${there ? "text-amber-200" : "detail-accent"}`}>
                      {there
                        ? ""
                        : `${pad(t.days * 24 + t.hours)}:${pad(t.minutes)}:${pad(t.seconds)}`}
                    </p>
                    {there ? <p className="font-semibold text-amber-200">{fill(copy.arrivedThere, year)}</p> : null}
                    {id === "abudhabi" ? <p className="detail-muted text-sm">{copy.home}</p> : null}
                  </li>
                );
              })}
            </ol>
          </section>
        ) : null}
      </div>
    </>
  );
}
