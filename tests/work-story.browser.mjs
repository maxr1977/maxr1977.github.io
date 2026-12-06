/* global document, window */
import assert from 'node:assert/strict'

export const chapterTargets = { web: 0.18, it: 0.44, photo: 0.705, video: 0.94 }

export function storyRange(runway) {
  return runway.evaluate((track) => {
    const panel = track.querySelector('[data-story-panel]')
    return {
      start: track.getBoundingClientRect().top + window.scrollY - parseFloat(window.getComputedStyle(panel).top),
      distance: track.offsetHeight - panel.offsetHeight
    }
  })
}

export async function checkWorkStoryReturns(page, base, checkTriggers) {
  const runway = page.locator('[data-story-runway]')
  const enhanced = runway.and(page.locator('[data-story-enhanced]'))
  const caseLink = runway.locator('[data-story-copy="web"] a')
  const logo = page.locator('header').getByRole('link', { name: 'Maksym Rechyn – Startseite' })

  const goToChapter = async (chapter, progress) => {
    const { start, distance } = await storyRange(runway)
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), Math.round(start + distance * progress))
    await page.waitForFunction((id) => document.querySelector('[data-story-runway]')?.getAttribute('data-story-active') === id, chapter)
    await runway.locator(`[data-story-copy="${chapter}"]:not([inert]) a`).waitFor()
  }

  const returnFromCase = async (method) => {
    await caseLink.click()
    await page.waitForURL(base + '/projekte/studioflow')
    await runway.waitFor({ state: 'detached' })
    if (checkTriggers) await checkTriggers(0)
    if (method === 'back') await page.goBack()
    else await logo.click()
    await page.waitForURL((url) => url.pathname === '/')
    await runway.waitFor()
  }

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(base + '/')
  await enhanced.waitFor()
  await goToChapter('web', chapterTargets.web)

  for (const method of ['back', 'logo', 'back', 'logo', 'back', 'logo']) {
    await returnFromCase(method)
    await enhanced.waitFor()
    assert.equal(await enhanced.count(), 1)
    if (checkTriggers) await checkTriggers(1)
    await goToChapter('it', chapterTargets.it)
    await goToChapter('web', chapterTargets.web)
  }

  for (const [width, height, reducedMotion] of [[320, 720, 'no-preference'], [1440, 900, 'reduce']]) {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion })
    await enhanced.waitFor({ state: 'detached' })
    for (const method of ['back', 'logo']) {
      await returnFromCase(method)
      assert.equal(await enhanced.count(), 0)
      assert.equal(await runway.locator('[inert]').count(), 0)
      assert.equal(await runway.locator('a:visible').count(), 4)
      if (checkTriggers) await checkTriggers(0)
    }
  }
}

