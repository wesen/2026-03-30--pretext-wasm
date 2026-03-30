import http from 'node:http'
import { spawn } from 'node:child_process'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import asc from 'assemblyscript/asc'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const pagePath = path.join(rootDir, 'pages', 'demos', 'assemblyscript-trace.html')
const PORT = Number(process.env.AS_TRACE_PORT ?? process.env.PORT ?? 3037)
const HOST = process.env.AS_TRACE_HOST ?? process.env.HOST ?? '127.0.0.1'
const MAX_SOURCE_BYTES = 64 * 1024
const TRACE_TIMEOUT_MS = 8_000
const DEFAULT_SOURCE = [
  'export function add(a: i32, b: i32): i32 {',
  '  return a + b',
  '}',
].join('\n')

function stripAnsi(text) {
  return text.replace(/\u001b\[[0-9;]*m/g, '')
}

function json(res, statusCode, body) {
  const text = JSON.stringify(body)
  res.writeHead(statusCode, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(text),
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type',
  })
  res.end(text)
}

function text(res, statusCode, body, contentType = 'text/plain; charset=utf-8') {
  res.writeHead(statusCode, {
    'content-type': contentType,
    'content-length': Buffer.byteLength(body),
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type',
  })
  res.end(body)
}

function parseTypes(group) {
  const tokens = group.trim().split(/\s+/).filter(Boolean)
  const types = []
  for (const token of tokens) {
    if (/^(i32|i64|f32|f64|v128|externref|funcref|eqref|anyref)$/.test(token)) types.push(token)
  }
  return types
}

function parseWatExports(wat) {
  const symbolToInfo = new Map()
  let functionIndex = 0
  const lines = wat.split(/\r?\n/)

  for (const line of lines) {
    const importMatch = line.match(/^\s*\(import\b.*\(func\s+(\$[^\s)]+)(.*)$/)
    if (importMatch) {
      const [, symbol, rest] = importMatch
      const params = []
      const results = []
      for (const match of rest.matchAll(/\(param\s+([^)]*)\)/g)) params.push(...parseTypes(match[1]))
      for (const match of rest.matchAll(/\(result\s+([^)]*)\)/g)) results.push(...parseTypes(match[1]))
      symbolToInfo.set(symbol, { symbol, functionIndex, params, results, imported: true })
      functionIndex += 1
      continue
    }
    const funcMatch = line.match(/^\s*\(func\s+(\$[^\s)]+)(.*)$/)
    if (funcMatch) {
      const [, symbol, rest] = funcMatch
      const params = []
      const results = []
      for (const match of rest.matchAll(/\(param\s+([^)]*)\)/g)) params.push(...parseTypes(match[1]))
      for (const match of rest.matchAll(/\(result\s+([^)]*)\)/g)) results.push(...parseTypes(match[1]))
      symbolToInfo.set(symbol, { symbol, functionIndex, params, results, imported: false })
      functionIndex += 1
    }
  }

  const exports = []
  for (const line of lines) {
    const exportMatch = line.match(/^\s*\(export\s+"([^"]+)"\s+\((func|memory|table|global)\s+([^)]*)\)\)/)
    if (!exportMatch) continue
    const [, name, kind, target] = exportMatch
    if (kind === 'func') {
      const symbol = target.trim()
      const info = symbolToInfo.get(symbol)
      exports.push({
        name,
        kind,
        symbol,
        functionIndex: info?.functionIndex ?? null,
        params: info?.params ?? [],
        results: info?.results ?? [],
      })
    } else {
      exports.push({ name, kind, symbol: target.trim(), functionIndex: null, params: [], results: [] })
    }
  }
  return exports
}

function hexDump(buffer, maxBytes = 192) {
  const slice = buffer.subarray(0, maxBytes)
  const lines = []
  for (let offset = 0; offset < slice.length; offset += 16) {
    const row = slice.subarray(offset, Math.min(slice.length, offset + 16))
    const hex = Array.from(row, byte => byte.toString(16).padStart(2, '0')).join(' ')
    lines.push(`${offset.toString(16).padStart(4, '0')}  ${hex}`)
  }
  if (buffer.length > maxBytes) lines.push(`… ${buffer.length - maxBytes} more bytes`)
  return lines.join('\n')
}

