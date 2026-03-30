import {
  prepareWithSegments,
  layoutWithLines,
} from '../../src/layout.ts'
import {
  analyzeText,
  normalizeWhitespaceNormal,
  type AnalysisProfile,
  type SegmentBreakKind,
  type TextAnalysis,
  type WhiteSpaceMode,
} from '../../src/analysis.ts'

const FONT = '15px "Helvetica Neue", Helvetica, Arial, sans-serif'
const LINE_HEIGHT = 22
const ANALYSIS_PROFILE: AnalysisProfile = { carryCJKAfterClosingQuote: true }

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

// ─── Presentation-layer analysis stages ───────────────────────────
// Mirrors the analysis.ts pipeline at a presentation level without
// importing private helpers. Uses Intl.Segmenter and local classifiers.

type StageSegment = {
  text: string
  kind: SegmentBreakKind
  isWordLike: boolean
  start: number
}

type AnalysisStage = {
  id: string
  label: string
  description: string
  segments: StageSegment[]
}

function classifyBreakChar(ch: string, mode: WhiteSpaceMode): SegmentBreakKind {
  if (mode === 'pre-wrap') {
    if (ch === ' ') return 'preserved-space'
    if (ch === '\t') return 'tab'
    if (ch === '\n') return 'hard-break'
  }
  if (ch === ' ') return 'space'
  if (ch === '\u00A0' || ch === '\u202F' || ch === '\u2060' || ch === '\uFEFF') return 'glue'
  if (ch === '\u200B') return 'zero-width-break'
  if (ch === '\u00AD') return 'soft-hyphen'
  return 'text'
}

function splitByBreakKind(
  segment: string,
  isWordLike: boolean,
  start: number,
  mode: WhiteSpaceMode,
): StageSegment[] {
  const pieces: StageSegment[] = []
  let currentKind: SegmentBreakKind | null = null
  let currentText = ''
  let currentStart = start
  let currentWordLike = false
  let offset = 0

  for (const ch of segment) {
    const kind = classifyBreakChar(ch, mode)
    const wordLike = kind === 'text' && isWordLike

    if (currentKind !== null && kind === currentKind && wordLike === currentWordLike) {
      currentText += ch
      offset += ch.length
      continue
    }

    if (currentKind !== null) {
      pieces.push({ text: currentText, isWordLike: currentWordLike, kind: currentKind, start: currentStart })
    }

    currentKind = kind
    currentText = ch
    currentStart = start + offset
    currentWordLike = wordLike
    offset += ch.length
  }

  if (currentKind !== null) {
    pieces.push({ text: currentText, isWordLike: currentWordLike, kind: currentKind, start: currentStart })
  }

  return pieces
}

function normalizeText(text: string, mode: WhiteSpaceMode): string {
  if (mode === 'pre-wrap') {
    return text.replace(/\r\n/g, '\n').replace(/[\r\f]/g, '\n')
  }
  return normalizeWhitespaceNormal(text)
}

function explainAnalysisStages(text: string, mode: WhiteSpaceMode): AnalysisStage[] {
  const stages: AnalysisStage[] = []
  const normalized = normalizeText(text, mode)
  if (normalized.length === 0) return stages

  // Stage 1: Intl.Segmenter raw output
  const wordSegmenter = new Intl.Segmenter(undefined, { granularity: 'word' })
  const rawSegments: StageSegment[] = []
  for (const s of wordSegmenter.segment(normalized)) {
    rawSegments.push({
      text: s.segment,
      kind: 'text',
      isWordLike: s.isWordLike ?? false,
      start: s.index,
    })
  }
  stages.push({
    id: 'segmenter',
    label: 'Intl.Segmenter',
    description: 'Raw word segmentation from the browser. Each piece is tagged word-like or not.',
    segments: rawSegments,
  })

  // Stage 2: Break-kind split
  const splitSegments: StageSegment[] = []
  for (const s of wordSegmenter.segment(normalized)) {
    splitSegments.push(...splitByBreakKind(s.segment, s.isWordLike ?? false, s.index, mode))
  }
  stages.push({
    id: 'break-split',
    label: 'Break-kind split',
    description: 'Each segmenter unit is further split by break-kind characters (spaces, NBSP, soft hyphens, etc.).',
    segments: splitSegments,
  })

  // Stage 3: Final analysis result (after all merge passes)
  const analysis = analyzeText(text, ANALYSIS_PROFILE, mode)
  const finalSegments: StageSegment[] = []
  for (let i = 0; i < analysis.len; i++) {
    finalSegments.push({
      text: analysis.texts[i]!,
      kind: analysis.kinds[i]!,
      isWordLike: analysis.isWordLike[i]!,
      start: analysis.starts[i]!,
    })
  }
  stages.push({
    id: 'final',
    label: 'Final (merged)',
    description: 'After all merge passes: punctuation attachment, script-specific rules, URL grouping, glue merging, and more.',
    segments: finalSegments,
  })

  return stages
}

