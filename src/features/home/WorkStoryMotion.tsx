import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { RefObject } from 'react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const handoffs = [
  { start: 0.305, end: 0.365, color: '#e2efe9' },
  { start: 0.525, end: 0.585, color: '#f7e9df' },
  { start: 0.825, end: 0.885, color: '#262c46' }
]

const chapterStops = [0.16, 0.44, 0.60, 0.94]

function bandEdge(progress: number) {
  return Array.from({ length: 4 }, (_, band) => {
    const fraction = Math.max(0, Math.min(1, (progress - band * 0.14) / 0.58))
    const width = (fraction * fraction * (3 - 2 * fraction) * 100).toFixed(2)
    return `${width}% ${band * 25}%, ${width}% ${(band + 1) * 25}%`
  }).join(', ')
}

export default function WorkStoryMotion({ runway }: { runway: RefObject<HTMLDivElement | null> }) {
  useGSAP(() => {
    const track = runway.current
    const section = track?.closest<HTMLElement>('[data-work-story]')
    const panel = track?.querySelector<HTMLElement>('[data-story-panel]')
    const compare = track?.querySelector<HTMLElement>('[data-story-compare]')
    const line = track?.querySelector<HTMLElement>('[data-story-line]')
    if (!track || !section || !panel || !compare || !line) return

    const copies = [...track.querySelectorAll<HTMLElement>('[data-story-copy]')]
    const media = [...track.querySelectorAll<HTMLElement>('[data-story-media]')]
    const [webMedia, itMedia, photoMedia, videoMedia] = media
    const video = videoMedia?.querySelector<HTMLVideoElement>('[data-story-video]')
    const videoFrame = videoMedia?.querySelector<HTMLElement>('[data-story-video-frame]')
    const videoControls = videoMedia?.querySelector<HTMLElement>('[data-story-video-controls]')
    const videoHandoff = handoffs[2]
    if (!webMedia || !itMedia || !photoMedia || !videoMedia || !video || !videoFrame || !videoControls || !videoHandoff) return
    const layers = [...track.querySelectorAll<HTMLElement>('[data-story-back], [data-story-front]')]
    const buttons = [...track.querySelectorAll<HTMLButtonElement>('[data-story-jump]')]
    const anchor = document.getElementById(window.location.hash.slice(1))
    const anchorTop = anchor?.getBoundingClientRect().top
    const header = document.querySelector<HTMLElement>('[data-header-bar]')
    const keepAnchor = anchor &&
      (document.activeElement === anchor || (anchorTop !== undefined && anchorTop >= 0 &&
        anchorTop <= (header?.offsetHeight ?? 0) + 32)) &&
      Boolean(section.compareDocumentPosition(anchor) & Node.DOCUMENT_POSITION_FOLLOWING)

    track.setAttribute('data-story-enhanced', '')
    let active = -1
    let playingChapter = false
    let visitedVideo = false
    const syncPlayback = (progress: number, withinStory: boolean) => {
      if (progress < videoHandoff.start && visitedVideo) {
        visitedVideo = false
        video.pause()
        video.currentTime = 0
      }
      const shouldPlay = withinStory && progress >= videoHandoff.end
      if (shouldPlay === playingChapter) return
      playingChapter = shouldPlay
      if (shouldPlay) {
        visitedVideo = true
        void video.play().catch(() => undefined)
      } else video.pause()
    }
    const updateChapter = (progress: number) => {
      const chapter = handoffs.filter(({ start, end }) => progress >= (start + end) / 2).length
      if (chapter === active) return

      active = chapter
      copies.forEach((copy, index) => {
        copy.inert = index !== active
      })
      videoMedia.inert = active !== 3
      buttons.forEach((button, index) => {
        if (index === active) button.setAttribute('aria-current', 'step')
        else button.removeAttribute('aria-current')
      })
      track.setAttribute('data-story-active', copies[chapter]?.dataset.storyCopy ?? '')
    }
    updateChapter(0)

    const timeline = gsap.timeline({
      defaults: { ease: 'sine.inOut' },
      scrollTrigger: {
        trigger: track,
        start: () => 'top ' + window.getComputedStyle(panel).top,
        end: () => '+=' + Math.max(1, track.offsetHeight - panel.offsetHeight),
        scrub: 0.22,
        invalidateOnRefresh: true,
        onToggle: (trigger) => syncPlayback(trigger.animation?.time() ?? 0, trigger.isActive)
      }
    })

    for (const [scene, start, duration] of [[webMedia, 0, 0.305], [itMedia, 0.365, 0.16]] as const) {
      const back = scene.querySelector('[data-story-back]')
      const front = scene.querySelector('[data-story-front]')
      if (!back || !front) continue
      timeline.fromTo(back, { y: 0 }, {
        y: () => -gsap.utils.clamp(8, 14, scene.clientHeight * 0.021), duration, ease: 'none'
      }, start).fromTo(front, { y: 0 }, {
        y: () => -gsap.utils.clamp(32, 48, scene.clientHeight * 0.075), duration, ease: 'none'
      }, start)
    }

    handoffs.forEach(({ start, end, color }, index) => {
      const copy = copies[index]
      const next = copies[index + 1]
      const visual = media[index]
      const nextVisual = media[index + 1]
      if (!copy || !next) return
      const duration = end - start
      const middle = start + duration / 2
      const travel = () => panel.querySelector<HTMLElement>('[data-story-copy-viewport]')?.clientHeight ?? panel.clientHeight
      timeline.to(section, { backgroundColor: color, duration }, start)
        .to(copy, { y: () => -travel(), duration: duration / 2, ease: 'sine.in' }, start)
        .set(copy, { visibility: 'hidden' }, middle)
        .set(next, { visibility: 'visible' }, middle)
        .fromTo(next, { y: travel }, { y: 0, duration: duration / 2, ease: 'sine.out', immediateRender: false }, middle)
      if (index < 2 && visual && nextVisual) {
        timeline.set(nextVisual, { visibility: 'visible' }, start)
          .set(visual, { visibility: 'hidden' }, end)
      }
    })

    timeline.to(compare, { '--reveal': '100%', duration: 0.19, ease: 'none' }, 0.61)
      .set(line, { autoAlpha: 1 }, 0.6101)
      .set(line, { autoAlpha: 0 }, 0.7999)
      .set(videoMedia, { visibility: 'visible' }, videoHandoff.start)
      .fromTo(videoFrame,
        { clipPath: 'inset(0% 50% 0% 50%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: videoHandoff.end - videoHandoff.start, immediateRender: false
        }, videoHandoff.start)
      .fromTo(videoFrame, { yPercent: -21, scale: 1.16 }, {
        yPercent: 0, scale: 1, duration: videoHandoff.end - videoHandoff.start,
        ease: 'power2.in', immediateRender: false
      }, videoHandoff.start)
      .to(compare, { autoAlpha: 0, scale: 0.94, duration: 0.045 }, 0.84)
      .set(photoMedia, { visibility: 'hidden' }, videoHandoff.end)
      .to(videoControls, { autoAlpha: 1, duration: 0.018 }, 0.867)
      .to({}, { duration: 1 - videoHandoff.end }, videoHandoff.end)
    let activeMask: { outgoing: HTMLElement; incoming: HTMLElement } | undefined
    const clearMask = () => {
      activeMask?.outgoing.style.removeProperty('clip-path')
      activeMask?.incoming.style.removeProperty('clip-path')
      activeMask = undefined
    }
    timeline.eventCallback('onUpdate', () => {
      const progress = timeline.time()
      updateChapter(progress)
      syncPlayback(progress, timeline.scrollTrigger?.isActive ?? false)
      const index = handoffs.findIndex(({ start, end }) => progress >= start && progress < end)
      const transition = handoffs[index]
      const outgoing = media[index]
      const incoming = media[index + 1]
      if (index < 0 || index >= 2 || !transition || !outgoing || !incoming) {
        if (activeMask) clearMask()
        return
      }

      if (outgoing !== activeMask?.outgoing) {
        clearMask()
        activeMask = { outgoing, incoming }
      }
      // Both scenes share the same four boundaries, with complementary clipping.
      const edge = bandEdge((progress - transition.start) / (transition.end - transition.start))
      outgoing.style.clipPath = `polygon(100% 0%, ${edge}, 100% 100%)`
      incoming.style.clipPath = `polygon(0% 0%, ${edge}, 0% 100%)`
    })

    const jump = (event: MouseEvent) => {
      const button = event.currentTarget as HTMLButtonElement
      const position = chapterStops[Number(button.dataset.storyJump)]
      const trigger = timeline.scrollTrigger
      if (position === undefined || !trigger) return
      window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * position, behavior: 'smooth' })
    }
    buttons.forEach((button) => button.addEventListener('click', jump))

    const anchorRequest = keepAnchor ? window.requestAnimationFrame(() => {
      timeline.scrollTrigger?.refresh()
      anchor.scrollIntoView({ behavior: 'instant', block: 'start' })
    }) : undefined

    return () => {
      if (anchorRequest !== undefined) window.cancelAnimationFrame(anchorRequest)
      track.removeAttribute('data-story-enhanced')
      track.removeAttribute('data-story-active')
      video.pause()
      videoMedia.inert = false
      clearMask()
      buttons.forEach((button) => {
        button.removeEventListener('click', jump)
        button.removeAttribute('aria-current')
      })
      copies.forEach((copy) => { copy.inert = false })
      compare.style.removeProperty('--reveal')
      videoFrame.style.removeProperty('clip-path')
      section.style.removeProperty('background-color')
      for (const layer of [...media, ...layers, ...copies, line, compare, videoFrame, videoControls]) {
        layer.style.removeProperty('transform')
        layer.style.removeProperty('opacity')
        layer.style.removeProperty('visibility')
      }
    }
  }, { scope: runway })

  return null
}
