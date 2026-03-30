class PreparedState {
  constructor(
    public widths: Float64Array,
    public lineEndFitAdvances: Float64Array,
    public kinds: Int32Array,
    public breakableMeta: Int32Array,
    public breakableFlat: Float64Array,
    public breakablePrefixFlat: Float64Array,
    public chunks: Int32Array,
    public simpleLineWalkFastPath: bool,
    public discretionaryHyphenWidth: f64,
    public tabStopAdvance: f64,
    public lineFitEpsilon: f64,
    public preferPrefixWidthsForBreakableRuns: bool,
    public preferEarlySoftHyphenBreak: bool,
  ) {}
}

const KIND_TEXT = 0
const KIND_SPACE = 1
const KIND_PRESERVED_SPACE = 2
const KIND_TAB = 3
const KIND_GLUE = 4
const KIND_ZERO_WIDTH_BREAK = 5
const KIND_SOFT_HYPHEN = 6
const KIND_HARD_BREAK = 7

let preparedStates = new Array<PreparedState>()

let activeState: PreparedState | null = null
let activeMaxWidth = 0.0
let activeLineCount = 0
let activeLineW = 0.0
let activeHasContent = false
let activeLineEndSegmentIndex = 0
let activeLineEndGraphemeIndex = 0
let activePendingBreakSegmentIndex = -1
let activePendingBreakFitWidth = 0.0
let activePendingBreakKind = -1

function canBreakAfter(kind: i32): bool {
  return (
    kind === KIND_SPACE ||
    kind === KIND_PRESERVED_SPACE ||
    kind === KIND_TAB ||
    kind === KIND_ZERO_WIDTH_BREAK ||
    kind === KIND_SOFT_HYPHEN
  )
}

function isSimpleCollapsibleSpace(kind: i32): bool {
  return kind === KIND_SPACE
}

function getTabAdvance(lineWidth: f64, tabStopAdvance: f64): f64 {
  if (tabStopAdvance <= 0) return 0

  const remainder = lineWidth % tabStopAdvance
  if (Math.abs(remainder) <= 1e-6) return tabStopAdvance
  return tabStopAdvance - remainder
}

function getBreakableOffset(segmentIndex: i32): i32 {
  const state = activeState!
  return unchecked(state.breakableMeta[segmentIndex * 4])
}

function getBreakableLength(segmentIndex: i32): i32 {
  const state = activeState!
  return unchecked(state.breakableMeta[segmentIndex * 4 + 1])
}

function getBreakablePrefixOffset(segmentIndex: i32): i32 {
  const state = activeState!
  return unchecked(state.breakableMeta[segmentIndex * 4 + 2])
}

function hasBreakable(segmentIndex: i32): bool {
  return getBreakableOffset(segmentIndex) >= 0
}

function getBreakableAdvance(segmentIndex: i32, graphemeIndex: i32): f64 {
  const state = activeState!
  if (!state.preferPrefixWidthsForBreakableRuns) {
    return unchecked(state.breakableFlat[getBreakableOffset(segmentIndex) + graphemeIndex])
  }

  const prefixOffset = getBreakablePrefixOffset(segmentIndex)
  if (prefixOffset < 0) {
    return unchecked(state.breakableFlat[getBreakableOffset(segmentIndex) + graphemeIndex])
  }

  const prefixIndex = prefixOffset + graphemeIndex
  return unchecked(state.breakablePrefixFlat[prefixIndex]) - (graphemeIndex > 0 ? unchecked(state.breakablePrefixFlat[prefixIndex - 1]) : 0)
}

function clearPendingBreak(): void {
  activePendingBreakSegmentIndex = -1
  activePendingBreakFitWidth = 0
  activePendingBreakKind = -1
}

function emitCurrentLine(): void {
  activeLineCount++
  activeLineW = 0
  activeHasContent = false
  clearPendingBreak()
}

function startLineAtSegment(segmentIndex: i32, width: f64): void {
  activeHasContent = true
  activeLineEndSegmentIndex = segmentIndex + 1
  activeLineEndGraphemeIndex = 0
  activeLineW = width
}

