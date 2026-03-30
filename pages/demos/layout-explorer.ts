import {
  prepare,
  prepareWithSegments,
  layout,
  layoutWithLines,
  layoutNextLine,
  walkLineRanges,
  clearCache,
  type PreparedText,
  type PreparedTextWithSegments,
  type LayoutCursor,
} from '../../src/layout.ts'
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

function $canvas(id: string): HTMLCanvasElement {
  return $(id) as HTMLCanvasElement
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

function renderStats(container: HTMLElement, entries: { label: string; value: string }[]): void {
  container.innerHTML = ''
  for (const entry of entries) {
    const stat = document.createElement('div')
    stat.className = 'stat'
    stat.innerHTML = `<span class="stat-value">${entry.value}</span><span class="stat-label">${entry.label}</span>`
    container.appendChild(stat)
  }
}

function renderLines(
  container: HTMLElement,
  lines: { text: string; width: number }[],
  maxWidth: number,
  font: string,
  lineHeight: number,
): void {
  container.innerHTML = ''
  container.style.width = `${maxWidth}px`

  for (const line of lines) {
    const div = document.createElement('div')
    div.className = 'line-render-line'
    div.style.font = font
    div.style.lineHeight = `${lineHeight}px`
    div.style.height = `${lineHeight}px`
    div.textContent = line.text
    div.title = `width: ${line.width.toFixed(1)}px`
    container.appendChild(div)
  }

  const marker = document.createElement('div')
  marker.className = 'line-render-width-marker'
  container.appendChild(marker)
}

// ─── Demo 1: Live Line Breaking ───────────────────────────────────

function initLinebreakDemo(): void {
  const input = $textarea('linebreak-input')
  const slider = $input('linebreak-width')
  const valLabel = $('linebreak-width-val')

  input.addEventListener('input', updateLinebreak)
  slider.addEventListener('input', () => {
    valLabel.textContent = `${slider.value}px`
    updateLinebreak()
  })
  updateLinebreak()
}

function updateLinebreak(): void {
  const text = $textarea('linebreak-input').value
  const maxWidth = parseInt($input('linebreak-width').value, 10)
  const prepared = prepareWithSegments(text, FONT)
  const result = layoutWithLines(prepared, maxWidth, LINE_HEIGHT)

  // Segment chips
  const segContainer = $('linebreak-segments')
  segContainer.innerHTML = ''
  for (let i = 0; i < prepared.segments.length; i++) {
    const el = document.createElement('span')
    el.className = kindClass(prepared.kinds[i]!)
    const escaped = escapeSegmentText(prepared.segments[i]!)
    const display = escaped.length === 0 ? '\u2205' : escaped
    el.innerHTML = `<span class="seg-kind">${prepared.kinds[i]}</span>${display}`
    el.title = `${prepared.kinds[i]}: "${prepared.segments[i]}" (${prepared.widths[i]?.toFixed(1)}px)`
    segContainer.appendChild(el)
  }

  renderLines($('linebreak-render'), result.lines, maxWidth, FONT, LINE_HEIGHT)
  renderStats($('linebreak-stats'), [
    { label: 'lines', value: String(result.lineCount) },
    { label: 'height', value: `${result.height}px` },
    { label: 'segments', value: String(prepared.segments.length) },
    { label: 'width', value: `${maxWidth}px` },
  ])
}

// ─── Demo 2: Fit Width vs Paint Width ─────────────────────────────

function initFitPaintDemo(): void {
  $textarea('fitpaint-input').addEventListener('input', updateFitPaint)
  updateFitPaint()
}

function updateFitPaint(): void {
  const text = $textarea('fitpaint-input').value
  const prepared = prepareWithSegments(text, FONT)
  const container = $('fitpaint-rows')
  container.innerHTML = ''

  // Access internal prepared data to show fit/paint advances
  const internal = prepared as unknown as {
    widths: number[]
    lineEndFitAdvances: number[]
    lineEndPaintAdvances: number[]
    kinds: string[]
  }

  const maxW = Math.max(1, ...internal.widths)
  const scale = 200

  for (let i = 0; i < prepared.segments.length; i++) {
    const seg = prepared.segments[i]!
    const kind = internal.kinds[i]!
    const width = internal.widths[i]!
    const fitAdv = internal.lineEndFitAdvances[i]!
    const paintAdv = internal.lineEndPaintAdvances[i]!

    const row = document.createElement('div')
    row.style.cssText = 'padding:8px; border:1px solid var(--rule); border-radius:8px; background:var(--page); margin:6px 0'
    row.innerHTML = `
      <div style="font:12px/1.4 'SF Mono',ui-monospace,monospace; margin-bottom:6px">
        <span class="${kindClass(kind)}" style="font-size:11px; display:inline-flex; padding:2px 5px">
          <span class="seg-kind">${kind}</span>${escapeSegmentText(seg)}
        </span>
        <span style="color:var(--muted); margin-left:8px">width: ${width.toFixed(1)}px</span>
      </div>
      <div class="fit-paint-row">
        <span class="fit-paint-label">fit adv</span>
        <div class="fit-paint-bar" style="width:${Math.max(4, (fitAdv / maxW) * scale)}px; background:var(--accent2)"></div>
        <span class="fit-paint-val">${fitAdv.toFixed(1)}px</span>
      </div>
      <div class="fit-paint-row">
        <span class="fit-paint-label">paint adv</span>
        <div class="fit-paint-bar" style="width:${Math.max(4, (paintAdv / maxW) * scale)}px; background:var(--green)"></div>
        <span class="fit-paint-val">${paintAdv.toFixed(1)}px</span>
      </div>
    `
    container.appendChild(row)
  }

  const differentCount = internal.widths.reduce((count, _, i) => {
    return count + (internal.lineEndFitAdvances[i] !== internal.lineEndPaintAdvances[i] ? 1 : 0)
  }, 0)

  renderStats($('fitpaint-stats'), [
    { label: 'segments', value: String(prepared.segments.length) },
    { label: 'fit ≠ paint', value: String(differentCount) },
  ])
}

// ─── Demo 3: Overwide Word Breaking ──────────────────────────────

function initOverwideDemo(): void {
  const input = $textarea('overwide-input')
  const slider = $input('overwide-width')
  const valLabel = $('overwide-width-val')

  input.addEventListener('input', updateOverwide)
  slider.addEventListener('input', () => {
    valLabel.textContent = `${slider.value}px`
    updateOverwide()
  })
  updateOverwide()
}

function updateOverwide(): void {
  const text = $textarea('overwide-input').value
  const maxWidth = parseInt($input('overwide-width').value, 10)
  const prepared = prepareWithSegments(text, FONT)
  const result = layoutWithLines(prepared, maxWidth, LINE_HEIGHT)

  renderLines($('overwide-render'), result.lines, maxWidth, FONT, LINE_HEIGHT)

  // Check if any line breaks happened inside a word
  const hasInternalBreak = result.lines.length > 1 && result.lines.some(l => !l.text.endsWith(' '))

  renderStats($('overwide-stats'), [
    { label: 'lines', value: String(result.lineCount) },
    { label: 'width', value: `${maxWidth}px` },
    { label: 'internal breaks', value: hasInternalBreak ? 'yes' : 'no' },
  ])
}

// ─── Demo 4: Soft Hyphen ──────────────────────────────────────────

function initShyDemo(): void {
  const input = $textarea('shy-input')
  const slider = $input('shy-width')
  const valLabel = $('shy-width-val')

  input.addEventListener('input', updateShy)
  slider.addEventListener('input', () => {
    valLabel.textContent = `${slider.value}px`
    updateShy()
  })
  updateShy()
}

function updateShy(): void {
  const text = $textarea('shy-input').value
  const maxWidth = parseInt($input('shy-width').value, 10)
  const prepared = prepareWithSegments(text, FONT)
  const result = layoutWithLines(prepared, maxWidth, LINE_HEIGHT)

  renderLines($('shy-render'), result.lines, maxWidth, FONT, LINE_HEIGHT)

  const hasShy = result.lines.some(l => l.text.endsWith('-'))
  renderStats($('shy-stats'), [
    { label: 'lines', value: String(result.lineCount) },
    { label: 'soft hyphen active', value: hasShy ? 'yes' : 'no' },
    { label: 'width', value: `${maxWidth}px` },
  ])
}

// ─── Demo 5: Shrink Wrap ──────────────────────────────────────────

let shrinkRunning = false
let shrinkAnimFrame = 0

function initShrinkDemo(): void {
  $('shrink-run').addEventListener('click', runShrinkDemo)
  $('shrink-reset').addEventListener('click', resetShrinkDemo)
}

function resetShrinkDemo(): void {
  shrinkRunning = false
  if (shrinkAnimFrame) cancelAnimationFrame(shrinkAnimFrame)
  const box = $('shrink-text-box')
  box.style.width = '100%'
  $('shrink-log').innerHTML = ''
  $('shrink-status').textContent = ''
}

function runShrinkDemo(): void {
  if (shrinkRunning) return
  shrinkRunning = true

  const box = $('shrink-text-box')
  const log = $('shrink-log')
  const status = $('shrink-status')
  const text = box.textContent ?? ''

  log.innerHTML = ''
  const maxWidth = box.parentElement!.clientWidth
  box.style.width = `${maxWidth}px`

  const prepared = prepare(text, FONT)
  const initialResult = layout(prepared, maxWidth, LINE_HEIGHT)
  const targetLineCount = initialResult.lineCount

  status.textContent = `Target: ${targetLineCount} lines`
  addLogEntry(log, `Initial: ${maxWidth}px → ${targetLineCount} lines`)

  let lo = 1
  let hi = maxWidth
  let best = maxWidth

  const steps: { lo: number; hi: number; mid: number; lines: number; fits: boolean }[] = []

  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    const result = layout(prepared, mid, LINE_HEIGHT)
    const fits = result.lineCount <= targetLineCount
    steps.push({ lo, hi, mid, lines: result.lineCount, fits })
    if (fits) {
      best = mid
      hi = mid
    } else {
      lo = mid + 1
    }
  }

  let stepIndex = 0
  function animateStep(): void {
    if (!shrinkRunning || stepIndex >= steps.length) {
      box.style.width = `${best}px`
      status.textContent = `Tightest: ${best}px (${targetLineCount} lines)`
      addLogEntry(log, `Result: ${best}px — same ${targetLineCount} lines, ${maxWidth - best}px saved`)
      shrinkRunning = false
      return
    }

    const step = steps[stepIndex]!
    box.style.width = `${step.mid}px`
    addLogEntry(log, `[${step.lo}..${step.hi}] try ${step.mid}px → ${step.lines} lines ${step.fits ? '✓' : '✗'}`)
    stepIndex++
    shrinkAnimFrame = requestAnimationFrame(() => {
      setTimeout(animateStep, 250)
    })
  }

  setTimeout(animateStep, 300)
}

