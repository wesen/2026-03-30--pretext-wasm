import type { SegmentBreakKind } from './analysis.ts'
import type { PreparedText } from './layout.ts'
import { getEngineProfile } from './measurement.ts'
import { instantiate as instantiateWasmBindings } from './generated/pretext-layout.js'

type InternalPreparedText = PreparedText & {
  widths: number[]
  lineEndFitAdvances: number[]
  kinds: SegmentBreakKind[]
  simpleLineWalkFastPath: boolean
  breakableWidths: (number[] | null)[]
  breakablePrefixWidths: (number[] | null)[]
  discretionaryHyphenWidth: number
  tabStopAdvance: number
  chunks: Array<{
    startSegmentIndex: number
    endSegmentIndex: number
    consumedEndSegmentIndex: number
  }>
}

export type WasmPreparedUpload = {
  handle: number
  segmentCount: number
  chunkCount: number
  breakableSegmentCount: number
  breakableGraphemeCount: number
  bytesCopied: number
}

export type PretextWasmLayout = {
  reset(): void
  upload(prepared: PreparedText): WasmPreparedUpload
  getUpload(prepared: PreparedText): WasmPreparedUpload | null
  countLines(prepared: PreparedText, maxWidth: number): number
  layoutHeight(prepared: PreparedText, maxWidth: number, lineHeight: number): number
  countLinesBatch(prepared: readonly PreparedText[], widths: readonly number[] | Float64Array, repeats?: number): number
  getPreparedStateCount(): number
}

const KIND_CODES: Record<SegmentBreakKind, number> = {
  text: 0,
  space: 1,
  'preserved-space': 2,
  tab: 3,
  glue: 4,
  'zero-width-break': 5,
  'soft-hyphen': 6,
  'hard-break': 7,
}

let runtimePromise: Promise<PretextWasmLayout> | null = null

export function getCachedPretextWasmLayout(): Promise<PretextWasmLayout> {
  runtimePromise ??= createRuntime()
  return runtimePromise
}

export const getPretextWasmLayout = getCachedPretextWasmLayout

