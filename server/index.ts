import { createApp } from './app'
import { config, assertRuntimeSecrets } from './env'
import { migrate, waitForDatabase, pool } from './db'

async function main() {
  await waitForDatabase()
  await migrate()
  const app = createApp()
  const server = app.listen(config.port, '0.0.0.0', () => {
    console.log(`[staticfolio] API listening on :${config.port}`)
    for (const warning of assertRuntimeSecrets()) console.warn(`[staticfolio] ${warning}`)
    if (config.devAuth) console.warn('[staticfolio] Preview sign-in is enabled (BASE44_PREVIEW_MODE=1 or DEV_AUTH=1).')
  })

  const shutdown = async (signal: string) => {
    console.log(`[staticfolio] ${signal} received, shutting down`)
    server.close(() => {
      pool.end().finally(() => process.exit(0))
    })
    setTimeout(() => process.exit(1), 8000).unref()
  }
  process.on('SIGTERM', () => void shutdown('SIGTERM'))
  process.on('SIGINT', () => void shutdown('SIGINT'))
}

main().catch((err) => {
  console.error('[staticfolio] failed to start', err)
  process.exit(1)
})
