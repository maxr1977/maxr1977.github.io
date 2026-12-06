import { createHash } from 'node:crypto'
import { cloudflareNotice } from '../src/data/cloudflareNotice.ts'
import type { CloudflareNotice } from '../src/data/cloudflareNotice.ts'
import { releaseBlockers, releaseStatus } from '../src/data/release.ts'

const requiredSections = [
  'purpose', 'hosting', 'basis', 'email', 'external', 'storage',
  'recipients', 'retention', 'transfers', 'rights', 'objection', 'complaint'
]

export type CloudflareRelease = {
  expectedUrl: string
  confirmedUrl: string | null
  publicationApproved: boolean
  preDeploymentOpenItems: readonly string[]
  notice: CloudflareNotice | null
  approval: { url: string; date: string; noticeSha256: string } | null
  indexingApproved: boolean
}

export const cloudflareNodeVersion = '24.23.0'

export const cloudflareRelease: CloudflareRelease = {
  expectedUrl: 'https://maksym-rechyn.pages.dev/',
  confirmedUrl: 'https://maksym-rechyn.pages.dev/',
  publicationApproved: true,
  preDeploymentOpenItems: [],
  notice: cloudflareNotice,
  approval: {
    url: 'https://maksym-rechyn.pages.dev/',
    date: '2026-12-06',
    noticeSha256: '88d01e8f30034418fb2458531d876d41c3dbf215c0caff343b2774fb9f0f2994'
  },
  indexingApproved: false
}

export function cloudflareNoticeHash(url: string, notice: CloudflareNotice) {
  return createHash('sha256')
    .update(JSON.stringify({ url, notice }))
    .digest('hex')
}

export function cloudflareBlockers(
  profile: CloudflareRelease,
  indexing = 'off'
) {
  const { expectedUrl, confirmedUrl, notice, approval } = profile
  const hostConfirmed =
    expectedUrl === confirmedUrl &&
    /^https:\/\/[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.pages\.dev\/$/.test(
      expectedUrl
    )
  const sections = notice?.sections ?? []
  const sectionIds = new Set(sections.map(({ id }) => id))
  const noticeText = notice
    ? [
        notice.title,
        notice.updated,
        notice.controller.title,
        ...notice.controller.address,
        ...Object.values(notice.controller.email),
        ...sections.flatMap(({ title, paragraphs }) => [title, ...paragraphs]),
        notice.sources.title,
        ...notice.sources.links.flatMap(({ label, url }) => [label, url])
      ]
    : []
  const unresolvedText = /\b(?:Entwurf|OFFEN|TODO|TBD)\b|\[[^\]\r\n]+\]|\{\{[^}\r\n]+\}\}/iu
  const completeNotice =
    notice !== null &&
    notice.controller.address.length > 0 &&
    notice.controller.email.url === 'mailto:' + notice.controller.email.text &&
    notice.sources.links.length > 0 &&
    notice.sources.links.every(({ url }) => url.startsWith('https://')) &&
    sectionIds.size === sections.length &&
    requiredSections.every((id) => sectionIds.has(id)) &&
    sections.every(({ paragraphs }) => paragraphs.length > 0) &&
    sections.some(
      ({ id, paragraphs }) =>
        id === 'purpose' && paragraphs.some((paragraph) => paragraph.includes(expectedUrl))
    ) &&
    noticeText.every((text) => text.trim().length > 0 && !unresolvedText.test(text))

  return releaseBlockers(
    {
      hostingProvider: 'Cloudflare Pages',
      publicationApproved: profile.publicationApproved,
      assetRightsApproved: releaseStatus.assetRightsApproved,
      repositoryReviewApproved: releaseStatus.repositoryReviewApproved,
      legalReviewApproved:
        completeNotice &&
        approval !== null &&
        approval.url === confirmedUrl &&
        /^\d{4}-\d{2}-\d{2}$/.test(approval.date) &&
        approval.noticeSha256 === cloudflareNoticeHash(expectedUrl, notice),
      openItems: [
        ...profile.preDeploymentOpenItems,
        ...(!hostConfirmed
          ? ['The expected Cloudflare Pages URL has not been confirmed.']
          : []),
        ...(!completeNotice
          ? ['An approved, complete Cloudflare privacy notice naming the expected HTTPS URL is required.']
          : []),
        ...(indexing !== 'off' && (indexing !== 'on' || !profile.indexingApproved)
          ? ['Cloudflare indexing is not approved. Use PORTFOLIO_INDEXING=off.']
          : [])
      ]
    },
    sections.flatMap(({ paragraphs }) => paragraphs)
  )
}