// ─── Rendering helpers ────────────────────────────────────────────

function renderSegmentChips(
  container: HTMLElement,
  segments: StageSegment[],
  selectedIndex: number | null = null,
  onClick?: (index: number) => void,
): void {
  container.innerHTML = ''
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i]!
    const el = document.createElement('span')
    el.className = kindClass(seg.kind)
    if (i === selectedIndex) el.classList.add('seg--selected')
    const escaped = escapeSegmentText(seg.text)
    const display = escaped.length === 0 ? '\u2205' : escaped
    el.innerHTML = `<span class="seg-kind">${seg.kind}</span>${display}`
    el.title = `${seg.kind}: "${seg.text}" (start: ${seg.start}, wordLike: ${seg.isWordLike})`
    if (onClick) {
      el.style.cursor = 'pointer'
      el.addEventListener('click', () => onClick(i))
    }
    container.appendChild(el)
  }
}

function renderAnalysisChips(
  container: HTMLElement,
  analysis: TextAnalysis,
): void {
  container.innerHTML = ''
  for (let i = 0; i < analysis.len; i++) {
    const el = document.createElement('span')
    el.className = kindClass(analysis.kinds[i]!)
    const escaped = escapeSegmentText(analysis.texts[i]!)
    const display = escaped.length === 0 ? '\u2205' : escaped
    el.innerHTML = `<span class="seg-kind">${analysis.kinds[i]}</span>${display}`
    el.title = `${analysis.kinds[i]}: "${analysis.texts[i]}" (start: ${analysis.starts[i]}, wordLike: ${analysis.isWordLike[i]})`
    container.appendChild(el)
  }
}

function renderRevealedText(container: HTMLElement, text: string, reveal: boolean): void {
  container.innerHTML = ''
  if (!reveal) {
    container.textContent = text
    return
  }

  const invisibles: Record<string, string> = {
    ' ': 'SP',
    '\t': 'TAB',
    '\n': 'LF',
    '\r': 'CR',
    '\u00A0': 'NBSP',
    '\u200B': 'ZWSP',
    '\u00AD': 'SHY',
    '\u2060': 'WJ',
    '\uFEFF': 'BOM',
    '\u202F': 'NNBSP',
  }

  for (const ch of text) {
    const label = invisibles[ch]
    if (label) {
      const span = document.createElement('span')
      span.className = 'char-invisible'
      span.textContent = label
      span.title = `U+${ch.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`
      container.appendChild(span)
      if (ch === '\n') container.appendChild(document.createElement('br'))
    } else {
      container.appendChild(document.createTextNode(ch))
    }
  }
}

function renderNormDiff(
  rawContainer: HTMLElement,
  resultContainer: HTMLElement,
  raw: string,
  normalized: string,
  reveal: boolean,
): void {
  renderRevealedText(rawContainer, raw, reveal)
  renderRevealedText(resultContainer, normalized, reveal)
}

// ─── Demo: Normalization ──────────────────────────────────────────

let normMode: WhiteSpaceMode = 'normal'

function initNormalizeDemo(): void {
  const input = $textarea('norm-input')
  const normalBtn = $('norm-mode-normal')
  const prewrapBtn = $('norm-mode-prewrap')
  const revealBox = $input('norm-reveal')

  normalBtn.addEventListener('click', () => {
    normMode = 'normal'
    normalBtn.classList.add('btn--active')
    prewrapBtn.classList.remove('btn--active')
    updateNormalize()
  })
  prewrapBtn.addEventListener('click', () => {
    normMode = 'pre-wrap'
    prewrapBtn.classList.add('btn--active')
    normalBtn.classList.remove('btn--active')
    updateNormalize()
  })
  input.addEventListener('input', updateNormalize)
  revealBox.addEventListener('change', updateNormalize)
  updateNormalize()
}

