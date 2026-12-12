import crypto from 'node:crypto'
import { secretKeyBytes } from './env'

export function randomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('base64url')
}

export function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex')
}

/** AES-256-GCM encryption for third-party tokens at rest. */
export function encryptSecret(plain: string): string {
  if (!plain) return ''
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', secretKeyBytes(), iv)
  const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return `v1.${iv.toString('base64url')}.${enc.toString('base64url')}.${tag.toString('base64url')}`
}

export function decryptSecret(payload: string | null | undefined): string {
  if (!payload) return ''
  const parts = payload.split('.')
  if (parts.length !== 4 || parts[0] !== 'v1') return ''
  try {
    const iv = Buffer.from(parts[1], 'base64url')
    const data = Buffer.from(parts[2], 'base64url')
    const tag = Buffer.from(parts[3], 'base64url')
    const decipher = crypto.createDecipheriv('aes-256-gcm', secretKeyBytes(), iv)
    decipher.setAuthTag(tag)
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8')
  } catch {
    return ''
  }
}

export function pkcePair(): { verifier: string; challenge: string } {
  const verifier = crypto.randomBytes(32).toString('base64url')
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url')
  return { verifier, challenge }
}

export function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a || '')
  const bufB = Buffer.from(b || '')
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB)
}
