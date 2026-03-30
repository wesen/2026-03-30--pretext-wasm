import {
  prepareWithSegments,
  layoutWithLines,
  clearCache,
} from '../../src/layout.ts'
import {
  getMeasureContext,
  getSegmentMetricCache,
  getSegmentMetrics,
  getEngineProfile,
  getFontMeasurementState,
  getCorrectedSegmentWidth,
  getSegmentGraphemeWidths,
  getSegmentGraphemePrefixWidths,
  textMayContainEmoji,
  clearMeasurementCaches,
} from '../../src/measurement.ts'
import { TEXTS } from '../../src/test-data.ts'

const FONT = '15px "Helvetica Neue", Helvetica, Arial, sans-serif'
const LINE_HEIGHT = 22

// ─── Helpers ───────────────────────────────────────────────────────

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

function escapeSegmentText(text: string): string {
  return text
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t')
    .replace(/\u00AD/g, '\\u00AD')
    .replace(/\u00A0/g, '\\u00A0')
    .replace(/\u200B/g, '\\u200B')
    .replace(/\u2060/g, '\\u2060')
    .replace(/\uFEFF/g, '\\uFEFF')
    .replace(/ /g, '\u00B7')
}

function kindClass(kind: string): string {
  return `seg seg--${kind}`
}

const kindColors: Record<string, string> = {
  text: '#c4a080',
  space: '#80c480',
  glue: '#8080c4',
  'soft-hyphen': '#c480c4',
  'zero-width-break': '#c4c480',
  'hard-break': '#e08080',
  tab: '#80b8e0',
  'preserved-space': '#80e0b8',
}

function renderStats(container: HTMLElement, entries: { label: string; value: string }[]): void {
  container.innerHTML = ''
  for (const entry of entries) {
    const stat = document.createElement('div')
    stat.className = 'stat'
    stat.innerHTML = `<span class="stat-value">${entry.value}</span><span class="stat-label">${entry.label}</span>`
    container.appendChild(stat)
  }
}

// ─── Demo 1: Canvas vs DOM ────────────────────────────────────────

function initCanvasDemo(): void {
  $('canvas-run').addEventListener('click', runCanvasComparison)
}

function runCanvasComparison(): void {
  const texts = TEXTS.filter(t => t.text.length > 0).slice(0, 200)
  const font = FONT

  // DOM measurement (forced reflow)
  const container = document.createElement('div')
  container.style.cssText = 'position:absolute;visibility:hidden;top:-9999px;left:-9999px'
  document.body.appendChild(container)

  const block = document.createElement('div')
  block.style.cssText = `font:${font};line-height:${LINE_HEIGHT}px;overflow-wrap:break-word;word-break:normal;white-space:normal;width:300px`
  container.appendChild(block)

  const t0 = performance.now()
  for (const t of texts) {
    block.textContent = t.text
    block.getBoundingClientRect()
  }
  const domMs = performance.now() - t0
  container.remove()

  // Canvas measurement
  const ctx = getMeasureContext()
  ctx.font = font

  const t1 = performance.now()
  for (const t of texts) {
    // Measure each word-like unit to approximate prepare() work
    const words = t.text.split(/\s+/)
    for (const w of words) {
      if (w.length > 0) ctx.measureText(w)
    }
  }
  const canvasMs = performance.now() - t1

  // Render bars
  const maxMs = Math.max(domMs, canvasMs, 0.1)
  const barHeight = (ms: number) => `${Math.max(4, (ms / maxMs) * 130)}px`

  ;($('canvas-bar-dom') as HTMLElement).style.height = barHeight(domMs)
  ;($('canvas-bar-canvas') as HTMLElement).style.height = barHeight(canvasMs)
  ;($('canvas-val-dom') as HTMLElement).textContent = formatMs(domMs)
  ;($('canvas-val-canvas') as HTMLElement).textContent = formatMs(canvasMs)
}

// ─── Demo 2: Cache warm-up ────────────────────────────────────────

let cacheState = {
  totalHits: 0,
  totalMisses: 0,
  uniqueSegments: 0,
  totalSegments: 0,
}

function initCacheDemo(): void {
  $('cache-run').addEventListener('click', () => runCacheDemo(true))
  $('cache-run-warm').addEventListener('click', () => runCacheDemo(false))
  $('cache-clear').addEventListener('click', () => {
    clearMeasurementCaches()
    clearCache()
    cacheState = { totalHits: 0, totalMisses: 0, uniqueSegments: 0, totalSegments: 0 }
    updateCacheCounters()
  })
}

