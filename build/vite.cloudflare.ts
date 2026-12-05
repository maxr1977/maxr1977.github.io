import react from '@vitejs/plugin-react'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, normalizePath } from 'vite'
import type { Plugin, UserConfig } from 'vite'
import { legalCopy } from '../src/data/legal.ts'
import { projects } from '../src/data/projects.ts'
import {
  cloudflareBlockers,
  cloudflareNodeVersion,
  cloudflareRelease
} from './cloudflareRelease.ts'
import type { CloudflareRelease } from './cloudflareRelease.ts'
import { devPreviewPlugin } from './devPreviewPlugin.ts'
import { githubPagesPlugin } from './githubPagesPlugin.ts'
import { portfolioPlugin } from './portfolioPlugin.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
const legalPath = normalizePath(resolve(root, 'src/data/legal'))
const releasePath = normalizePath(resolve(root, 'src/data/release'))
const privacyPagePath = normalizePath(resolve(root, 'src/pages/DatenschutzPage'))
const cloudflarePage = normalizePath(resolve(root, 'src/pages/CloudflareDatenschutzPage.tsx'))
const noticePath = normalizePath(resolve(root, 'src/data/cloudflareNotice'))
const legalModule = '\0virtual:cloudflare-legal'
const releaseModule = '\0virtual:cloudflare-release'
const noticeModule = '\0virtual:cloudflare-notice'

function cloudflarePresentation(
  notice: NonNullable<CloudflareRelease['notice']>,
  indexing: string
): Plugin {
  return {
    name: 'portfolio-cloudflare-presentation',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!importer || !source.startsWith('.')) return
      const path = normalizePath(resolve(dirname(importer), source)).replace(
        /\.ts$/,
        ''
      )
      if (path === legalPath) return legalModule
      if (path === releasePath) return releaseModule
      if (path === privacyPagePath) return cloudflarePage
      if (path === noticePath) return noticeModule
    },
    load(id) {
      if (id === legalModule)
        return 'export const legalCopy = ' + JSON.stringify({
          eyebrow: legalCopy.eyebrow,
          impressum: legalCopy.impressum
        })
      if (id === noticeModule)
        return 'export const cloudflareNotice = ' + JSON.stringify(notice)
      if (id === releaseModule)
        return 'export const releaseStatus = { legalReviewApproved: true, openItems: [] }'
    },
    generateBundle() {
      if (indexing === 'off')
        this.emitFile({
          type: 'asset',
          fileName: '_headers',
          source: '/*\n  X-Robots-Tag: noindex, nofollow\n'
        })
    }
  }
}

export function createCloudflareConfig(
  profile: CloudflareRelease,
  indexing = 'off'
): UserConfig {
  const blockers = cloudflareBlockers(profile, indexing)
  if (blockers.length || !profile.notice)
    throw new Error('Cloudflare release blocked:\n' + blockers.join('\n'))

  return {
    base: '/',
    publicDir: false,
    plugins: [
      cloudflarePresentation(profile.notice, indexing),
      portfolioPlugin(projects),
      devPreviewPlugin(),
      react(),
      githubPagesPlugin(projects, indexing === 'on')
    ]
  }
}

export default defineConfig(({ command }) => {
  if (command !== 'build')
    throw new Error('Use the default Vite configuration for local development.')
  const config = createCloudflareConfig(cloudflareRelease, process.env.PORTFOLIO_INDEXING)
  if (process.versions.node !== cloudflareNodeVersion)
    throw new Error('Cloudflare builds require Node.js ' + cloudflareNodeVersion + '.')
  return config
})