function updateNormalize(): void {
  const raw = $textarea('norm-input').value
  const reveal = $input('norm-reveal').checked
  const normalized = normalizeText(raw, normMode)

  renderNormDiff($('norm-raw'), $('norm-result'), raw, normalized, reveal)
  renderStats($('norm-stats'), [
    { label: 'input length', value: String(raw.length) },
    { label: 'normalized length', value: String(normalized.length) },
    { label: 'mode', value: normMode },
  ])
}

// ─── Demo: Pipeline Stepper ───────────────────────────────────────

let pipeMode: WhiteSpaceMode = 'normal'
let pipeStageIndex = 0

function initPipelineDemo(): void {
  const input = $textarea('pipeline-input')
  const normalBtn = $('pipe-mode-normal')
  const prewrapBtn = $('pipe-mode-prewrap')

  normalBtn.addEventListener('click', () => {
    pipeMode = 'normal'
    normalBtn.classList.add('btn--active')
    prewrapBtn.classList.remove('btn--active')
    updatePipeline()
  })
  prewrapBtn.addEventListener('click', () => {
    pipeMode = 'pre-wrap'
    prewrapBtn.classList.add('btn--active')
    normalBtn.classList.remove('btn--active')
    updatePipeline()
  })
  input.addEventListener('input', updatePipeline)
  updatePipeline()
}

function updatePipeline(): void {
  const text = $textarea('pipeline-input').value
  const stages = explainAnalysisStages(text, pipeMode)
  if (stages.length === 0) {
    $('pipeline-stages').innerHTML = ''
    $('pipeline-stage-desc').textContent = 'Enter text above.'
    $('pipeline-segments').innerHTML = ''
    $('pipeline-stats').innerHTML = ''
    return
  }

  if (pipeStageIndex >= stages.length) pipeStageIndex = stages.length - 1

  // Render stage buttons
  const stageContainer = $('pipeline-stages')
  stageContainer.innerHTML = ''
  for (let i = 0; i < stages.length; i++) {
    const btn = document.createElement('button')
    btn.className = `stage-btn${i === pipeStageIndex ? ' stage-btn--active' : ''}`
    btn.textContent = stages[i]!.label
    btn.addEventListener('click', () => {
      pipeStageIndex = i
      updatePipeline()
    })
    stageContainer.appendChild(btn)
  }

  const stage = stages[pipeStageIndex]!
  $('pipeline-stage-desc').textContent = stage.description

  renderSegmentChips($('pipeline-segments'), stage.segments)
  renderStats($('pipeline-stats'), [
    { label: 'segments', value: String(stage.segments.length) },
    { label: 'stage', value: stage.label },
  ])
}

// ─── Demo: Break Kind ─────────────────────────────────────────────

let bkMode: WhiteSpaceMode = 'normal'

function initBreakKindDemo(): void {
  const input = $textarea('breakkind-input')
  const normalBtn = $('bk-mode-normal')
  const prewrapBtn = $('bk-mode-prewrap')

  normalBtn.addEventListener('click', () => {
    bkMode = 'normal'
    normalBtn.classList.add('btn--active')
    prewrapBtn.classList.remove('btn--active')
    updateBreakKind()
  })
  prewrapBtn.addEventListener('click', () => {
    bkMode = 'pre-wrap'
    prewrapBtn.classList.add('btn--active')
    normalBtn.classList.remove('btn--active')
    updateBreakKind()
  })
  input.addEventListener('input', updateBreakKind)
  updateBreakKind()
}

function updateBreakKind(): void {
  const text = $textarea('breakkind-input').value
  const analysis = analyzeText(text, ANALYSIS_PROFILE, bkMode)

  const segments: StageSegment[] = []
  for (let i = 0; i < analysis.len; i++) {
    segments.push({
      text: analysis.texts[i]!,
      kind: analysis.kinds[i]!,
      isWordLike: analysis.isWordLike[i]!,
      start: analysis.starts[i]!,
    })
  }

  renderSegmentChips($('breakkind-segments'), segments)

  const kindCounts: Record<string, number> = {}
  for (let i = 0; i < analysis.len; i++) {
    const k = analysis.kinds[i]!
    kindCounts[k] = (kindCounts[k] ?? 0) + 1
  }
  const statsEntries = [
    { label: 'segments', value: String(analysis.len) },
  ]
  for (const [kind, count] of Object.entries(kindCounts)) {
    statsEntries.push({ label: kind, value: String(count) })
  }
  renderStats($('breakkind-stats'), statsEntries)
}

// ─── Demo: Merge Gallery ──────────────────────────────────────────

type GalleryPreset = {
  label: string
  text: string
  description: string
}

