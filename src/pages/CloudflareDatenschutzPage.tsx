import { PageFrame } from '../components/ui/PageFrame'
import { cloudflareNotice as notice } from '../data/cloudflareNotice'
import { legalCopy } from '../data/legal'
import styles from '../components/layout/LegalPages.module.css'

function formatParagraph(paragraph: string) {
  return paragraph.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, index) => {
    if (part.startsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>
    if (part.startsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>
    return part
  })
}

export function DatenschutzPage() {
  const { controller, sources } = notice
  return (
    <PageFrame title={notice.title} eyebrow={legalCopy.eyebrow} description={notice.updated}>
      <div className={styles.document}>
        <section aria-labelledby="privacy-responsible">
          <h2 id="privacy-responsible">{controller.title}</h2>
          <address className={styles.address}>
            {controller.address.map((line) => <div key={line}>{line}</div>)}
            <div>
              {controller.email.label}: <a href={controller.email.url}>{controller.email.text}</a>
            </div>
          </address>
        </section>
        {notice.sections.map(({ id, title, paragraphs }) => (
          <section key={id} aria-labelledby={`privacy-${id}`}>
            <h2 id={`privacy-${id}`}>{title}</h2>
            {paragraphs.map((paragraph) => <p key={paragraph}>{formatParagraph(paragraph)}</p>)}
          </section>
        ))}
        <section aria-labelledby="privacy-sources">
          <h2 id="privacy-sources">{sources.title}</h2>
          <ul className={styles.source}>
            {sources.links.map(({ label, url }) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer">{label}</a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageFrame>
  )
}
