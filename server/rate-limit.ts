import type { NextFunction, Request, Response } from 'express'

interface Bucket {
  count: number
  resetAt: number
}

const buckets = new Map<string, Bucket>()

/** Small in-process fixed-window limiter for sensitive endpoints. */
export function rateLimit(options: { windowMs: number; max: number; name: string }) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = `${options.name}:${req.user?.id || req.ip || 'unknown'}`
    const now = Date.now()
    const bucket = buckets.get(key)
    if (!bucket || bucket.resetAt < now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs })
      next()
      return
    }
    bucket.count += 1
    if (bucket.count > options.max) {
      const retry = Math.ceil((bucket.resetAt - now) / 1000)
      res.setHeader('Retry-After', String(retry))
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' })
      return
    }
    next()
  }
}

setInterval(() => {
  const now = Date.now()
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt < now) buckets.delete(key)
  }
}, 60_000).unref()
