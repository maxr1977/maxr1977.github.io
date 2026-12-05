import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import test from 'node:test'
import { auditRepository } from '../scripts/audit-repository.mjs'
import { verifyCloudflareCheckout } from '../scripts/build-cloudflare.mjs'

const git = (root, ...args) =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()

function fixture(t) {
  const temp = mkdtempSync(join(tmpdir(), 'portfolio-cloudflare-'))
  t.after(() => rmSync(temp, { recursive: true, force: true }))
  const upstream = join(temp, 'upstream')
  mkdirSync(upstream)
  git(upstream, 'init', '-b', 'main')
  git(upstream, 'config', 'user.email', 'fixture@example.com')
  git(upstream, 'config', 'user.name', 'Cloudflare fixture')
  writeFileSync(join(upstream, 'index.html'), 'First revision')
  git(upstream, 'add', '--', 'index.html')
  git(upstream, 'commit', '-m', 'Initial fixture')
  writeFileSync(join(upstream, 'index.html'), 'Published fixture')
  git(upstream, 'commit', '-am', 'Publish fixture')
  const canonicalOrigin = pathToFileURL(upstream).href
  const root = join(temp, 'checkout')
  git(temp, 'clone', '--depth', '1', canonicalOrigin, root)
  const sha = git(root, 'rev-parse', 'HEAD')
  return {
    root,
    canonicalOrigin,
    env: { CF_PAGES: '1', CF_PAGES_BRANCH: 'main', CF_PAGES_COMMIT_SHA: sha }
  }
}

test('a standard local public checkout passes and another origin is rejected', (t) => {
  const { root, canonicalOrigin } = fixture(t)
  git(root, 'fetch', '--unshallow', canonicalOrigin)
  git(root, 'remote', 'set-url', 'origin', 'https://github.com/maxr1977/maxr1977.github.io.git')
  assert.doesNotThrow(() => verifyCloudflareCheckout({ root, env: {} }))
  git(root, 'remote', 'set-url', 'origin', 'https://github.com/example/private.git')
  assert.throws(() => verifyCloudflareCheckout({ root, env: {} }), /requires the public portfolio repository/)
})

for (const remote of ['absent', 'provider URL']) {
  test('Pages verifies a shallow detached checkout with ' + remote, (t) => {
    const input = fixture(t)
    const { root } = input
    git(root, 'switch', '--detach')
    if (remote === 'absent') git(root, 'remote', 'remove', 'origin')
    else git(root, 'remote', 'set-url', 'origin', 'https://example.test/provider-clone')
    assert.equal(git(root, 'branch', '--show-current'), '')
    assert.equal(git(root, 'rev-parse', '--is-shallow-repository'), 'true')
    assert.doesNotThrow(() => verifyCloudflareCheckout(input))
    assert.equal(git(root, 'rev-parse', '--is-shallow-repository'), 'false')
    assert.equal(git(root, 'rev-list', '--all', '--count'), '2')
  })
}

test('Pages rejects missing metadata, the wrong branch, and a mismatched SHA', (t) => {
  const input = fixture(t)
  const { env } = input
  assert.throws(() => verifyCloudflareCheckout({ ...input, env: { ...env, CF_PAGES_BRANCH: 'preview' } }), /require the main branch/)
  assert.throws(() => verifyCloudflareCheckout({ ...input, env: { ...env, CF_PAGES_COMMIT_SHA: '0'.repeat(40) } }), /does not match/)
  assert.throws(() => verifyCloudflareCheckout({ ...input, env: { CF_PAGES: '1', CF_PAGES_BRANCH: 'main' } }), /does not match/)
})

test('matching Pages metadata cannot authenticate a private commit or a rewritten canonical URL', (t) => {
  const input = fixture(t)
  const { root, canonicalOrigin, env } = input
  git(root, 'config', 'user.email', 'fixture@example.com')
  git(root, 'config', 'user.name', 'Cloudflare fixture')
  writeFileSync(join(root, 'index.html'), 'Unpublished revision')
  git(root, 'commit', '-am', 'Unpublished fixture')
  env.CF_PAGES_COMMIT_SHA = git(root, 'rev-parse', 'HEAD')
  assert.throws(() => verifyCloudflareCheckout(input), /not the current public main commit/)
  git(root, 'config', 'url.https://example.test/private.git.insteadOf', canonicalOrigin)
  assert.throws(() => verifyCloudflareCheckout(input), /Could not verify the checkout/)
})

test('a dirty Pages checkout is rejected and the audit rejects forbidden paths', async (t) => {
  const input = fixture(t)
  const { root } = input
  const folder = join(root, 'private')
  mkdirSync(folder)
  writeFileSync(join(folder, 'notes.md'), 'Private fixture')
  assert.throws(() => verifyCloudflareCheckout(input), /checkout must be clean/)
  const result = await auditRepository(root)
  assert.ok(result.findings.some(({ path, kind }) =>
    path === 'private/notes.md' && kind === 'sensitive-tracked-path'
  ))
})
