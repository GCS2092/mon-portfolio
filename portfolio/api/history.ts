import type { VercelRequest, VercelResponse } from '@vercel/node'
import { neon } from '@neondatabase/serverless'
import { requireAdmin } from './_auth.js'
import { backup } from './_history.js'

const KEYS: Record<string, string> = {
  projects: 'portfolio:projects:v1',
  links: 'portfolio:links:v1',
  frameworks: 'portfolio:frameworks:v1',
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store')
  if (!requireAdmin(req, res)) return

  const type = String((req.method === 'GET' ? req.query.type : req.body?.type) ?? '')
  if (!Object.hasOwn(KEYS, type)) {
    res.status(400).json({ error: 'unknown_type' })
    return
  }
  const key = KEYS[type]
  const prefix = `history:${key}:`
  const sql = neon(process.env.DATABASE_URL!)

  if (req.method === 'GET') {
    const rows = (await sql`SELECT key, CASE WHEN jsonb_typeof(value) = 'array' THEN jsonb_array_length(value) END AS count
      FROM app_kv WHERE starts_with(key, ${prefix}) ORDER BY key DESC`) as { key: string; count: number | null }[]
    res.status(200).json({ versions: rows.map((r) => ({ id: r.key, date: Number(r.key.slice(prefix.length)), count: r.count })) })
    return
  }

  if (req.method === 'POST') {
    const id = String(req.body?.id ?? '')
    const found = id.startsWith(prefix) ? await sql`SELECT value::text AS value FROM app_kv WHERE key = ${id}` : []
    const row = (found as { value: string }[])[0]
    if (!row) {
      res.status(404).json({ error: 'version_not_found' })
      return
    }
    await backup(key, true)
    await sql`INSERT INTO app_kv (key, value, updated_at) VALUES (${key}, ${row.value}::jsonb, now())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`
    res.status(200).json({ ok: true })
    return
  }

  res.setHeader('Allow', 'GET, POST')
  res.status(405).json({ error: 'method_not_allowed' })
}