const galleryPresets: GalleryPreset[] = [
  {
    label: 'URL + query',
    text: 'Visit https://example.com/path?q=hello+world for details.',
    description: 'URLs merge into structured units. The query string after ? becomes a separate breakable unit.',
  },
  {
    label: 'Arabic punctuation',
    text: '\u0628\u062F\u0623\u062A \u0627\u0644\u0631\u062D\u0644\u0629:\u0648\u0635\u0644\u0646\u0627 \u0625\u0644\u0649 \u0627\u0644\u0645\u062F\u064A\u0646\u0629.',
    description: 'Arabic no-space punctuation (colon, period) stays attached to adjacent Arabic text.',
  },
  {
    label: 'CJK kinsoku',
    text: '\u4F5C\u8005\u306F\u3055\u3064\u304D\u3001\u300C\u4E0B\u4EBA\u304C\u96E8\u3084\u307F\u3092\u5F85\u3063\u3066\u3044\u305F\u300D\u3068\u66F8\u3044\u305F\u3002',
    description: 'CJK closing quotes and line-start-prohibited punctuation merge into adjacent characters.',
  },
  {
    label: 'Numeric/time',
    text: 'Open 7:00-9:00, capacity \u0968\u096A\u00D7\u096D or 24\u00D77 service.',
    description: 'Numeric expressions with joiners (: - \u00D7 / ,) stay as single units.',
  },
  {
    label: 'NBSP glue',
    text: 'foo\u00A0bar\u00A0baz and separate words here.',
    description: 'NBSP-connected runs merge into unbreakable visible units.',
  },
  {
    label: 'Soft hyphens',
    text: 'The trans\u00ADatlantic and inter\u00ADnational jour\u00ADney.',
    description: 'Soft hyphens are invisible break opportunities. If chosen, a visible hyphen appears.',
  },
  {
    label: 'pre-wrap spaces',
    text: '  indented\ttext\nwith\ttabs  and   spaces',
    description: 'In pre-wrap mode, spaces become preserved-space, tabs become tab, and newlines become hard-break.',
  },
  {
    label: 'Escaped quotes',
    text: 'The value is \\"hello\\" and \\"world\\" today.',
    description: 'Escaped quote clusters like \\"word\\" merge into adjacent text segments.',
  },
  {
    label: 'Mixed script',
    text: 'Hello \u4E16\u754C! AGI \u6625\u5929\u5230\u4E86. \u0628\u062F\u0623\u062A \u0627\u0644\u0631\u062D\u0644\u0629 \uD83D\uDE80',
    description: 'Mixed Latin, CJK, Arabic, and emoji shows how different scripts get different treatment.',
  },
]

let galleryPresetIndex = 0

function initGalleryDemo(): void {
  const presetRow = $('gallery-presets')
  for (let i = 0; i < galleryPresets.length; i++) {
    const btn = document.createElement('button')
    btn.className = `btn${i === galleryPresetIndex ? ' btn--active' : ''}`
    btn.textContent = galleryPresets[i]!.label
    btn.addEventListener('click', () => {
      galleryPresetIndex = i
      // Update button states
      for (const child of Array.from(presetRow.children)) {
        child.classList.remove('btn--active')
      }
      btn.classList.add('btn--active')
      $textarea('gallery-input').value = galleryPresets[i]!.text
      updateGallery()
    })
    presetRow.appendChild(btn)
  }

  const input = $textarea('gallery-input')
  input.value = galleryPresets[0]!.text
  input.addEventListener('input', updateGallery)
  updateGallery()
}

function updateGallery(): void {
  const text = $textarea('gallery-input').value
  // Determine mode from preset
  const preset = galleryPresets[galleryPresetIndex]
  const mode: WhiteSpaceMode = preset?.label === 'pre-wrap spaces' ? 'pre-wrap' : 'normal'

  const stages = explainAnalysisStages(text, mode)
  if (stages.length < 2) {
    $('gallery-before-segs').innerHTML = '<em>Enter text above</em>'
    $('gallery-after-segs').innerHTML = ''
    $('gallery-stats').innerHTML = ''
    return
  }

  // Before = break-kind split stage (index 1)
  const before = stages[1]!
  // After = final merged stage (last)
  const after = stages[stages.length - 1]!

  renderSegmentChips($('gallery-before-segs'), before.segments)
  renderSegmentChips($('gallery-after-segs'), after.segments)

  renderStats($('gallery-stats'), [
    { label: 'before segments', value: String(before.segments.length) },
    { label: 'after segments', value: String(after.segments.length) },
    { label: 'merged away', value: String(before.segments.length - after.segments.length) },
    { label: 'mode', value: mode },
  ])
}