async function createRuntime(): Promise<PretextWasmLayout> {
  const module = await loadWasmModule()
  const wasm = await instantiateWasmBindings(module, { env: {} })
  let uploads = new WeakMap<PreparedText, WasmPreparedUpload>()

  function getInternalPrepared(prepared: PreparedText): InternalPreparedText {
    return prepared as InternalPreparedText
  }

  function ensureUpload(prepared: PreparedText): WasmPreparedUpload {
    const cached = uploads.get(prepared)
    if (cached !== undefined) return cached

    const internal = getInternalPrepared(prepared)
    const widths = Float64Array.from(internal.widths)
    const lineEndFitAdvances = Float64Array.from(internal.lineEndFitAdvances)
    const kinds = new Int32Array(internal.kinds.length)
    const breakableMeta = new Int32Array(internal.kinds.length * 4)
    const chunks = new Int32Array(internal.chunks.length * 3)

    let breakableSegmentCount = 0
    let breakableGraphemeCount = 0
    let flatBreakableLength = 0
    let flatBreakablePrefixLength = 0

    for (let segmentIndex = 0; segmentIndex < internal.kinds.length; segmentIndex++) {
      kinds[segmentIndex] = KIND_CODES[internal.kinds[segmentIndex]!]

      const breakable = internal.breakableWidths[segmentIndex] ?? null
      const breakablePrefix = internal.breakablePrefixWidths[segmentIndex] ?? null
      const metaBase = segmentIndex * 4

      if (breakable === null) {
        breakableMeta[metaBase] = -1
        breakableMeta[metaBase + 1] = 0
        breakableMeta[metaBase + 2] = -1
        breakableMeta[metaBase + 3] = 0
        continue
      }

      breakableSegmentCount++
      breakableGraphemeCount += breakable.length
      breakableMeta[metaBase] = flatBreakableLength
      breakableMeta[metaBase + 1] = breakable.length
      breakableMeta[metaBase + 2] = breakablePrefix === null ? -1 : flatBreakablePrefixLength
      breakableMeta[metaBase + 3] = breakablePrefix?.length ?? 0
      flatBreakableLength += breakable.length
      flatBreakablePrefixLength += breakablePrefix?.length ?? 0
    }

    const breakableFlat = new Float64Array(flatBreakableLength)
    const breakablePrefixFlat = new Float64Array(flatBreakablePrefixLength)

    let flatBreakableIndex = 0
    let flatBreakablePrefixIndex = 0
    for (let segmentIndex = 0; segmentIndex < internal.kinds.length; segmentIndex++) {
      const breakable = internal.breakableWidths[segmentIndex] ?? null
      if (breakable !== null) {
        breakableFlat.set(breakable, flatBreakableIndex)
        flatBreakableIndex += breakable.length
      }

      const breakablePrefix = internal.breakablePrefixWidths[segmentIndex] ?? null
      if (breakablePrefix !== null) {
        breakablePrefixFlat.set(breakablePrefix, flatBreakablePrefixIndex)
        flatBreakablePrefixIndex += breakablePrefix.length
      }
    }

    for (let chunkIndex = 0; chunkIndex < internal.chunks.length; chunkIndex++) {
      const chunk = internal.chunks[chunkIndex]!
      const chunkBase = chunkIndex * 3
      chunks[chunkBase] = chunk.startSegmentIndex
      chunks[chunkBase + 1] = chunk.endSegmentIndex
      chunks[chunkBase + 2] = chunk.consumedEndSegmentIndex
    }

    const engineProfile = getEngineProfile()
    const handle = wasm.createPreparedState(
      widths,
      lineEndFitAdvances,
      kinds,
      breakableMeta,
      breakableFlat,
      breakablePrefixFlat,
      chunks,
      internal.simpleLineWalkFastPath,
      internal.discretionaryHyphenWidth,
      internal.tabStopAdvance,
      engineProfile.lineFitEpsilon,
      engineProfile.preferPrefixWidthsForBreakableRuns,
      engineProfile.preferEarlySoftHyphenBreak,
    )

    const upload: WasmPreparedUpload = {
      handle,
      segmentCount: internal.kinds.length,
      chunkCount: internal.chunks.length,
      breakableSegmentCount,
      breakableGraphemeCount,
      bytesCopied:
        widths.byteLength +
        lineEndFitAdvances.byteLength +
        kinds.byteLength +
        breakableMeta.byteLength +
        breakableFlat.byteLength +
        breakablePrefixFlat.byteLength +
        chunks.byteLength,
    }
    uploads.set(prepared, upload)
    return upload
  }

  return {
    reset(): void {
      wasm.clearPreparedStates()
      uploads = new WeakMap<PreparedText, WasmPreparedUpload>()
    },
    upload(prepared: PreparedText): WasmPreparedUpload {
      return ensureUpload(prepared)
    },
    getUpload(prepared: PreparedText): WasmPreparedUpload | null {
      return uploads.get(prepared) ?? null
    },
    countLines(prepared: PreparedText, maxWidth: number): number {
      return wasm.countPreparedLines(ensureUpload(prepared).handle, maxWidth)
    },
    layoutHeight(prepared: PreparedText, maxWidth: number, lineHeight: number): number {
      return wasm.layoutHeight(ensureUpload(prepared).handle, maxWidth, lineHeight)
    },
    countLinesBatch(prepared: readonly PreparedText[], widths: readonly number[] | Float64Array, repeats = 1): number {
      const handles = new Int32Array(prepared.length)
      for (let index = 0; index < prepared.length; index++) {
        handles[index] = ensureUpload(prepared[index]!).handle
      }
      const widthArray = widths instanceof Float64Array ? widths : Float64Array.from(widths)
      return wasm.countPreparedLinesBatch(handles, widthArray, repeats)
    },
    getPreparedStateCount(): number {
      return wasm.getPreparedStateCount()
    },
  }
}

async function loadWasmModule(): Promise<WebAssembly.Module> {
  const wasmUrl = new URL('./generated/pretext-layout.wasm', import.meta.url)

  if (typeof window === 'undefined') {
    const dynamicImport = Function('specifier', 'return import(specifier)') as <T>(specifier: string) => Promise<T>
    const { readFile } = await dynamicImport<{ readFile(path: URL): Promise<Uint8Array> }>('node:fs/promises')
    const bytes = await readFile(wasmUrl)
    return WebAssembly.compile(bytes)
  }

  const response = await fetch(wasmUrl)
  if (!response.ok) {
    throw new Error(`Failed to load pretext wasm: ${response.status} ${response.statusText}`)
  }
  return WebAssembly.compile(await response.arrayBuffer())
}
