import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { build } from 'vite'
import { legalCopy } from '../src/data/legal.ts'
import {
  cloudflareBlockers,
  cloudflareNoticeHash,
  cloudflareRelease
} from '../build/cloudflareRelease.ts'
import { createCloudflareConfig } from '../build/vite.cloudflare.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
const fixtureUrl = 'https://portfolio-test-fixture.pages.dev/'
const notice = {
  title: 'Cloudflare notice test fixture',
  updated: 'Test fixture date',
  controller: {
    title: 'Fixture controller',
    address: ['Fixture controller details'],
    email: { label: 'Fixture contact', text: 'fixture@example.com', url: 'mailto:fixture@example.com' }
  },
  sections: legalCopy.privacy.sections.map(({ id, title }) => ({
    id,
    title,
    paragraphs: id === 'purpose'
      ? [`CLOUDFLARE_TEST_NOTICE_${id} ${fixtureUrl}`]
      : [`CLOUDFLARE_TEST_NOTICE_${id}`]
  })),
  sources: {
    title: 'Fixture sources',
    links: [{ label: 'CLOUDFLARE_TEST_SOURCE', url: 'https://example.com/fixture-source' }]
  }
}
const reviewedFixture = {
  expectedUrl: fixtureUrl,
  confirmedUrl: fixtureUrl,
  publicationApproved: true,
  preDeploymentOpenItems: [],
  notice,
  approval: {
    url: fixtureUrl,
    date: '2000-01-01',
    noticeSha256: cloudflareNoticeHash(fixtureUrl, notice)
  },
  indexingApproved: false
}

test('a pending Cloudflare profile fails closed independently of the checked-in release state', () => {
  const pending = {
    ...reviewedFixture,
    confirmedUrl: null,
    notice: null,
    approval: null,
    publicationApproved: false
  }
  const blockers = cloudflareBlockers(pending).join('\n')
  assert.match(blockers, /URL has not been confirmed/)
  assert.match(blockers, /complete Cloudflare privacy notice/)
  assert.match(blockers, /Owner publication approval is missing/)
  assert.throws(() => createCloudflareConfig(pending), /Cloudflare release blocked/)
})

test('the Cloudflare entry points agree with the release gate and the GitHub gate stays independent', async () => {
  const env = { ...process.env, PORTFOLIO_INDEXING: 'off' }
  const run = (...args) =>
    execFileSync(process.execPath, ['--experimental-strip-types', ...args], {
      cwd: root,
      env,
      stdio: 'pipe'
    })

  assert.match(run('scripts/check-release.mjs').toString(), /Release checks passed/)
  const blockers = cloudflareBlockers(cloudflareRelease)
  if (blockers.length === 0) {
    assert.match(
      run('scripts/check-release.mjs', '--cloudflare').toString(),
      /Release checks passed/
    )
    assert.doesNotThrow(() => createCloudflareConfig(cloudflareRelease))
    return
  }

  for (const command of [
    ['scripts/check-release.mjs', '--cloudflare'],
    ['scripts/build-cloudflare.mjs']
  ]) {
    assert.throws(
      () => run(...command),
      (error) => error.status === 1 &&
        blockers.every((blocker) => error.stderr.toString().includes(blocker))
    )
  }
  await assert.rejects(
    build({
      root,
      configFile: resolve(root, 'build/vite.cloudflare.ts'),
      logLevel: 'silent',
      build: { write: false }
    }),
    /Cloudflare release blocked/
  )
})

test('Cloudflare publication and indexing require independent approvals matched to the hostname and notice', () => {
  assert.deepEqual(cloudflareBlockers(reviewedFixture), [])
  assert.deepEqual(
    cloudflareBlockers({
      ...reviewedFixture,
      preDeploymentOpenItems: ['Hosting configuration needs review.']
    }),
    ['Hosting configuration needs review.']
  )
  assert.match(
    cloudflareBlockers({ ...reviewedFixture, publicationApproved: false }).join(),
    /publication approval/
  )
  assert.match(
    cloudflareBlockers({ ...reviewedFixture, confirmedUrl: 'https://wrong.pages.dev/' }).join(),
    /URL has not been confirmed/
  )
  assert.match(
    cloudflareBlockers({ ...reviewedFixture, approval: { ...reviewedFixture.approval, url: 'https://wrong.pages.dev/' } }).join(),
    /approval of the final legal texts/
  )
  assert.match(
    cloudflareBlockers({ ...reviewedFixture, notice: { ...notice, updated: 'Changed date' } }).join(),
    /approval of the final legal texts/
  )

  for (const draftText of ['Entwurf', 'OFFEN', 'TODO', '{{HOSTNAME}}', '[bestätigter Hostname]']) {
    const unfinished = { ...notice, title: draftText }
    assert.match(
      cloudflareBlockers({
        ...reviewedFixture,
        notice: unfinished,
        approval: {
          ...reviewedFixture.approval,
          noticeSha256: cloudflareNoticeHash(fixtureUrl, unfinished)
        }
      }).join(),
      /complete Cloudflare privacy notice/
    )
  }
  const differentHost = {
    ...notice,
    sections: notice.sections.map(({ id, title, paragraphs }) => ({
      id,
      title,
      paragraphs: paragraphs.map((paragraph) =>
        paragraph.replace(fixtureUrl, 'https://other-host.pages.dev/')
      )
    }))
  }
  assert.match(
    cloudflareBlockers({
      ...reviewedFixture,
      notice: differentHost,
      approval: {
        ...reviewedFixture.approval,
        noticeSha256: cloudflareNoticeHash(fixtureUrl, differentHost)
      }
    }).join(),
    /naming the expected HTTPS URL/
  )
  assert.match(cloudflareBlockers(reviewedFixture, 'on').join(), /indexing is not approved/)
  assert.deepEqual(cloudflareBlockers({ ...reviewedFixture, indexingApproved: true }, 'on'), [])
})