// ─── Demo: Inspector ──────────────────────────────────────────────

let inspMode: WhiteSpaceMode = 'normal'

function initInspectorDemo(): void {
  const input = $textarea('inspector-input')
  const normalBtn = $('insp-mode-normal')
  const prewrapBtn = $('insp-mode-prewrap')

  normalBtn.addEventListener('click', () => {
    inspMode = 'normal'
    normalBtn.classList.add('btn--active')
    prewrapBtn.classList.remove('btn--active')
    updateInspector()
  })
  prewrapBtn.addEventListener('click', () => {
    inspMode = 'pre-wrap'
    prewrapBtn.classList.add('btn--active')
    normalBtn.classList.remove('btn--active')
    updateInspector()
  })
  input.addEventListener('input', updateInspector)
  updateInspector()
}

function updateInspector(): void {
  const text = $textarea('inspector-input').value
  const analysis = analyzeText(text, ANALYSIS_PROFILE, inspMode)

  // Segment chips
  renderAnalysisChips($('inspector-segments'), analysis)

  // Parallel arrays table
  const tbody = $('inspector-tbody')
  tbody.innerHTML = ''
  for (let i = 0; i < analysis.len; i++) {
    const tr = document.createElement('tr')
    const kindBg = kindColors[analysis.kinds[i]!] ?? '#ccc'
    tr.innerHTML = `
      <td>${i}</td>
      <td><code>${escapeSegmentText(analysis.texts[i]!)}</code></td>
      <td><span class="kind-badge" style="background:${kindBg}40; color:${kindBg}">${analysis.kinds[i]}</span></td>
      <td>${analysis.isWordLike[i] ? 'yes' : 'no'}</td>
      <td>${analysis.starts[i]}</td>
    `
    tbody.appendChild(tr)
  }

  // Chunks
  const chunksContainer = $('inspector-chunks')
  chunksContainer.innerHTML = ''
  for (let ci = 0; ci < analysis.chunks.length; ci++) {
    const chunk = analysis.chunks[ci]!
    const box = document.createElement('div')
    box.className = 'chunk-box'
    const segTexts: string[] = []
    for (let si = chunk.startSegmentIndex; si < chunk.endSegmentIndex; si++) {
      segTexts.push(escapeSegmentText(analysis.texts[si]!))
    }
    box.innerHTML = `
      <div class="chunk-box-label">chunk ${ci} (segs ${chunk.startSegmentIndex}..${chunk.endSegmentIndex - 1})</div>
      <div style="font-size:12px">${segTexts.join(' ')}</div>
    `
    chunksContainer.appendChild(box)
  }

  renderStats($('inspector-stats'), [
    { label: 'segments', value: String(analysis.len) },
    { label: 'chunks', value: String(analysis.chunks.length) },
    { label: 'normalized length', value: String(analysis.normalized.length) },
  ])
}

// ─── Demo: Bridge to Measurement ──────────────────────────────────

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

  // Width bars
  const barsContainer = $('bridge-bars')
  barsContainer.innerHTML = ''
  const maxW = Math.max(1, ...prepared.widths)

  for (let i = 0; i < prepared.segments.length; i++) {
    const width = prepared.widths[i]!
    const bar = document.createElement('div')
    bar.className = 'width-bar'
    const height = Math.max(4, (width / maxW) * 80)
    const kind = prepared.kinds[i]!
    const color = kindColors[kind] ?? '#ccc'
    bar.innerHTML = `
      <div class="width-bar-fill" style="height:${height}px; background:${color}"></div>
      <div class="width-bar-label" title="${prepared.segments[i]} (${width.toFixed(1)}px)">${escapeSegmentText(prepared.segments[i]!)}</div>
    `
    bar.title = `${prepared.segments[i]}: ${width.toFixed(1)}px`
    barsContainer.appendChild(bar)
  }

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
    { label: 'segments', value: String(prepared.segments.length) },
    { label: 'width', value: `${maxWidth}px` },
  ])
}

// ─── Boot ─────────────────────────────────────────────────────────

function boot(): void {
  initNormalizeDemo()
  initPipelineDemo()
  initBreakKindDemo()
  initGalleryDemo()
  initInspectorDemo()
  initBridgeDemo()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true })
} else {
  boot()
}
