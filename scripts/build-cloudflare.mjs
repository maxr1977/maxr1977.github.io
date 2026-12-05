import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import {
  cloudflareBlockers,
  cloudflareNodeVersion,
  cloudflareRelease
} from '../build/cloudflareRelease.ts'

const publicOrigin = 'https://github.com/maxr1977/maxr1977.github.io.git'

export function verifyCloudflareCheckout({
  root = process.cwd(),
  env = process.env,
  canonicalOrigin = publicOrigin
} = {}) {
  const git = (...args) =>
    execFileSync('git', ['--no-optional-locks', '--no-replace-objects', ...args], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    }).trim()
  if (realpathSync(git('rev-parse', '--show-toplevel')) !== realpathSync(root))
    throw new Error('Use the root of the independent public Git checkout.')

  if (env.CF_PAGES === '1') {
    if (env.CF_PAGES_BRANCH !== 'main')
      throw new Error('Cloudflare production builds require the main branch.')
    const head = git('rev-parse', 'HEAD')
    if (!/^[a-f0-9]{40}$/.test(env.CF_PAGES_COMMIT_SHA ?? '') ||
        head !== env.CF_PAGES_COMMIT_SHA)
      throw new Error('The checkout does not match the Cloudflare deployment commit.')
    if (git('status', '--porcelain'))
      throw new Error('The Cloudflare checkout must be clean.')

    // Pages controls the clone. Fetch canonical refs independently of its origin metadata.
    let publishedHead
    try {
      if (git('ls-remote', '--get-url', canonicalOrigin) !== canonicalOrigin)
        throw new Error('The canonical Git URL was rewritten.')
      const shallow = git('rev-parse', '--is-shallow-repository') === 'true'
      git(
        'fetch',
        ...(shallow ? ['--unshallow'] : []),
        '--no-recurse-submodules',
        '--prune',
        '--tags',
        canonicalOrigin,
        '+refs/heads/*:refs/remotes/portfolio-public/*'
      )
      publishedHead = git('rev-parse', '--verify', 'refs/remotes/portfolio-public/main^{commit}')
    } catch {
      throw new Error('Could not verify the checkout against the public GitHub repository and its main branch.')
    }
    if (head !== publishedHead)
      throw new Error('The Cloudflare deployment commit is not the current public main commit.')
  } else {
    const origin = git('remote', 'get-url', 'origin')
    if (![
      publicOrigin,
      publicOrigin.slice(0, -4),
      'git@github.com:maxr1977/maxr1977.github.io.git',
      'git@github.com:maxr1977/maxr1977.github.io'
    ].includes(origin))
      throw new Error('The Cloudflare build requires the public portfolio repository.')
  }
  if (git('rev-parse', '--is-shallow-repository') !== 'false')
    throw new Error('A complete public Git history is required for the release audit.')
}

function runCloudflareBuild() {
  const blockers = cloudflareBlockers(cloudflareRelease, process.env.PORTFOLIO_INDEXING)
  if (blockers.length)
    throw new Error('Cloudflare release blocked:\n- ' + blockers.join('\n- '))
  if (process.versions.node !== cloudflareNodeVersion)
    throw new Error('Cloudflare builds require Node.js ' + cloudflareNodeVersion + '.')
  if (!process.env.npm_execpath)
    throw new Error('Run this command with npm run build:cloudflare.')

  verifyCloudflareCheckout()

  const node = (...args) =>
    execFileSync(process.execPath, args, { stdio: 'inherit' })
  const npm = (...args) => node(process.env.npm_execpath, ...args)
  npm('ci', '--no-audit')
  npm('run', 'typecheck')
  npm('run', 'lint')
  npm('test')
  npm('audit', '--audit-level=moderate')
  npm('run', 'audit:repository')
  npm('run', 'check:release:cloudflare')
  node(resolve('node_modules/vite/bin/vite.js'), 'build', '--config', 'build/vite.cloudflare.ts')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    runCloudflareBuild()
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
