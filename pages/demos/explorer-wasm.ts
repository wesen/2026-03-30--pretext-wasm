import {
  clearCache,
  layout,
  layoutWithLines,
  prepare,
  prepareWithSegments,
  type PreparedText,
  type PreparedTextWithSegments,
} from '../../src/layout.ts'
import { TEXTS } from '../../src/test-data.ts'
import { getPretextWasmLayout, type PretextWasmLayout } from '../../src/wasm-layout.ts'

const FONT = '16px "Helvetica Neue", Helvetica, Arial, sans-serif'
const LINE_HEIGHT = 24
const BENCHMARK_WIDTHS = new Float64Array([220, 320, 420])
const BENCHMARK_TEXT_COUNT = 180
const BENCHMARK_REPEATS = 12

const state: {
  wasm: PretextWasmLayout | null
  runningBenchmark: boolean
  prepared: PreparedTextWithSegments | null
} = {
  wasm: null,
  runningBenchmark: false,
  prepared: null,
}

function $(id: string): HTMLElement {
  const el = document.getElementById(id)
  if (!el) throw new Error(`#${id} not found`)
  return el
}

function $input(id: string): HTMLInputElement {
  return $(id) as HTMLInputElement
}

function $textarea(id: string): HTMLTextAreaElement {
  return $(id) as HTMLTextAreaElement
}

