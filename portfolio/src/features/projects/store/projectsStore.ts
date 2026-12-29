import type { Project } from '../types'
import { defaultProjects } from '../data/defaultProjects'

const STORAGE_KEY = 'portfolio.projects.v1'

export function hasStoredProjects(): boolean {
  return Boolean(localStorage.getItem(STORAGE_KEY))
}

export function loadProjects(): Project[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return defaultProjects
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return defaultProjects
    return parsed as Project[]
  } catch {
    return defaultProjects
  }
}

export function saveProjects(projects: Project[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
}

export function resetProjects() {
  saveProjects(defaultProjects)
}