function startLineAtGrapheme(segmentIndex: i32, graphemeIndex: i32, width: f64): void {
  activeHasContent = true
  activeLineEndSegmentIndex = segmentIndex
  activeLineEndGraphemeIndex = graphemeIndex + 1
  activeLineW = width
}

function appendWholeSegment(segmentIndex: i32, width: f64): void {
  if (!activeHasContent) {
    startLineAtSegment(segmentIndex, width)
    return
  }
  activeLineW += width
  activeLineEndSegmentIndex = segmentIndex + 1
  activeLineEndGraphemeIndex = 0
}

function updatePendingBreakForWholeSegment(segmentIndex: i32, segmentWidth: f64): void {
  const state = activeState!
  const kind = unchecked(state.kinds[segmentIndex])
  if (!canBreakAfter(kind)) return
  const fitAdvance = kind === KIND_TAB ? 0 : unchecked(state.lineEndFitAdvances[segmentIndex])
  activePendingBreakSegmentIndex = segmentIndex + 1
  activePendingBreakFitWidth = activeLineW - segmentWidth + fitAdvance
  activePendingBreakKind = kind
}

function appendBreakableSegmentFrom(segmentIndex: i32, startGraphemeIndex: i32): void {
  const state = activeState!
  const gLen = getBreakableLength(segmentIndex)
  for (let g = startGraphemeIndex; g < gLen; g++) {
    const gw = getBreakableAdvance(segmentIndex, g)

    if (!activeHasContent) {
      startLineAtGrapheme(segmentIndex, g, gw)
      continue
    }

    if (activeLineW + gw > activeMaxWidth + state.lineFitEpsilon) {
      emitCurrentLine()
      startLineAtGrapheme(segmentIndex, g, gw)
    } else {
      activeLineW += gw
      activeLineEndSegmentIndex = segmentIndex
      activeLineEndGraphemeIndex = g + 1
    }
  }

  if (activeHasContent && activeLineEndSegmentIndex === segmentIndex && activeLineEndGraphemeIndex === gLen) {
    activeLineEndSegmentIndex = segmentIndex + 1
    activeLineEndGraphemeIndex = 0
  }
}

function appendBreakableSegment(segmentIndex: i32): void {
  appendBreakableSegmentFrom(segmentIndex, 0)
}

function continueSoftHyphenBreakableSegment(segmentIndex: i32): bool {
  const state = activeState!
  if (activePendingBreakKind !== KIND_SOFT_HYPHEN) return false
  if (!hasBreakable(segmentIndex)) return false

  const gLen = getBreakableLength(segmentIndex)
  let fitCount = 0
  let fittedWidth = activeLineW

  if (state.preferPrefixWidthsForBreakableRuns && getBreakablePrefixOffset(segmentIndex) >= 0) {
    const prefixOffset = getBreakablePrefixOffset(segmentIndex)
    while (fitCount < gLen) {
      const nextWidth = activeLineW + unchecked(state.breakablePrefixFlat[prefixOffset + fitCount])
      const nextLineWidth = fitCount + 1 < gLen ? nextWidth + state.discretionaryHyphenWidth : nextWidth
      if (nextLineWidth > activeMaxWidth + state.lineFitEpsilon) break
      fittedWidth = nextWidth
      fitCount++
    }
  } else {
    const offset = getBreakableOffset(segmentIndex)
    while (fitCount < gLen) {
      const nextWidth = fittedWidth + unchecked(state.breakableFlat[offset + fitCount])
      const nextLineWidth = fitCount + 1 < gLen ? nextWidth + state.discretionaryHyphenWidth : nextWidth
      if (nextLineWidth > activeMaxWidth + state.lineFitEpsilon) break
      fittedWidth = nextWidth
      fitCount++
    }
  }

  if (fitCount === 0) return false

  activeLineW = fittedWidth
  activeLineEndSegmentIndex = segmentIndex
  activeLineEndGraphemeIndex = fitCount
  clearPendingBreak()

  if (fitCount === gLen) {
    activeLineEndSegmentIndex = segmentIndex + 1
    activeLineEndGraphemeIndex = 0
    return true
  }

  emitCurrentLine()
  appendBreakableSegmentFrom(segmentIndex, fitCount)
  return true
}