export async function checkWorkStory(page, base, directory, checkTriggers) {
  const runway = page.locator('[data-story-runway]')
  const enhanced = runway.and(page.locator('[data-story-enhanced]'))
  const media = (chapter) => runway.locator('[data-story-media="' + chapter + '"]')
  const copy = (chapter) => runway.locator('[data-story-copy="' + chapter + '"]')
  const compare = runway.locator('[data-story-compare]')
  const stage = runway.locator('[data-story-frame]')
  const chapterButtons = runway.getByRole('navigation', { name: 'Kapitel' }).getByRole('button')
  const video = runway.locator('[data-story-video]')
  const frame = runway.locator('[data-story-video-frame]')
  const strip = runway.locator('[data-story-filmstrip]')
  const errors = []
  const onError = (error) => errors.push(error.message)
  page.on('pageerror', onError)

  const seek = async (position) => {
    const { start, distance } = await storyRange(runway)
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), Math.round(start + distance * position))
    // Let the scrub reach the new scroll position before sampling the styles.
    await page.waitForTimeout(305)
  }
  const photograph = async (name) => {
    if (directory) await page.screenshot({ path: `${directory}/${name}.png` })
  }
  const open = async () => {
    await page.goto(base + '/#ausgewaehlte-projekte')
    await enhanced.waitFor()
    await seek(chapterTargets.web)
    await runway.locator('img').evaluateAll((images) => Promise.all(images.map((image) => image.decode())))
  }
  const theme = () => page.locator('[data-work-story]').evaluate((section) => window.getComputedStyle(section).backgroundColor)
  const box = (locator) => locator.evaluate((element) => element.getBoundingClientRect().toJSON())
  const checkActive = async (chapter) => {
    assert.equal(await runway.getAttribute('data-story-active'), chapter)
    assert.equal(await copy(chapter).evaluate((element) => element.inert), false)
    assert.equal(await media(chapter).evaluate((element) => window.getComputedStyle(element).visibility), 'visible')
    assert.equal(await runway.locator('[data-story-copy][inert]').count(), 3)
    assert.equal(await runway.locator('button[aria-current="step"]').count(), 1)
    assert.equal(await runway.locator('button[aria-current="step"]').innerText(), {
      web: 'Web', it: 'IT', photo: 'Foto', video: 'Video'
    }[chapter])
  }
  const clip = (chapter) => media(chapter).evaluate((element) => window.getComputedStyle(element).clipPath)
  const visibleCopyCount = () => runway.locator('[data-story-copy]').evaluateAll((copies) => copies.filter((element) => {
    const text = element.getBoundingClientRect()
    const viewport = element.parentElement.getBoundingClientRect()
    return window.getComputedStyle(element).visibility === 'visible' && text.top < viewport.bottom && text.bottom > viewport.top
  }).length)

  const checkBands = async (outgoing, incoming) => {
    const before = await clip(outgoing)
    const after = await clip(incoming)
    assert.match(before, /^polygon\(100% 0%,/)
    assert.match(after, /^polygon\(0% 0%,/)
    assert.equal(before.split(', ').slice(1, -1).join(', '), after.split(', ').slice(1, -1).join(', '))
    const widths = after.split(', ').slice(1, -1).filter((_, index) => index % 2 === 0)
      .map((pair) => Number.parseFloat(pair))
    assert.equal(widths.length, 4)
    assert.ok(widths.every((width, index) => index === 0 || width < widths[index - 1]))
    assert.ok(await visibleCopyCount() <= 1)
  }

  const checkLayeredMedia = async (chapter, width, a, b) => {
    const front = media(chapter).locator('[data-story-front]')
    const back = media(chapter).locator('[data-story-back]')
    await seek(a)
    const bounds = await box(stage)
    const firstFront = await box(front)
    const firstBack = await box(back)
    await photograph(`${chapter}-${width}-start`)
    await seek(b)
    const movedFront = await box(front)
    const movedBack = await box(back)
    const overlap = (image, backdrop) => Math.max(0, Math.min(image.right, backdrop.right) - Math.max(image.left, backdrop.left)) *
      Math.max(0, Math.min(image.bottom, backdrop.bottom) - Math.max(image.top, backdrop.top))
    const angle = (locator) => locator.evaluate((element) => {
      const style = window.getComputedStyle(element)
      const matrix = new window.DOMMatrix(style.transform === 'none' ? undefined : style.transform)
      return Math.atan2(matrix.b, matrix.a) * 180 / Math.PI + (Number.parseFloat(style.rotate) || 0)
    })
    assert.ok(Math.abs(await angle(front)) < 0.1)
    assert.ok(Math.abs(await angle(back) - (chapter === 'it' ? 4 : -6)) < 0.1)
    const [backWidth, backHeight] = await back.evaluate((element) => [element.offsetWidth, element.offsetHeight])
    assert.ok(firstFront.width > backWidth && firstFront.height > backHeight)
    assert.ok(firstBack.top < firstFront.top && firstBack.bottom > firstFront.top, 'The cards visibly overlap')
    const frontRise = firstFront.top - movedFront.top
    const backRise = firstBack.top - movedBack.top
    assert.ok(frontRise >= 28 && frontRise <= 49 && backRise >= 6 && backRise <= 15)
    assert.ok(frontRise > backRise * 2)
    assert.ok(overlap(movedFront, movedBack) > overlap(firstFront, firstBack) * 1.03)
    for (const image of [firstFront, movedFront]) {
      assert.ok(image.left > bounds.left && image.right < bounds.right)
      assert.ok(image.top > bounds.top && image.bottom < bounds.bottom)
      assert.ok(Math.abs(image.width / image.height - (chapter === 'it' ? 1104 / 654 : 1440 / 900)) < 0.01)
    }
    await photograph(`${chapter}-${width}-end`)
    await seek(a)
    assert.ok(Math.abs((await box(front)).top - firstFront.top) < 1)
    assert.ok(Math.abs((await box(back)).top - firstBack.top) < 1)
  }
  const compareGeometry = () => compare.evaluate((element) => {
    const [original, after] = element.querySelectorAll('img')
    const line = element.querySelector('[data-story-line]')
    const edges = element.getBoundingClientRect()
    const styles = window.getComputedStyle(line)
    const rule = window.getComputedStyle(after).clipPath
    return {
      reveal: parseFloat(window.getComputedStyle(element).getPropertyValue('--reveal')),
      clipPath: rule,
      line: Number(styles.opacity),
      lineX: line.getBoundingClientRect().left + line.clientWidth / 2,
      edges: edges.toJSON(),
      imagesAligned: [original, after].every((image) => {
        const bounds = image.getBoundingClientRect()
        return image.naturalWidth === 1334 && image.naturalHeight === 2048 &&
          ['left', 'right', 'top', 'bottom'].every((side) => Math.abs(bounds[side] - edges[side]) < 0.5)
      })
    }
  })

  try {
    for (const [width, height] of [[1440, 900], [1100, 760]]) {
      await page.setViewportSize({ width, height })
      await open()
      await checkActive('web')
      assert.equal(await theme(), 'rgb(237, 240, 250)')
      const sticky = await box(page.locator('[data-story-panel]'))
      const stageBox = await box(stage)
      await checkLayeredMedia('web', width, 0.01, 0.30)
      await seek(0.295)
      await checkActive('web')
      await seek(0.335)
      await checkBands('web', 'it')
      await checkLayeredMedia('it', width, 0.371, 0.521)
      await seek(chapterTargets.it)
      await checkActive('it')
      assert.equal(await theme(), 'rgb(226, 239, 233)')
      assert.ok(Math.abs((await box(page.locator('[data-story-panel]'))).top - sticky.top) < 2)

      await seek(0.524)
      await seek(0.555)
      await checkBands('it', 'photo')
      await seek(0.595)
      assert.equal(await clip('photo'), 'none')
      assert.equal(await clip('it'), 'none')
      assert.equal(await media('it').evaluate((element) => window.getComputedStyle(element).visibility), 'hidden')
      assert.deepEqual(await box(stage), stageBox)

      await seek(0.60)
      await checkActive('photo')
      assert.equal(await theme(), 'rgb(247, 233, 223)')
      const original = await compareGeometry()
      assert.equal(original.reveal, 0)
      assert.equal(original.line, 0)
      assert.equal(original.clipPath, 'inset(0px 100% 0px 0px)')
      assert.ok(original.imagesAligned)

      await seek(chapterTargets.photo)
      const middle = await compareGeometry()
      assert.ok(Math.abs(middle.reveal - 50) < 1)
      assert.equal(middle.line, 1)
      assert.ok(middle.imagesAligned)
      assert.ok(Math.abs(middle.lineX - middle.edges.left - middle.edges.width * middle.reveal / 100) < 1)

      await seek(0.813)
      const restored = await compareGeometry()
      assert.equal(restored.reveal, 100)
      assert.equal(restored.line, 0)
      assert.ok(restored.imagesAligned)

      assert.deepEqual(restored.edges, original.edges)
      await seek(0.854)
      assert.ok(await frame.evaluate((element) => /^inset\(/.test(window.getComputedStyle(element).clipPath)))
      assert.ok(await video.evaluate((element) => element.paused && element.currentTime === 0))
      const handoffFrame = await box(frame)
      assert.ok(Math.abs(handoffFrame.width / handoffFrame.height - 16 / 9) < 0.01)

      await seek(chapterTargets.video)
      await checkActive('video')
      assert.equal(await theme(), 'rgb(38, 44, 70)')
      assert.deepEqual(await box(stage), stageBox)
      const landscape = await box(frame)
      assert.ok(Math.abs(landscape.width / landscape.height - 16 / 9) < 0.01)
      assert.ok(landscape.width > restored.edges.width)
      await page.waitForFunction(() => {
        const element = document.querySelector('[data-story-video]')
        return element && !element.paused && element.currentTime > 0.4
      })
      assert.ok(await strip.evaluate((element) => {
        const clip = document.querySelector('[data-story-video]')
        const progress = Number(element.style.getPropertyValue('--playback'))
        const thumb = element.querySelector('img')
        const playhead = element.querySelector('[data-story-playhead]')
        const shift = (target) => new window.DOMMatrix(window.getComputedStyle(target).transform).m41
        return progress > 0 && Math.abs(progress - clip.currentTime / clip.duration) < 0.06 &&
          shift(thumb) < 0 && shift(playhead) > 0
      }))
      await seek(0.81)
      assert.ok(await video.evaluate((element) => element.paused))
      for (const chapter of ['photo', 'it', 'web']) {
        await seek(chapterTargets[chapter])
        await checkActive(chapter)
      }
      await seek(0.555)
      const down = await clip('photo')
      await seek(0.61)
      await seek(0.555)
      assert.equal(await clip('photo'), down)
    }

    await seek(chapterTargets.it)
    const { distance } = await storyRange(runway)
    await page.mouse.move(900, 500)
    await page.mouse.wheel(0, Math.round(distance * 0.5))
    await page.waitForTimeout(700)
    await checkActive('video')
    await page.mouse.wheel(0, -Math.round(distance * 0.77))
    await page.waitForTimeout(700)
    await checkActive('web')
    await page.locator('[data-work-story]').focus()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    assert.ok(await copy('web').locator('a').evaluate((link) => link.matches(':focus-visible')))
    await page.keyboard.press('Tab')
    assert.equal(await runway.locator('[inert] :focus').count(), 0)

    const photoButton = chapterButtons.filter({ hasText: 'Foto' })
    await photoButton.focus()
    assert.ok(await photoButton.evaluate((button) => button.matches(':focus-visible')))
    await page.keyboard.press('Enter')
    await page.waitForFunction(() => document.querySelector('[data-story-runway]').dataset.storyActive === 'photo')
    await page.waitForTimeout(700)
    await checkActive('photo')
    for (const [label, chapter] of [['Web', 'web'], ['IT', 'it'], ['Video', 'video']]) {
      await chapterButtons.filter({ hasText: label }).click()
      await page.waitForFunction((id) => document.querySelector('[data-story-runway]').dataset.storyActive === id, chapter)
      await page.waitForTimeout(700)
      await checkActive(chapter)
    }

    await seek(chapterTargets.video)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await enhanced.waitFor({ state: 'detached' })
    assert.equal(await runway.locator('[inert]').count(), 0)
    assert.equal(await runway.locator('a:visible').count(), 4)
    assert.equal(await chapterButtons.count(), 0)
    assert.equal(await theme(), 'rgb(237, 240, 250)')
    assert.ok(await video.evaluate((element) => element.paused && element.currentTime === 0))
    await runway.getByRole('button', { name: 'Video abspielen' }).click()
    await runway.getByRole('button', { name: 'Video pausieren' }).waitFor()
    await runway.getByRole('button', { name: 'Video pausieren' }).click()
    assert.ok(await video.evaluate((element) => element.paused))

    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.setViewportSize({ width: 320, height: 720 })
    await page.reload()
    assert.equal(await enhanced.count(), 0)
    assert.equal(await runway.locator('a:visible').count(), 4)
    assert.equal(await chapterButtons.count(), 0)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    assert.ok(await video.evaluate((element) => element.paused && element.currentTime === 0))
    const mobileFrame = await box(frame)
    assert.ok(Math.abs(mobileFrame.width / mobileFrame.height - 16 / 9) < 0.01)
    await runway.getByRole('button', { name: 'Video abspielen' }).click()
    await runway.getByRole('button', { name: 'Video pausieren' }).waitFor()
    await photograph('video-mobile-320')
    for (const [chapter, path] of [['web', 'studioflow'], ['it', 'it-support-lab'], ['photo', 'photo-restoration'], ['video', 'photo-restoration']]) {
      await copy(chapter).locator('a').click()
      await page.waitForURL(base + '/projekte/' + path)
      await runway.waitFor({ state: 'detached' })
      await page.goto(base + '/#ausgewaehlte-projekte')
    }
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(base + '/#kompetenzen')
    await enhanced.waitFor()
    await page.waitForFunction(() => {
      const top = document.getElementById('kompetenzen').getBoundingClientRect().top
      return top >= 0 && top < 220
    })
    await checkWorkStoryReturns(page, base, checkTriggers)
    assert.deepEqual(errors, [])
  } finally {
    page.off('pageerror', onError)
  }
}
