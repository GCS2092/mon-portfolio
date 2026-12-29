import { createHmac, createHash, timingSafeEqual } from 'node:crypto'
import type { VercelRequest, VercelResponse } from '@vercel/node'

const SESSION_SECONDS = 8 * 60 * 60

// Comparaison à temps constant
export function safeEqual(a: string, b: string) {
  const h = (s: string) => createHash('sha256').update(s).digest()
  return timingSafeEqual(h(a), h(b))
}

function base32Decode(input: string) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits = ''
  for (const c of input.toUpperCase().replace(/[^A-Z2-7]/g, '')) {
    bits += alphabet.indexOf(c).toString(2).padStart(5, '0')
  }
  const bytes = bits.match(/.{8}/g) ?? []
  return Buffer.from(bytes.map((b) => parseInt(b, 2)))
}

// Code TOTP (RFC 6238) : SHA-1, 6 chiffres, 30 secondes
export function totp(secret: string, step: number) {
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(step))
  const hmac = createHmac('sha1', base32Decode(secret)).update(counter).digest()
  const offset = hmac[hmac.length - 1] & 0x0f
  const value = (hmac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000
  return String(value).padStart(6, '0')
}

// Renvoie la période correspondant au code (tolérance de 30 s), sinon null
export function matchTotp(secret: string, code: string, now = Date.now()) {
  const current = Math.floor(now / 30_000)
  for (const step of [current - 1, current, current + 1]) {
    if (safeEqual(totp(secret, step), code)) return step
  }
  return null
}

function sign(data: string) {
  return createHmac('sha256', process.env.SESSION_SECRET!).update(data).digest('hex')
}

export function sessionCookie(maxAge = SESSION_SECONDS) {
  const expires = String(Date.now() + maxAge * 1000)
  const value = maxAge > 0 ? `${expires}.${sign(expires)}` : ''
  return `admin_session=${value}; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=${maxAge}`
}

export function isAdmin(req: VercelRequest) {
  if (!process.env.SESSION_SECRET) return false
  const match = /(?:^|;\s*)admin_session=(\d+)\.([a-f0-9]{64})/.exec(req.headers.cookie ?? '')
  if (!match) return false
  const [, expires, signature] = match
  return Number(expires) > Date.now() && safeEqual(sign(expires), signature)
}

export function requireAdmin(req: VercelRequest, res: VercelResponse) {
  if (isAdmin(req)) return true
  res.status(401).json({ error: 'unauthorized' })
  return false
}
