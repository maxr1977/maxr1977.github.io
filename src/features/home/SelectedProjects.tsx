import { Link } from 'react-router'
import { projects } from 'virtual:portfolio-projects'
import { Icon } from '../../components/ui/Icon'
import { de } from '../../data/locales/de'
import { ProjectGrid } from '../projects/ProjectGrid'
import { selectedProjectSlugs } from '../projects/projectOrder'
import { SectionLabel } from './SectionLabel'
import { WorkStory } from './WorkStory'
import styles from './SelectedProjects.module.css'

export function SelectedProjects() {
  const selected = projects.filter((project) =>
    project.slug !== 'motion-graphics' && selectedProjectSlugs.some((slug) => slug === project.slug)
  )
  if (!selected.length) return null
  const studioFlow = selected.find(({ slug }) => slug === 'studioflow')
  const itSupportLab = selected.find(({ slug }) => slug === 'it-support-lab')
  const photo = selected.find(({ slug }) => slug === 'photo-restoration')
  const before = photo?.restoration?.versions.original
  const after = photo?.restoration?.versions.aiAssisted
  const lab = itSupportLab?.cover
  const hasStory = studioFlow?.cover?.id === 'studio-dashboard' && lab && before && after
  return (
    <section
      className={styles.section}
      id="ausgewaehlte-projekte"
      aria-labelledby="selected-title"
      tabIndex={-1}
      data-work-story
    >
      <div className="container">
        <SectionLabel
          number={de.selectedProjects.number}
          label={de.selectedProjects.label}
        />
        <div className={styles.heading}>
          <div>
            <h2 id="selected-title">{de.selectedProjects.title}</h2>
            <p>{de.selectedProjects.description}</p>
          </div>
          <Link to="/projekte">
            {de.selectedProjects.all}
            <Icon name="arrowUpRight" />
          </Link>
        </div>
        {hasStory ? <WorkStory lab={lab} before={before} after={after} /> : <ProjectGrid projects={selected} compact />}
      </div>
    </section>
  )
}
