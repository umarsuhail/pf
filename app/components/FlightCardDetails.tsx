"use client";
import { useState } from "react";
import { getFlightCardPreview, type FlightCard } from "../data/sections";
import styles from "./FlightCardDetails.module.css";

export default function FlightCardDetails({ card }: { card: FlightCard }) {
  const [selected, setSelected] = useState(0);
  const preview = getFlightCardPreview(card);
  if (!preview?.highlights.length) return null;
  const item = preview.highlights[selected % preview.highlights.length];
  const panelId = "flight-details-" + card.id;
  return (
    <div className={styles.root}>
      <dl className={styles.stats}>
        {preview.stats.map(stat => <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}
      </dl>
      <div className={styles.preview}>
        <div className={styles.toolbar}>
          <span>{item.label}</span>
          <div className={styles.controls}>
            <button type="button" aria-label="Previous highlight" aria-controls={panelId}
              onClick={() => setSelected((selected + preview.highlights.length - 1) % preview.highlights.length)}>←</button>
            <span>{String(selected + 1).padStart(2, "0")} / {String(preview.highlights.length).padStart(2, "0")}</span>
            <button type="button" aria-label="Next highlight" aria-controls={panelId}
              onClick={() => setSelected((selected + 1) % preview.highlights.length)}>→</button>
          </div>
        </div>
        <div id={panelId} aria-live="polite" aria-atomic="true" className={styles.content}>
          <h3>{item.href ? <a href={item.href}>{item.title} ↗</a> : item.title}</h3>
          <p>{item.text}</p>
        </div>
        <div className={styles.track} aria-hidden="true">
          {preview.highlights.map((_, index) => <span key={index} data-active={index === selected} />)}
        </div>
      </div>
    </div>
  );
}
