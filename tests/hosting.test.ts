import { describe, expect, it } from 'vitest'
import { createDocument } from '../shared/portfolio/document'
import { renderSite } from '../shared/portfolio/site'
import { assertSafeObjectKey, executePublish, mapPublicObjects, resolveNamespace, validateSite } from '../server/hosting'
import type { ObjectMeta, ObjectStore, PutObjectOptions } from '../server/r2'
import { RESERVED_USERNAMES, validateUsername } from '../server/username'
import type { SiteBuild } from '../shared/portfolio/site'

class MemoryStore implements ObjectStore {
  objects = new Map<string, { body: Buffer; contentType: string; cacheControl: string }>()
  copies = 0
  failCopyOnceAt = -1

  private id(bucket: string, key: string): string {
    return `${bucket}/${key}`
  }

  async put(bucket: string, key: string, body: string | Buffer, options: PutObjectOptions): Promise<void> {
    this.objects.set(this.id(bucket, key), {
      body: Buffer.from(body),
      contentType: options.contentType,
      cacheControl: options.cacheControl || '',
    })
  }

  async head(bucket: string, key: string): Promise<ObjectMeta | null> {
    const object = this.objects.get(this.id(bucket, key))
    if (!object) return null
    return {
      key,
      contentLength: object.body.length,
      contentType: object.contentType,
      cacheControl: object.cacheControl,
      etag: '',
    }
  }

  async copy(fromBucket: string, fromKey: string, toBucket: string, toKey: string, options: PutObjectOptions): Promise<void> {
    const index = this.copies
    this.copies += 1
    if (index === this.failCopyOnceAt) {
      this.failCopyOnceAt = -1
      throw new Error('simulated copy failure')
    }
    const source = this.objects.get(this.id(fromBucket, fromKey))
    if (!source) throw new Error(`missing source ${fromKey}`)
    this.objects.set(this.id(toBucket, toKey), {
      body: source.body,
      contentType: options.contentType,
      cacheControl: options.cacheControl || '',
    })
  }

  async delete(bucket: string, key: string): Promise<void> {
    this.objects.delete(this.id(bucket, key))
  }

  async list(bucket: string, prefix: string): Promise<string[]> {
    const start = `${bucket}/${prefix}`
    return [...this.objects.keys()].filter((key) => key.startsWith(start)).map((key) => key.slice(bucket.length + 1))
  }
}

function buildWith(home: string): SiteBuild {
  const html = `<!DOCTYPE html><html><head><title>Site</title></head><body><main><div data-section="hero">${home}</div></main></body></html>`
  return { pages: [{ path: '', html }], assets: [], aux: [], title: 'Site', bytes: html.length, fileCount: 2 }
}

describe('published site generation', () => {
  const build = renderSite(createDocument('atelier'), {
    publicBaseUrl: 'https://portfolio.example.com',
    namespace: 'johndoe',
    branding: true,
  })

  it('renders a homepage and nested section pages', () => {
    expect(build.pages[0].path).toBe('')
    const paths = build.pages.map((page) => page.path)
    expect(paths).toEqual(expect.arrayContaining(['', 'projects', 'about', 'contact']))
    const about = build.pages.find((page) => page.path === 'about')!
    expect(about.html).toContain('data-page="about"')
    expect(about.html).toContain('data-section="about"')
    expect(about.html).toContain('href="/johndoe/projects"')
    expect(about.html).toContain('<link rel="canonical" href="https://portfolio.example.com/johndoe/about"/>')
  })

  it('extracts versioned CSS, JavaScript and favicon assets', () => {
    const paths = build.assets.map((asset) => asset.path)
    expect(paths.some((path) => /^assets\/site-[0-9a-f]+\.css$/.test(path))).toBe(true)
    expect(paths.some((path) => /^assets\/site-[0-9a-f]+\.js$/.test(path))).toBe(true)
    expect(paths.some((path) => /^assets\/favicon-[0-9a-f]+\.svg$/.test(path))).toBe(true)
    for (const asset of build.assets) expect(asset.cacheControl).toContain('immutable')

    const css = build.assets.find((asset) => asset.contentType.startsWith('text/css'))!
    expect(build.pages[0].html).toContain(`href="/johndoe/${css.path}"`)
    expect(build.pages[0].html).not.toContain('<style>:root')
  })

  it('keeps every link inside the portfolio namespace and out of the app', () => {
    for (const page of build.pages) {
      expect(page.html).not.toContain('/api/')
      expect(page.html).not.toContain('pages.dev')
      expect(page.html).not.toContain('_headers')
    }
    expect(build.aux.find((file) => file.path === 'sitemap.xml')?.content).toContain(
      'https://portfolio.example.com/johndoe/about',
    )
  })

  it('maps the public URL path directly to the R2 object key', () => {
    const objects = mapPublicObjects(build, 'johndoe')
    const keys = objects.map((object) => object.key)
    expect(keys).toEqual(expect.arrayContaining(['johndoe', 'johndoe/', 'johndoe/about', 'johndoe/contact']))
    expect(keys.some((key) => key.startsWith('johndoe/assets/'))).toBe(true)
    const home = objects.find((object) => object.key === 'johndoe')!
    expect(home.file.contentType).toBe('text/html; charset=utf-8')
    expect(home.file.cacheControl).toContain('max-age=60')
  })

  it('rejects a site that links outside its namespace', () => {
    const broken: SiteBuild = {
      ...build,
      pages: [{ path: '', html: '<!DOCTYPE html><html><head><title>x</title></head><body><div data-section="hero"><a href="/api/secret">x</a></div></body></html>' }],
    }
    expect(() => validateSite(broken, 'johndoe')).toThrow()
  })
})