function countPreparedLinesSimple(state: PreparedState, maxWidth: f64): i32 {
  const widths = state.widths
  const kinds = state.kinds
  if (widths.length === 0) return 0

  let lineCount = 0
  let lineW = 0.0
  let hasContent = false

  for (let i = 0; i < widths.length; i++) {
    const w = unchecked(widths[i])
    const kind = unchecked(kinds[i])

    if (!hasContent) {
      if (w > maxWidth && hasBreakable(i)) {
        const gLen = getBreakableLength(i)
        lineW = 0
        for (let g = 0; g < gLen; g++) {
          const gw = getBreakableAdvance(i, g)
          if (lineW > 0 && lineW + gw > maxWidth + state.lineFitEpsilon) {
            lineCount++
            lineW = gw
          } else {
            if (lineW === 0) lineCount++
            lineW += gw
          }
        }
      } else {
        lineW = w
        lineCount++
      }
      hasContent = true
      continue
    }

    const newW = lineW + w
    if (newW > maxWidth + state.lineFitEpsilon) {
      if (isSimpleCollapsibleSpace(kind)) continue

      if (w > maxWidth && hasBreakable(i)) {
        lineW = 0
        const gLen = getBreakableLength(i)
        for (let g = 0; g < gLen; g++) {
          const gw = getBreakableAdvance(i, g)
          if (lineW > 0 && lineW + gw > maxWidth + state.lineFitEpsilon) {
            lineCount++
            lineW = gw
          } else {
            if (lineW === 0) lineCount++
            lineW += gw
          }
        }
      } else {
        lineW = w
        lineCount++
      }
      hasContent = true
      continue
    }

    lineW = newW
  }

  if (!hasContent) return lineCount + 1
  return lineCount
}

function countPreparedLinesGeneral(state: PreparedState, maxWidth: f64): i32 {
  const widths = state.widths
  const kinds = state.kinds
  const chunks = state.chunks
  if (widths.length === 0 || chunks.length === 0) return 0

  activeState = state
  activeMaxWidth = maxWidth
  activeLineCount = 0
  activeLineW = 0
  activeHasContent = false
  activeLineEndSegmentIndex = 0
  activeLineEndGraphemeIndex = 0
  clearPendingBreak()

  for (let chunkIndex = 0; chunkIndex < chunks.length; chunkIndex += 3) {
    const chunkStart = unchecked(chunks[chunkIndex])
    const chunkEnd = unchecked(chunks[chunkIndex + 1])
    const chunkConsumedEnd = unchecked(chunks[chunkIndex + 2])

    if (chunkStart === chunkEnd) {
      activeLineCount++
      clearPendingBreak()
      continue
    }

    activeHasContent = false
    activeLineW = 0
    activeLineEndSegmentIndex = chunkStart
    activeLineEndGraphemeIndex = 0
    clearPendingBreak()

    let i = chunkStart
    while (i < chunkEnd) {
      const kind = unchecked(kinds[i])
      const w = kind === KIND_TAB ? getTabAdvance(activeLineW, state.tabStopAdvance) : unchecked(widths[i])

      if (kind === KIND_SOFT_HYPHEN) {
        if (activeHasContent) {
          activeLineEndSegmentIndex = i + 1
          activeLineEndGraphemeIndex = 0
          activePendingBreakSegmentIndex = i + 1
          activePendingBreakFitWidth = activeLineW + state.discretionaryHyphenWidth
          activePendingBreakKind = kind
        }
        i++
        continue
      }

      if (!activeHasContent) {
        if (w > maxWidth && hasBreakable(i)) {
          appendBreakableSegment(i)
        } else {
          startLineAtSegment(i, w)
        }
        updatePendingBreakForWholeSegment(i, w)
        i++
        continue
      }

      const newW = activeLineW + w
      if (newW > maxWidth + state.lineFitEpsilon) {
        const currentBreakFitWidth = activeLineW + (kind === KIND_TAB ? 0 : unchecked(state.lineEndFitAdvances[i]))

        if (
          activePendingBreakKind === KIND_SOFT_HYPHEN &&
          state.preferEarlySoftHyphenBreak &&
          activePendingBreakFitWidth <= maxWidth + state.lineFitEpsilon
        ) {
          emitCurrentLine()
          continue
        }

        if (activePendingBreakKind === KIND_SOFT_HYPHEN && continueSoftHyphenBreakableSegment(i)) {
          i++
          continue
        }

        if (canBreakAfter(kind) && currentBreakFitWidth <= maxWidth + state.lineFitEpsilon) {
          appendWholeSegment(i, w)
          emitCurrentLine()
          i++
          continue
        }

        if (activePendingBreakSegmentIndex >= 0 && activePendingBreakFitWidth <= maxWidth + state.lineFitEpsilon) {
          emitCurrentLine()
          continue
        }

        if (w > maxWidth && hasBreakable(i)) {
          emitCurrentLine()
          appendBreakableSegment(i)
          i++
          continue
        }

        emitCurrentLine()
        continue
      }

      appendWholeSegment(i, w)
      updatePendingBreakForWholeSegment(i, w)
      i++
    }

    if (activeHasContent) {
      activeLineCount++
      clearPendingBreak()
    }

    if (activePendingBreakSegmentIndex === chunkConsumedEnd) {
      activeLineEndSegmentIndex = chunkConsumedEnd
      activeLineEndGraphemeIndex = 0
    }
  }

  return activeLineCount
}

