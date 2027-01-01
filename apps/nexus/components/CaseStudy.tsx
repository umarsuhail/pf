'use client'

import { useEffect, useRef } from 'react'
import type { Project } from '@/lib/site'
import { withBase } from '@/lib/base'

/** The longer story of a project, over the scene. Escape or a click outside closes it. */
export default function CaseStudy({ project, onClose }: { project?: Project; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = box.current!
    if (project && !dialog.open) dialog.showModal()
    document.documentElement.classList.toggle('reading', !!project)
    return () => document.documentElement.classList.remove('reading')
  }, [project])

  return (
    <dialog
      ref={box}
      className="case"
      aria-labelledby="case-title"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      {project && (
        <div className="sheet">
          <button className="shut" onClick={() => box.current!.close()}>
            Close
          </button>
          <h2 id="case-title">{project.title}</h2>
          <p className="lead">{project.summary}</p>
          {project.image && <img src={withBase(project.image)} alt={`Screenshot of ${project.title}`} />}
          {project.story.map((part) => (
            <section key={part.heading}>
              <h3>{part.heading}</h3>
              <p>{part.text}</p>
            </section>
          ))}
          <dl>
            {project.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
            {project.stack.length > 0 && (
              <div>
                <dt>Built with</dt>
                <dd>{project.stack.join(', ')}</dd>
              </div>
            )}
          </dl>
          {project.launch && (
            <a className="launch" href={project.launch} target="_blank" rel="noreferrer">
              Open {project.title}
            </a>
          )}{' '}
          {project.href && (
            <a className="launch" href={project.href} target="_blank" rel="noreferrer">
              View the source
            </a>
          )}
        </div>
      )}
    </dialog>
  )
}