function runCacheDemo(cold: boolean): void {
  const text = $textarea('cache-input').value
  if (cold) {
    clearMeasurementCaches()
    clearCache()
    cacheState = { totalHits: 0, totalMisses: 0, uniqueSegments: 0, totalSegments: 0 }
  }

  // Use prepareWithSegments to get the actual segments
  const prepared = prepareWithSegments(text, FONT)

  // Now simulate cache tracking by looking at unique vs total segments
  const segmentSet = new Set<string>()
  let hits = 0
  let misses = 0

  // Get the font cache to inspect
  const cache = getSegmentMetricCache(FONT)
  const previousCacheSize = cold ? 0 : cache.size - prepared.segments.length

  for (let i = 0; i < prepared.segments.length; i++) {
    const seg = prepared.segments[i]!
    if (segmentSet.has(seg)) {
      hits++
    } else {
      segmentSet.add(seg)
      // Check if it was already in cache from previous runs
      if (!cold && previousCacheSize > 0) {
        hits++
      } else {
        misses++
      }
    }
  }

  cacheState.totalHits += hits
  cacheState.totalMisses += misses
  cacheState.uniqueSegments = segmentSet.size
  cacheState.totalSegments += prepared.segments.length

  updateCacheCounters()
  renderStats($('cache-stats'), [
    { label: 'cache entries', value: String(cache.size) },
    { label: 'this run', value: cold ? 'cold start' : 'warm cache' },
  ])
}

function updateCacheCounters(): void {
  $('cache-miss-val').textContent = String(cacheState.totalMisses)
  $('cache-hit-val').textContent = String(cacheState.totalHits)
  $('cache-unique-val').textContent = String(cacheState.uniqueSegments)
  $('cache-total-val').textContent = String(cacheState.totalSegments)
}

// ─── Demo 3: Engine Profile ───────────────────────────────────────

function initProfileDemo(): void {
  const profile = getEngineProfile()
  const grid = $('profile-grid')

  const fields: { label: string; value: string; description: string }[] = [
    {
      label: 'lineFitEpsilon',
      value: String(profile.lineFitEpsilon),
      description: 'Tolerance when deciding if a segment fits on a line. Safari uses 1/64, others use 0.005.',
    },
    {
      label: 'carryCJKAfterClosingQuote',
      value: String(profile.carryCJKAfterClosingQuote),
      description: 'Whether CJK text after a closing quote stays attached. Chromium-specific.',
    },
    {
      label: 'preferPrefixWidths',
      value: String(profile.preferPrefixWidthsForBreakableRuns),
      description: 'Use cumulative prefix widths instead of summed grapheme widths. Safari-specific.',
    },
    {
      label: 'preferEarlySoftHyphen',
      value: String(profile.preferEarlySoftHyphenBreak),
      description: 'Break at soft hyphens more eagerly. Safari-specific.',
    },
  ]

  grid.innerHTML = ''
  for (const field of fields) {
    const card = document.createElement('div')
    card.className = 'profile-card'
    card.innerHTML = `
      <div class="profile-card-label">${field.label}</div>
      <div class="profile-card-value">${field.value}</div>
    `
    card.title = field.description
    grid.appendChild(card)
  }

  // Detect browser
  const ua = navigator.userAgent
  let browser = 'Unknown'
  if (ua.includes('Safari/') && !ua.includes('Chrome/')) browser = 'Safari'
  else if (ua.includes('Chrome/')) browser = 'Chrome'
  else if (ua.includes('Firefox/')) browser = 'Firefox'

  renderStats($('profile-stats'), [
    { label: 'detected browser', value: browser },
  ])
}

// ─── Demo 4: Segment Widths ──────────────────────────────────────

let widthsSelectedIndex: number | null = null

function initWidthsDemo(): void {
  $textarea('widths-input').addEventListener('input', () => {
    widthsSelectedIndex = null
    updateWidths()
  })
  updateWidths()
}

