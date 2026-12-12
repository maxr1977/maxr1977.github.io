import { useId } from 'react'
import type { ReactNode } from 'react'
import { usePageMetadata } from '../../app/usePageMetadata'
import styles from './PageFrame.module.css'

type PageFrameProps = {
  title: string
  eyebrow: string
  description: string
  error?: boolean
  children?: ReactNode
}

export function PageFrame({ title, eyebrow, description, error, children }: PageFrameProps) {
  const headingId = useId()
  usePageMetadata(title, description)

  return (
    <section className={styles.page} data-error={error} aria-labelledby={headingId}>
      <header className={styles.heading}>
        <div className="container">
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h1 className={styles.title} id={headingId}>{title}</h1>
          <p className={styles.description}>{description}</p>
        </div>
      </header>
      {children && <div className={`container ${styles.content}`}>{children}</div>}
    </section>
  )
}