test('the checked-in Cloudflare approval covers the controller, all sections and the sources', () => {
  const { confirmedUrl, notice, approval } = cloudflareRelease
  assert.ok(notice && confirmedUrl && approval)
  assert.equal(approval.url, confirmedUrl)
  assert.equal(approval.noticeSha256, cloudflareNoticeHash(confirmedUrl, notice))
  assert.equal(notice.sections.length, 12)
  assert.equal(notice.sources.links.length, 10)
  assert.ok(!cloudflareBlockers(cloudflareRelease).some((item) => item.includes('final legal texts')))
  const changedSource = {
    ...notice,
    sources: { ...notice.sources, links: notice.sources.links.slice(1) }
  }
  assert.match(
    cloudflareBlockers({ ...cloudflareRelease, notice: changedSource }).join(),
    /approval of the final legal texts/
  )
})

test('the default and Cloudflare builds have independent indexing and notices with the same static routes', async (t) => {
  for (const [key, value] of Object.entries({
    CF_PAGES: '1',
    PORTFOLIO_INDEXING: 'off'
  })) {
    const original = process.env[key]
    process.env[key] = value
    t.after(() => {
      if (original === undefined) delete process.env[key]
      else process.env[key] = original
    })
  }
  const inMemory = { root, logLevel: 'silent', build: { write: false } }
  const collect = (result) =>
    new Map(
      (result.output ?? result.flatMap((bundle) => bundle.output)).map(
        (file) => [file.fileName, file.type === 'chunk' ? file.code : file.source]
      )
    )
  const github = collect(await build(inMemory))
  const cloudflare = collect(
    await build({
      ...createCloudflareConfig(reviewedFixture),
      ...inMemory,
      configFile: false
    })
  )
  const htmlFiles = (files) =>
    [...files.keys()].filter((file) => file.endsWith('.html')).sort()
  assert.deepEqual(htmlFiles(cloudflare), htmlFiles(github))
  assert.ok(cloudflare.has('404.html'))
  assert.ok(cloudflare.has('projekte/studioflow/index.html'))
  assert.ok(cloudflare.has('projekte/motion-graphics/index.html'))
  const films = [...cloudflare].filter(([name]) => name.endsWith('.mp4'))
  assert.equal(films.length, 3, 'One story animation and two local film sizes')
  for (const [, bytes] of films) assert.ok(bytes.byteLength <= 25 * 1024 * 1024)
  assert.ok(github.has('.nojekyll'))
  for (const file of htmlFiles(cloudflare)) {
    assert.match(github.get(file), /content="index, follow"/)
    assert.match(cloudflare.get(file), /content="noindex, nofollow"/)
    assert.match(cloudflare.get(file), /src="\/assets\/[^"]+\.js"/)
  }
  assert.equal(cloudflare.get('_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n')
  assert.ok(!github.has('_headers') && !cloudflare.has('_redirects'))

  const scripts = (files) => [...files].filter(([name]) => name.endsWith('.js')).map(([, code]) => code).join('\n')
  assert.match(scripts(github), /GitHub Pages gewählt/)
  assert.doesNotMatch(scripts(github), /CLOUDFLARE_TEST_NOTICE/)
  assert.match(scripts(cloudflare), /CLOUDFLARE_TEST_NOTICE_hosting/)
  assert.match(scripts(cloudflare), /CLOUDFLARE_TEST_SOURCE/)
  assert.match(scripts(cloudflare), /Fixture controller details/)
  assert.doesNotMatch(scripts(cloudflare), /Offener Entwurf/)
  assert.doesNotMatch(scripts(cloudflare), /GitHub Pages gewählt/)
})