function formatMs(ms: number): string {
  if (ms < 0.01) return '<0.01ms'
  if (ms < 1) return `${ms.toFixed(2)}ms`
  if (ms < 10) return `${ms.toFixed(1)}ms`
  return `${Math.round(ms)}ms`
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)}MB`
}

function renderStats(container: HTMLElement, entries: { label: string; value: string }[]): void {
  container.innerHTML = ''
  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index]!
    const stat = document.createElement('div')
    stat.className = 'stat'
    stat.innerHTML = `<span class="stat-value">${entry.value}</span><span class="stat-label">${entry.label}</span>`
    container.appendChild(stat)
  }
}

function renderPills(container: HTMLElement, pills: { label: string; variant: 'match' | 'warn' | 'error' }[]): void {
  container.innerHTML = ''
  for (let index = 0; index < pills.length; index++) {
    const pill = pills[index]!
    const el = document.createElement('span')
    el.className = `pill pill--${pill.variant}`
    el.textContent = pill.label
    container.appendChild(el)
  }
}

function setPerfBars(
  bars: { id: string; valueId: string; ms: number }[],
): void {
  const maxMs = Math.max(1, ...bars.map(bar => bar.ms))
  for (let index = 0; index < bars.length; index++) {
    const bar = bars[index]!
    ;($(bar.id) as HTMLElement).style.height = `${Math.max(4, (bar.ms / maxMs) * 150)}px`
    ;($(bar.valueId) as HTMLElement).textContent = formatMs(bar.ms)
  }
}

function createHiddenMeasureBlock(): HTMLDivElement {
  const host = document.createElement('div')
  host.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden;pointer-events:none'
  const block = document.createElement('div')
  block.style.cssText = `font:${FONT};line-height:${LINE_HEIGHT}px;overflow-wrap:break-word;word-break:normal;white-space:normal;margin:0;padding:0;border:0`
  host.appendChild(block)
  document.body.appendChild(host)
  return block
}

const hiddenMeasureBlock = createHiddenMeasureBlock()

function measureDom(text: string, width: number): { height: number; lineCount: number } {
  hiddenMeasureBlock.style.width = `${width}px`
  hiddenMeasureBlock.textContent = text
  const height = hiddenMeasureBlock.getBoundingClientRect().height
  const lineCount = height === 0 ? 0 : Math.round(height / LINE_HEIGHT)
  return { height, lineCount }
}

function renderPreview(text: string, width: number): void {
  const preview = $('dom-preview')
  preview.textContent = text
  preview.style.width = `${width}px`
  preview.style.font = FONT
  preview.style.lineHeight = `${LINE_HEIGHT}px`
}

function renderLineList(prepared: PreparedTextWithSegments, width: number): void {
  const list = $('line-list')
  const result = layoutWithLines(prepared, width, LINE_HEIGHT)
  list.innerHTML = ''

  if (result.lines.length === 0) {
    list.innerHTML = '<div class="line-row"><div class="line-text muted">No lines.</div></div>'
    return
  }

  for (let index = 0; index < result.lines.length; index++) {
    const line = result.lines[index]!
    const row = document.createElement('div')
    row.className = 'line-row'
    row.innerHTML = `
      <div class="line-meta">
        <span>line ${index + 1}</span>
        <span>${line.width.toFixed(1)}px</span>
      </div>
      <div class="line-text"></div>
    `
    const textEl = row.querySelector('.line-text') as HTMLDivElement
    textEl.textContent = line.text
    list.appendChild(row)
  }
}

async function updateExplorer(): Promise<void> {
  const wasm = state.wasm
  if (wasm === null) return

  const width = Number($input('explorer-width').value)
  $('explorer-width-val').textContent = `${width}px`

  const text = $textarea('explorer-input').value
  const prepared = prepareWithSegments(text, FONT)
  state.prepared = prepared

  const jsLayout = layout(prepared, width, LINE_HEIGHT)
  const wasmUpload = wasm.upload(prepared)
  const wasmLineCount = wasm.countLines(prepared, width)
  const wasmHeight = wasm.layoutHeight(prepared, width, LINE_HEIGHT)
  const dom = measureDom(text, width)

  renderPreview(text, width)
  renderLineList(prepared, width)
  renderPills($('parity-pills'), [
    {
      label: wasmLineCount === jsLayout.lineCount ? 'JS and wasm line counts match' : 'JS and wasm mismatch',
      variant: wasmLineCount === jsLayout.lineCount ? 'match' : 'error',
    },
    {
      label: dom.lineCount === jsLayout.lineCount ? 'JS and DOM line counts match' : 'JS and DOM differ',
      variant: dom.lineCount === jsLayout.lineCount ? 'match' : 'warn',
    },
    {
      label: `${prepared.segments.length} prepared segments`,
      variant: 'warn',
    },
  ])
  renderStats($('explorer-stats'), [
    { label: 'JS lines', value: String(jsLayout.lineCount) },
    { label: 'wasm lines', value: String(wasmLineCount) },
    { label: 'DOM lines', value: String(dom.lineCount) },
    { label: 'JS height', value: `${jsLayout.height.toFixed(0)}px` },
    { label: 'wasm height', value: `${wasmHeight.toFixed(0)}px` },
    { label: 'DOM height', value: `${dom.height.toFixed(1)}px` },
    { label: 'breakable segs', value: String(wasmUpload.breakableSegmentCount) },
    { label: 'wasm upload', value: formatBytes(wasmUpload.bytesCopied) },
    { label: 'chunks', value: String(wasmUpload.chunkCount) },
  ])
}

function buildBenchmarkTexts(): string[] {
  return TEXTS
    .filter(entry => entry.text.trim().length > 0)
    .slice(0, BENCHMARK_TEXT_COUNT)
    .map(entry => entry.text)
}

function buildHiddenBatchContainer(texts: string[]): { container: HTMLDivElement; single: HTMLDivElement; blocks: HTMLDivElement[] } {
  const container = document.createElement('div')
  container.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden;pointer-events:none'

  const single = document.createElement('div')
  single.style.cssText = `font:${FONT};line-height:${LINE_HEIGHT}px;overflow-wrap:break-word;word-break:normal;white-space:normal;margin:0;padding:0;border:0`
  container.appendChild(single)

  const blocks: HTMLDivElement[] = []
  for (let index = 0; index < texts.length; index++) {
    const block = document.createElement('div')
    block.style.cssText = `font:${FONT};line-height:${LINE_HEIGHT}px;overflow-wrap:break-word;word-break:normal;white-space:normal;margin:0;padding:0;border:0`
    block.textContent = texts[index]!
    container.appendChild(block)
    blocks.push(block)
  }

  document.body.appendChild(container)
  return { container, single, blocks }
}

async function nextFrame(): Promise<void> {
  await new Promise<void>(resolve => {
    requestAnimationFrame(() => {
      resolve()
    })
  })
}

async function runBenchmark(): Promise<void> {
  if (state.runningBenchmark) return
  const wasm = state.wasm
  if (wasm === null) return

  state.runningBenchmark = true
  const button = $('benchmark-run') as HTMLButtonElement
  button.disabled = true
  $('benchmark-status').textContent = 'Running benchmark…'

  await nextFrame()

  const texts = buildBenchmarkTexts()
  const widthValues = Array.from(BENCHMARK_WIDTHS)
  const { container, single, blocks } = buildHiddenBatchContainer(texts)

  let domInterleavedMs = 0
  let domBatchMs = 0
  let prepareMs = 0
  let uploadMs = 0
  let jsLayoutMs = 0
  let wasmLayoutMs = 0
  let uploadBytes = 0
  let jsSink = 0
  let wasmSink = 0

  try {
    const tDomInterleaved = performance.now()
    for (let repeatIndex = 0; repeatIndex < BENCHMARK_REPEATS; repeatIndex++) {
      for (let widthIndex = 0; widthIndex < widthValues.length; widthIndex++) {
        const width = widthValues[widthIndex]!
        single.style.width = `${width}px`
        for (let textIndex = 0; textIndex < texts.length; textIndex++) {
          single.textContent = texts[textIndex]!
          single.getBoundingClientRect()
        }
      }
    }
    domInterleavedMs = performance.now() - tDomInterleaved

    const tDomBatch = performance.now()
    for (let repeatIndex = 0; repeatIndex < BENCHMARK_REPEATS; repeatIndex++) {
      for (let widthIndex = 0; widthIndex < widthValues.length; widthIndex++) {
        const width = widthValues[widthIndex]!
        for (let blockIndex = 0; blockIndex < blocks.length; blockIndex++) {
          blocks[blockIndex]!.style.width = `${width}px`
        }
        for (let blockIndex = 0; blockIndex < blocks.length; blockIndex++) {
          blocks[blockIndex]!.getBoundingClientRect()
        }
      }
    }
    domBatchMs = performance.now() - tDomBatch

    await nextFrame()

    clearCache()
    const tPrepare = performance.now()
    const prepared: PreparedText[] = []
    for (let textIndex = 0; textIndex < texts.length; textIndex++) {
      prepared.push(prepare(texts[textIndex]!, FONT))
    }
    prepareMs = performance.now() - tPrepare

    wasm.reset()
    const tUpload = performance.now()
    for (let preparedIndex = 0; preparedIndex < prepared.length; preparedIndex++) {
      uploadBytes += wasm.upload(prepared[preparedIndex]!).bytesCopied
    }
    uploadMs = performance.now() - tUpload

    const tJsLayout = performance.now()
    for (let repeatIndex = 0; repeatIndex < BENCHMARK_REPEATS; repeatIndex++) {
      for (let widthIndex = 0; widthIndex < widthValues.length; widthIndex++) {
        const width = widthValues[widthIndex]!
        for (let preparedIndex = 0; preparedIndex < prepared.length; preparedIndex++) {
          jsSink += layout(prepared[preparedIndex]!, width, LINE_HEIGHT).lineCount
        }
      }
    }
    jsLayoutMs = performance.now() - tJsLayout

    const tWasmLayout = performance.now()
    wasmSink = wasm.countLinesBatch(prepared, BENCHMARK_WIDTHS, BENCHMARK_REPEATS)
    wasmLayoutMs = performance.now() - tWasmLayout

    setPerfBars([
      { id: 'prep-bar-js', valueId: 'prep-val-js', ms: prepareMs },
      { id: 'prep-bar-wasm', valueId: 'prep-val-wasm', ms: uploadMs },
    ])
    setPerfBars([
      { id: 'layout-bar-dom-interleaved', valueId: 'layout-val-dom-interleaved', ms: domInterleavedMs },
      { id: 'layout-bar-dom-batch', valueId: 'layout-val-dom-batch', ms: domBatchMs },
      { id: 'layout-bar-js', valueId: 'layout-val-js', ms: jsLayoutMs },
      { id: 'layout-bar-wasm', valueId: 'layout-val-wasm', ms: wasmLayoutMs },
    ])

    renderStats($('benchmark-stats'), [
      { label: 'texts', value: String(texts.length) },
      { label: 'widths', value: String(widthValues.length) },
      { label: 'repeats', value: String(BENCHMARK_REPEATS) },
      { label: 'wasm states', value: String(wasm.getPreparedStateCount()) },
      { label: 'uploaded bytes', value: formatBytes(uploadBytes) },
      { label: 'JS line sum', value: String(jsSink) },
      { label: 'wasm line sum', value: String(wasmSink) },
      { label: 'parity', value: jsSink === wasmSink ? 'match' : 'mismatch' },
    ])

    $('benchmark-note').textContent = [
      `Workload: ${texts.length} texts × ${widthValues.length} widths × ${BENCHMARK_REPEATS} repeats.`,
      `prepare() stays in JS. wasm upload is the extra one-time transfer into typed arrays.`,
      `Accumulated line-count parity: ${jsSink === wasmSink ? 'match' : 'mismatch'} (${jsSink} vs ${wasmSink}).`,
    ].join(' ')
    $('benchmark-status').textContent = 'Done.'
  } finally {
    container.remove()
    button.disabled = false
    state.runningBenchmark = false
  }
}

async function boot(): Promise<void> {
  try {
    state.wasm = await getPretextWasmLayout()
    $('wasm-status').textContent = 'Wasm ready'
    $('wasm-status').className = 'pill pill--match'

    const input = $textarea('explorer-input')
    const width = $input('explorer-width')
    input.addEventListener('input', () => {
      void updateExplorer()
    })
    width.addEventListener('input', () => {
      void updateExplorer()
    })
    $('benchmark-run').addEventListener('click', () => {
      void runBenchmark()
    })

    await updateExplorer()
  } catch (error) {
    $('wasm-status').textContent = error instanceof Error ? `Wasm failed: ${error.message}` : 'Wasm failed to load'
    $('wasm-status').className = 'pill pill--error'
    $('benchmark-status').textContent = 'Wasm failed to initialize.'
  }
}

void boot()
