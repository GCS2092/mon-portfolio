import type { VercelRequest, VercelResponse } from '@vercel/node'
import { neon } from '@neondatabase/serverless'
import { createHash } from 'node:crypto'
import { isAdmin, matchTotp, safeEqual, sessionCookie } from './_auth.js'

const MAX_ATTEMPTS = 10 // par tranche de 15 minutes

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method === 'GET') {
    res.status(200).json({ authenticated: isAdmin(req) })
    return
  }

  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', sessionCookie(0))
    res.status(200).json({ ok: true })
    return
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, DELETE')
    res.status(405).json({ error: 'method_not_allowed' })
    return
  }

  const { DATABASE_URL, ADMIN_PASSWORD, TOTP_SECRET, SESSION_SECRET } = process.env
  if (!DATABASE_URL || !ADMIN_PASSWORD || !TOTP_SECRET || !SESSION_SECRET) {
    res.status(500).json({ error: 'missing_auth_config' })
    return
  }
  const sql = neon(DATABASE_URL)
  const ip = String(req.headers['x-real-ip'] ?? req.headers['x-forwarded-for'] ?? 'inconnue').split(',')[0].trim()
  const attemptsKey = `auth:attempts:${createHash('sha256').update(ip).digest('hex').slice(0, 32)}`
  await sql`DELETE FROM app_kv WHERE starts_with(key, 'auth:attempts') AND updated_at < now() - interval '1 day'`

  // Compte la tentative AVANT de vérifier (limite les essais en rafale)
  const rows = (await sql`
    INSERT INTO app_kv (key, value, updated_at)
    VALUES (${attemptsKey}, '{"count":1}'::jsonb, now())
    ON CONFLICT (key) DO UPDATE SET
      value = CASE WHEN app_kv.updated_at < now() - interval '15 minutes'
        THEN '{"count":1}'::jsonb
        ELSE jsonb_build_object('count', (app_kv.value->>'count')::int + 1) END,
      updated_at = CASE WHEN app_kv.updated_at < now() - interval '15 minutes'
        THEN now() ELSE app_kv.updated_at END
    RETURNING (value->>'count')::int AS count;
  `) as { count: number }[]

  if (rows[0].count > MAX_ATTEMPTS) {
    res.status(429).json({ error: 'too_many_attempts' })
    return
  }

  const { password, code } = (req.body ?? {}) as { password?: unknown; code?: unknown }
  const passwordOk = typeof password === 'string' && safeEqual(password, ADMIN_PASSWORD)
  const step = typeof code === 'string' ? matchTotp(TOTP_SECRET, code.trim()) : null

  if (!passwordOk || step === null) {
    res.status(401).json({ error: 'invalid_credentials' })
    return
  }

  // Un même code ne peut servir qu'une fois
  const used = await sql`
    INSERT INTO app_kv (key, value, updated_at)
    VALUES ('auth:last_step', to_jsonb(${step}::bigint), now())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
    WHERE (app_kv.value #>> '{}')::bigint < ${step}::bigint
    RETURNING key;
  `
  if (used.length === 0) {
    res.status(401).json({ error: 'code_already_used' })
    return
  }

  await sql`DELETE FROM app_kv WHERE key = ${attemptsKey};`
  res.setHeader('Set-Cookie', sessionCookie())
  res.status(200).json({ ok: true })
}
