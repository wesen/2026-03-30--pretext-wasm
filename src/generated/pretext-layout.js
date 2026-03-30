export async function instantiate(module, imports = {}) {
  const adaptedImports = {
    env: Object.setPrototypeOf({
      abort(message, fileName, lineNumber, columnNumber) {
        // ~lib/builtins/abort(~lib/string/String | null?, ~lib/string/String | null?, u32?, u32?) => void
        message = __liftString(message >>> 0);
        fileName = __liftString(fileName >>> 0);
        lineNumber = lineNumber >>> 0;
        columnNumber = columnNumber >>> 0;
        (() => {
          // @external.js
          throw Error(`${message} in ${fileName}:${lineNumber}:${columnNumber}`);
        })();
      },
    }, Object.assign(Object.create(globalThis), imports.env || {})),
  };
  const { exports } = await WebAssembly.instantiate(module, adaptedImports);
  const memory = exports.memory || imports.env.memory;
  const adaptedExports = Object.setPrototypeOf({
    createPreparedState(widths, lineEndFitAdvances, kinds, breakableMeta, breakableFlat, breakablePrefixFlat, chunks, simpleLineWalkFastPath, discretionaryHyphenWidth, tabStopAdvance, lineFitEpsilon, preferPrefixWidthsForBreakableRuns, preferEarlySoftHyphenBreak) {
      // assembly/pretext-layout/createPreparedState(~lib/typedarray/Float64Array, ~lib/typedarray/Float64Array, ~lib/typedarray/Int32Array, ~lib/typedarray/Int32Array, ~lib/typedarray/Float64Array, ~lib/typedarray/Float64Array, ~lib/typedarray/Int32Array, bool, f64, f64, f64, bool, bool) => i32
      widths = __retain(__lowerTypedArray(Float64Array, 5, 3, widths) || __notnull());
      lineEndFitAdvances = __retain(__lowerTypedArray(Float64Array, 5, 3, lineEndFitAdvances) || __notnull());
      kinds = __retain(__lowerTypedArray(Int32Array, 6, 2, kinds) || __notnull());
      breakableMeta = __retain(__lowerTypedArray(Int32Array, 6, 2, breakableMeta) || __notnull());
      breakableFlat = __retain(__lowerTypedArray(Float64Array, 5, 3, breakableFlat) || __notnull());
      breakablePrefixFlat = __retain(__lowerTypedArray(Float64Array, 5, 3, breakablePrefixFlat) || __notnull());
      chunks = __lowerTypedArray(Int32Array, 6, 2, chunks) || __notnull();
      simpleLineWalkFastPath = simpleLineWalkFastPath ? 1 : 0;
      preferPrefixWidthsForBreakableRuns = preferPrefixWidthsForBreakableRuns ? 1 : 0;
      preferEarlySoftHyphenBreak = preferEarlySoftHyphenBreak ? 1 : 0;
      try {
        return exports.createPreparedState(widths, lineEndFitAdvances, kinds, breakableMeta, breakableFlat, breakablePrefixFlat, chunks, simpleLineWalkFastPath, discretionaryHyphenWidth, tabStopAdvance, lineFitEpsilon, preferPrefixWidthsForBreakableRuns, preferEarlySoftHyphenBreak);
      } finally {
        __release(widths);
        __release(lineEndFitAdvances);
        __release(kinds);
        __release(breakableMeta);
        __release(breakableFlat);
        __release(breakablePrefixFlat);
      }
    },
    countPreparedLinesBatch(handles, widths, repeats) {
      // assembly/pretext-layout/countPreparedLinesBatch(~lib/typedarray/Int32Array, ~lib/typedarray/Float64Array, i32) => i32
      handles = __retain(__lowerTypedArray(Int32Array, 6, 2, handles) || __notnull());
      widths = __lowerTypedArray(Float64Array, 5, 3, widths) || __notnull();
      try {
        return exports.countPreparedLinesBatch(handles, widths, repeats);
      } finally {
        __release(handles);
      }
    },
  }, exports);
  function __liftString(pointer) {
    if (!pointer) return null;
    const
      end = pointer + new Uint32Array(memory.buffer)[pointer - 4 >>> 2] >>> 1,
      memoryU16 = new Uint16Array(memory.buffer);
    let
      start = pointer >>> 1,
      string = "";
    while (end - start > 1024) string += String.fromCharCode(...memoryU16.subarray(start, start += 1024));
    return string + String.fromCharCode(...memoryU16.subarray(start, end));
  }
  function __lowerTypedArray(constructor, id, align, values) {
    if (values == null) return 0;
    const
      length = values.length,
      buffer = exports.__pin(exports.__new(length << align, 1)) >>> 0,
      header = exports.__new(12, id) >>> 0;
    __setU32(header + 0, buffer);
    __dataview.setUint32(header + 4, buffer, true);
    __dataview.setUint32(header + 8, length << align, true);
    new constructor(memory.buffer, buffer, length).set(values);
    exports.__unpin(buffer);
    return header;
  }
  const refcounts = new Map();
  function __retain(pointer) {
    if (pointer) {
      const refcount = refcounts.get(pointer);
      if (refcount) refcounts.set(pointer, refcount + 1);
      else refcounts.set(exports.__pin(pointer), 1);
    }
    return pointer;
  }
  function __release(pointer) {
    if (pointer) {
      const refcount = refcounts.get(pointer);
      if (refcount === 1) exports.__unpin(pointer), refcounts.delete(pointer);
      else if (refcount) refcounts.set(pointer, refcount - 1);
      else throw Error(`invalid refcount '${refcount}' for reference '${pointer}'`);
    }
  }
  function __notnull() {
    throw TypeError("value must not be null");
  }
  let __dataview = new DataView(memory.buffer);
  function __setU32(pointer, value) {
    try {
      __dataview.setUint32(pointer, value, true);
    } catch {
      __dataview = new DataView(memory.buffer);
      __dataview.setUint32(pointer, value, true);
    }
  }
  return adaptedExports;
}
