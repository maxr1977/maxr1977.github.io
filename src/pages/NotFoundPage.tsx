import { Icon } from '../components/ui/Icon'
import { Link } from 'react-router'
import { PageFrame } from '../components/ui/PageFrame'
import { de } from '../data/locales/de'

export function NotFoundPage() {
  return (
    <PageFrame error title={de.notFound.title} eyebrow={de.notFound.eyebrow} description={de.notFound.description}>
      <Link className="action-link" to="/">{de.notFound.homeLink}<Icon name="arrowUpRight" /></Link>
    </PageFrame>
  )
}
