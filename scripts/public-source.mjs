import { readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { isApprovedVideoCopy, selectPublishedProjects } from '../build/projectPublication.ts'

const homeStoryAssets = new Set([
  'src/features/home/assets/studioflow-story-dashboard.webp',
  'src/features/home/assets/photo-ai-motion-web.mp4',
  'src/features/home/assets/photo-ai-motion-poster.webp',
  'src/features/home/assets/photo-ai-motion-filmstrip.webp'
])

export const isApprovedHomeStoryAsset = (path) => homeStoryAssets.has(path)

// Retired prototypes reference private artwork and are absent from the live portfolio.
const retiredScenes = new Set([
  'src/features/home/FeaturedProjectScenes.module.css',
  'src/features/home/FeaturedProjectScenes.tsx',
  'src/features/home/ItSupportLabScene.module.css',
  'src/features/home/ItSupportLabScene.tsx',
  'src/features/home/StudioFlowMotion.tsx',
  'src/features/home/StudioFlowScene.module.css',
  'src/features/home/StudioFlowScene.tsx',
  'tests/studioflow-scene.browser.mjs'
])

export async function sourceFiles(root) {
  const files = []
  async function walk(directory) {
    for (const entry of await readdir(join(root, directory), {
      withFileTypes: true
    })) {
      const path = directory + '/' + entry.name
      if (entry.isSymbolicLink())
        throw new Error('Public source must not contain symlinks: ' + path)
      if (retiredScenes.has(path)) continue
      if (entry.isDirectory()) await walk(path)
      else if (isApprovedHomeStoryAsset(path) || /\.(?:tsx?|css|m?js|json|ya?ml)$/.test(entry.name))
        files.push(path)
    }
  }
  for (const dir of ['src', 'build', 'dev', 'tests', 'scripts', '.github'])
    await walk(dir)
  return [
    ...files,
    'README.md',
    '.gitignore',
    'index.html',
    'package.json',
    'package-lock.json',
    'eslint.config.js',
    'vite.config.ts',
    'tsconfig.json',
    'tsconfig.app.json',
    'tsconfig.node.json',
    'docs/GITHUB_PAGES_RELEASE.md',
    'docs/CLOUDFLARE_PAGES_RELEASE.md'
  ]
}

const sourceImage = (image) =>
  image && {
    id: image.id,
    file: image.src,
    width: image.width,
    height: image.height,
    alt: image.alt,
    caption: image.caption,
    publicationApproved: true
  }

function publicAsset(file, kind) {
  if (kind === 'image' && /^public\/media\/projects\/(?:[\w-]+\/)+[\w-]+\.(?:jpg|jpeg|png|webp)$/.test(file))
    return file
  if (kind === 'video/mp4' && isApprovedVideoCopy(file)) return file
  throw new Error('Media outside the reviewed public export list.')
}

function sourceVideo(video) {
  if (!video) return undefined
  if (video.kind !== 'local') throw new Error('Only reviewed local videos may be exported.')
  const { src, compact, poster, ...metadata } = video
  return {
    ...metadata,
    file: src,
    publicationApproved: true,
    poster: sourceImage(poster),
    compact: compact && {
      file: compact.src,
      width: compact.width,
      height: compact.height,
      publicationApproved: true
    }
  }
}

export function publicRecords(records) {
  return selectPublishedProjects(records, publicAsset).map((project) => {
    const links = Object.fromEntries(
      Object.entries(project.links)
        .filter(([, url]) => url)
        .map(([key, url]) => [
          key,
          { url, verified: true, publicationApproved: true }
        ])
    )
    return {
      ...project,
      video: sourceVideo(project.video),
      cover: sourceImage(project.cover),
      gallery: project.gallery.map(sourceImage),
      storyboard: project.storyboard.map(sourceImage),
      restoration: project.restoration && {
        ...project.restoration,
        versions: Object.fromEntries(
          Object.entries(project.restoration.versions).map(([key, image]) => [
            key,
            sourceImage(image)
          ])
        )
      },
      links: Object.keys(links).length ? links : undefined
    }
  })
}

export function approvedMedia(records) {
  const files = new Set()
  selectPublishedProjects(records, (file, kind) => {
    files.add(publicAsset(file, kind))
    return file
  })
  // Owner-approved portrait imports; no other public/ files are copied implicitly.
  files.add('public/media/projects/portrait/maksym-portrait-640.webp')
  files.add('public/media/projects/portrait/maksym-portrait-1200.webp')
  return [...files]
}
