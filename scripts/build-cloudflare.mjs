import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  cloudflareBlockers,
  cloudflareNodeVersion,
  cloudflareRelease
} from '../build/cloudflareRelease.ts'

const publicOrigin = 'https://github.com/maxr1977/maxr1977.github.io.git'

function runCloudflareBuild() {
  const blockers = cloudflareBlockers(cloudflareRelease, process.env.PORTFOLIO_INDEXING)
  if (blockers.length)
    throw new Error('Cloudflare release blocked:\n- ' + blockers.join('\n- '))
  if (process.versions.node !== cloudflareNodeVersion)
    throw new Error('Cloudflare builds require Node.js ' + cloudflareNodeVersion + '.')
  if (!process.env.npm_execpath)
    throw new Error('Run this command with npm run build:cloudflare.')

  const git = (...args) =>
    execFileSync('git', ['--no-optional-locks', ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    }).trim()
  if (realpathSync(git('rev-parse', '--show-toplevel')) !== realpathSync('.'))
    throw new Error('Use the root of the independent public Git checkout.')
  const origin = git('remote', 'get-url', 'origin')
  if (![
    publicOrigin,
    publicOrigin.slice(0, -4),
    'git@github.com:maxr1977/maxr1977.github.io.git',
    'git@github.com:maxr1977/maxr1977.github.io'
  ].includes(origin))
    throw new Error('The Cloudflare build requires the public portfolio repository.')

  if (process.env.CF_PAGES === '1') {
    if (git('rev-parse', 'HEAD') !== process.env.CF_PAGES_COMMIT_SHA)
      throw new Error('The checkout does not match the Cloudflare deployment commit.')
    if (git('status', '--porcelain'))
      throw new Error('The Cloudflare checkout must be clean.')
    // Fetch only from the public origin in the disposable hosted build.
    const shallow = git('rev-parse', '--is-shallow-repository') === 'true'
    git(
      'fetch',
      ...(shallow ? ['--unshallow'] : []),
      '--tags',
      publicOrigin,
      '+refs/heads/*:refs/remotes/origin/*'
    )
  }
  if (git('rev-parse', '--is-shallow-repository') !== 'false')
    throw new Error('A complete public Git history is required for the release audit.')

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

try {
  runCloudflareBuild()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
