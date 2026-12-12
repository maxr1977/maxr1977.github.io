import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from 'react'
import { ActionLink } from '../../components/ui/ActionLink'
import { de } from '../../data/locales/de'
import { projectLabels } from '../../data/projectLabels'
import type { PublishedImage } from '../../types/project'
import dashboard from './assets/studioflow-story-dashboard.webp'
import { WorkStoryVideo } from './WorkStoryVideo'
import styles from './WorkStory.module.css'

const WorkStoryMotion = lazy(() => import('./WorkStoryMotion'))
const motionQuery = '(min-width: 62rem) and (min-height: 38rem) and (prefers-reduced-motion: no-preference)'

function subscribeToMotion(callback: () => void) {
  const media = window.matchMedia(motionQuery)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

const canAnimate = () => window.matchMedia(motionQuery).matches
const staticStory = () => false

type WorkStoryProps = { lab: PublishedImage; before: PublishedImage; after: PublishedImage }

export function WorkStory({ lab, before, after }: WorkStoryProps) {
  const [runway, setRunway] = useState<HTMLDivElement | null>(null)
  const animate = useSyncExternalStore(subscribeToMotion, canAnimate, staticStory)
  useEffect(() => {
    if (!runway || animate) return
    const rows = [...runway.querySelectorAll<HTMLElement>('[data-story-chapter]')]
    const links = [...runway.querySelectorAll<HTMLButtonElement>('[data-story-jump]')]
    const update = () => {
      const current =
        rows.filter((row) => row.getBoundingClientRect().top <= window.innerHeight * 0.46).length - 1
      links.forEach((link, index) => {
        if (index === Math.max(0, current)) link.setAttribute('aria-current', 'step')
        else link.removeAttribute('aria-current')
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      links.forEach((link) => link.removeAttribute('aria-current'))
    }
  }, [runway, animate])
  const { chapters } = de.selectedProjects
  const photoPath = '/projekte/photo-restoration'
  const chapterRows = [
    {
      id: 'web',
      ...chapters.web,
      path: '/projekte/studioflow',
      backdrop: (
        <>
          <b>type</b>
          {' StudioProject = {\n  client: string\n  session: Date\n  status: ProjectStatus\n}'}
        </>
      ),
      visual: (
        <img
          data-story-front
          src={dashboard}
          alt={chapters.web.imageAlt}
          width={1440}
          height={900}
          loading="lazy"
          decoding="async"
        />
      )
    },
    {
      id: 'it',
      ...chapters.it,
      path: '/projekte/it-support-lab',
      backdrop: (
        <>
          <b>IT Support Lab</b>
          {
            '\nPS> Get-CimInstance Win32_OperatingSystem\nPS> Get-CimInstance Win32_Processor\nPS> Get-FileHash -Algorithm SHA256'
          }
        </>
      ),
      visual: (
        <img
          data-story-front
          src={lab.src}
          alt={lab.alt.de}
          width={lab.width}
          height={lab.height}
          loading="lazy"
          decoding="async"
        />
      )
    },
    {
      id: 'photo',
      ...chapters.photo,
      path: photoPath,
      backdrop: null,
      visual: (
        <div className={styles.photo} data-story-compare key={animate ? 'scroll' : 'manual'}>
          <img
            src={before.src}
            alt={before.alt.de}
            width={before.width}
            height={before.height}
            loading="lazy"
            decoding="async"
          />
          <img
            className={styles.restored}
            src={after.src}
            alt={after.alt.de}
            width={after.width}
            height={after.height}
            loading="lazy"
            decoding="async"
            data-story-restored
          />
          <span className={styles.revealLine} aria-hidden="true" data-story-line />
          <input
            type="range"
            min="0"
            max="100"
            defaultValue="50"
            aria-label={chapters.photo.comparison}
            onInput={({ currentTarget }) => {
              const photo = currentTarget.parentElement
              if (!photo) return
              photo.dataset.manual = 'true'
              photo.style.removeProperty('transform')
              photo.style.removeProperty('clip-path')
              photo.style.setProperty('--reveal', currentTarget.value + '%')
            }}
          />
        </div>
      )
    },
    {
      id: 'video',
      ...chapters.video,
      path: photoPath,
      backdrop: null,
      visual: <WorkStoryVideo key={animate ? 'scroll' : 'manual'} />
    }
  ]

  return (
    <div className={styles.runway} ref={setRunway} data-story-runway>
      <div className={styles.panel} data-story-panel>
        <div className={styles.stageFrame} data-story-frame aria-hidden="true" />
        {chapterRows.map(({ id, title, description, path, visual, backdrop }) => (
          <article
            className={styles.chapter}
            key={id}
            data-story-chapter={id}
            aria-labelledby={`work-story-${id}`}
          >
            <div className={styles.copyViewport} data-story-copy-viewport>
              <div className={styles.copy} data-story-copy={id}>
                <h3 id={`work-story-${id}`}>{title}</h3>
                <p>{description}</p>
                <ActionLink to={path}>
                  {id === 'video' ? chapters.video.link : projectLabels.catalog.openCase}
                </ActionLink>
              </div>
            </div>
            <figure className={styles.media} data-story-media={id}>
              {backdrop && (
                <pre className={styles.backdrop} data-story-back aria-hidden="true">
                  {backdrop}
                </pre>
              )}
              {visual}
              {backdrop && (
                <div className={styles.detail} data-story-detail aria-hidden="true">
                  <img src={id === 'web' ? dashboard : lab.src} alt="" loading="lazy" decoding="async" />
                </div>
              )}
            </figure>
          </article>
        ))}
        <nav className={styles.chapterNav} aria-label="Kapitel">
          {['Web', 'IT', 'Foto', 'Video'].map((title, index) => (
            <button
              type="button"
              data-story-jump={index}
              key={title}
              onClick={() => {
                if (!runway || runway.hasAttribute('data-story-enhanced')) return
                runway.querySelectorAll('[data-story-chapter]')[index]?.scrollIntoView({ block: 'start' })
              }}
            >
              {title}
            </button>
          ))}
        </nav>
      </div>
      {animate && runway && (
        <Suspense fallback={null}>
          <WorkStoryMotion track={runway} />
        </Suspense>
      )}
    </div>
  )
}