function addLogEntry(container: HTMLElement, text: string): void {
  const line = document.createElement('div')
  line.textContent = text
  container.appendChild(line)
  container.scrollTop = container.scrollHeight
}

// ─── Demo 6: Variable Width ──────────────────────────────────────

const OBSTACLE_W = 120
const OBSTACLE_H = 100
const VARIABLE_PADDING = 12
const VARIABLE_LH = 22
const VARIABLE_TEXT = "Pretext lets you lay out text one line at a time with a different width for each line. This streaming API — layoutNextLine() — enables flows around arbitrary shapes: images, pull quotes, sidebars, or any obstacle the designer imagines. Each line asks for the available width at its vertical position, and the engine responds with exactly that line's content and measured width. No DOM measurement, no reflow, no guessing."

const obstacleState = {
  x: 380,
  y: 20,
  dragging: false,
  dragOffsetX: 0,
  dragOffsetY: 0,
}

function initVariableDemo(): void {
  const wrap = $('variable-canvas-wrap')
  const obstacle = $('variable-obstacle')
  const canvas = $canvas('variable-canvas')

  const resizeObserver = new ResizeObserver(() => updateVariable())
  resizeObserver.observe(wrap)

  obstacle.addEventListener('mousedown', (e: MouseEvent) => {
    obstacleState.dragging = true
    const rect = obstacle.getBoundingClientRect()
    obstacleState.dragOffsetX = e.clientX - rect.left
    obstacleState.dragOffsetY = e.clientY - rect.top
    obstacle.style.cursor = 'grabbing'
    e.preventDefault()
  })

  document.addEventListener('mousemove', (e: MouseEvent) => {
    if (!obstacleState.dragging) return
    const wrapRect = wrap.getBoundingClientRect()
    obstacleState.x = Math.max(0, Math.min(
      wrapRect.width - OBSTACLE_W,
      e.clientX - wrapRect.left - obstacleState.dragOffsetX,
    ))
    obstacleState.y = Math.max(0, Math.min(
      300 - OBSTACLE_H,
      e.clientY - wrapRect.top - obstacleState.dragOffsetY,
    ))
    updateVariable()
  })

  document.addEventListener('mouseup', () => {
    if (obstacleState.dragging) {
      obstacleState.dragging = false
      $('variable-obstacle').style.cursor = 'grab'
    }
  })

  obstacle.addEventListener('touchstart', (e: TouchEvent) => {
    const touch = e.touches[0]!
    obstacleState.dragging = true
    const rect = obstacle.getBoundingClientRect()
    obstacleState.dragOffsetX = touch.clientX - rect.left
    obstacleState.dragOffsetY = touch.clientY - rect.top
    e.preventDefault()
  })

  document.addEventListener('touchmove', (e: TouchEvent) => {
    if (!obstacleState.dragging) return
    const touch = e.touches[0]!
    const wrapRect = wrap.getBoundingClientRect()
    obstacleState.x = Math.max(0, Math.min(
      wrapRect.width - OBSTACLE_W,
      touch.clientX - wrapRect.left - obstacleState.dragOffsetX,
    ))
    obstacleState.y = Math.max(0, Math.min(
      300 - OBSTACLE_H,
      touch.clientY - wrapRect.top - obstacleState.dragOffsetY,
    ))
    updateVariable()
  })

  document.addEventListener('touchend', () => {
    obstacleState.dragging = false
  })

  canvas.width = wrap.clientWidth
  canvas.height = 300
  canvas.style.height = '300px'
  updateVariable()
}