export function clearPreparedStates(): void {
  preparedStates = new Array<PreparedState>()
}

export function createPreparedState(
  widths: Float64Array,
  lineEndFitAdvances: Float64Array,
  kinds: Int32Array,
  breakableMeta: Int32Array,
  breakableFlat: Float64Array,
  breakablePrefixFlat: Float64Array,
  chunks: Int32Array,
  simpleLineWalkFastPath: bool,
  discretionaryHyphenWidth: f64,
  tabStopAdvance: f64,
  lineFitEpsilon: f64,
  preferPrefixWidthsForBreakableRuns: bool,
  preferEarlySoftHyphenBreak: bool,
): i32 {
  preparedStates.push(new PreparedState(
    widths,
    lineEndFitAdvances,
    kinds,
    breakableMeta,
    breakableFlat,
    breakablePrefixFlat,
    chunks,
    simpleLineWalkFastPath,
    discretionaryHyphenWidth,
    tabStopAdvance,
    lineFitEpsilon,
    preferPrefixWidthsForBreakableRuns,
    preferEarlySoftHyphenBreak,
  ))
  return preparedStates.length - 1
}

export function countPreparedLines(handle: i32, maxWidth: f64): i32 {
  const state = unchecked(preparedStates[handle])
  activeState = state
  return state.simpleLineWalkFastPath
    ? countPreparedLinesSimple(state, maxWidth)
    : countPreparedLinesGeneral(state, maxWidth)
}

export function layoutHeight(handle: i32, maxWidth: f64, lineHeight: f64): f64 {
  return <f64>countPreparedLines(handle, maxWidth) * lineHeight
}

export function countPreparedLinesBatch(handles: Int32Array, widths: Float64Array, repeats: i32): i32 {
  let total = 0
  for (let repeatIndex = 0; repeatIndex < repeats; repeatIndex++) {
    for (let widthIndex = 0; widthIndex < widths.length; widthIndex++) {
      const maxWidth = unchecked(widths[widthIndex])
      for (let handleIndex = 0; handleIndex < handles.length; handleIndex++) {
        total += countPreparedLines(unchecked(handles[handleIndex]), maxWidth)
      }
    }
  }
  return total
}

export function getPreparedStateCount(): i32 {
  return preparedStates.length
}
