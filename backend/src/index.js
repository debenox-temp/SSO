import { config, assertProductionConfig } from './config.js'
import { createStore } from './store.js'
import { createApp } from './app.js'

const problems = assertProductionConfig()
if (problems.length) {
  console.error(`Invalid configuration:\n - ${problems.join('\n - ')}`)
  process.exit(1)
}

const store = await createStore()
const app = createApp(store)
const server = app.listen(config.port, '0.0.0.0', () => {
  console.log(`Mosaic API listening on :${config.port} (storage: ${config.databaseUrl ? 'postgres' : 'file'})`)
})

let shuttingDown = false
const shutdown = (signal) => {
  if (shuttingDown) return
  shuttingDown = true
  console.log(`Received ${signal}, shutting down gracefully…`)
  const force = setTimeout(() => { console.error('Graceful shutdown timed out, forcing exit'); process.exit(1) }, 10000)
  force.unref()
  server.close(() => {
    Promise.resolve(store.close?.()).catch(() => {}).finally(() => process.exit(0))
  })
}
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
