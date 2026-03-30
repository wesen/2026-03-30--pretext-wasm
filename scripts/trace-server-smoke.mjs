import process from 'node:process'

const baseUrl = (process.env.AS_TRACE_BASE_URL ?? 'http://127.0.0.1:3037').replace(/\/$/, '')
const controller = new AbortController()
const timeout = setTimeout(() => controller.abort(), 8_000)
const source = [
  'export function add(a: i32, b: i32): i32 {',
  '  return a + b',
  '}',
].join('\n')

async function expectOkJson(path, init) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      accept: 'application/json',
      ...(init?.headers ?? {}),
    },
    signal: controller.signal,
  })
  if (!response.ok) throw new Error(`${path} returned HTTP ${response.status}`)
  return response.json()
}

try {
  const health = await expectOkJson('/health')
  if (health?.ok !== true) throw new Error('/health did not return { ok: true }')

  const trace = await expectOkJson('/api/assemblyscript-trace', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ source }),
  })

  if (trace?.ok !== true) throw new Error('trace request did not succeed')
  if (!Array.isArray(trace.exports) || trace.exports.length === 0) {
    throw new Error('trace response did not include exports')
  }

  console.log(`Trace server smoke test passed for ${baseUrl}`)
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
} finally {
  clearTimeout(timeout)
}