async function compileAssemblyScript(source) {
  const files = new Map([['input.ts', source]])
  const written = new Map()
  const stdout = []
  const stderr = []
  const start = performance.now()

  const result = await asc.main([
    'input.ts',
    '-t', 'out.wat',
    '-o', 'out.wasm',
    '--runtime', 'stub',
    '--optimizeLevel', '3',
    '--shrinkLevel', '1',
    '--noAssert',
    '--noExportMemory',
  ], {
    stdout: { write(chunk) { stdout.push(String(chunk)) } },
    stderr: { write(chunk) { stderr.push(String(chunk)) } },
    readFile(name) { return files.get(name) ?? null },
    writeFile(name, contents) { written.set(name, contents) },
    listFiles(dirname) { return Array.from(files.keys()).filter(name => name.startsWith(dirname)) },
  })

  const elapsedMs = performance.now() - start
  const cleanStdout = stripAnsi(stdout.join('')).trim()
  const cleanStderr = stripAnsi(stderr.join('')).trim()

  if (result.error) {
    return {
      ok: false,
      compileMs: elapsedMs,
      stdout: cleanStdout,
      stderr: cleanStderr,
    }
  }

  const wasm = Buffer.from(written.get('out.wasm'))
  const wat = String(written.get('out.wat'))
  const module = new WebAssembly.Module(wasm)

  return {
    ok: true,
    compileMs: elapsedMs,
    stdout: cleanStdout,
    stderr: cleanStderr,
    wasm,
    wat,
    exports: parseWatExports(wat),
    imports: WebAssembly.Module.imports(module),
    binaryExports: WebAssembly.Module.exports(module),
  }
}

function sampleArgumentLiteral(type, index) {
  switch (type) {
    case 'i32': return String(index + 1)
    case 'i64': return `${BigInt(index + 1)}n`
    case 'f32':
    case 'f64': return String(index + 1.25)
    default: return null
  }
}

function buildSampleArguments(params) {
  const literals = []
  for (let index = 0; index < params.length; index++) {
    const literal = sampleArgumentLiteral(params[index], index)
    if (literal === null) return { invocable: false, literals: [] }
    literals.push(literal)
  }
  return { invocable: true, literals }
}

function parseCompileEvents(text) {
  const events = []
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^Compiled function .*#(\d+) using (\w+), took (\d+) ms and (\d+)(?: \/ (\d+) max\/total)? bytes; bodysize (\d+) codesize (\d+)(?: name (.+))?$/)
    if (!match) continue
    events.push({
      functionIndex: Number(match[1]),
      compiler: match[2],
      compileMs: Number(match[3]),
      codeBytes: Number(match[4]),
      totalBytes: match[5] ? Number(match[5]) : null,
      bodySize: Number(match[6]),
      codeSize: Number(match[7]),
      name: match[8] ?? null,
      line,
    })
  }
  return events
}

function parseWasmCodeSections(text) {
  const sections = []
  const blocks = text.split('--- WebAssembly code ---')
  for (const block of blocks.slice(1)) {
    const body = block.split('--- End code ---')[0]
    if (!body) continue
    const lines = body.trim().split(/\r?\n/)
    const meta = {}
    const instructionLines = []
    let inInstructions = false
    for (const line of lines) {
      if (line.startsWith('Instructions')) {
        inInstructions = true
        continue
      }
      if (inInstructions) {
        if (line.trim() === '' || line.startsWith('Source positions:') || line.startsWith('Safepoints') || line.startsWith('RelocInfo')) {
          inInstructions = false
          continue
        }
        instructionLines.push(line)
        continue
      }
      const match = line.match(/^(name|index|kind|compiler):\s+(.*)$/)
      if (match) meta[match[1]] = match[2]
    }
    sections.push({ meta, instructionLines, raw: body.trim() })
  }
  return sections
}