function updateVariable(): void {
  const canvas = $canvas('variable-canvas')
  const obstacle = $('variable-obstacle')
  const wrap = $('variable-canvas-wrap')
  const canvasWidth = wrap.clientWidth

  canvas.width = canvasWidth * (window.devicePixelRatio || 1)
  canvas.height = 300 * (window.devicePixelRatio || 1)
  canvas.style.width = `${canvasWidth}px`
  canvas.style.height = '300px'

  const ctx = canvas.getContext('2d')!
  const dpr = window.devicePixelRatio || 1
  ctx.scale(dpr, dpr)
  ctx.clearRect(0, 0, canvasWidth, 300)

  obstacle.style.left = `${obstacleState.x}px`
  obstacle.style.top = `${obstacleState.y}px`

  const prepared = prepareWithSegments(VARIABLE_TEXT, FONT)
  let cursor: LayoutCursor = { segmentIndex: 0, graphemeIndex: 0 }
  let y = VARIABLE_PADDING

  ctx.font = FONT
  ctx.fillStyle = '#201b18'

  const obstacleLeft = obstacleState.x
  const obstacleRight = obstacleState.x + OBSTACLE_W
  const obstacleTop = obstacleState.y
  const obstacleBottom = obstacleState.y + OBSTACLE_H
  const obstaclePadding = 10

  while (y + VARIABLE_LH <= 300 - VARIABLE_PADDING) {
    const lineTop = y
    const lineBottom = y + VARIABLE_LH
    let lineX = VARIABLE_PADDING
    let lineWidth = canvasWidth - VARIABLE_PADDING * 2

    if (lineBottom > obstacleTop && lineTop < obstacleBottom) {
      const leftGap = obstacleLeft - obstaclePadding - VARIABLE_PADDING
      const rightGap = canvasWidth - VARIABLE_PADDING - (obstacleRight + obstaclePadding)

      if (leftGap >= rightGap && leftGap > 30) {
        lineWidth = leftGap
        lineX = VARIABLE_PADDING
      } else if (rightGap > 30) {
        lineX = obstacleRight + obstaclePadding
        lineWidth = rightGap
      } else {
        y += VARIABLE_LH
        continue
      }
    }

    const line = layoutNextLine(prepared, cursor, lineWidth)
    if (line === null) break

    ctx.fillText(line.text, lineX, y + VARIABLE_LH * 0.78)
    cursor = line.end
    y += VARIABLE_LH
  }
}