function updateWidths(): void {
  const text = $textarea('widths-input').value
  const prepared = prepareWithSegments(text, FONT)

  // Segment chips
  const segContainer = $('widths-segments')
  segContainer.innerHTML = ''
  for (let i = 0; i < prepared.segments.length; i++) {
    const el = document.createElement('span')
    const kind = prepared.kinds[i]!
    el.className = kindClass(kind)
    if (i === widthsSelectedIndex) el.classList.add('seg--selected')
    const escaped = escapeSegmentText(prepared.segments[i]!)
    const display = escaped.length === 0 ? '\u2205' : escaped
    el.innerHTML = `<span class="seg-kind">${kind}</span>${display}`
    el.title = `${kind}: "${prepared.segments[i]}" (${prepared.widths[i]?.toFixed(1)}px)`
    el.addEventListener('click', () => {
      widthsSelectedIndex = i === widthsSelectedIndex ? null : i
      updateWidths()
    })
    segContainer.appendChild(el)
  }

  // Width bars
  const barsContainer = $('widths-bars')
  barsContainer.innerHTML = ''
  const maxW = Math.max(1, ...prepared.widths)

  for (let i = 0; i < prepared.segments.length; i++) {
    const width = prepared.widths[i]!
    const bar = document.createElement('div')
    bar.className = 'width-bar'
    const height = Math.max(4, (width / maxW) * 80)
    const kind = prepared.kinds[i]!
    const color = kindColors[kind] ?? '#ccc'
    const selected = i === widthsSelectedIndex
    bar.innerHTML = `
      <div class="width-bar-fill" style="height:${height}px; background:${color}; ${selected ? 'outline:2px solid var(--accent);' : ''}"></div>
      <div class="width-bar-label">${escapeSegmentText(prepared.segments[i]!)}</div>
    `
    bar.title = `${prepared.segments[i]}: ${width.toFixed(1)}px`
    bar.style.cursor = 'pointer'
    bar.addEventListener('click', () => {
      widthsSelectedIndex = i === widthsSelectedIndex ? null : i
      updateWidths()
    })
    barsContainer.appendChild(bar)
  }

  // Detail panel
  const detailEl = $('widths-detail')
  if (widthsSelectedIndex !== null && widthsSelectedIndex < prepared.segments.length) {
    detailEl.style.display = 'block'
    const seg = prepared.segments[widthsSelectedIndex]!
    const kind = prepared.kinds[widthsSelectedIndex]!

    // Get measurement details
    const { cache, emojiCorrection } = getFontMeasurementState(FONT, textMayContainEmoji(seg))
    const metrics = getSegmentMetrics(seg, cache)
    const correctedWidth = getCorrectedSegmentWidth(seg, metrics, emojiCorrection)
    const graphemeWidths = getSegmentGraphemeWidths(seg, metrics, cache, emojiCorrection)
    const prefixWidths = getSegmentGraphemePrefixWidths(seg, metrics, cache, emojiCorrection)

    let detailHTML = `
      <div style="font:13px/1.6 'SF Mono',ui-monospace,monospace; color:var(--muted)">
        <div><strong>Segment:</strong> <code>${escapeSegmentText(seg)}</code></div>
        <div><strong>Kind:</strong> ${kind}</div>
        <div><strong>Raw width:</strong> ${metrics.width.toFixed(2)}px</div>
        <div><strong>Corrected width:</strong> ${correctedWidth.toFixed(2)}px</div>
        <div><strong>Emoji correction:</strong> ${emojiCorrection.toFixed(2)}px</div>
        <div><strong>Contains CJK:</strong> ${metrics.containsCJK}</div>
    `

    if (graphemeWidths) {
      const graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
      const graphemes = Array.from(graphemeSegmenter.segment(seg), g => g.segment)
      detailHTML += `<div style="margin-top:8px"><strong>Grapheme widths:</strong></div>`
      detailHTML += `<div style="display:flex; gap:4px; flex-wrap:wrap; margin:4px 0">`
      for (let gi = 0; gi < graphemes.length; gi++) {
        detailHTML += `<span style="padding:2px 6px; background:rgba(149,95,59,0.1); border-radius:3px; font-size:12px">${escapeSegmentText(graphemes[gi]!)} = ${graphemeWidths[gi]?.toFixed(1)}px</span>`
      }
      detailHTML += `</div>`
    }

    if (prefixWidths) {
      const graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
      const graphemes = Array.from(graphemeSegmenter.segment(seg), g => g.segment)
      let prefix = ''
      detailHTML += `<div style="margin-top:8px"><strong>Prefix widths:</strong></div>`
      detailHTML += `<div style="display:flex; gap:4px; flex-wrap:wrap; margin:4px 0">`
      for (let gi = 0; gi < graphemes.length; gi++) {
        prefix += graphemes[gi]!
        detailHTML += `<span style="padding:2px 6px; background:rgba(59,110,149,0.1); border-radius:3px; font-size:12px">${escapeSegmentText(prefix)} = ${prefixWidths[gi]?.toFixed(1)}px</span>`
      }
      detailHTML += `</div>`
    }

    detailHTML += `</div>`
    $('widths-detail-content').innerHTML = detailHTML
  } else {
    detailEl.style.display = 'none'
  }

  // Stats
  let totalWidth = 0
  for (const w of prepared.widths) totalWidth += w
  renderStats($('widths-stats'), [
    { label: 'segments', value: String(prepared.segments.length) },
    { label: 'total width', value: `${totalWidth.toFixed(1)}px` },
  ])
}

