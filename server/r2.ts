import crypto from 'node:crypto'
import { config, storageEndpoint, archiveBucketName } from './env'

/**
 * Minimal S3 client for Cloudflare R2.
 *
 * It implements only what publishing needs (PUT, HEAD, server-side COPY,
 * DELETE, LIST) with AWS Signature Version 4. R2 is S3-compatible, so no SDK
 * or extra dependency is required. Requests go straight to the bucket
 * endpoint; nothing here runs at the edge or in front of visitor traffic.
 */

export class R2Error extends Error {
  status: number
  constructor(message: string, status = 502) {
    super(message)
    this.name = 'R2Error'
    this.status = status
  }
}

export interface PutObjectOptions {
  contentType: string
  cacheControl?: string
  metadata?: Record<string, string>
}

export interface ObjectMeta {
  key: string
  contentLength: number
  contentType: string
  cacheControl: string
  etag: string
}

export interface ObjectStore {
  put(bucket: string, key: string, body: string | Buffer, options: PutObjectOptions): Promise<void>
  head(bucket: string, key: string): Promise<ObjectMeta | null>
  copy(fromBucket: string, fromKey: string, toBucket: string, toKey: string, options: PutObjectOptions): Promise<void>
  delete(bucket: string, key: string): Promise<void>
  list(bucket: string, prefix: string): Promise<string[]>
}

const encode = (value: string): string =>
  encodeURIComponent(value).replace(/[!'()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)

const sha256Hex = (data: string | Buffer): string => crypto.createHash('sha256').update(data).digest('hex')

const hmac = (key: Buffer | string, data: string): Buffer => crypto.createHmac('sha256', key).update(data).digest()

export function canonicalPath(bucket: string, key: string): string {
  return `/${encode(bucket)}/${key.split('/').map(encode).join('/')}`
}

function canonicalQuery(query: Record<string, string>): string {
  return Object.keys(query)
    .sort()
    .map((name) => `${encode(name)}=${encode(query[name] ?? '')}`)
    .join('&')
}

function signRequest(
  method: string,
  path: string,
  query: string,
  inputHeaders: Record<string, string>,
  payloadHash: string,
): { amzDate: string; authorization: string } {
  const now = new Date()
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '')
  const dateStamp = amzDate.slice(0, 8)
  const headers: Record<string, string> = {}
  for (const [name, value] of Object.entries(inputHeaders)) headers[name.toLowerCase()] = String(value).trim()
  headers['x-amz-content-sha256'] = payloadHash
  headers['x-amz-date'] = amzDate
  const names = Object.keys(headers).sort()
  const canonicalHeaders = names.map((name) => `${name}:${headers[name]}\n`).join('')
  const signedHeaders = names.join(';')
  const canonicalRequest = [method, path, query, canonicalHeaders, signedHeaders, payloadHash].join('\n')
  const scope = `${dateStamp}/${config.storage.region}/s3/aws4_request`
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, sha256Hex(canonicalRequest)].join('\n')
  const signingKey = hmac(hmac(hmac(hmac(`AWS4${config.storage.secretAccessKey}`, dateStamp), config.storage.region), 's3'), 'aws4_request')
  const signature = crypto.createHmac('sha256', signingKey).update(stringToSign).digest('hex')
  const authorization = `AWS4-HMAC-SHA256 Credential=${config.storage.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`
  return { amzDate, authorization }
}

interface RequestOptions {
  query?: Record<string, string>
  headers?: Record<string, string>
  body?: string | Buffer
  contentType?: string
  cacheControl?: string
  metadata?: Record<string, string>
}