// ─── Demo 7: API Performance Comparison ───────────────────────────

function initApisDemo(): void {
  $('apis-run').addEventListener('click', runApisBenchmark)
}

function runApisBenchmark(): void {
  const texts = TEXTS.filter(t => t.text.length > 0)
  const batch: string[] = []
  while (batch.length < 200) {
    for (const t of texts) {
      batch.push(t.text)
      if (batch.length >= 200) break
    }
  }

  const widths = [200, 300, 400]

  clearCache()
  const preparedList: PreparedText[] = []
  const preparedWithSegsList: PreparedTextWithSegments[] = []
  for (const text of batch) {
    preparedList.push(prepare(text, FONT))
    preparedWithSegsList.push(prepareWithSegments(text, FONT))
  }

  // layout()
  const t0 = performance.now()
  for (const w of widths) {
    for (const p of preparedList) {
      layout(p, w, LINE_HEIGHT)
    }
  }
  const layoutMs = performance.now() - t0

  // walkLineRanges()
  const t1 = performance.now()
  for (const w of widths) {
    for (const p of preparedWithSegsList) {
      walkLineRanges(p, w, () => {})
    }
  }
  const walkMs = performance.now() - t1

  // layoutWithLines()
  const t2 = performance.now()
  for (const w of widths) {
    for (const p of preparedWithSegsList) {
      layoutWithLines(p, w, LINE_HEIGHT)
    }
  }
  const linesMs = performance.now() - t2

  const maxMs = Math.max(layoutMs, walkMs, linesMs, 0.1)
  const barHeight = (ms: number) => `${Math.max(4, (ms / maxMs) * 130)}px`

  ;($('apis-bar-layout') as HTMLElement).style.height = barHeight(layoutMs)
  ;($('apis-bar-walk') as HTMLElement).style.height = barHeight(walkMs)
  ;($('apis-bar-lines') as HTMLElement).style.height = barHeight(linesMs)

  ;($('apis-val-layout') as HTMLElement).textContent = formatMs(layoutMs)
  ;($('apis-val-walk') as HTMLElement).textContent = formatMs(walkMs)
  ;($('apis-val-lines') as HTMLElement).textContent = formatMs(linesMs)

  const totalCalls = batch.length * widths.length
  renderStats($('apis-stats'), [
    { label: 'texts', value: String(batch.length) },
    { label: 'calls each', value: String(totalCalls) },
    { label: 'layout() / call', value: formatMs(layoutMs / totalCalls) },
    { label: 'walkLineRanges() / call', value: formatMs(walkMs / totalCalls) },
    { label: 'layoutWithLines() / call', value: formatMs(linesMs / totalCalls) },
  ])
}

// ─── Boot ─────────────────────────────────────────────────────────

function boot(): void {
  initLinebreakDemo()
  initFitPaintDemo()
  initOverwideDemo()
  initShyDemo()
  initShrinkDemo()
  initVariableDemo()
  initApisDemo()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true })
} else {
  boot()
}
