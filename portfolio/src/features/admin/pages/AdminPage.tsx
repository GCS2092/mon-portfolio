import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Project, ProjectTech } from '../../projects/types'
import { useProjects } from '../../projects/hooks/useProjects'
import { useLinks } from '../../links/hooks/useLinks'
import { detectSocialIconKey, socialIcons } from '../../links/icons'
import { useFrameworks } from '../../frameworks/hooks/useFrameworks'
import { AdminShell, AdminOverview, type AdminTab } from '../components/AdminShell'
import { notify } from '../components/Toaster'
import { ProfilePanel } from '../components/ProfilePanel'
import { HistoryPanel } from '../components/HistoryPanel'
import { CvPanel } from '../components/CvPanel'
import ImageUpload from '../components/ImageUpload'

function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

function normalizeSlug(input: string) {
  return input
    .trim()
    .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
}

const emptyProject: Project = {
  id: 0,
  slug: '',
  title: '',
  year: new Date().getFullYear().toString(),
  link: '',
  tags: [],
  shortDescription: '',
  fullDescription: '',
}

export default function AdminPage({ onLogout }: { onLogout?: () => void }) {
  const navigate = useNavigate()
  const [formTab, setFormTab] = useState<'infos' | 'stack' | 'architecture'>('infos')
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<AdminTab>('home')

  const {
    projects,
    upsertProject,
    deleteProject,
    resetToDefault,
    importProjects,
    exportProjects,
    loadFromServer,
    saveToServer,
  } = useProjects()

  const [editingSlug, setEditingSlug] = useState<string | null>(null)
  const editingProject = useMemo(() => {
    if (!editingSlug) return null
    return projects.find((p) => p.slug === editingSlug) ?? null
  }, [editingSlug, projects])

  const [draft, setDraft] = useState<Project>(emptyProject)
  const baseline = useRef(JSON.stringify(emptyProject))
  const confirmDiscard = () =>
    JSON.stringify(draft) === baseline.current || window.confirm('Abandonner les modifications non enregistrées ?')

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (JSON.stringify(draft) !== baseline.current) e.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [draft])

  const [showEnglishFields, setShowEnglishFields] = useState(false)

  // L’authentification passe par le cookie de session (voir api/auth.ts)
  const adminToken = 'session'
  const [autoPublish, setAutoPublish] = useState(false)
  const [projectsDirty, setProjectsDirty] = useState(() => localStorage.getItem('admin:dirty:projects') === '1')
  const [publishState, setPublishState] = useState<
    | { status: 'idle' }
    | { status: 'loading' }
    | { status: 'success' }
    | { status: 'error'; message: string }
  >({ status: 'idle' })

  const {
    links,
    setLinks,
    loadFromServer: loadLinksFromServer,
    saveToServer: saveLinksToServer,
  } = useLinks()

  const {
    content: frameworksContent,
    setContent: setFrameworksContent,
    loadFromServer: loadFrameworksFromServer,
    saveToServer: saveFrameworksToServer,
  } = useFrameworks()

  const [linksState, setLinksState] = useState<
    | { status: 'idle' }
    | { status: 'loading' }
    | { status: 'success' }
    | { status: 'error'; message: string }
  >({ status: 'idle' })

  const [linksDirty, setLinksDirty] = useState(() => localStorage.getItem('admin:dirty:links') === '1')

  const [frameworksState, setFrameworksState] = useState<
    | { status: 'idle' }
    | { status: 'loading' }
    | { status: 'success' }
    | { status: 'error'; message: string }
  >({ status: 'idle' })

  const [frameworksDirty, setFrameworksDirty] = useState(() => localStorage.getItem('admin:dirty:frameworks') === '1')

  const [showFrameworksEnglishFields, setShowFrameworksEnglishFields] = useState(false)

  const updateFrameworks = (patch: Partial<typeof frameworksContent>) => {
    setFrameworksContent({
      ...frameworksContent,
      ...patch,
    })
    setFrameworksDirty(true)
  }

  const startNew = () => {
    setEditingSlug(null)
    const blank = { ...emptyProject, id: Date.now() }
    baseline.current = JSON.stringify(blank)
    setDraft(blank)
  }

  const onLinksAdd = () => {
    const next = {
      id: String(Date.now()),
      label: 'Nouveau lien',
      url: '',
    }
    setLinks([...links, next])
    setLinksDirty(true)
  }

  const onLinksUpdate = (id: string, patch: { label?: string; url?: string }) => {
    setLinks(
      links.map((l) =>
        l.id === id
          ? {
              ...l,
              ...patch,
            }
          : l
      )
    )
    setLinksDirty(true)
  }

  const onLinksDelete = (id: string) => {
    setLinks(links.filter((l) => l.id !== id))
    setLinksDirty(true)
  }

  const onLinksReload = async () => {
    setLinksState({ status: 'loading' })
    try {
      await loadLinksFromServer()
      setLinksState({ status: 'success' })
      setLinksDirty(false)
    } catch (e) {
      setLinksState({
        status: 'error',
        message: e instanceof Error ? e.message : 'load_failed',
      })
    }
  }

  const onFrameworksReload = async () => {
    setFrameworksState({ status: 'loading' })
    try {
      await loadFrameworksFromServer()
      setFrameworksState({ status: 'success' })
      setFrameworksDirty(false)
    } catch (e) {
      setFrameworksState({
        status: 'error',
        message: e instanceof Error ? e.message : 'load_failed',
      })
    }
  }

  const onFrameworksPublish = async () => {
    if (!adminToken.trim()) return
    setFrameworksState({ status: 'loading' })
    try {
      await saveFrameworksToServer(adminToken.trim())
      setFrameworksState({ status: 'success' })
      if (latestFrameworks.current === frameworksContent) setFrameworksDirty(false)
    } catch (e) {
      setFrameworksState({
        status: 'error',
        message: e instanceof Error ? e.message : 'publish_failed',
      })
    }
  }


  const onLinksPublish = async () => {
    if (!adminToken.trim()) return
    setLinksState({ status: 'loading' })
    try {
      await saveLinksToServer(adminToken.trim())
      setLinksState({ status: 'success' })
      if (latestLinks.current === links) setLinksDirty(false)
    } catch (e) {
      setLinksState({
        status: 'error',
        message: e instanceof Error ? e.message : 'publish_failed',
      })
    }
  }

  const startEdit = (slug: string) => {
    const p = projects.find((x) => x.slug === slug)
    if (!p) return
    setEditingSlug(slug)
    baseline.current = JSON.stringify(p); setDraft(p)
  }


  const onSave = () => {
    const slug = normalizeSlug(draft.slug || draft.title)
    if (!slug) { notify('Ajoute un titre ou un slug.'); return false }
    if (projects.some((p) => p.slug === slug && p.slug !== editingSlug)) {
      notify('Ce slug est déjà utilisé par un autre projet.')
      return false
    }

    const normalizedStatus = draft.status?.trim() ? draft.status.trim() : undefined
    const normalizedRepoUrl = draft.repoUrl?.trim() ? draft.repoUrl.trim() : undefined

    const normalizedStack: ProjectTech[] = (draft.stack ?? [])
      .map((tech) => ({
        name: tech.name?.trim() ?? '',
        role: tech.role ?? '',
        roleEn: tech.roleEn ?? '',
        color: tech.color?.trim() || '#64748B',
        description: tech.description ?? '',
        descriptionEn: tech.descriptionEn ?? '',
        how: tech.how ?? '',
        howEn: tech.howEn ?? '',
        importance: tech.importance ?? '',
        importanceEn: tech.importanceEn ?? '',
      }))
      .filter((t) => Boolean(t.name))

    const next: Project = {
      ...draft,
      slug,
      id: draft.id || Date.now(),
      status: normalizedStatus,
      repoUrl: normalizedRepoUrl,
      tags: Array.from(new Set(draft.tags.map((t) => t.trim()).filter(Boolean))),
      stack: normalizedStack.length ? normalizedStack : undefined,
      architecture:
        draft.architecture && (draft.architecture.description || draft.architecture.diagram)
          ? {
              description: draft.architecture.description ?? '',
              descriptionEn: draft.architecture.descriptionEn ?? '',
              diagram: draft.architecture.diagram ?? '',
            }
          : undefined,
    }

    if (editingSlug && editingSlug !== next.slug) {
      importProjects(projects.map((p) => (p.slug === editingSlug ? next : p)))
    } else {
      upsertProject(next)
    }
    baseline.current = JSON.stringify(next)
    setEditingSlug(next.slug)
    setDraft(next)

    setProjectsDirty(true)
    return true; }

  const onSaveAndPreview = () => {
    const slug = normalizeSlug(draft.slug || draft.title)
    if (!slug) return
    if (!onSave()) return
    navigate(`/project/${slug}`)
  }

  const onDelete = () => {
    if (!editingSlug) return
    deleteProject(editingSlug)
    startNew()

    setProjectsDirty(true)
  }

  const onExport = () => {
    downloadJson('projects.json', exportProjects())
  }

  const onImportFile = async (file: File) => {
    const text = await file.text()
    let parsed: Project[]
    try { parsed = JSON.parse(text) } catch { notify('Fichier JSON illisible.', 'error'); return }
    if (!Array.isArray(parsed) || !parsed.every((p) => p?.slug && p?.title && Array.isArray(p.tags))) {
      notify('Ce fichier ne contient pas une liste de projets valide.', 'error')
      return
    }
    importProjects(parsed)
    startNew()

    setProjectsDirty(true)
  }

  const onPublishToVercel = async () => {
    if (!adminToken.trim()) return
    setPublishState({ status: 'loading' })
    try {
      await saveToServer(adminToken.trim())
      setPublishState({ status: 'success' })
      if (latestProjects.current === projects) setProjectsDirty(false)
    } catch (e) {
      setPublishState({
        status: 'error',
        message: e instanceof Error ? e.message : 'publish_failed',
      })
    }
  }

  const onReloadFromVercel = async () => {
    setPublishState({ status: 'loading' })
    try {
      await loadFromServer()
      setPublishState({ status: 'success' })
      setProjectsDirty(false)
    } catch (e) {
      setPublishState({
        status: 'error',
        message: e instanceof Error ? e.message : 'load_failed',
      })
    }
  }

  const latestProjects = useRef(projects)
  const latestLinks = useRef(links)
  const latestFrameworks = useRef(frameworksContent)
  useEffect(() => {
    latestProjects.current = projects
    latestLinks.current = links
    latestFrameworks.current = frameworksContent
  })

  useEffect(() => {
    localStorage.setItem('admin:dirty:projects', projectsDirty ? '1' : '0')
    localStorage.setItem('admin:dirty:links', linksDirty ? '1' : '0')
    localStorage.setItem('admin:dirty:frameworks', frameworksDirty ? '1' : '0')
    if (!projectsDirty && !linksDirty && !frameworksDirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [projectsDirty, linksDirty, frameworksDirty])

  useEffect(() => {
    if (!autoPublish || !projectsDirty) return
    const t = setTimeout(() => void onPublishToVercel(), 1500)
    return () => clearTimeout(t)
  }, [autoPublish, projectsDirty, projects])

  useEffect(() => {
    if (!autoPublish || !linksDirty) return
    const t = setTimeout(() => void onLinksPublish(), 1500)
    return () => clearTimeout(t)
  }, [autoPublish, linksDirty, links])

  useEffect(() => {
    if (!autoPublish || !frameworksDirty) return
    const t = setTimeout(() => void onFrameworksPublish(), 1500)
    return () => clearTimeout(t)
  }, [autoPublish, frameworksDirty, frameworksContent])

  useEffect(() => {
    if (publishState.status === 'error') notify('Projets : ' + publishState.message, 'error')
    if (publishState.status === 'success') notify('Projets : opération réussie.', 'success')
  }, [publishState])
  useEffect(() => {
    if (linksState.status === 'error') notify('Liens : ' + linksState.message, 'error')
    if (linksState.status === 'success') notify('Liens : opération réussie.', 'success')
  }, [linksState])
  useEffect(() => {
    if (frameworksState.status === 'error') notify('Frameworks : ' + frameworksState.message, 'error')
    if (frameworksState.status === 'success') notify('Frameworks : opération réussie.', 'success')
  }, [frameworksState])

  return (
    <AdminShell tab={tab} onTab={setTab} onLogout={onLogout} onPublish={() => { if (projectsDirty) void onPublishToVercel(); if (linksDirty) void onLinksPublish(); if (frameworksDirty) void onFrameworksPublish() }} dirty={{ projects: projectsDirty, links: linksDirty, frameworks: frameworksDirty }}>
        {tab === 'home' && (
          <AdminOverview projects={projects} linksCount={links.length} onTab={setTab}
            onOpen={(slug) => { if (confirmDiscard()) startEdit(slug); setTab('projects') }}
            onNew={() => { if (confirmDiscard()) startNew(); setTab('projects') }} />
        )}
        {tab === 'home' && <ProfilePanel />}
        {tab === 'home' && <CvPanel />}
        {tab === 'home' && <HistoryPanel />}
        <div className={tab === 'projects' ? 'flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8' : 'hidden'}>
          <div>
            <h1 className="font-display font-bold text-3xl md:text-4xl text-[#101826] tracking-tight">Mes projets</h1>
            <p className="text-sm text-slate-500 mt-2">
              Ajoute / modifie tes projets (stockés dans ton navigateur)
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 w-full md:w-auto">
            <Link
              to="/"
              className="text-sm text-slate-500 hover:text-slate-800 transition-colors font-mono"
            >
              ← Retour
            </Link>
            <button
              onClick={() => { if (!projectsDirty || window.confirm('Remplacer les modifications non publiées ?')) void onReloadFromVercel() }}
              className="text-sm font-medium border border-slate-800 px-4 py-2 rounded-full hover:bg-slate-800 hover:text-white transition-colors w-full sm:w-auto"
              type="button"
            >
              Recharger Vercel
            </button>
            <button
              onClick={onExport}
              className="text-sm font-medium border border-slate-800 px-4 py-2 rounded-full hover:bg-slate-800 hover:text-white transition-colors w-full sm:w-auto"
              type="button"
            >
              Export JSON
            </button>
            <label className="text-sm font-medium border border-slate-800 px-4 py-2 rounded-full hover:bg-slate-800 hover:text-white transition-colors cursor-pointer w-full sm:w-auto text-center">
              Import JSON
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) void onImportFile(f)
                  e.currentTarget.value = ''
                }}
              />
            </label>
          </div>
        </div>

        <div className={tab === 'projects' ? 'mb-6 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm' : 'hidden'}>
          <div className="flex flex-col md:flex-row md:items-end gap-4 justify-between">
            <div className="flex-1">
              <div className="text-sm font-semibold text-slate-500 mb-2">Publication Vercel (KV)</div>
              <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-2">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <input
                    type="checkbox"
                    checked={autoPublish}
                    onChange={(e) => setAutoPublish(e.target.checked)}
                    className="accent-slate-800"
                  />
                  Auto-publier
                </label>
                {projectsDirty && (
                  <span className="text-xs font-medium text-amber-700">Modifs non publiées</span>
                )}
              </div>
              <div className="text-xs text-slate-500 mt-2">
                La publication utilise ta session admin (8 h).
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
              <button
                type="button"
                onClick={() => void onPublishToVercel()}
                className="text-sm font-medium bg-[#ff7a4d] text-[#101826] px-5 py-2.5 rounded-full hover:bg-[#ff9470] transition-colors w-full sm:w-auto"
              >
                Publier sur Vercel
              </button>
              {publishState.status === 'loading' && (
                <span className="text-xs font-medium text-slate-500">…</span>
              )}
              {publishState.status === 'success' && (
                <span className="text-xs font-medium text-green-600">Fait</span>
              )}
              {publishState.status === 'error' && (
                <span className="text-xs font-medium text-red-600">{publishState.message}</span>
              )}
            </div>
          </div>
        </div>

        <div className={tab === 'home' ? 'hidden' : tab === 'projects' ? 'grid grid-cols-1 lg:grid-cols-3 gap-6' : 'max-w-3xl mx-auto'}>
          <div className="lg:col-span-1">
            <div className={tab === 'projects' ? 'bg-white border border-slate-200 border-t-4 border-t-[#101826] rounded-2xl p-5 shadow-sm' : 'hidden'}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-slate-500">Projets</h2>
                <button
                  type="button"
                  onClick={() => { if (confirmDiscard()) startNew() }}
                  className="text-sm font-medium text-[#a9502f] hover:underline"
                >
                  + Nouveau
                </button>
              </div>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un projet..." aria-label="Rechercher un projet"
                className="w-full mb-3 px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/20 focus:border-[#a9502f]" />
              <div className="flex flex-col gap-2 max-h-[50vh] lg:max-h-[70vh] overflow-y-auto pr-1">
                {projects.filter((p) => `${p.title} ${p.slug} ${(p.tags ?? []).join(' ')} ${p.status ?? ''}`.toLowerCase().includes(query.trim().toLowerCase())).map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => { if (confirmDiscard()) startEdit(p.slug) }}
                    className={`text-left px-3 py-2 rounded-2xl border transition-colors ${
                      (editingSlug ?? draft.slug) === p.slug
                        ? 'border-[#a9502f]/40 bg-[#f6f3ec]'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-sm font-medium text-slate-800">{p.title}</div>
                    <div className="text-xs text-slate-500 font-mono">{p.slug}</div>
                  </button>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    if (!window.confirm('Remettre les projets par défaut ?')) return; resetToDefault()
                    startNew()
                    setProjectsDirty(true)
                  }}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800"
                >
                  Reset données par défaut
                </button>
              </div>
            </div>

            <div className={tab === 'links' ? 'bg-white border border-slate-200 border-t-4 border-t-[#ff7a4d] rounded-2xl p-6 shadow-sm' : 'hidden'}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-slate-500">Liens</h2>
                <button
                  type="button"
                  onClick={onLinksAdd}
                  className="text-sm font-medium text-[#a9502f] hover:underline"
                >
                  + Ajouter
                </button>
              </div>

              <div className="flex flex-col gap-3">
                {links.map((l) => {
                  const iconKey = detectSocialIconKey(l.url)
                  return (
                    <div key={l.id} className="border border-slate-200 rounded-2xl p-3 bg-slate-50">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-slate-500">
                          {socialIcons[iconKey]}
                          <span className="text-xs font-mono">{iconKey}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => { if (window.confirm('Supprimer ce lien ?')) onLinksDelete(l.id) }}
                          className="text-xs font-medium text-red-600 hover:underline"
                        >
                          Supprimer
                        </button>
                      </div>

                      <div className="mt-3 flex flex-col gap-2">
                        <label className="flex flex-col gap-1">
                          <span className="text-xs font-medium text-slate-500">Label</span>
                          <input
                            value={l.label}
                            onChange={(e) => onLinksUpdate(l.id, { label: e.target.value })}
                            className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="text-xs font-medium text-slate-500">URL</span>
                          <input
                            value={l.url}
                            onChange={(e) => onLinksUpdate(l.id, { url: e.target.value })}
                            className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                            placeholder="https://..."
                          />
                        </label>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => { if (!linksDirty || window.confirm('Remplacer les modifications non publiées ?')) void onLinksReload() }}
                  className="text-sm font-medium border border-slate-800 px-4 py-2 rounded-full hover:bg-slate-800 hover:text-white transition-colors w-full sm:w-auto"
                >
                  Recharger
                </button>
                <button
                  type="button"
                  onClick={() => void onLinksPublish()}
                  className="text-sm font-medium bg-[#ff7a4d] text-[#101826] px-4 py-2 rounded-full hover:bg-[#ff9470] transition-colors w-full sm:w-auto"
                >
                  Publier
                </button>
                {linksState.status === 'loading' && (
                  <span className="text-xs font-medium text-slate-500">…</span>
                )}
                {linksState.status === 'success' && (
                  <span className="text-xs font-medium text-green-600">Fait</span>
                )}
                {linksState.status === 'error' && (
                  <span className="text-xs font-medium text-red-600">{linksState.message}</span>
                )}
                {linksDirty && (
                  <span className="text-xs font-medium text-amber-700">Modifs non publiées</span>
                )}
              </div>
            </div>

            <div className={tab === 'frameworks' ? 'bg-white border border-slate-200 border-t-4 border-t-amber-500 rounded-2xl p-6 shadow-sm' : 'hidden'}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-slate-500">Frameworks</h2>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <input
                    type="checkbox"
                    checked={showFrameworksEnglishFields}
                    onChange={(e) => setShowFrameworksEnglishFields(e.target.checked)}
                    className="accent-slate-800"
                  />
                  Champs EN (optionnel)
                </label>
              </div>

              <div className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-500">Titre (Hero)</span>
                  <input
                    value={frameworksContent.heroTitle}
                    onChange={(e) => updateFrameworks({ heroTitle: e.target.value })}
                    className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                  />
                </label>

                {showFrameworksEnglishFields && (
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-slate-500">Titre (Hero) (EN)</span>
                    <input
                      value={frameworksContent.heroTitleEn ?? ''}
                      onChange={(e) => updateFrameworks({ heroTitleEn: e.target.value })}
                      className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                    />
                  </label>
                )}

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-500">Sous-titre (Hero)</span>
                  <textarea
                    value={frameworksContent.heroSubtitle}
                    onChange={(e) => updateFrameworks({ heroSubtitle: e.target.value })}
                    rows={4}
                    className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                  />
                </label>

                {showFrameworksEnglishFields && (
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-slate-500">Sous-titre (Hero) (EN)</span>
                    <textarea
                      value={frameworksContent.heroSubtitleEn ?? ''}
                      onChange={(e) => updateFrameworks({ heroSubtitleEn: e.target.value })}
                      rows={4}
                      className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                    />
                  </label>
                )}

                <div className="pt-3 border-t border-slate-200" />

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-500">Bloc — Highlights (titre)</span>
                  <input
                    value={frameworksContent.highlightsTitle}
                    onChange={(e) => updateFrameworks({ highlightsTitle: e.target.value })}
                    className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                  />
                </label>

                {showFrameworksEnglishFields && (
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-slate-500">Bloc — Highlights (titre) (EN)</span>
                    <input
                      value={frameworksContent.highlightsTitleEn ?? ''}
                      onChange={(e) => updateFrameworks({ highlightsTitleEn: e.target.value })}
                      className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                    />
                  </label>
                )}

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-500">Bloc — Highlights (texte)</span>
                  <textarea
                    value={frameworksContent.highlightsBody}
                    onChange={(e) => updateFrameworks({ highlightsBody: e.target.value })}
                    rows={4}
                    className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                  />
                </label>

                {showFrameworksEnglishFields && (
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-slate-500">Bloc — Highlights (texte) (EN)</span>
                    <textarea
                      value={frameworksContent.highlightsBodyEn ?? ''}
                      onChange={(e) => updateFrameworks({ highlightsBodyEn: e.target.value })}
                      rows={4}
                      className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                    />
                  </label>
                )}
              </div>

              <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => { if (!frameworksDirty || window.confirm('Remplacer les modifications non publiées ?')) void onFrameworksReload() }}
                  className="text-sm font-medium border border-slate-800 px-4 py-2 rounded-full hover:bg-slate-800 hover:text-white transition-colors w-full sm:w-auto"
                >
                  Recharger
                </button>
                <button
                  type="button"
                  onClick={() => void onFrameworksPublish()}
                  className="text-sm font-medium bg-[#ff7a4d] text-[#101826] px-4 py-2 rounded-full hover:bg-[#ff9470] transition-colors w-full sm:w-auto"
                >
                  Publier
                </button>
                {frameworksState.status === 'loading' && (
                  <span className="text-xs font-medium text-slate-500">…</span>
                )}
                {frameworksState.status === 'success' && (
                  <span className="text-xs font-medium text-green-600">Fait</span>
                )}
                {frameworksState.status === 'error' && (
                  <span className="text-xs font-medium text-red-600">{frameworksState.message}</span>
                )}
                {frameworksDirty && (
                  <span className="text-xs font-medium text-amber-700">Modifs non publiées</span>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-slate-200">
                <Link to="/frameworks" className="text-sm text-[#a9502f] hover:underline">
                  Prévisualiser
                </Link>
              </div>
            </div>
          </div>

          <div className={tab === 'projects' ? 'lg:col-span-2 min-w-0' : 'hidden'}>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="sm:sticky sm:top-[60px] lg:top-[52px] z-[5] bg-white py-3 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3 mb-4">
                <h2 className="text-lg font-medium text-slate-800">
                  {editingProject ? 'Modifier projet' : 'Nouveau projet'}
                </h2>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <input
                      type="checkbox"
                      checked={showEnglishFields}
                      onChange={(e) => setShowEnglishFields(e.target.checked)}
                      className="accent-slate-800"
                    />
                    Champs EN (optionnel)
                  </label>
                  {editingProject && (
                    <button
                      type="button"
                      onClick={() => { if (window.confirm('Supprimer ce projet ?')) onDelete() }}
                      className="text-sm font-medium border border-red-500 text-red-600 px-4 py-2 rounded-full hover:bg-red-50 transition-colors w-full sm:w-auto"
                    >
                      Supprimer
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onSave}
                    className="text-sm font-medium bg-[#101826] text-white px-5 py-2.5 rounded-full hover:bg-[#243447] transition-colors w-full sm:w-auto"
                  >
                    Enregistrer
                  </button>

                  <button
                    type="button"
                    onClick={onSaveAndPreview}
                    className="text-sm font-medium border border-slate-800 px-5 py-2.5 rounded-full hover:bg-slate-800 hover:text-white transition-colors w-full sm:w-auto"
                  >
                    Enregistrer & prévisualiser
                  </button>
                </div>
              </div>

              <div className="flex gap-6 border-b border-slate-200 mb-6 overflow-x-auto">
                {([['infos', 'Informations'], ['stack', `Stack (${draft.stack?.length ?? 0})`], ['architecture', 'Architecture']] as const).map(([id, label]) => (
                  <button key={id} type="button" onClick={() => setFormTab(id)}
                    className={`-mb-px pb-3 border-b-2 text-sm font-medium whitespace-nowrap ${formTab === id ? 'border-[#a9502f] text-[#a9502f]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
                    {label}
                  </button>
                ))}
              </div>

              <div className={formTab === 'infos' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'hidden'}>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-500">Titre</span>
                  <input
                    value={draft.title}
                    onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                    className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                  />
                </label>

                {showEnglishFields && (
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-slate-500">Titre (EN)</span>
                    <input
                      value={draft.titleEn ?? ''}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, titleEn: e.target.value }))
                      }
                      className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                    />
                  </label>
                )}

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-500">Slug</span>
                  <input
                    value={draft.slug}
                    onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value }))}
                    className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                    placeholder="ex: basketblog"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-500">Année</span>
                  <input
                    value={draft.year}
                    onChange={(e) => setDraft((d) => ({ ...d, year: e.target.value }))}
                    className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-500">Statut</span>
                  <input
                    value={draft.status ?? ''}
                    onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value }))}
                    className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                    placeholder="En production / En développement / Maintenance..."
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-500">Lien externe</span>
                  <input
                    value={draft.link}
                    onChange={(e) => setDraft((d) => ({ ...d, link: e.target.value }))}
                    className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                    placeholder="https://..."
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-500">Image (URL ou /projects/nom.png)</span>
                  <input
                    value={draft.image ?? ''}
                    onChange={(e) => setDraft((d) => ({ ...d, image: e.target.value }))}
                    className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/20"
                    placeholder="Vide = capture automatique du site"
                  />
                </label>
                <ImageUpload value={draft.image} onChange={(image) => setDraft((d) => ({ ...d, image }))} />

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-500">Repo Git</span>
                  <input
                    value={draft.repoUrl ?? ''}
                    onChange={(e) => setDraft((d) => ({ ...d, repoUrl: e.target.value }))}
                    className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                    placeholder="https://github.com/..."
                  />
                </label>

                <label className="flex flex-col gap-1 md:col-span-2">
                  <span className="text-xs font-medium text-slate-500">Description courte</span>
                  <textarea
                    value={draft.shortDescription}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, shortDescription: e.target.value }))
                    }
                    rows={2}
                    className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                  />
                </label>

                {showEnglishFields && (
                  <label className="flex flex-col gap-1 md:col-span-2">
                    <span className="text-xs font-medium text-slate-500">Description courte (EN)</span>
                    <textarea
                      value={draft.shortDescriptionEn ?? ''}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, shortDescriptionEn: e.target.value }))
                      }
                      rows={2}
                      className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                    />
                  </label>
                )}

                <label className="flex flex-col gap-1 md:col-span-2">
                  <span className="text-xs font-medium text-slate-500">Description complète</span>
                  <textarea
                    value={draft.fullDescription}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, fullDescription: e.target.value }))
                    }
                    rows={5}
                    className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                  />
                </label>

                {showEnglishFields && (
                  <label className="flex flex-col gap-1 md:col-span-2">
                    <span className="text-xs font-medium text-slate-500">Description complète (EN)</span>
                    <textarea
                      value={draft.fullDescriptionEn ?? ''}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, fullDescriptionEn: e.target.value }))
                      }
                      rows={5}
                      className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                    />
                  </label>
                )}

                <label className="flex flex-col gap-1 md:col-span-2">
                  <span className="text-xs font-medium text-slate-500">Tags (séparés par virgules)</span>
                  <input
                    value={draft.tags.join(', ')}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        tags: e.target.value.split(',').map((t) => t.trimStart()),
                      }))
                    }
                    className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                  />
                </label>
              </div>

              <div className={formTab === 'stack' ? '' : 'hidden'}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-500">Stack (technologies)</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        stack: [
                          ...(d.stack ?? []),
                          {
                            name: '',
                            role: '',
                            roleEn: '',
                            color: '#64748B',
                            description: '',
                            descriptionEn: '',
                            how: '',
                            howEn: '',
                            importance: '',
                            importanceEn: '',
                          },
                        ],
                      }))
                    }
                    className="text-sm font-medium text-[#a9502f] hover:underline"
                  >
                    + Ajouter
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {(draft.stack ?? []).map((tech, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl border border-slate-200 bg-slate-50"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 mb-3">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1">
                          <label className="flex flex-col gap-1">
                            <span className="text-xs font-medium text-slate-500">Nom</span>
                            <input
                              value={tech.name}
                              onChange={(e) =>
                                setDraft((d) => ({
                                  ...d,
                                  stack: (d.stack ?? []).map((t, i) =>
                                    i === idx ? { ...t, name: e.target.value } : t
                                  ),
                                }))
                              }
                              className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                              placeholder="ex: TypeScript"
                            />
                          </label>

                          <label className="flex flex-col gap-1">
                            <span className="text-xs font-medium text-slate-500">Rôle</span>
                            <input
                              value={tech.role}
                              onChange={(e) =>
                                setDraft((d) => ({
                                  ...d,
                                  stack: (d.stack ?? []).map((t, i) =>
                                    i === idx ? { ...t, role: e.target.value } : t
                                  ),
                                }))
                              }
                              className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                              placeholder="Frontend / Backend / DB..."
                            />
                          </label>

                          <label className="flex flex-col gap-1">
                            <span className="text-xs font-medium text-slate-500">Couleur (hex)</span>
                            <input
                              value={tech.color}
                              onChange={(e) =>
                                setDraft((d) => ({
                                  ...d,
                                  stack: (d.stack ?? []).map((t, i) =>
                                    i === idx ? { ...t, color: e.target.value } : t
                                  ),
                                }))
                              }
                              className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30 font-mono"
                              placeholder="#3178C6"
                            />
                          </label>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setDraft((d) => ({
                              ...d,
                              stack: (d.stack ?? []).filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-xs font-medium text-red-600 hover:underline"
                        >
                          Supprimer
                        </button>
                      </div>

                      {showEnglishFields && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                          <label className="flex flex-col gap-1">
                            <span className="text-xs font-medium text-slate-500">Rôle (EN)</span>
                            <input
                              value={tech.roleEn ?? ''}
                              onChange={(e) =>
                                setDraft((d) => ({
                                  ...d,
                                  stack: (d.stack ?? []).map((t, i) =>
                                    i === idx ? { ...t, roleEn: e.target.value } : t
                                  ),
                                }))
                              }
                              className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                            />
                          </label>
                        </div>
                      )}

                      <label className="flex flex-col gap-1 mb-3">
                        <span className="text-xs font-medium text-slate-500">Description</span>
                        <textarea
                          value={tech.description}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              stack: (d.stack ?? []).map((t, i) =>
                                i === idx ? { ...t, description: e.target.value } : t
                              ),
                            }))
                          }
                          rows={2}
                          className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                        />
                      </label>

                      {showEnglishFields && (
                        <label className="flex flex-col gap-1 mb-3">
                          <span className="text-xs font-medium text-slate-500">Description (EN)</span>
                          <textarea
                            value={tech.descriptionEn ?? ''}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                stack: (d.stack ?? []).map((t, i) =>
                                  i === idx ? { ...t, descriptionEn: e.target.value } : t
                                ),
                              }))
                            }
                            rows={2}
                            className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                          />
                        </label>
                      )}

                      <label className="flex flex-col gap-1 mb-3">
                        <span className="text-xs font-medium text-slate-500">Comment ça fonctionne</span>
                        <textarea
                          value={tech.how}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              stack: (d.stack ?? []).map((t, i) =>
                                i === idx ? { ...t, how: e.target.value } : t
                              ),
                            }))
                          }
                          rows={2}
                          className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                        />
                      </label>

                      {showEnglishFields && (
                        <label className="flex flex-col gap-1">
                          <span className="text-xs font-medium text-slate-500">Comment ça fonctionne (EN)</span>
                          <textarea
                            value={tech.howEn ?? ''}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                stack: (d.stack ?? []).map((t, i) =>
                                  i === idx ? { ...t, howEn: e.target.value } : t
                                ),
                              }))
                            }
                            rows={2}
                            className="px-3 py-2 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                          />
                        </label>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className={formTab === 'architecture' ? '' : 'hidden'}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-500">Architecture (Mermaid)</h3>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-slate-500">Texte</span>
                    <textarea
                      value={draft.architecture?.description ?? ''}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          architecture: {
                            description: e.target.value,
                            descriptionEn: d.architecture?.descriptionEn ?? '',
                            diagram: d.architecture?.diagram ?? '',
                          },
                        }))
                      }
                      rows={3}
                      className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                    />
                  </label>

                  {showEnglishFields && (
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-slate-500">Texte (EN)</span>
                      <textarea
                        value={draft.architecture?.descriptionEn ?? ''}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            architecture: {
                              description: d.architecture?.description ?? '',
                              descriptionEn: e.target.value,
                              diagram: d.architecture?.diagram ?? '',
                            },
                          }))
                        }
                        rows={3}
                        className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                      />
                    </label>
                  )}

                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-slate-500">Diagramme</span>
                    <textarea
                      value={draft.architecture?.diagram ?? ''}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          architecture: {
                            description: d.architecture?.description ?? '',
                            descriptionEn: d.architecture?.descriptionEn ?? '',
                            diagram: e.target.value,
                          },
                        }))
                      }
                      rows={10}
                      className="font-mono text-xs px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#a9502f]/30"
                      placeholder={'flowchart TD\n  A-->B'}
                    />
                  </label>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                  <Link
                    to={draft.slug ? `/project/${normalizeSlug(draft.slug)}` : '/'}
                    className="text-sm text-[#a9502f] hover:underline w-full sm:w-auto"
                  >
                    Prévisualiser (détail)
                  </Link>
                  <Link
                    to={
                      draft.slug
                        ? `/project/${normalizeSlug(draft.slug)}/architecture`
                        : '/'
                    }
                    className="text-sm text-[#a9502f] hover:underline w-full sm:w-auto"
                  >
                    Prévisualiser (architecture)
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </AdminShell>
  )
}