// ─── Demo 5: Emoji Correction ─────────────────────────────────────

function initEmojiDemo(): void {
  const slider = $input('emoji-size')
  const valLabel = $('emoji-size-val')

  slider.addEventListener('input', () => {
    valLabel.textContent = `${slider.value}px`
    updateEmoji()
  })
  updateEmoji()
}

function updateEmoji(): void {
  const fontSize = parseInt($input('emoji-size').value, 10)
  const font = `${fontSize}px "Helvetica Neue", Helvetica, Arial, sans-serif`

  const ctx = getMeasureContext()
  ctx.font = font
  const canvasWidth = ctx.measureText('\u{1F600}').width

  // Measure in DOM
  let domWidth = canvasWidth
  if (typeof document !== 'undefined' && document.body !== null) {
    const span = document.createElement('span')
    span.style.font = font
    span.style.display = 'inline-block'
    span.style.visibility = 'hidden'
    span.style.position = 'absolute'
    span.textContent = '\u{1F600}'
    document.body.appendChild(span)
    domWidth = span.getBoundingClientRect().width
    document.body.removeChild(span)
  }

  const correction = Math.max(0, canvasWidth - domWidth)

  // Also test with a multi-emoji string
  const testEmojis = ['\u{1F600}', '\u{1F680}', '\u{2764}\u{FE0F}', '\u{1F1FA}\u{1F1F8}', '\u{1F468}\u{200D}\u{1F469}\u{200D}\u{1F467}']

  const rulersContainer = $('emoji-rulers')
  rulersContainer.innerHTML = ''

  const rulerScale = 200

  for (const emoji of testEmojis) {
    ctx.font = font
    const cw = ctx.measureText(emoji).width

    const span = document.createElement('span')
    span.style.font = font
    span.style.display = 'inline-block'
    span.style.visibility = 'hidden'
    span.style.position = 'absolute'
    span.textContent = emoji
    document.body.appendChild(span)
    const dw = span.getBoundingClientRect().width
    document.body.removeChild(span)

    const delta = cw - dw
    const maxEW = Math.max(cw, dw, 1)

    const row = document.createElement('div')
    row.style.cssText = 'margin:8px 0; padding:8px; border:1px solid var(--rule); border-radius:8px; background:var(--page)'
    row.innerHTML = `
      <div style="font-size:20px; margin-bottom:6px">${emoji}</div>
      <div class="ruler-row">
        <span class="ruler-label">canvas</span>
        <div class="ruler-bar" style="width:${(cw / maxEW) * rulerScale}px; background:var(--accent2)"></div>
        <span class="ruler-val">${cw.toFixed(1)}px</span>
      </div>
      <div class="ruler-row">
        <span class="ruler-label">DOM</span>
        <div class="ruler-bar" style="width:${(dw / maxEW) * rulerScale}px; background:var(--green)"></div>
        <span class="ruler-val">${dw.toFixed(1)}px</span>
      </div>
      <div class="ruler-row">
        <span class="ruler-label">delta</span>
        <div class="ruler-bar" style="width:${Math.max(4, (Math.abs(delta) / maxEW) * rulerScale)}px; background:${delta > 0.5 ? 'var(--red)' : 'var(--muted)'}"></div>
        <span class="ruler-val">${delta > 0.01 ? '+' : ''}${delta.toFixed(1)}px</span>
      </div>
    `
    rulersContainer.appendChild(row)
  }

  renderStats($('emoji-stats'), [
    { label: 'font size', value: `${fontSize}px` },
    { label: 'correction', value: `${correction.toFixed(2)}px` },
    { label: 'needs correction', value: correction > 0.5 ? 'yes' : 'no' },
  ])
}

