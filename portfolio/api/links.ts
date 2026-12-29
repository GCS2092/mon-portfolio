import type { VercelRequest, VercelResponse } from '@vercel/node'
import { neon } from '@neondatabase/serverless'
import { requireAdmin } from './_auth.js'
import { backup } from './_history.js'

const KV_KEY = 'portfolio:links:v1'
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
    res.status(200).json({ links: data })
    return
  }

  if (req.method === 'PUT') {
    if (!process.env.DATABASE_URL) {
      res.status(500).json({ error: 'missing_database_url' })
      return
    }

    if (!requireAdmin(req, res)) return

    const body = req.body as unknown
    if (!Array.isArray(body) || !body.every((l) => typeof l?.url === 'string' && /^(https?:\/\/|mailto:|tel:)\S+$/i.test(l.url.trim()))) {
      res.status(400).json({ error: 'invalid_links' })
      return
    }

    await backup(KV_KEY)
    await sql`
      INSERT INTO app_kv (key, value, updated_at)
      VALUES (${KV_KEY}, ${JSON.stringify(body)}::jsonb, now())
      ON CONFLICT (key)
      DO UPDATE SET value = EXCLUDED.value, updated_at = now();
    `

    res.status(200).json({ ok: true })
    return
  }

  res.setHeader('Allow', 'GET, PUT')
  res.status(405).json({ error: 'method_not_allowed' })
}