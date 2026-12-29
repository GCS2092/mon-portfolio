import type { VercelRequest, VercelResponse } from '@vercel/node'
import { neon } from '@neondatabase/serverless'
import { requireAdmin } from './_auth.js'
import { backup } from './_history.js'

const KV_KEY = 'portfolio:projects:v1'
const sql = neon(process.env.DATABASE_URL!)

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    if (!process.env.DATABASE_URL) {
      res.status(500).json({ error: 'missing_database_url' })
      return
    }

    const rows = await sql`
      SELECT value FROM app_kv WHERE key = ${KV_KEY} LIMIT 1;
    ` as { value: unknown }[]

    const data = rows[0]?.value ?? null
    res.status(200).json({ projects: data })
    return
  }

  if (req.method === 'PUT') {
    if (!process.env.DATABASE_URL) {
      res.status(500).json({ error: 'missing_database_url' })
      return
    }

    if (!requireAdmin(req, res)) return

    const rawBody = req.body as unknown
    let projectsPayload: unknown
    try {
      projectsPayload = typeof rawBody === 'string' ? JSON.parse(rawBody) : rawBody
    } catch {
      res.status(400).json({ error: 'invalid_json_body' })
      return
    }

    if (!Array.isArray(projectsPayload)) {
      res.status(400).json({ error: 'projects_must_be_an_array' })
      return
    }

    const slugs = projectsPayload.map((p) => (typeof p?.slug === 'string' ? p.slug.trim() : ''))
    const titled = projectsPayload.every((p) => typeof p?.title === 'string' && p.title.trim())
    if (!titled || slugs.some((s) => !s) || new Set(slugs).size !== slugs.length) {
      res.status(400).json({ error: 'invalid_projects' })
      return
    }
    const jsonPayload = JSON.stringify(projectsPayload)

    await backup(KV_KEY)
    await sql`
      INSERT INTO app_kv (key, value, updated_at)
      VALUES (${KV_KEY}, ${jsonPayload}::jsonb, now())
      ON CONFLICT (key)
      DO UPDATE SET value = EXCLUDED.value, updated_at = now();
    `

    res.status(200).json({ ok: true })
    return
  }

  res.setHeader('Allow', 'GET, PUT')
  res.status(405).json({ error: 'method_not_allowed' })
}