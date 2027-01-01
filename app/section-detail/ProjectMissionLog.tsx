"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { FlightCard } from "../data/sections";
import { NEXUS_PATH, nexus } from "../data/nexus";
import { ProjectVisual } from "./ProjectVisual";
import { ArrowLeftIcon } from "../components/icons/arrow-left";
import { ArrowRightIcon } from "../components/icons/arrow-right";
import { useLocale } from "../i18n/LocaleProvider";

type Project = NonNullable<FlightCard["projects"]>[number];

function fileNumber(index: number) {
  return `03-${String(index + 1).padStart(2, "0")}`;
}

// NEX.US leads the log: it is the UI work, and it is a whole app (served at
// /nexus as its own zone), so it links out with a plain <a> rather than
// opening a dossier like the project files below it.
function NexusFeature() {
  const { messages } = useLocale();
  return (
    <section className="mission-nexus" aria-labelledby="mission-nexus-title">
      <div className="mission-nexus-head">
        <p className="mission-code">{messages.projects.featured}</p>
        <h2 id="mission-nexus-title">{nexus.name}</h2>
        <p>{messages.projects.nexusLede}</p>
        <a className="mission-button mission-button-hot" href={NEXUS_PATH}>
          {messages.projects.openNexus} <ArrowRightIcon size={14} aria-hidden="true" />
        </a>
      </div>
      <ul className="mission-nexus-apps">
        {nexus.apps.map((app) => (
          <li key={app.title}>
            <h3>{app.title}</h3>
            <p>{app.summary}</p>
            <ul className="mission-chips">
              {app.stack.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

function MissionDossier({
  project,
  index,
  onClose,
}: {
  project: Project;
  index: number;
  onClose: () => void;
}) {
  const { messages } = useLocale();
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.documentElement.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="mission-dossier"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <header className="mission-dossier-bar">
        <button ref={closeRef} type="button" onClick={onClose} className="mission-button mission-back">
          <ArrowLeftIcon size={14} aria-hidden="true" />
          {messages.projects.missionLog}
        </button>
        <p>{messages.projects.mission} {fileNumber(index)}</p>
        <span className="mission-status">{messages.projects.selectedWork}</span>
      </header>

      <div className="mission-dossier-scroll">
        <article className="mission-dossier-inner">
          <div className="mission-dossier-intro">
            <p className="mission-code">{messages.projects.projectDossier} / {project.category}</p>
            <h1 id={titleId}>{project.title}</h1>
            <p className="mission-lede">{project.description}</p>
            <dl className="mission-facts">
              <div><dt>{messages.projects.status}</dt><dd>{messages.projects.selectedWork}</dd></div>
            </dl>
          </div>

          <figure className="mission-visual">
            <ProjectVisual project={project} sizes="100vw" padding="p-4" priority />
          </figure>

          {project.screenshots && project.screenshots.length > 0 && (
            <section className="mission-gallery" aria-label={messages.projects.screenshots}>
              <p className="mission-chapter-no">{messages.projects.screenshots}</p>
              <ul>
                {project.screenshots.map((shot) => (
                  <li key={shot.src}>
                    <Image
                      src={shot.src}
                      alt={shot.alt}
                      fill
                      sizes="(max-width: 720px) 100vw, 50vw"
                      className="object-contain"
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {project.stack.length > 0 && (
            <div className="mission-chapters">
              <section>
                <p className="mission-chapter-no">01 / {messages.projects.technology}</p>
                <h2>{messages.projects.systemsUsed}</h2>
                <ul className="mission-chips">
                  {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
                </ul>
              </section>
            </div>
          )}

          <footer className="mission-dossier-footer">
            <p>{messages.projects.endMission} {fileNumber(index)}</p>
            <button type="button" onClick={onClose} className="mission-button mission-button-hot">
              {messages.projects.return} <ArrowRightIcon size={14} aria-hidden="true" />
            </button>
          </footer>
        </article>
      </div>
    </motion.div>
  );
}

export function ProjectMissionLog({ projects }: { projects: Project[] }) {
  const { messages } = useLocale();
  const allLabel = messages.common.all;
  const [category, setCategory] = useState(allLabel);
  const [selected, setSelected] = useState<number | null>(null);
  const returnFocusRef = useRef<HTMLButtonElement | null>(null);
  const categories = [allLabel, ...Array.from(new Set(projects.map((project) => project.category)))];
  const visibleProjects = projects
    .map((project, index) => ({ project, index }))
    .filter(({ project }) => category === allLabel || project.category === category);

  const closeDossier = () => {
    setSelected(null);
    requestAnimationFrame(() => returnFocusRef.current?.focus());
  };

  return (
    <>
      <section className="mission-log" aria-labelledby="mission-log-title">
        <header className="mission-log-head">
          <div>
            <p className="mission-code">03 / {messages.projects.selectedWork}</p>
            <h1 id="mission-log-title">{messages.projects.missionLog}</h1>
          </div>
          <p>{messages.projects.intro}</p>
        </header>

        <NexusFeature />

        <div className="mission-filter" role="group" aria-label={messages.projects.filter}>
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
              className="mission-button"
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mission-files">
          {visibleProjects.map(({ project, index }) => (
            <article key={project.title} className="mission-file" data-file={`File ${fileNumber(index)}`}>
              <div className="mission-file-visual">
                <ProjectVisual
                  project={project}
                  sizes="(max-width: 720px) 100vw, 260px"
                />
              </div>
              <div className="mission-file-body">
                <p className="mission-code">{project.category}</p>
                <h2>{project.title}</h2>
                <p>{project.description}</p>
                <ul className="mission-chips">
                  {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
                </ul>
                <div className="mission-file-actions">
                  <button
                    type="button"
                    className="mission-button mission-button-hot"
                    onClick={(event) => {
                      returnFocusRef.current = event.currentTarget;
                      setSelected(index);
                    }}
                  >
                    {messages.projects.openDossier}
                  </button>
                  {project.href && (
                    <a className="mission-button" href={project.href} target="_blank" rel="noreferrer">
                      {messages.projects.openLive}
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <AnimatePresence>
        {selected !== null && (
          <MissionDossier project={projects[selected]} index={selected} onClose={closeDossier} />
        )}
      </AnimatePresence>
    </>
  );
}