// ─── Demo 6: Grapheme vs Prefix Widths ────────────────────────────

let graphemeMode: 'grapheme' | 'prefix' = 'grapheme'

function initGraphemeDemo(): void {
  const input = $textarea('grapheme-input')
  const graphemeBtn = $('gw-mode-grapheme')
  const prefixBtn = $('gw-mode-prefix')

  graphemeBtn.addEventListener('click', () => {
    graphemeMode = 'grapheme'
    graphemeBtn.classList.add('btn--active')
    prefixBtn.classList.remove('btn--active')
    updateGrapheme()
  })
  prefixBtn.addEventListener('click', () => {
    graphemeMode = 'prefix'
    prefixBtn.classList.add('btn--active')
    graphemeBtn.classList.remove('btn--active')
    updateGrapheme()
  })
  input.addEventListener('input', updateGrapheme)
  updateGrapheme()
}

function updateGrapheme(): void {
  const text = $textarea('grapheme-input').value
  if (text.length === 0) {
    $('grapheme-vis').innerHTML = '<em style="color:var(--muted)">Enter text above.</em>'
    $('grapheme-stats').innerHTML = ''
    return
  }

  const { cache, emojiCorrection } = getFontMeasurementState(FONT, textMayContainEmoji(text))
  const metrics = getSegmentMetrics(text, cache)
  const totalWidth = getCorrectedSegmentWidth(text, metrics, emojiCorrection)
  const graphemeWidths = getSegmentGraphemeWidths(text, metrics, cache, emojiCorrection)
  const prefixWidths = getSegmentGraphemePrefixWidths(text, metrics, cache, emojiCorrection)

  const graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  const graphemes = Array.from(graphemeSegmenter.segment(text), g => g.segment)

  const visContainer = $('grapheme-vis')
  visContainer.innerHTML = ''

  if (graphemeMode === 'grapheme' && graphemeWidths) {
    const maxGW = Math.max(1, ...graphemeWidths)
    const barsDiv = document.createElement('div')
    barsDiv.className = 'grapheme-bars'

    for (let i = 0; i < graphemes.length; i++) {
      const w = graphemeWidths[i]!
      const bar = document.createElement('div')
      bar.className = 'grapheme-bar'
      const height = Math.max(4, (w / maxGW) * 50)
      bar.innerHTML = `
        <div class="grapheme-bar-fill" style="height:${height}px; background:var(--accent)"></div>
        <div class="grapheme-bar-label">${escapeSegmentText(graphemes[i]!)}</div>
        <div class="grapheme-bar-width">${w.toFixed(1)}</div>
      `
      barsDiv.appendChild(bar)
    }
    visContainer.appendChild(barsDiv)

    // Show sum vs total
    const sum = graphemeWidths.reduce((a, b) => a + b, 0)
    const diff = Math.abs(totalWidth - sum)
    const note = document.createElement('div')
    note.style.cssText = 'font:12px/1.4 "SF Mono",ui-monospace,monospace; color:var(--muted); margin-top:8px'
    note.textContent = `Sum of grapheme widths: ${sum.toFixed(2)}px | Total segment width: ${totalWidth.toFixed(2)}px | Difference: ${diff.toFixed(3)}px`
    visContainer.appendChild(note)
  } else if (graphemeMode === 'prefix' && prefixWidths) {
    const maxPW = Math.max(1, ...prefixWidths)
    const stairDiv = document.createElement('div')
    stairDiv.className = 'prefix-staircase'

    let prefix = ''
    for (let i = 0; i < graphemes.length; i++) {
      prefix += graphemes[i]!
      const w = prefixWidths[i]!
      const step = document.createElement('div')
      step.className = 'prefix-step'
      const height = Math.max(4, (w / maxPW) * 50)
      step.innerHTML = `
        <div class="prefix-step-fill" style="height:${height}px; background:var(--accent2)"></div>
        <div class="grapheme-bar-label">${escapeSegmentText(graphemes[i]!)}</div>
        <div class="grapheme-bar-width">${w.toFixed(1)}</div>
      `
      step.title = `Prefix "${escapeSegmentText(prefix)}": ${w.toFixed(2)}px`
      stairDiv.appendChild(step)
    }
    visContainer.appendChild(stairDiv)

    const note = document.createElement('div')
    note.style.cssText = 'font:12px/1.4 "SF Mono",ui-monospace,monospace; color:var(--muted); margin-top:8px'
    note.textContent = `Final prefix width: ${prefixWidths[prefixWidths.length - 1]?.toFixed(2)}px | Total segment width: ${totalWidth.toFixed(2)}px`
    visContainer.appendChild(note)
  } else {
    visContainer.innerHTML = `<em style="color:var(--muted)">Single-grapheme segment — no breakdown needed. Width: ${totalWidth.toFixed(2)}px</em>`
  }

  renderStats($('grapheme-stats'), [
    { label: 'graphemes', value: String(graphemes.length) },
    { label: 'total width', value: `${totalWidth.toFixed(1)}px` },
    { label: 'mode', value: graphemeMode },
  ])
}

