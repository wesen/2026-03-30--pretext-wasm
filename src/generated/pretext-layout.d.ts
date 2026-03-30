declare namespace __AdaptedExports {
  /** Exported memory */
  export const memory: WebAssembly.Memory;
  /**
   * assembly/pretext-layout/clearPreparedStates
   */
  export function clearPreparedStates(): void;
  /**
   * assembly/pretext-layout/createPreparedState
   * @param widths `~lib/typedarray/Float64Array`
   * @param lineEndFitAdvances `~lib/typedarray/Float64Array`
   * @param kinds `~lib/typedarray/Int32Array`
   * @param breakableMeta `~lib/typedarray/Int32Array`
   * @param breakableFlat `~lib/typedarray/Float64Array`
   * @param breakablePrefixFlat `~lib/typedarray/Float64Array`
   * @param chunks `~lib/typedarray/Int32Array`
   * @param simpleLineWalkFastPath `bool`
   * @param discretionaryHyphenWidth `f64`
   * @param tabStopAdvance `f64`
   * @param lineFitEpsilon `f64`
   * @param preferPrefixWidthsForBreakableRuns `bool`
   * @param preferEarlySoftHyphenBreak `bool`
   * @returns `i32`
   */
  export function createPreparedState(widths: Float64Array, lineEndFitAdvances: Float64Array, kinds: Int32Array, breakableMeta: Int32Array, breakableFlat: Float64Array, breakablePrefixFlat: Float64Array, chunks: Int32Array, simpleLineWalkFastPath: boolean, discretionaryHyphenWidth: number, tabStopAdvance: number, lineFitEpsilon: number, preferPrefixWidthsForBreakableRuns: boolean, preferEarlySoftHyphenBreak: boolean): number;
  /**
   * assembly/pretext-layout/countPreparedLines
   * @param handle `i32`
   * @param maxWidth `f64`
   * @returns `i32`
   */
  export function countPreparedLines(handle: number, maxWidth: number): number;
  /**
   * assembly/pretext-layout/layoutHeight
   * @param handle `i32`
   * @param maxWidth `f64`
   * @param lineHeight `f64`
   * @returns `f64`
   */
  export function layoutHeight(handle: number, maxWidth: number, lineHeight: number): number;
  /**
   * assembly/pretext-layout/countPreparedLinesBatch
   * @param handles `~lib/typedarray/Int32Array`
   * @param widths `~lib/typedarray/Float64Array`
   * @param repeats `i32`
   * @returns `i32`
   */
  export function countPreparedLinesBatch(handles: Int32Array, widths: Float64Array, repeats: number): number;
  /**
   * assembly/pretext-layout/getPreparedStateCount
   * @returns `i32`
   */
  export function getPreparedStateCount(): number;
}
/** Instantiates the compiled WebAssembly module with the given imports. */
export declare function instantiate(module: WebAssembly.Module, imports: {
  env: unknown,
}): Promise<typeof __AdaptedExports>;
