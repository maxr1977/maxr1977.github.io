import { useRef, useState } from 'react'
import { projectLabels as copy } from '../../data/projectLabels'
import type { PublishedVideo } from '../../types/project'
import { ProjectImage } from './ProjectImage'
import styles from './Portfolio.module.css'

type LocalVideo = Extract<PublishedVideo, { kind: 'local' }>

function LocalPlayer({ video }: { video: LocalVideo }) {
  const player = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const [failed, setFailed] = useState(false)

  function start() {
    const element = player.current
    if (!element) return
    const connection = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string }
    }).connection
    const limited = connection?.saveData || ['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '')
    const small = element.clientWidth < 560 || window.matchMedia('(max-width: 47.99rem)').matches
    const source = video.compact && (limited || small) ? video.compact : video
    element.src = source.src
    element.controls = true
    element.tabIndex = 0
    setStarted(true)
    element.focus({ preventScroll: true })
    // Keep playback in the initiating click for mobile browsers.
    void element.play().catch(() => {
      if (element.error) setFailed(true)
    })
  }

  if (failed) return <p role="status">{copy.media.videoUnavailable}</p>
  return (
    <div className={styles.player}>
      <video ref={player} className={styles.video} controls={started || !video.poster}
        preload="none" playsInline poster={video.poster?.src}
        width={video.width} height={video.height} aria-label={video.title.de}
        onError={() => setFailed(true)}>
        {!video.poster && <source src={video.src} type={video.mimeType} />}
        {video.captions.map(track => (
          <track key={track.src} kind="captions" src={track.src}
            srcLang={track.language} label={track.label} default={track.language === 'de'} />
        ))}
        {copy.media.videoUnavailable}
      </video>
      {video.poster && !started && (
        <button type="button" className={styles.playButton} onClick={start}
          aria-label={copy.media.play + ' – ' + video.title.de}>
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
            <path fill="currentColor" d="M9 5Q9 3 11 4L29 15Q31 16 29 17L11 28Q9 29 9 27Z" />
          </svg>
        </button>
      )}
    </div>
  )
}

export function ProjectVideo({ video, preview = false }: { video: PublishedVideo; preview?: boolean }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  return (
    <div className={styles.videoBlock}>
      {failed ? <p role="status">{copy.media.videoUnavailable}</p> :
        video.kind === 'local' ? (
          <LocalPlayer key={video.src} video={video} />
        ) : loaded ? (
          <iframe className={styles.embed} src={video.embedUrl} title={video.title.de}
            allow="encrypted-media; fullscreen; picture-in-picture" allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-presentation"
            referrerPolicy="no-referrer" onError={() => setFailed(true)} />
        ) : (
          <div className={styles.externalVideo}>
            {video.poster && <ProjectImage image={video.poster} />}
            <p>{copy.media.externalNotice}</p>
            <button className={styles.textButton} type="button" onClick={() => setLoaded(true)}>
              {copy.media.loadExternal}
            </button>
          </div>
        )}
      {!preview && video.transcript?.de && (
        <details className={styles.transcript}>
          <summary>{copy.media.transcript}</summary>
          <p>{video.transcript.de}</p>
        </details>
      )}
    </div>
  )
}
