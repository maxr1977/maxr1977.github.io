import { Link } from 'react-router'
import { projects } from 'virtual:portfolio-projects'
import { Icon } from '../../components/ui/Icon'
import { Reveal } from '../../components/ui/Reveal'
import { de } from '../../data/locales/de'
import { ProjectVideo } from '../projects/ProjectVideo'
import styles from './MotionFeature.module.css'

export function MotionFeature() {
  const project = projects.find(({ slug }) => slug === 'motion-graphics')
  if (project?.video?.kind !== 'local') return null
  return (
    <section className={styles.feature} id="motion-design" aria-labelledby="motion-title">
      <Reveal className={`container ${styles.layout}`}>
        <div>
          <p className={styles.label}>{de.motion.label}</p>
          <h2 id="motion-title">{de.motion.title}</h2>
          <p className={styles.description}>{de.motion.description}</p>
          <Link to={`/projekte/${project.slug}`}>
            {de.motion.link}
            <Icon name="arrowUpRight" />
          </Link>
        </div>
        <ProjectVideo video={project.video} preview />
      </Reveal>
    </section>
  )
}
