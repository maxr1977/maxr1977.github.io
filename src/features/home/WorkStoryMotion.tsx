import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const colors = ['#edf0fa', '#e2efe9', '#f7e9df', '#262c46']
const chapterStops = [0.06, 0.32, 0.625, 0.825]
const clamp = gsap.utils.clamp(0, 1)

export default function WorkStoryMotion({ track }: { track: HTMLDivElement }) {
  useGSAP(
    () => {
      const section = track.closest<HTMLElement>('[data-work-story]')
      const panel = track.querySelector<HTMLElement>('[data-story-panel]')
      const compare = track.querySelector<HTMLElement>('[data-story-compare]')
      const slider = compare?.querySelector('input')
      const chapters = [...track.querySelectorAll<HTMLElement>('[data-story-chapter]')]
      const media = [...track.querySelectorAll<HTMLElement>('[data-story-media]')]
      const copies = [...track.querySelectorAll<HTMLElement>('[data-story-copy]')]
      const buttons = [...track.querySelectorAll<HTMLButtonElement>('[data-story-jump]')]
      const video = track.querySelector('video')
      const frame = track.querySelector<HTMLElement>('[data-story-video-frame]')
      if (!section || !panel || !compare || !slider || !frame || !video || chapters.length !== colors.length)
        return
      const anchor = document.getElementById(window.location.hash.slice(1))
      const anchorTop = anchor?.getBoundingClientRect().top
      const header = document.querySelector<HTMLElement>('[data-header-bar]')
      const keepAnchor =
        anchor &&
        (document.activeElement === anchor ||
          (anchorTop !== undefined && anchorTop >= 0 && anchorTop <= (header?.offsetHeight ?? 0) + 32)) &&
        Boolean(section.compareDocumentPosition(anchor) & Node.DOCUMENT_POSITION_FOLLOWING)

      track.setAttribute('data-story-enhanced', '')
      let active = -1
      let playbackRequested = false
      const animations: Animation[] = []

      function stopAnimations() {
        for (const animation of animations) animation.cancel()
        animations.length = 0
      }

      // One opaque chapter owns the whole stage. The aperture always finishes
      // opening, even when scrolling stops exactly on a chapter boundary.
      const selectChapter = (index: number) => {
        const currentCopy = copies[index]
        const currentMedia = media[index]
        const color = colors[index]
        if (!currentCopy || !currentMedia || !color) return
        const previous = active
        active = index
        stopAnimations()
        track.dataset.storyActive = currentCopy.dataset.storyCopy
        section.style.backgroundColor = color
        chapters.forEach((chapter, i) => {
          chapter.toggleAttribute('data-current', i === index)
        })
        copies.forEach((copy, i) => {
          copy.inert = i !== index
        })
        media.forEach((visual, i) => {
          visual.inert = i !== index
        })
        buttons.forEach((button, i) => {
          if (i === index) button.setAttribute('aria-current', 'step')
          else button.removeAttribute('aria-current')
        })
        if (index !== 2) delete compare.dataset.manual
        if (index !== 3 && previous === 3) {
          video.pause()
          video.currentTime = 0
        }
        if (previous < 0) return
        const direction = index > previous ? 1 : -1
        const entrance = { duration: 440, easing: 'cubic-bezier(.2,.8,.2,1)' }
        animations.push(
          currentCopy.animate(
            [{ transform: 'translateY(' + 22 * direction + 'px)' }, { transform: 'translateY(0)' }],
            entrance
          )
        )
        if (index === 3) {
          animations.push(
            frame.animate(
              [
                { clipPath: 'inset(0 30% round 8px)', transform: 'scale(1.16)' },
                { clipPath: 'inset(0 0% round 8px)', transform: 'scale(1)' }
              ],
              { ...entrance, duration: 640 }
            )
          )
        } else {
          const edge = direction > 0 ? '0 90% 0 0' : '0 0 0 90%'
          animations.push(
            currentMedia.animate(
              [{ clipPath: 'inset(' + edge + ' round 12px)' }, { clipPath: 'inset(0 0 0 0 round 12px)' }],
              entrance
            )
          )
        }
      }

      const render = (trigger: ScrollTrigger) => {
        const position = trigger.progress * chapters.length
        const index = Math.min(chapters.length - 1, Math.floor(position))
        const local = position - index
        if (index !== active) selectChapter(index)
        buttons.forEach((button, i) => button.style.setProperty('--fill', String(clamp(position - i))))
        track.style.setProperty('--rise', local * 52 + 'px')
        if (index === 2) {
          const zoom = compare.dataset.manual ? 0 : clamp((local - 0.82) / 0.18)
          if (!compare.dataset.manual) {
            const value = Math.round(clamp((local - 0.2) / 0.6) * 100)
            compare.style.setProperty('--reveal', value + '%')
            slider.value = String(value)
            compare.style.setProperty('--line', value > 0 && value < 100 ? '1' : '0')
          }
          compare.style.transform = 'scale(' + (1 + zoom * 0.16) + ')'
          compare.style.clipPath = 'inset(' + zoom * 5 + '% 0 ' + zoom * 34 + '% round 6px)'
        }
        const shouldPlay = index === 3 && trigger.isActive
        if (playbackRequested !== shouldPlay) {
          playbackRequested = shouldPlay
          if (shouldPlay) void video.play().catch(() => undefined)
          else video.pause()
        }
      }

      const trigger = ScrollTrigger.create({
        trigger: track,
        start: () => 'top ' + window.getComputedStyle(panel).top,
        end: () => '+=' + Math.max(1, track.offsetHeight - panel.offsetHeight),
        onUpdate: render,
        onToggle: render,
        onRefresh: render
      })
      render(trigger)
      const pointer = window.matchMedia('(hover: hover) and (pointer: fine)')
      const move = (event: PointerEvent) => {
        if (!pointer.matches || event.pointerType !== 'mouse') return
        const bounds = panel.getBoundingClientRect()
        track.style.setProperty('--mx', ((event.clientX - bounds.left) / bounds.width - 0.5) * 18 + 'px')
        track.style.setProperty('--my', ((event.clientY - bounds.top) / bounds.height - 0.5) * 14 + 'px')
      }
      const resetPointer = () => {
        track.style.removeProperty('--mx')
        track.style.removeProperty('--my')
      }
      panel.addEventListener('pointermove', move)
      panel.addEventListener('pointerleave', resetPointer)

      const jump = (event: MouseEvent) => {
        const button = event.currentTarget as HTMLButtonElement
        const position = chapterStops[Number(button.dataset.storyJump)]
        if (position === undefined) return
        window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * position, behavior: 'smooth' })
      }
      buttons.forEach((button) => button.addEventListener('click', jump))

      const anchorRequest = keepAnchor
        ? window.requestAnimationFrame(() => {
            trigger.refresh()
            anchor.scrollIntoView({ behavior: 'instant', block: 'start' })
          })
        : undefined

      return () => {
        if (anchorRequest !== undefined) window.cancelAnimationFrame(anchorRequest)
        track.removeAttribute('data-story-enhanced')
        track.removeAttribute('data-story-active')
        video.pause()
        stopAnimations()
        panel.removeEventListener('pointermove', move)
        panel.removeEventListener('pointerleave', resetPointer)
        resetPointer()
        track.style.removeProperty('--rise')
        chapters.forEach((chapter) => chapter.removeAttribute('data-current'))
        media.forEach((element) => {
          element.inert = false
        })
        buttons.forEach((button) => {
          button.removeEventListener('click', jump)
          button.removeAttribute('aria-current')
          button.style.removeProperty('--fill')
        })
        copies.forEach((copy) => {
          copy.inert = false
        })
        compare.style.removeProperty('--reveal')
        compare.style.removeProperty('--line')
        compare.style.removeProperty('transform')
        compare.style.removeProperty('clip-path')
        section.style.removeProperty('background-color')
      }
    },
    { scope: track, dependencies: [track], revertOnUpdate: true }
  )

  return null
}
