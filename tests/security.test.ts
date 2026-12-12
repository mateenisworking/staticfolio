import { describe, expect, it } from 'vitest'
import crypto from 'node:crypto'
import { decryptSecret, encryptSecret, pkcePair } from '../server/crypto'
import { verifyWebhookSignature } from '../server/billing'
import { buildAuthorizationUrl, projectNameFor } from '../server/cloudflare'
import { createZip } from '../server/zip'
import { signValue, verifySigned } from '../server/env'

describe('token encryption', () => {
  it('round-trips and fails on tampering', () => {
    const secret = 'cf-token-value'
    const encrypted = encryptSecret(secret)
    expect(encrypted).not.toContain(secret)
    expect(decryptSecret(encrypted)).toBe(secret)
    const tampered = encrypted.slice(0, -4) + 'AAAA'
    expect(decryptSecret(tampered)).toBe('')
    expect(decryptSecret('')).toBe('')
  })

  it('produces an S256 PKCE challenge', () => {
    const { verifier, challenge } = pkcePair()
    const expected = crypto.createHash('sha256').update(verifier).digest('base64url')
    expect(challenge).toBe(expected)
  })

  it('signs and verifies cookies', () => {
    const signature = signValue('abc')
    expect(verifySigned('abc', signature)).toBe(true)
    expect(verifySigned('abd', signature)).toBe(false)
  })
})

describe('Cloudflare OAuth', () => {
  it('builds an authorization URL with state and PKCE', () => {
    const url = buildAuthorizationUrl('state-123', 'challenge-456')
    expect(url.startsWith('https://dash.cloudflare.com/oauth2/auth?')).toBe(true)
    expect(url).toContain('response_type=code')
    expect(url).toContain('state=state-123')
    expect(url).toContain('code_challenge=challenge-456')
    expect(url).toContain('code_challenge_method=S256')
    expect(decodeURIComponent(url)).toContain('/api/auth/cloudflare/callback')
  })

  it('derives a stable, unique Pages project name', () => {
    const row = { id: 'abcd1234-0000-4000-8000-000000000000', name: 'Mara Voss', cf_project_name: null } as never
    expect(projectNameFor(row)).toBe('mara-voss-abcd1234')
    const existing = { ...row, cf_project_name: 'custom-name' } as never
    expect(projectNameFor(existing)).toBe('custom-name')
  })
})

describe('Stripe webhook signatures', () => {
  it('accepts a valid signature and rejects a bad one', () => {
    const secret = 'whsec_test'
    const payload = JSON.stringify({ id: 'evt_1', type: 'customer.subscription.updated' })
    const timestamp = Math.floor(Date.now() / 1000)
    const signature = crypto.createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex')
    expect(verifyWebhookSignature(payload, `t=${timestamp},v1=${signature}`, secret)).toBe(true)
    expect(verifyWebhookSignature(payload, `t=${timestamp},v1=deadbeef`, secret)).toBe(false)
    expect(verifyWebhookSignature(payload, undefined, secret)).toBe(false)
  })
})

describe('zip export', () => {
  it('writes a readable zip with the expected entries', () => {
    const zip = createZip([
      { path: 'index.html', content: '<html></html>' },
      { path: 'robots.txt', content: 'User-agent: *' },
    ])
    expect(zip.subarray(0, 4).toString('hex')).toBe('504b0304')
    const text = zip.toString('latin1')
    expect(text).toContain('index.html')
    expect(text).toContain('robots.txt')
    expect(text).toContain('PK\u0005\u0006')
  })
})