describe('object keys', () => {
  it('accepts portfolio paths and rejects traversal', () => {
    expect(() => assertSafeObjectKey('johndoe/about')).not.toThrow()
    expect(() => assertSafeObjectKey('johndoe/assets/site-1.css')).not.toThrow()
    expect(() => assertSafeObjectKey('../escape')).toThrow()
    expect(() => assertSafeObjectKey('/absolute')).toThrow()
    expect(() => assertSafeObjectKey('johndoe//double')).toThrow()
    expect(() => assertSafeObjectKey('johndoe/../admin')).toThrow()
  })

  it('resolves the primary portfolio to the username namespace', () => {
    const primary = resolveNamespace({ username: 'johndoe' }, { is_primary: true, public_slug: null })
    expect(primary.base).toBe('johndoe')
    expect(primary.publicUrl.endsWith('/johndoe')).toBe(true)

    const extra = resolveNamespace({ username: 'johndoe' }, { is_primary: false, public_slug: 'studio' })
    expect(extra.base).toBe('johndoe/studio')

    expect(() => resolveNamespace({ username: null }, { is_primary: true, public_slug: null })).toThrow()
  })
})

describe('usernames', () => {
  it('validates and normalizes public addresses', () => {
    expect(validateUsername('JohnDoe').username).toBe('johndoe')
    expect(validateUsername('johndoe').ok).toBe(true)
    expect(validateUsername('john-doe-2').ok).toBe(true)
    expect(validateUsername('ab').ok).toBe(false)
    expect(validateUsername('john_doe').ok).toBe(false)
    expect(validateUsername('john--doe').ok).toBe(false)
    expect(validateUsername('-john').ok).toBe(false)
    expect(validateUsername('api').ok).toBe(false)
    expect(validateUsername('dashboard').ok).toBe(false)
  })

  it('reserves every application route it must not shadow', () => {
    for (const name of ['api', 'auth', 'dashboard', 'editor', 'login', 'settings', 'templates', 'assets', 'static', 'pricing']) {
      expect(RESERVED_USERNAMES.has(name)).toBe(true)
    }
  })
})

describe('publishing pipeline', () => {
  it('uploads a version to the archive, verifies it, then copies it to public keys', async () => {
    const store = new MemoryStore()
    const result = await executePublish({
      store,
      publicBucket: 'public',
      archiveBucket: 'archive',
      base: 'johndoe',
      build: buildWith('VERSION ONE'),
      archivePrefix: 'portfolios/u/p/versions/v1/',
      previous: null,
    })
    expect(result.manifest.length).toBeGreaterThan(0)
    expect(store.objects.has('archive/portfolios/u/p/versions/v1/index.html')).toBe(true)
    const home = store.objects.get('public/johndoe')!
    expect(home.body.toString()).toContain('VERSION ONE')
    expect(home.contentType).toBe('text/html; charset=utf-8')
  })

  it('restores the previous working version when a new upload fails', async () => {
    const store = new MemoryStore()
    const first = await executePublish({
      store,
      publicBucket: 'public',
      archiveBucket: 'archive',
      base: 'johndoe',
      build: buildWith('VERSION ONE'),
      archivePrefix: 'portfolios/u/p/versions/v1/',
      previous: null,
    })
    const previous = {
      deploymentId: 'v1',
      archivePrefix: 'portfolios/u/p/versions/v1/',
      manifest: first.manifest,
    }

    store.copies = 0
    store.failCopyOnceAt = 1
    await expect(
      executePublish({
        store,
        publicBucket: 'public',
        archiveBucket: 'archive',
        base: 'johndoe',
        build: buildWith('VERSION TWO'),
        archivePrefix: 'portfolios/u/p/versions/v2/',
        previous,
      }),
    ).rejects.toThrow()

    expect(store.objects.get('public/johndoe')!.body.toString()).toContain('VERSION ONE')
    expect(store.objects.get('public/johndoe/')!.body.toString()).toContain('VERSION ONE')
  })

  it('leaves no partial public objects when the very first publish fails', async () => {
    const store = new MemoryStore()
    store.failCopyOnceAt = 0
    await expect(
      executePublish({
        store,
        publicBucket: 'public',
        archiveBucket: 'archive',
        base: 'johndoe',
        build: buildWith('VERSION ONE'),
        archivePrefix: 'portfolios/u/p/versions/v1/',
        previous: null,
      }),
    ).rejects.toThrow()
    expect(store.objects.has('public/johndoe')).toBe(false)
    expect(store.objects.has('public/johndoe/')).toBe(false)
  })
})
