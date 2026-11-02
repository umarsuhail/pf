"use client";

import { useEffect, useState } from "react";
import { homeInfographic as intro } from "../data/sections";
import NarratedText from "./NarratedText";
import styles from "./HomeInfographic.module.css";

export default function HomeInfographic({ narration, onExpandedChange }: {
  narration: string;
  onExpandedChange: (expanded: boolean) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  useEffect(() => { onExpandedChange(expanded); }, [expanded, onExpandedChange]);
  return (
    <div className={styles.root}>
      <h2 className={styles.name}>{intro.name}</h2>
      <p className={styles.role}>{intro.role}</p>
      <div className={styles.overview}>
        <div className={styles.experience}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="54" />
            <circle cx="60" cy="60" r="47" />
          </svg>
          <strong>{intro.experience}</strong>
          <span>{intro.experienceLabel}</span>
        </div>
        <div className={styles.location}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
          <span>Based in</span>
          <strong>{intro.location}</strong>
          <small>From {intro.origin}</small>
        </div>
      </div>
      <ul className={styles.focus} aria-label="Specialisations">
        {intro.focus.map((focus, index) => <li key={focus}><span aria-hidden="true">0{index + 1}</span>{focus}</li>)}
      </ul>
      <ul className={styles.stack} aria-label="Core technologies">
        {intro.stack.map(tool => <li key={tool}>{tool}</li>)}
      </ul>
      <button type="button" className={styles.toggle} aria-expanded={expanded} aria-controls="home-narration"
        onClick={() => setExpanded(value => !value)}>
        {expanded ? "Show less" : "Read more"}<span aria-hidden="true">{expanded ? "−" : "+"}</span>
      </button>
      <div id="home-narration" hidden={!expanded} className={styles.narration}>
        <p><NarratedText id="home" text={narration} /></p>
      </div>
    </div>
  );
}
