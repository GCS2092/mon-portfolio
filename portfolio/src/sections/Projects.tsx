import ProjectCard from '../features/projects/components/ProjectCard'
import { useProjects } from '../features/projects/hooks/useProjects'
import { useI18n } from '../features/i18n/useI18n'

export default function Projects() {
  const { t } = useI18n()
  const { projects } = useProjects()

  return (
    <section id="projects" className="max-w-5xl mx-auto px-4 md:px-6 py-12 scroll-mt-20">
      <h2 className="font-display font-medium tracking-tight text-3xl mb-6 px-2">{t('projects.title')}</h2>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
        {projects.map((project, index) => <ProjectCard key={project.slug} project={project} index={index} />)}
      </div>
    </section>
  )
}