function normalizeInstructions(lines) {
  const parsed = []
  for (const line of lines) {
    const match = line.match(/^0x[0-9a-f]+\s+[0-9a-f]+\s+([0-9a-f ]+)\s+(.*)$/i)
    if (!match) continue
    parsed.push({ bytes: match[1].trim(), asm: match[2] })
  }
  return {
    raw: lines.join('\n'),
    asm: parsed.map(entry => entry.asm).join('\n'),
    bytes: parsed.map(entry => `${entry.bytes.padEnd(20)} ; ${entry.asm}`).join('\n'),
    instructionCount: parsed.length,
  }
}

function spawnWithOutput(command, args, timeoutMs) {
  return new Promise(resolve => {
    const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = ''
    let stderr = ''
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      child.kill('SIGKILL')
    }, timeoutMs)

    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', chunk => { stdout += chunk })
    child.stderr.on('data', chunk => { stderr += chunk })
    child.on('close', code => {
      clearTimeout(timer)
      resolve({ code, stdout, stderr, timedOut })
    })
  })
}

async function traceWithV8(wasmBuffer, selectedExport) {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'assemblyscript-trace-'))
  try {
    const wasmPath = path.join(tmpDir, 'module.wasm')
    const runnerPath = path.join(tmpDir, 'runner.mjs')
    await fs.writeFile(wasmPath, wasmBuffer)

    const sampleArgs = buildSampleArguments(selectedExport.params)
    const runner = `
import fs from 'node:fs'
const bytes = fs.readFileSync(new URL('./module.wasm', import.meta.url))
const module = await WebAssembly.compile(bytes)
const imports = {}
for (const entry of WebAssembly.Module.imports(module)) {
  if (!imports[entry.module]) imports[entry.module] = {}
  if (entry.kind === 'function') imports[entry.module][entry.name] = (...args) => 0
}
const instance = await WebAssembly.instantiate(module, imports)
const fn = instance.exports[${JSON.stringify(selectedExport.name)}]
let resultValue = null
let callError = null
try {
  if (typeof fn === 'function') {
    resultValue = fn(${sampleArgs.literals.join(', ')})
    ${sampleArgs.invocable ? `for (let i = 0; i < 6000; i++) resultValue = fn(${sampleArgs.literals.join(', ')})` : ''}
  }
} catch (error) {
  callError = error instanceof Error ? (error.stack ?? error.message) : String(error)
}
console.log('__TRACE_JSON__' + JSON.stringify({
  exports: Object.keys(instance.exports),
  result: typeof resultValue === 'bigint' ? resultValue.toString() + 'n' : resultValue,
  callError,
}))
`
    await fs.writeFile(runnerPath, runner)

    const run = await spawnWithOutput(process.execPath, [
      '--no-wasm-lazy-compilation',
      '--print-wasm-code',
      `--print-wasm-code-function-index=${selectedExport.functionIndex}`,
      '--trace-wasm-compilation-times',
      '--wasm-sync-tier-up',
      '--wasm-tiering-budget=10',
      '--no-wasm-dynamic-tiering',
      runnerPath,
    ], TRACE_TIMEOUT_MS)

    const combined = stripAnsi(`${run.stdout}\n${run.stderr}`)
    const marker = combined.match(/__TRACE_JSON__(\{.*\})/s)
    const runtime = marker ? JSON.parse(marker[1]) : null
    const cleaned = combined.replace(/__TRACE_JSON__\{.*\}$/s, '').trim()

    const sections = parseWasmCodeSections(cleaned)
    const compileEvents = parseCompileEvents(cleaned)
    const selectedCompileEvents = compileEvents.filter(event => event.functionIndex === selectedExport.functionIndex)
    const wasmSections = sections.filter(section => section.meta.kind === 'wasm function')
    const selectedSections = wasmSections.filter(section => Number(section.meta.index) === selectedExport.functionIndex)
    const liftoffSection = selectedSections.find(section => String(section.meta.compiler).toLowerCase() === 'liftoff')
    const turbofanSection = selectedSections.find(section => String(section.meta.compiler).toLowerCase() === 'turbofan')
    const wrapperSection = sections.find(section => section.raw.includes('JS_TO_WASM_FUNCTION'))

    return {
      ok: run.code === 0 && !run.timedOut,
      timedOut: run.timedOut,
      exitCode: run.code,
      runtime,
      sampleArgs,
      compileEvents: selectedCompileEvents,
      otherCompileEvents: compileEvents.filter(event => event.functionIndex !== selectedExport.functionIndex),
      rawTrace: cleaned,
      disassembly: {
        liftoff: liftoffSection ? { compiler: 'Liftoff', ...normalizeInstructions(liftoffSection.instructionLines) } : null,
        turbofan: turbofanSection ? { compiler: 'TurboFan', ...normalizeInstructions(turbofanSection.instructionLines) } : null,
        wrapper: wrapperSection ? wrapperSection.raw : null,
      },
    }
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true })
  }
}

