import { useEffect, useRef, useState } from 'react'
import { de } from '../../data/locales/de'
import filmstrip from './assets/photo-ai-motion-filmstrip.webp'
import poster from './assets/photo-ai-motion-poster.webp'
import clip from './assets/photo-ai-motion-web.mp4'
import styles from './WorkStory.module.css'

export function WorkStoryVideo() {
  const clipRef = useRef<HTMLVideoElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const meterRef = useRef<HTMLProgressElement>(null)
  const [playing, setPlaying] = useState(false)
  const copy = de.selectedProjects.chapters.video

  useEffect(() => {
    const video = clipRef.current
    const strip = stripRef.current
    const meter = meterRef.current
    if (!video || !strip || !meter) return

    let frame = 0
    const sync = () => {
      const progress = video.duration > 0 ? Math.min(video.currentTime / video.duration, 1) : 0
      strip.style.setProperty('--playback', String(progress))
      meter.value = progress
    }
    const tick = () => {
      sync()
      if (!video.paused && !video.ended) frame = window.requestAnimationFrame(tick)
    }
    const onPlay = () => {
      setPlaying(true)
      window.cancelAnimationFrame(frame)
      tick()
    }
    const onPause = () => {
      setPlaying(false)
      window.cancelAnimationFrame(frame)
      sync()
    }

    video.addEventListener('play', onPlay)
    video.addEventListener('pause', onPause)
    video.addEventListener('ended', onPause)
    video.addEventListener('seeked', sync)
    video.addEventListener('loadedmetadata', sync)
    const observer = new IntersectionObserver(([entry]) => {
      if (entry && !entry.isIntersecting) video.pause()
    })
    observer.observe(video)

    return () => {
      window.cancelAnimationFrame(frame)
      video.removeEventListener('play', onPlay)
      video.removeEventListener('pause', onPause)
      video.removeEventListener('ended', onPause)
      video.removeEventListener('seeked', sync)
      video.removeEventListener('loadedmetadata', sync)
      observer.disconnect()
      video.pause()
    }
  }, [])

  const toggle = () => {
    const video = clipRef.current
    if (!video) return
    if (video.paused) void video.play().catch(() => setPlaying(false))
    else video.pause()
  }

  return (
    <div className={styles.videoPlayer}>
      <div className={styles.videoFrame} data-story-video-frame>
        <video ref={clipRef} src={clip} poster={poster} width={960} height={540} muted playsInline preload="none" aria-label={copy.mediaLabel} data-story-video />
      </div>
      <div className={styles.videoControls} data-story-video-controls>
        <div className={styles.filmstrip} ref={stripRef} data-story-filmstrip>
          <img src={filmstrip} alt={copy.stripLabel} width={864} height={82} loading="lazy" decoding="async" />
          <span className={styles.playhead} aria-hidden="true" data-story-playhead />
          <progress className={styles.progress} ref={meterRef} value={0} max={1} aria-label={copy.progressLabel} />
        </div>
        <button className={styles.videoButton} type="button" onClick={toggle}>
          {playing ? copy.pause : copy.play}
        </button>
      </div>
    </div>
  )
}
