import type { VercelRequest, VercelResponse } from '@vercel/node'
import { neon } from '@neondatabase/serverless'
import { requireAdmin } from './_auth.js'

const KEY = 'portfolio:cv:v1'
const PREFIX = 'data:application/pdf;base64,'
const sql = neon(process.env.DATABASE_URL!)

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method === 'GET') {
    const rows = await sql`SELECT value FROM app_kv WHERE key = ${KEY} LIMIT 1;` as { value: { data?: string } }[]
    const data = rows[0]?.value?.data
    if (req.query.check) return res.status(200).json({ exists: Boolean(data) })
    if (!data) return res.status(404).json({ error: 'no_cv' })
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', 'attachment; filename="CV-Coeurson-GAMA.pdf"')
    return res.status(200).send(Buffer.from(data.slice(PREFIX.length), 'base64'))
  }

  if (req.method === 'PUT') {
    if (!requireAdmin(req, res)) return
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    const data = body?.data
    if (typeof data !== 'string' || !data.startsWith(PREFIX) || data.length > 4200000) return res.status(400).json({ error: 'invalid_pdf' })
    const json = JSON.stringify({ data })
    await sql`INSERT INTO app_kv (key, value, updated_at) VALUES (${KEY}, ${json}::jsonb, now())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();`
    return res.status(200).json({ ok: true })
  }

  if (req.method === 'DELETE') {
    if (!requireAdmin(req, res)) return
    await sql`DELETE FROM app_kv WHERE key = ${KEY};`
    return res.status(200).json({ ok: true })
  }

  res.setHeader('Allow', 'GET, PUT, DELETE')
  return res.status(405).json({ error: 'method_not_allowed' })
}