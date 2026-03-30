import process from 'node:process'

const controller = new AbortController()
const timeout = setTimeout(() => controller.abort(), 3_000)

try {
  const port = process.env.AS_TRACE_PORT ?? process.env.PORT ?? '3037'
  const configuredHost = process.env.AS_TRACE_HOST ?? process.env.HOST ?? '127.0.0.1'
  const host = configuredHost === '0.0.0.0' ? '127.0.0.1' : configuredHost
  const response = await fetch(`http://${host}:${port}/health`, {
    headers: { accept: 'application/json' },
    signal: controller.signal,
  })

  if (!response.ok) {
    console.error(`health check failed with status ${response.status}`)
    process.exit(1)
  }

  const payload = await response.json()
  if (payload?.ok !== true) {
    console.error('health check did not return { ok: true }')
    process.exit(1)
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
} finally {
  clearTimeout(timeout)
}
