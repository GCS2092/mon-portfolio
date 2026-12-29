import { neon } from '@neondatabase/serverless'

export async function backup(key: string, force = false) {
  const sql = neon(process.env.DATABASE_URL!)
  const prefix = `history:${key}:`
  const last = (await sql`SELECT key FROM app_kv WHERE starts_with(key, ${prefix}) ORDER BY key DESC LIMIT 1`) as { key: string }[]
  if (!force && last[0] && Date.now() - Number(last[0].key.slice(prefix.length)) < 5 * 60_000) return
  await sql`INSERT INTO app_kv (key, value, updated_at)
    SELECT ${prefix + Date.now()}, value, updated_at FROM app_kv WHERE key = ${key}`
  await sql`DELETE FROM app_kv WHERE key IN (
    SELECT key FROM app_kv WHERE starts_with(key, ${prefix}) ORDER BY key DESC OFFSET 20)`
}