// ─── Demo 7: Prepared State Inspector ─────────────────────────────

function initPreparedDemo(): void {
  $textarea('prepared-input').addEventListener('input', updatePrepared)
  updatePrepared()
}

function updatePrepared(): void {
  const text = $textarea('prepared-input').value
  const prepared = prepareWithSegments(text, FONT)

  const tbody = $('prepared-tbody')
  tbody.innerHTML = ''

  for (let i = 0; i < prepared.segments.length; i++) {
    const tr = document.createElement('tr')
    const kind = prepared.kinds[i]!
    const kindBg = kindColors[kind] ?? '#ccc'
    const hasBreakable = prepared.widths[i]! > 0 && kind === 'text' && prepared.segments[i]!.length > 1
    tr.innerHTML = `
      <td>${i}</td>
      <td><code>${escapeSegmentText(prepared.segments[i]!)}</code></td>
      <td><span class="kind-badge" style="background:${kindBg}40; color:${kindBg}">${kind}</span></td>
      <td>${prepared.widths[i]!.toFixed(1)}px</td>
      <td>${hasBreakable ? 'yes' : 'no'}</td>
    `
    tbody.appendChild(tr)
  }

  let totalWidth = 0
  for (const w of prepared.widths) totalWidth += w

  renderStats($('prepared-stats'), [
    { label: 'segments', value: String(prepared.segments.length) },
    { label: 'total width', value: `${totalWidth.toFixed(1)}px` },
  ])
}

// ─── Demo 8: Bridge to Layout ─────────────────────────────────────

function initBridgeDemo(): void {
  const input = $textarea('bridge-input')
  const slider = $input('bridge-width')
  const valLabel = $('bridge-width-val')

  input.addEventListener('input', updateBridge)
  slider.addEventListener('input', () => {
    valLabel.textContent = `${slider.value}px`
    updateBridge()
  })
  updateBridge()
}

function updateBridge(): void {
  const text = $textarea('bridge-input').value
  const maxWidth = parseInt($input('bridge-width').value, 10)
  const prepared = prepareWithSegments(text, FONT)
  const result = layoutWithLines(prepared, maxWidth, LINE_HEIGHT)

  // Line render
  const renderContainer = $('bridge-render')
  renderContainer.innerHTML = ''
  renderContainer.style.width = `${maxWidth}px`

  for (const line of result.lines) {
    const div = document.createElement('div')
    div.className = 'line-render-line'
    div.style.font = FONT
    div.style.lineHeight = `${LINE_HEIGHT}px`
    div.style.height = `${LINE_HEIGHT}px`
    div.textContent = line.text
    div.title = `width: ${line.width.toFixed(1)}px`
    renderContainer.appendChild(div)
  }

  const marker = document.createElement('div')
  marker.className = 'line-render-width-marker'
  renderContainer.appendChild(marker)

  renderStats($('bridge-stats'), [
    { label: 'lines', value: String(result.lineCount) },
    { label: 'height', value: `${result.height}px` },
    { label: 'width', value: `${maxWidth}px` },
  ])
}

// ─── Boot ─────────────────────────────────────────────────────────

function boot(): void {
  initCanvasDemo()
  initCacheDemo()
  initProfileDemo()
  initWidthsDemo()
  initEmojiDemo()
  initGraphemeDemo()
  initPreparedDemo()
  initBridgeDemo()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true })
} else {
  boot()
}
