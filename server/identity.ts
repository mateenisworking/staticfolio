import { config } from './env'

/**
 * Sign-in identity only.
 *
 * Staticfolio no longer asks customers to connect a hosting account: portfolios
 * are published to Staticfolio-managed storage, so this OAuth flow is used
 * solely to identify the person signing in (openid profile email). No account
 * tokens, Pages projects or hosting permissions are requested or stored.
 */

interface TokenResponse {
  access_token: string
  refresh_token?: string
  expires_in?: number
  scope?: string
  token_type?: string
}

export class IdentityError extends Error {
  status: number
  constructor(message: string, status = 401) {
    super(message)
    this.name = 'IdentityError'
    this.status = status
  }
}

export function buildAuthorizationUrl(state: string, challenge: string): string {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: config.identity.clientId,
    redirect_uri: `${config.appUrl}/api/auth/cloudflare/callback`,
    scope: config.identity.scopes,
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  })
  return `${config.identity.authUrl}?${params.toString()}`
}

export async function exchangeCode(code: string, verifier: string): Promise<TokenResponse> {
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: `${config.appUrl}/api/auth/cloudflare/callback`,
    client_id: config.identity.clientId,
    client_secret: config.identity.clientSecret,
    code_verifier: verifier,
  })
  const res = await fetch(config.identity.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body,
  })
  const text = await res.text()
  if (!res.ok) {
    let detail = text.slice(0, 300)
    try {
      const parsed = JSON.parse(text) as { error?: string; error_description?: string }
      detail = parsed.error_description || parsed.error || detail
    } catch {
      /* keep raw */
    }
    throw new IdentityError(`Sign-in failed: ${detail}`, 401)
  }
  return JSON.parse(text) as TokenResponse
}

export async function fetchUserinfo(token: string): Promise<{ sub?: string; email?: string; name?: string }> {
  try {
    const res = await fetch(config.identity.userinfoUrl, { headers: { Authorization: `Bearer ${token}` } })
    if (!res.ok) return {}
    const data = (await res.json()) as Record<string, unknown>
    const source = (data.result as Record<string, unknown>) ?? data
    return {
      sub: typeof source.sub === 'string' ? source.sub : typeof source.id === 'string' ? source.id : undefined,
      email: typeof source.email === 'string' ? source.email : undefined,
      name: typeof source.name === 'string' ? source.name : undefined,
    }
  } catch {
    return {}
  }
}