async function send(method: string, bucket: string, key: string, options: RequestOptions = {}): Promise<Response> {
  const endpoint = storageEndpoint()
  if (!endpoint) throw new R2Error('Object storage is not configured.', 503)
  const path = canonicalPath(bucket, key)
  const query = canonicalQuery(options.query || {})
  const payload = options.body ?? Buffer.alloc(0)
  const payloadHash = sha256Hex(payload)
  const headers: Record<string, string> = { host: new URL(endpoint).host, ...(options.headers || {}) }
  if (options.contentType) headers['content-type'] = options.contentType
  if (options.cacheControl) headers['cache-control'] = options.cacheControl
  for (const [name, value] of Object.entries(options.metadata || {})) {
    headers[`x-amz-meta-${name.toLowerCase()}`] = value
  }
  const { amzDate, authorization } = signRequest(method, path, query, headers, payloadHash)
  const sent: Record<string, string> = {}
  for (const [name, value] of Object.entries(headers)) {
    if (name !== 'host') sent[name] = value
  }
  sent['x-amz-content-sha256'] = payloadHash
  sent['x-amz-date'] = amzDate
  sent['authorization'] = authorization
  const url = `${endpoint}${path}${query ? `?${query}` : ''}`
  return fetch(url, {
    method,
    headers: sent,
    body: method === 'GET' || method === 'HEAD' ? undefined : payload,
  })
}

async function ensureOk(response: Response, action: string): Promise<void> {
  if (response.ok) return
  const text = await response.text().catch(() => '')
  throw new R2Error(`${action} failed (${response.status})${text ? `: ${text.slice(0, 200)}` : ''}`, 502)
}

function xmlDecode(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
}

export class R2ObjectStore implements ObjectStore {
  async put(bucket: string, key: string, body: string | Buffer, options: PutObjectOptions): Promise<void> {
    const response = await send('PUT', bucket, key, {
      body,
      contentType: options.contentType,
      cacheControl: options.cacheControl,
      metadata: options.metadata,
    })
    await ensureOk(response, `Upload of ${key}`)
  }

  async head(bucket: string, key: string): Promise<ObjectMeta | null> {
    const response = await send('HEAD', bucket, key)
    if (response.status === 404) return null
    await ensureOk(response, `Lookup of ${key}`)
    return {
      key,
      contentLength: Number(response.headers.get('content-length') || 0),
      contentType: response.headers.get('content-type') || '',
      cacheControl: response.headers.get('cache-control') || '',
      etag: response.headers.get('etag') || '',
    }
  }

  async copy(fromBucket: string, fromKey: string, toBucket: string, toKey: string, options: PutObjectOptions): Promise<void> {
    const response = await send('PUT', toBucket, toKey, {
      headers: {
        'x-amz-copy-source': canonicalPath(fromBucket, fromKey),
        'x-amz-metadata-directive': 'REPLACE',
      },
      contentType: options.contentType,
      cacheControl: options.cacheControl,
      metadata: options.metadata,
    })
    if (response.ok) {
      // S3-compatible services can return 200 with an error document.
      const text = await response.text().catch(() => '')
      if (text.includes('<Error>')) throw new R2Error(`Copy to ${toKey} failed: ${text.slice(0, 200)}`, 502)
      return
    }
    await ensureOk(response, `Copy to ${toKey}`)
  }

  async delete(bucket: string, key: string): Promise<void> {
    const response = await send('DELETE', bucket, key)
    if (response.status === 404) return
    await ensureOk(response, `Delete of ${key}`)
  }

  async list(bucket: string, prefix: string): Promise<string[]> {
    const keys: string[] = []
    let token = ''
    do {
      const query: Record<string, string> = { 'list-type': '2', prefix }
      if (token) query['continuation-token'] = token
      const response = await send('GET', bucket, '', { query })
      await ensureOk(response, `Listing of ${prefix}`)
      const text = await response.text()
      for (const match of text.matchAll(/<Key>([^<]*)<\/Key>/g)) keys.push(xmlDecode(match[1]))
      const next = text.match(/<NextContinuationToken>([^<]*)<\/NextContinuationToken>/)
      token = text.includes('<IsTruncated>true</IsTruncated>') && next ? xmlDecode(next[1]) : ''
    } while (token)
    return keys
  }
}

let store: R2ObjectStore | null = null

export function getObjectStore(): R2ObjectStore {
  if (!store) store = new R2ObjectStore()
  return store
}

export function publicBucket(): string {
  return config.storage.publicBucket
}

export function archiveBucket(): string {
  return archiveBucketName()
}
