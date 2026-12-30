import type { VercelRequest, VercelResponse } from '@vercel/node'
import { neon } from '@neondatabase/serverless'
import { requireAdmin } from './_auth.js'

const KV_KEY = 'portfolio:profile:v1'
const FIELDS = ['name', 'titleFr', 'titleEn', 'email', 'location']

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!process.env.DATABASE_URL) {
    res.status(500).json({ error: 'missing_database_url' })
    return
  }
  const sql = neon(process.env.DATABASE_URL)

  if (req.method === 'GET') {
    const rows = (await sql`SELECT value FROM app_kv WHERE key = ${KV_KEY} LIMIT 1`) as { value: unknown }[]
    res.status(200).json({ profile: rows[0]?.value ?? null })
    return
  }

  if (req.method === 'PUT') {
    if (!requireAdmin(req, res)) return
    const body = (req.body ?? {}) as Record<string, unknown>
    const valid = FIELDS.every((f) => {
      const v = body[f]
      return typeof v === 'string' && v.trim().length > 0 && v.length <= 120
    })
    if (!valid) {
      res.status(400).json({ error: 'invalid_profile' })
      return
    }
    const profile = Object.fromEntries(FIELDS.map((f) => [f, String(body[f]).trim()]))
    await sql`INSERT INTO app_kv (key, value, updated_at)
      VALUES (${KV_KEY}, ${JSON.stringify(profile)}::jsonb, now())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`
    res.status(200).json({ ok: true })
    return
  }

  res.setHeader('Allow', 'GET, PUT')
  res.status(405).json({ error: 'method_not_allowed' })
}