async function buildTraceResponse(source, requestedExportName) {
  const compiled = await compileAssemblyScript(source)
  if (!compiled.ok) {
    return {
      ok: false,
      stage: 'compile',
      compileMs: compiled.compileMs,
      stdout: compiled.stdout,
      stderr: compiled.stderr,
    }
  }

  const functionExports = compiled.exports.filter(entry => entry.kind === 'func' && entry.functionIndex !== null)
  const selectedExport = functionExports.find(entry => entry.name === requestedExportName)
    ?? functionExports[0]
    ?? null

  if (selectedExport === null) {
    return {
      ok: false,
      stage: 'selection',
      compileMs: compiled.compileMs,
      stdout: compiled.stdout,
      stderr: compiled.stderr,
      exports: compiled.exports,
      message: 'No exported functions were found. Export at least one function to trace it.',
    }
  }

  const trace = await traceWithV8(compiled.wasm, selectedExport)

  return {
    ok: true,
    engine: {
      node: process.version,
      v8: process.versions.v8,
      platform: process.platform,
      arch: process.arch,
    },
    compileMs: compiled.compileMs,
    exports: compiled.exports,
    imports: compiled.imports,
    selectedExport,
    stdout: compiled.stdout,
    stderr: compiled.stderr,
    wat: compiled.wat,
    wasmBytes: compiled.wasm.length,
    wasmHex: hexDump(compiled.wasm),
    trace,
  }
}

function parseRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = ''
    req.setEncoding('utf8')
    req.on('data', chunk => {
      body += chunk
      if (Buffer.byteLength(body) > MAX_SOURCE_BYTES) {
        reject(new Error(`Source is too large. Limit is ${MAX_SOURCE_BYTES} bytes.`))
        req.destroy()
      }
    })
    req.on('end', () => resolve(body))
    req.on('error', reject)
  })
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? `${HOST}:${PORT}`}`)

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'GET,POST,OPTIONS',
        'access-control-allow-headers': 'content-type',
      })
      res.end()
      return
    }

    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/demos/assemblyscript-trace' || url.pathname === '/demos/assemblyscript-trace.html')) {
      const html = await fs.readFile(pagePath, 'utf8')
      text(res, 200, html, 'text/html; charset=utf-8')
      return
    }

    if (req.method === 'GET' && url.pathname === '/health') {
      json(res, 200, {
        ok: true,
        node: process.version,
        v8: process.versions.v8,
        platform: process.platform,
        arch: process.arch,
        defaultSource: DEFAULT_SOURCE,
      })
      return
    }

    if (req.method === 'POST' && url.pathname === '/api/assemblyscript-trace') {
      const bodyText = await parseRequestBody(req)
      const body = bodyText.trim() === '' ? {} : JSON.parse(bodyText)
      const source = typeof body.source === 'string' && body.source.trim().length > 0 ? body.source : DEFAULT_SOURCE
      const exportName = typeof body.exportName === 'string' && body.exportName.trim().length > 0 ? body.exportName : null
      const response = await buildTraceResponse(source, exportName)
      json(res, 200, response)
      return
    }

    json(res, 404, { ok: false, message: 'Not found.' })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    json(res, 500, { ok: false, message })
  }
})

server.listen(PORT, HOST, () => {
  console.log(`AssemblyScript trace server listening on http://${HOST}:${PORT}`)
})
