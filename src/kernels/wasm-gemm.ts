import type { CpuKernelId, KernelPrecision } from './types.ts'

export type WasmGemmExportName = `gemm_${KernelPrecision}_${CpuKernelId}`

export interface FreestandingGemmWasmExports {
  gemm_f64_naive_ijk(aPtr: number, bPtr: number, cPtr: number, n: number): void
  gemm_f64_reordered_ikj(aPtr: number, bPtr: number, cPtr: number, n: number): void
  gemm_f64_tiled_b32(aPtr: number, bPtr: number, cPtr: number, n: number): void
  gemm_f64_simd128(aPtr: number, bPtr: number, cPtr: number, n: number): void
  gemm_f32_naive_ijk(aPtr: number, bPtr: number, cPtr: number, n: number): void
  gemm_f32_reordered_ikj(aPtr: number, bPtr: number, cPtr: number, n: number): void
  gemm_f32_tiled_b32(aPtr: number, bPtr: number, cPtr: number, n: number): void
  gemm_f32_simd128(aPtr: number, bPtr: number, cPtr: number, n: number): void
  stream_triad_f64(aPtr: number, bPtr: number, cPtr: number, len: number): void
}

const VAL_I32 = 0x7f
const VAL_F32 = 0x7d
const VAL_F64 = 0x7c
const VAL_V128 = 0x7b

function uleb(value: number): number[] {
  let v = value >>> 0
  const out: number[] = []
  do {
    let byte = v & 0x7f
    v >>>= 7
    if (v !== 0) byte |= 0x80
    out.push(byte)
  } while (v !== 0)
  return out
}

function sleb(value: number): number[] {
  let v = value | 0
  const out: number[] = []
  let more = true
  while (more) {
    let byte = v & 0x7f
    v >>= 7
    const signBit = (byte & 0x40) !== 0
    if ((v === 0 && !signBit) || (v === -1 && signBit)) {
      more = false
    } else {
      byte |= 0x80
    }
    out.push(byte)
  }
  return out
}

function encodeString(str: string): number[] {
  const bytes = new TextEncoder().encode(str)
  return [...uleb(bytes.length), ...bytes]
}

function encodeSection(id: number, payload: readonly number[]): number[] {
  return [id, ...uleb(payload.length), ...payload]
}

function f32Const(val: number): number[] {
  const buf = new ArrayBuffer(4)
  new DataView(buf).setFloat32(0, val, true)
  return [0x43, ...new Uint8Array(buf)]
}

function f64Const(val: number): number[] {
  const buf = new ArrayBuffer(8)
  new DataView(buf).setFloat64(0, val, true)
  return [0x44, ...new Uint8Array(buf)]
}

const lget = (idx: number): number[] => [0x20, ...uleb(idx)]
const lset = (idx: number): number[] => [0x21, ...uleb(idx)]
const i32c = (val: number): number[] => [0x41, ...sleb(val)]

const I32_LT_S = 0x48
const I32_GT_S = 0x4a
const I32_GE_S = 0x4e
const I32_ADD = 0x6a
const I32_SUB = 0x6b
const I32_MUL = 0x6c
const I32_SHL = 0x74
const SELECT = 0x1b

function simdOp(subOpcode: number, extra: readonly number[] = []): number[] {
  return [0xfd, ...uleb(subOpcode), ...extra]
}

function v128Load(alignLog2: number, offset = 0): number[] {
  return simdOp(0, [...uleb(alignLog2), ...uleb(offset)])
}

function v128Store(alignLog2: number, offset = 0): number[] {
  return simdOp(11, [...uleb(alignLog2), ...uleb(offset)])
}

function v128LoadSplat(isF64: boolean, offset = 0): number[] {
  return isF64
    ? simdOp(10, [0x03, ...uleb(offset)]) // v128.load64_splat
    : simdOp(9, [0x02, ...uleb(offset)]) // v128.load32_splat
}

const v128ZeroConst = (): number[] => simdOp(12, new Array<number>(16).fill(0))

function scalarLoad(isF64: boolean, offset = 0): number[] {
  return isF64 ? [0x2b, 0x03, ...uleb(offset)] : [0x2a, 0x02, ...uleb(offset)]
}

function scalarStore(isF64: boolean, offset = 0): number[] {
  return isF64 ? [0x39, 0x03, ...uleb(offset)] : [0x38, 0x02, ...uleb(offset)]
}

const scalarZero = (isF64: boolean): number[] => (isF64 ? f64Const(0) : f32Const(0))
const scalarAdd = (isF64: boolean): number => (isF64 ? 0xa0 : 0x92)
const scalarMul = (isF64: boolean): number => (isF64 ? 0xa2 : 0x94)
const vecAdd = (isF64: boolean): number[] => (isF64 ? simdOp(240) : simdOp(228))
const vecMul = (isF64: boolean): number[] => (isF64 ? simdOp(242) : simdOp(230))

function emitWhile(exitCond: readonly number[], body: readonly number[]): number[] {
  return [
    0x02,
    0x40, // block
    0x03,
    0x40, // loop
    ...exitCond,
    0x0d,
    0x01, // br_if 1 (break block)
    ...body,
    0x0c,
    0x00, // br 0 (continue loop)
    0x0b, // end loop
    0x0b, // end block
  ]
}

function emitGuardPositiveN(nLocal: number): number[] {
  return [
    0x02,
    0x40,
    ...lget(nLocal),
    ...i32c(0),
    I32_GT_S,
    0x0d,
    0x00,
    0x0f, // return if n <= 0
    0x0b,
  ]
}

/** min_s(local + constStep, limitLocal) */
function emitMinStep(baseLocal: number, step: number, limitLocal: number): number[] {
  const stepped = [...lget(baseLocal), ...i32c(step), I32_ADD]
  return [
    ...stepped,
    ...lget(limitLocal),
    ...stepped,
    ...lget(limitLocal),
    I32_LT_S,
    SELECT,
  ]
}

/** Zeroes [ptr .. ptr + n * rowBytes) using 16B v128 stores + scalar tail. */
function emitZeroMatrix(
  cPtrLocal: number,
  nLocal: number,
  rowBytesLocal: number,
  curPtrLocal: number,
  endPtrLocal: number,
  vecEndLocal: number,
  isF64: boolean,
): number[] {
  const elemBytes = isF64 ? 8 : 4
  const align = isF64 ? 3 : 2
  return [
    ...lget(cPtrLocal),
    ...lset(curPtrLocal),
    ...lget(cPtrLocal),
    ...lget(nLocal),
    ...lget(rowBytesLocal),
    I32_MUL,
    I32_ADD,
    ...lset(endPtrLocal),
    ...lget(endPtrLocal),
    ...i32c(16),
    I32_SUB,
    ...lset(vecEndLocal),
    ...emitWhile(
      [...lget(curPtrLocal), ...lget(vecEndLocal), I32_GT_S],
      [
        ...lget(curPtrLocal),
        ...v128ZeroConst(),
        ...v128Store(align, 0),
        ...lget(curPtrLocal),
        ...i32c(16),
        I32_ADD,
        ...lset(curPtrLocal),
      ],
    ),
    ...emitWhile(
      [...lget(curPtrLocal), ...lget(endPtrLocal), I32_GE_S],
      [
        ...lget(curPtrLocal),
        ...scalarZero(isF64),
        ...scalarStore(isF64, 0),
        ...lget(curPtrLocal),
        ...i32c(elemBytes),
        I32_ADD,
        ...lset(curPtrLocal),
      ],
    ),
  ]
}

function encodeFuncBody(
  localGroups: readonly (readonly [number, number])[],
  instructions: readonly number[],
): number[] {
  const localsBytes = [
    ...uleb(localGroups.length),
    ...localGroups.flatMap(([count, valType]) => [...uleb(count), valType]),
  ]
  const body = [...localsBytes, ...instructions, 0x0b]
  return [...uleb(body.length), ...body]
}

function emitNaiveIjkBody(isF64: boolean): number[] {
  const elemShift = isF64 ? 3 : 2
  const elemBytes = isF64 ? 8 : 4
  // Params: 0=aPtr, 1=bPtr, 2=cPtr, 3=n
  // Locals: 4=i, 5=j, 6=k, 7=rowBytes, 8=aRowPtr, 9=aCurPtr, 10=bCurPtr, 11=sum
  const aPtr = 0
  const bPtr = 1
  const cPtr = 2
  const n = 3
  const i = 4
  const j = 5
  const k = 6
  const rowBytes = 7
  const aRowPtr = 8
  const aCurPtr = 9
  const bCurPtr = 10
  const sum = 11

  const code = [
    ...emitGuardPositiveN(n),
    ...lget(n),
    ...i32c(elemShift),
    I32_SHL,
    ...lset(rowBytes),
    ...i32c(0),
    ...lset(i),
    ...emitWhile(
      [...lget(i), ...lget(n), I32_GE_S],
      [
        ...lget(aPtr),
        ...lget(i),
        ...lget(rowBytes),
        I32_MUL,
        I32_ADD,
        ...lset(aRowPtr),
        ...i32c(0),
        ...lset(j),
        ...emitWhile(
          [...lget(j), ...lget(n), I32_GE_S],
          [
            ...scalarZero(isF64),
            ...lset(sum),
            ...lget(aRowPtr),
            ...lset(aCurPtr),
            ...lget(bPtr),
            ...lget(j),
            ...i32c(elemShift),
            I32_SHL,
            I32_ADD,
            ...lset(bCurPtr),
            ...i32c(0),
            ...lset(k),
            ...emitWhile(
              [...lget(k), ...lget(n), I32_GE_S],
              [
                ...lget(sum),
                ...lget(aCurPtr),
                ...scalarLoad(isF64),
                ...lget(bCurPtr),
                ...scalarLoad(isF64),
                scalarMul(isF64),
                scalarAdd(isF64),
                ...lset(sum),
                ...lget(aCurPtr),
                ...i32c(elemBytes),
                I32_ADD,
                ...lset(aCurPtr),
                ...lget(bCurPtr),
                ...lget(rowBytes),
                I32_ADD,
                ...lset(bCurPtr),
                ...lget(k),
                ...i32c(1),
                I32_ADD,
                ...lset(k),
              ],
            ),
            ...lget(cPtr),
            ...lget(i),
            ...lget(rowBytes),
            I32_MUL,
            I32_ADD,
            ...lget(j),
            ...i32c(elemShift),
            I32_SHL,
            I32_ADD,
            ...lget(sum),
            ...scalarStore(isF64),
            ...lget(j),
            ...i32c(1),
            I32_ADD,
            ...lset(j),
          ],
        ),
        ...lget(i),
        ...i32c(1),
        I32_ADD,
        ...lset(i),
      ],
    ),
  ]

  return encodeFuncBody(
    [
      [7, VAL_I32],
      [1, isF64 ? VAL_F64 : VAL_F32],
    ],
    code,
  )
}

function emitReorderedIkjBody(isF64: boolean): number[] {
  const elemShift = isF64 ? 3 : 2
  const elemBytes = isF64 ? 8 : 4
  // Params: 0=aPtr, 1=bPtr, 2=cPtr, 3=n
  // Locals: 4=i, 5=k, 6=j, 7=rowBytes, 8=bCurPtr, 9=cCurPtr, 10=endPtr, 11=vecEndPtr, 12=aik
  const aPtr = 0
  const bPtr = 1
  const cPtr = 2
  const n = 3
  const i = 4
  const k = 5
  const j = 6
  const rowBytes = 7
  const bCurPtr = 8
  const cCurPtr = 9
  const endPtr = 10
  const vecEndPtr = 11
  const aik = 12

  const code = [
    ...emitGuardPositiveN(n),
    ...lget(n),
    ...i32c(elemShift),
    I32_SHL,
    ...lset(rowBytes),
    ...emitZeroMatrix(cPtr, n, rowBytes, bCurPtr, endPtr, vecEndPtr, isF64),
    ...i32c(0),
    ...lset(i),
    ...emitWhile(
      [...lget(i), ...lget(n), I32_GE_S],
      [
        ...i32c(0),
        ...lset(k),
        ...emitWhile(
          [...lget(k), ...lget(n), I32_GE_S],
          [
            ...lget(aPtr),
            ...lget(i),
            ...lget(rowBytes),
            I32_MUL,
            I32_ADD,
            ...lget(k),
            ...i32c(elemShift),
            I32_SHL,
            I32_ADD,
            ...scalarLoad(isF64),
            ...lset(aik),
            ...lget(bPtr),
            ...lget(k),
            ...lget(rowBytes),
            I32_MUL,
            I32_ADD,
            ...lset(bCurPtr),
            ...lget(cPtr),
            ...lget(i),
            ...lget(rowBytes),
            I32_MUL,
            I32_ADD,
            ...lset(cCurPtr),
            ...i32c(0),
            ...lset(j),
            ...emitWhile(
              [...lget(j), ...lget(n), I32_GE_S],
              [
                ...lget(cCurPtr),
                ...lget(cCurPtr),
                ...scalarLoad(isF64),
                ...lget(aik),
                ...lget(bCurPtr),
                ...scalarLoad(isF64),
                scalarMul(isF64),
                scalarAdd(isF64),
                ...scalarStore(isF64),
                ...lget(bCurPtr),
                ...i32c(elemBytes),
                I32_ADD,
                ...lset(bCurPtr),
                ...lget(cCurPtr),
                ...i32c(elemBytes),
                I32_ADD,
                ...lset(cCurPtr),
                ...lget(j),
                ...i32c(1),
                I32_ADD,
                ...lset(j),
              ],
            ),
            ...lget(k),
            ...i32c(1),
            I32_ADD,
            ...lset(k),
          ],
        ),
        ...lget(i),
        ...i32c(1),
        I32_ADD,
        ...lset(i),
      ],
    ),
  ]

  return encodeFuncBody(
    [
      [8, VAL_I32],
      [1, isF64 ? VAL_F64 : VAL_F32],
    ],
    code,
  )
}

function emitTiledB32Body(isF64: boolean, tileSize = 32): number[] {
  const elemShift = isF64 ? 3 : 2
  const elemBytes = isF64 ? 8 : 4
  const aPtr = 0
  const bPtr = 1
  const cPtr = 2
  const n = 3

  // 19 i32 locals (indices 4..22)
  const ii = 4
  const kk = 5
  const jj = 6
  const iEnd = 7
  const kEnd = 8
  const jEnd = 9
  const i = 10
  const k = 11
  const j = 12
  const rowBytes = 13
  const bCurPtr = 14
  const cRow0Ptr = 15
  const cRow1Ptr = 16
  const aRow0Ptr = 17
  const aRow1Ptr = 18
  const iPairLimit = 19
  const jPairLimit = 20
  const endPtr = 21
  const vecEndPtr = 22

  // 8 scalar float locals (indices 23..30) — pure scalar (no SIMD128)
  const c00 = 23
  const c01 = 24
  const c10 = 25
  const c11 = 26
  const a0 = 27
  const a1 = 28
  const b0 = 29
  const b1 = 30

  const emitScalarEdgeRow = (rowLocal: number, jStartLocal: number): number[] => [
    ...lget(kk),
    ...lset(k),
    ...emitWhile(
      [...lget(k), ...lget(kEnd), I32_GE_S],
      [
        ...lget(aPtr),
        ...lget(rowLocal),
        ...lget(rowBytes),
        I32_MUL,
        I32_ADD,
        ...lget(k),
        ...i32c(elemShift),
        I32_SHL,
        I32_ADD,
        ...scalarLoad(isF64),
        ...lset(a0),
        ...lget(bPtr),
        ...lget(k),
        ...lget(rowBytes),
        I32_MUL,
        I32_ADD,
        ...lget(jStartLocal),
        ...i32c(elemShift),
        I32_SHL,
        I32_ADD,
        ...lset(bCurPtr),
        ...lget(cPtr),
        ...lget(rowLocal),
        ...lget(rowBytes),
        I32_MUL,
        I32_ADD,
        ...lget(jStartLocal),
        ...i32c(elemShift),
        I32_SHL,
        I32_ADD,
        ...lset(cRow0Ptr),
        ...lget(jStartLocal),
        ...lset(j),
        ...emitWhile(
          [...lget(j), ...lget(jEnd), I32_GE_S],
          [
            ...lget(cRow0Ptr),
            ...lget(cRow0Ptr),
            ...scalarLoad(isF64),
            ...lget(a0),
            ...lget(bCurPtr),
            ...scalarLoad(isF64),
            scalarMul(isF64),
            scalarAdd(isF64),
            ...scalarStore(isF64),
            ...lget(bCurPtr),
            ...i32c(elemBytes),
            I32_ADD,
            ...lset(bCurPtr),
            ...lget(cRow0Ptr),
            ...i32c(elemBytes),
            I32_ADD,
            ...lset(cRow0Ptr),
            ...lget(j),
            ...i32c(1),
            I32_ADD,
            ...lset(j),
          ],
        ),
        ...lget(k),
        ...i32c(1),
        I32_ADD,
        ...lset(k),
      ],
    ),
  ]

  const code = [
    ...emitGuardPositiveN(n),
    ...lget(n),
    ...i32c(elemShift),
    I32_SHL,
    ...lset(rowBytes),
    ...emitZeroMatrix(cPtr, n, rowBytes, bCurPtr, endPtr, vecEndPtr, isF64),
    ...i32c(0),
    ...lset(kk),
    ...emitWhile(
      [...lget(kk), ...lget(n), I32_GE_S],
      [
        ...emitMinStep(kk, tileSize, n),
        ...lset(kEnd),
        ...i32c(0),
        ...lset(ii),
        ...emitWhile(
          [...lget(ii), ...lget(n), I32_GE_S],
          [
            ...emitMinStep(ii, tileSize, n),
            ...lset(iEnd),
            ...lget(iEnd),
            ...i32c(2),
            I32_SUB,
            ...lset(iPairLimit),
            ...i32c(0),
            ...lset(jj),
            ...emitWhile(
              [...lget(jj), ...lget(n), I32_GE_S],
              [
                ...emitMinStep(jj, tileSize, n),
                ...lset(jEnd),
                ...lget(jEnd),
                ...i32c(2),
                I32_SUB,
                ...lset(jPairLimit),

                ...lget(ii),
                ...lset(i),
                ...emitWhile(
                  [...lget(i), ...lget(iPairLimit), I32_GT_S],
                  [
                    ...lget(jj),
                    ...lset(j),
                    ...emitWhile(
                      [...lget(j), ...lget(jPairLimit), I32_GT_S],
                      [
                        ...lget(cPtr),
                        ...lget(i),
                        ...lget(rowBytes),
                        I32_MUL,
                        I32_ADD,
                        ...lget(j),
                        ...i32c(elemShift),
                        I32_SHL,
                        I32_ADD,
                        ...lset(cRow0Ptr),
                        ...lget(cRow0Ptr),
                        ...lget(rowBytes),
                        I32_ADD,
                        ...lset(cRow1Ptr),

                        ...lget(cRow0Ptr),
                        ...scalarLoad(isF64, 0),
                        ...lset(c00),
                        ...lget(cRow0Ptr),
                        ...scalarLoad(isF64, elemBytes),
                        ...lset(c01),
                        ...lget(cRow1Ptr),
                        ...scalarLoad(isF64, 0),
                        ...lset(c10),
                        ...lget(cRow1Ptr),
                        ...scalarLoad(isF64, elemBytes),
                        ...lset(c11),

                        ...lget(aPtr),
                        ...lget(i),
                        ...lget(rowBytes),
                        I32_MUL,
                        I32_ADD,
                        ...lget(kk),
                        ...i32c(elemShift),
                        I32_SHL,
                        I32_ADD,
                        ...lset(aRow0Ptr),
                        ...lget(aRow0Ptr),
                        ...lget(rowBytes),
                        I32_ADD,
                        ...lset(aRow1Ptr),
                        ...lget(bPtr),
                        ...lget(kk),
                        ...lget(rowBytes),
                        I32_MUL,
                        I32_ADD,
                        ...lget(j),
                        ...i32c(elemShift),
                        I32_SHL,
                        I32_ADD,
                        ...lset(bCurPtr),

                        ...lget(kk),
                        ...lset(k),
                        ...emitWhile(
                          [...lget(k), ...lget(kEnd), I32_GE_S],
                          [
                            ...lget(aRow0Ptr),
                            ...scalarLoad(isF64, 0),
                            ...lset(a0),
                            ...lget(aRow1Ptr),
                            ...scalarLoad(isF64, 0),
                            ...lset(a1),
                            ...lget(bCurPtr),
                            ...scalarLoad(isF64, 0),
                            ...lset(b0),
                            ...lget(bCurPtr),
                            ...scalarLoad(isF64, elemBytes),
                            ...lset(b1),

                            ...lget(c00),
                            ...lget(a0),
                            ...lget(b0),
                            scalarMul(isF64),
                            scalarAdd(isF64),
                            ...lset(c00),
                            ...lget(c01),
                            ...lget(a0),
                            ...lget(b1),
                            scalarMul(isF64),
                            scalarAdd(isF64),
                            ...lset(c01),
                            ...lget(c10),
                            ...lget(a1),
                            ...lget(b0),
                            scalarMul(isF64),
                            scalarAdd(isF64),
                            ...lset(c10),
                            ...lget(c11),
                            ...lget(a1),
                            ...lget(b1),
                            scalarMul(isF64),
                            scalarAdd(isF64),
                            ...lset(c11),

                            ...lget(aRow0Ptr),
                            ...i32c(elemBytes),
                            I32_ADD,
                            ...lset(aRow0Ptr),
                            ...lget(aRow1Ptr),
                            ...i32c(elemBytes),
                            I32_ADD,
                            ...lset(aRow1Ptr),
                            ...lget(bCurPtr),
                            ...lget(rowBytes),
                            I32_ADD,
                            ...lset(bCurPtr),
                            ...lget(k),
                            ...i32c(1),
                            I32_ADD,
                            ...lset(k),
                          ],
                        ),

                        ...lget(cRow0Ptr),
                        ...lget(c00),
                        ...scalarStore(isF64, 0),
                        ...lget(cRow0Ptr),
                        ...lget(c01),
                        ...scalarStore(isF64, elemBytes),
                        ...lget(cRow1Ptr),
                        ...lget(c10),
                        ...scalarStore(isF64, 0),
                        ...lget(cRow1Ptr),
                        ...lget(c11),
                        ...scalarStore(isF64, elemBytes),

                        ...lget(j),
                        ...i32c(2),
                        I32_ADD,
                        ...lset(j),
                      ],
                    ),

                    // Odd right-edge column for rows i and i+1 (uses endPtr/vecEndPtr as saved jStart & i+1)
                    0x02,
                    0x40,
                    ...lget(j),
                    ...lget(jEnd),
                    I32_GE_S,
                    0x0d,
                    0x00,
                    ...lget(j),
                    ...lset(endPtr),
                    ...emitScalarEdgeRow(i, endPtr),
                    ...lget(i),
                    ...i32c(1),
                    I32_ADD,
                    ...lset(vecEndPtr),
                    ...emitScalarEdgeRow(vecEndPtr, endPtr),
                    0x0b,

                    ...lget(i),
                    ...i32c(2),
                    I32_ADD,
                    ...lset(i),
                  ],
                ),

                // Odd bottom-edge row
                ...emitWhile(
                  [...lget(i), ...lget(iEnd), I32_GE_S],
                  [
                    ...emitScalarEdgeRow(i, jj),
                    ...lget(i),
                    ...i32c(1),
                    I32_ADD,
                    ...lset(i),
                  ],
                ),

                ...lget(jj),
                ...i32c(tileSize),
                I32_ADD,
                ...lset(jj),
              ],
            ),
            ...lget(ii),
            ...i32c(tileSize),
            I32_ADD,
            ...lset(ii),
          ],
        ),
        ...lget(kk),
        ...i32c(tileSize),
        I32_ADD,
        ...lset(kk),
      ],
    ),
  ]

  return encodeFuncBody(
    [
      [19, VAL_I32],
      [8, isF64 ? VAL_F64 : VAL_F32],
    ],
    code,
  )
}

/**
 * L1-tiled (BxB) + 4x(2*lanes) register-blocked wasm_simd128 micro-kernel:
 * - FP64: 4x4 micro-tile using 8 x f64x2 vector registers
 * - FP32: 4x8 micro-tile using 8 x f32x4 vector registers
 * Includes clean right-edge and bottom-edge scalar tails so ANY N >= 1 is exact.
 */
function emitSimd128Body(isF64: boolean, tileSize = 32): number[] {
  const elemShift = isF64 ? 3 : 2
  const elemBytes = isF64 ? 8 : 4
  const align = isF64 ? 3 : 2
  const colBlock = isF64 ? 4 : 8

  const aPtr = 0
  const bPtr = 1
  const cPtr = 2
  const n = 3

  // 25 i32 locals (indices 4..28)
  const ii = 4
  const kk = 5
  const jj = 6
  const iEnd = 7
  const kEnd = 8
  const jEnd = 9
  const i = 10
  const j = 11
  const k = 12
  const r = 13
  const rLimit = 14
  const jc = 15
  const rowBytes = 16
  const bCurPtr = 17
  const cRow0Ptr = 18
  const cRow1Ptr = 19
  const cRow2Ptr = 20
  const cRow3Ptr = 21
  const aRow0Ptr = 22
  const aRow1Ptr = 23
  const aRow2Ptr = 24
  const aRow3Ptr = 25
  const iVecLimit = 26
  const jVecLimit = 27
  const tmpPtr = 28

  // 1 scalar float local (index 29)
  const aikScalar = 29

  // 11 v128 locals (indices 30..40)
  const c00 = 30
  const c01 = 31
  const c10 = 32
  const c11 = 33
  const c20 = 34
  const c21 = 35
  const c30 = 36
  const c31 = 37
  const b0 = 38
  const b1 = 39
  const aVec = 40

  const fmaRow = (aRowPtr: number, cLeft: number, cRight: number): number[] => [
    ...lget(aRowPtr),
    ...v128LoadSplat(isF64, 0),
    ...lset(aVec),
    ...lget(cLeft),
    ...lget(aVec),
    ...lget(b0),
    ...vecMul(isF64),
    ...vecAdd(isF64),
    ...lset(cLeft),
    ...lget(cRight),
    ...lget(aVec),
    ...lget(b1),
    ...vecMul(isF64),
    ...vecAdd(isF64),
    ...lset(cRight),
  ]

  const emitScalarRowStrip = (rowLocal: number, jStartLocal: number): number[] => [
    ...lget(kk),
    ...lset(k),
    ...emitWhile(
      [...lget(k), ...lget(kEnd), I32_GE_S],
      [
        ...lget(aPtr),
        ...lget(rowLocal),
        ...lget(rowBytes),
        I32_MUL,
        I32_ADD,
        ...lget(k),
        ...i32c(elemShift),
        I32_SHL,
        I32_ADD,
        ...scalarLoad(isF64),
        ...lset(aikScalar),
        ...lget(bPtr),
        ...lget(k),
        ...lget(rowBytes),
        I32_MUL,
        I32_ADD,
        ...lget(jStartLocal),
        ...i32c(elemShift),
        I32_SHL,
        I32_ADD,
        ...lset(bCurPtr),
        ...lget(cPtr),
        ...lget(rowLocal),
        ...lget(rowBytes),
        I32_MUL,
        I32_ADD,
        ...lget(jStartLocal),
        ...i32c(elemShift),
        I32_SHL,
        I32_ADD,
        ...lset(tmpPtr),
        ...lget(jStartLocal),
        ...lset(jc),
        ...emitWhile(
          [...lget(jc), ...lget(jEnd), I32_GE_S],
          [
            ...lget(tmpPtr),
            ...lget(tmpPtr),
            ...scalarLoad(isF64),
            ...lget(aikScalar),
            ...lget(bCurPtr),
            ...scalarLoad(isF64),
            scalarMul(isF64),
            scalarAdd(isF64),
            ...scalarStore(isF64),
            ...lget(bCurPtr),
            ...i32c(elemBytes),
            I32_ADD,
            ...lset(bCurPtr),
            ...lget(tmpPtr),
            ...i32c(elemBytes),
            I32_ADD,
            ...lset(tmpPtr),
            ...lget(jc),
            ...i32c(1),
            I32_ADD,
            ...lset(jc),
          ],
        ),
        ...lget(k),
        ...i32c(1),
        I32_ADD,
        ...lset(k),
      ],
    ),
  ]

  const code = [
    ...emitGuardPositiveN(n),
    ...lget(n),
    ...i32c(elemShift),
    I32_SHL,
    ...lset(rowBytes),
    ...emitZeroMatrix(cPtr, n, rowBytes, bCurPtr, iVecLimit, jVecLimit, isF64),
    ...i32c(0),
    ...lset(kk),
    ...emitWhile(
      [...lget(kk), ...lget(n), I32_GE_S],
      [
        ...emitMinStep(kk, tileSize, n),
        ...lset(kEnd),
        ...i32c(0),
        ...lset(ii),
        ...emitWhile(
          [...lget(ii), ...lget(n), I32_GE_S],
          [
            ...emitMinStep(ii, tileSize, n),
            ...lset(iEnd),
            ...lget(iEnd),
            ...i32c(4),
            I32_SUB,
            ...lset(iVecLimit),
            ...i32c(0),
            ...lset(jj),
            ...emitWhile(
              [...lget(jj), ...lget(n), I32_GE_S],
              [
                ...emitMinStep(jj, tileSize, n),
                ...lset(jEnd),
                ...lget(jEnd),
                ...i32c(colBlock),
                I32_SUB,
                ...lset(jVecLimit),

                // 4-row micro-kernel groups: for (i = ii; i <= iEnd - 4; i += 4)
                ...lget(ii),
                ...lset(i),
                ...emitWhile(
                  [...lget(i), ...lget(iVecLimit), I32_GT_S],
                  [
                    ...lget(jj),
                    ...lset(j),
                    ...emitWhile(
                      [...lget(j), ...lget(jVecLimit), I32_GT_S],
                      [
                        // C row pointers for 4x(2*v128) tile
                        ...lget(cPtr),
                        ...lget(i),
                        ...lget(rowBytes),
                        I32_MUL,
                        I32_ADD,
                        ...lget(j),
                        ...i32c(elemShift),
                        I32_SHL,
                        I32_ADD,
                        ...lset(cRow0Ptr),
                        ...lget(cRow0Ptr),
                        ...lget(rowBytes),
                        I32_ADD,
                        ...lset(cRow1Ptr),
                        ...lget(cRow1Ptr),
                        ...lget(rowBytes),
                        I32_ADD,
                        ...lset(cRow2Ptr),
                        ...lget(cRow2Ptr),
                        ...lget(rowBytes),
                        I32_ADD,
                        ...lset(cRow3Ptr),

                        // Load 8 v128 accumulators
                        ...lget(cRow0Ptr),
                        ...v128Load(align, 0),
                        ...lset(c00),
                        ...lget(cRow0Ptr),
                        ...v128Load(align, 16),
                        ...lset(c01),
                        ...lget(cRow1Ptr),
                        ...v128Load(align, 0),
                        ...lset(c10),
                        ...lget(cRow1Ptr),
                        ...v128Load(align, 16),
                        ...lset(c11),
                        ...lget(cRow2Ptr),
                        ...v128Load(align, 0),
                        ...lset(c20),
                        ...lget(cRow2Ptr),
                        ...v128Load(align, 16),
                        ...lset(c21),
                        ...lget(cRow3Ptr),
                        ...v128Load(align, 0),
                        ...lset(c30),
                        ...lget(cRow3Ptr),
                        ...v128Load(align, 16),
                        ...lset(c31),

                        // A row pointers at k = kk, and B pointer at (kk, j)
                        ...lget(aPtr),
                        ...lget(i),
                        ...lget(rowBytes),
                        I32_MUL,
                        I32_ADD,
                        ...lget(kk),
                        ...i32c(elemShift),
                        I32_SHL,
                        I32_ADD,
                        ...lset(aRow0Ptr),
                        ...lget(aRow0Ptr),
                        ...lget(rowBytes),
                        I32_ADD,
                        ...lset(aRow1Ptr),
                        ...lget(aRow1Ptr),
                        ...lget(rowBytes),
                        I32_ADD,
                        ...lset(aRow2Ptr),
                        ...lget(aRow2Ptr),
                        ...lget(rowBytes),
                        I32_ADD,
                        ...lset(aRow3Ptr),
                        ...lget(bPtr),
                        ...lget(kk),
                        ...lget(rowBytes),
                        I32_MUL,
                        I32_ADD,
                        ...lget(j),
                        ...i32c(elemShift),
                        I32_SHL,
                        I32_ADD,
                        ...lset(bCurPtr),

                        ...lget(kk),
                        ...lset(k),
                        ...emitWhile(
                          [...lget(k), ...lget(kEnd), I32_GE_S],
                          [
                            ...lget(bCurPtr),
                            ...v128Load(align, 0),
                            ...lset(b0),
                            ...lget(bCurPtr),
                            ...v128Load(align, 16),
                            ...lset(b1),
                            ...fmaRow(aRow0Ptr, c00, c01),
                            ...fmaRow(aRow1Ptr, c10, c11),
                            ...fmaRow(aRow2Ptr, c20, c21),
                            ...fmaRow(aRow3Ptr, c30, c31),
                            ...lget(aRow0Ptr),
                            ...i32c(elemBytes),
                            I32_ADD,
                            ...lset(aRow0Ptr),
                            ...lget(aRow1Ptr),
                            ...i32c(elemBytes),
                            I32_ADD,
                            ...lset(aRow1Ptr),
                            ...lget(aRow2Ptr),
                            ...i32c(elemBytes),
                            I32_ADD,
                            ...lset(aRow2Ptr),
                            ...lget(aRow3Ptr),
                            ...i32c(elemBytes),
                            I32_ADD,
                            ...lset(aRow3Ptr),
                            ...lget(bCurPtr),
                            ...lget(rowBytes),
                            I32_ADD,
                            ...lset(bCurPtr),
                            ...lget(k),
                            ...i32c(1),
                            I32_ADD,
                            ...lset(k),
                          ],
                        ),

                        // Store 8 v128 accumulators back to C
                        ...lget(cRow0Ptr),
                        ...lget(c00),
                        ...v128Store(align, 0),
                        ...lget(cRow0Ptr),
                        ...lget(c01),
                        ...v128Store(align, 16),
                        ...lget(cRow1Ptr),
                        ...lget(c10),
                        ...v128Store(align, 0),
                        ...lget(cRow1Ptr),
                        ...lget(c11),
                        ...v128Store(align, 16),
                        ...lget(cRow2Ptr),
                        ...lget(c20),
                        ...v128Store(align, 0),
                        ...lget(cRow2Ptr),
                        ...lget(c21),
                        ...v128Store(align, 16),
                        ...lget(cRow3Ptr),
                        ...lget(c30),
                        ...v128Store(align, 0),
                        ...lget(cRow3Ptr),
                        ...lget(c31),
                        ...v128Store(align, 16),

                        ...lget(j),
                        ...i32c(colBlock),
                        I32_ADD,
                        ...lset(j),
                      ],
                    ),

                    // Right-edge column tail for rows [i .. i+4)
                    0x02,
                    0x40,
                    ...lget(j),
                    ...lget(jEnd),
                    I32_GE_S,
                    0x0d,
                    0x00,
                    ...lget(i),
                    ...lset(r),
                    ...lget(i),
                    ...i32c(4),
                    I32_ADD,
                    ...lset(rLimit),
                    ...emitWhile(
                      [...lget(r), ...lget(rLimit), I32_GE_S],
                      [
                        ...emitScalarRowStrip(r, j),
                        ...lget(r),
                        ...i32c(1),
                        I32_ADD,
                        ...lset(r),
                      ],
                    ),
                    0x0b,

                    ...lget(i),
                    ...i32c(4),
                    I32_ADD,
                    ...lset(i),
                  ],
                ),

                // Bottom-edge row tail for remaining rows [i .. iEnd) across [jj .. jEnd)
                ...emitWhile(
                  [...lget(i), ...lget(iEnd), I32_GE_S],
                  [
                    ...emitScalarRowStrip(i, jj),
                    ...lget(i),
                    ...i32c(1),
                    I32_ADD,
                    ...lset(i),
                  ],
                ),

                ...lget(jj),
                ...i32c(tileSize),
                I32_ADD,
                ...lset(jj),
              ],
            ),
            ...lget(ii),
            ...i32c(tileSize),
            I32_ADD,
            ...lset(ii),
          ],
        ),
        ...lget(kk),
        ...i32c(tileSize),
        I32_ADD,
        ...lset(kk),
      ],
    ),
  ]

  return encodeFuncBody(
    [
      [25, VAL_I32],
      [1, isF64 ? VAL_F64 : VAL_F32],
      [11, VAL_V128],
    ],
    code,
  )
}

function emitStreamTriadF64Body(): number[] {
  // Params: 0=aPtr, 1=bPtr, 2=cPtr, 3=len
  // Locals: 4=idx, 5=vecLimit, 6=byteOff, 7=scaleVec(v128)
  const aPtr = 0
  const bPtr = 1
  const cPtr = 2
  const len = 3
  const idx = 4
  const vecLimit = 5
  const byteOff = 6
  const scaleVec = 7

  const code = [
    ...emitGuardPositiveN(len),
    ...f64Const(1.75),
    ...simdOp(20), // f64x2.splat
    ...lset(scaleVec),
    ...lget(len),
    ...i32c(2),
    I32_SUB,
    ...lset(vecLimit),
    ...i32c(0),
    ...lset(idx),
    ...emitWhile(
      [...lget(idx), ...lget(vecLimit), I32_GT_S],
      [
        ...lget(idx),
        ...i32c(3),
        I32_SHL,
        ...lset(byteOff),
        ...lget(aPtr),
        ...lget(byteOff),
        I32_ADD,
        ...lget(bPtr),
        ...lget(byteOff),
        I32_ADD,
        ...v128Load(3, 0),
        ...lget(scaleVec),
        ...lget(cPtr),
        ...lget(byteOff),
        I32_ADD,
        ...v128Load(3, 0),
        ...vecMul(true),
        ...vecAdd(true),
        ...v128Store(3, 0),
        ...lget(idx),
        ...i32c(2),
        I32_ADD,
        ...lset(idx),
      ],
    ),
    ...emitWhile(
      [...lget(idx), ...lget(len), I32_GE_S],
      [
        ...lget(idx),
        ...i32c(3),
        I32_SHL,
        ...lset(byteOff),
        ...lget(aPtr),
        ...lget(byteOff),
        I32_ADD,
        ...lget(bPtr),
        ...lget(byteOff),
        I32_ADD,
        ...scalarLoad(true, 0),
        ...f64Const(1.75),
        ...lget(cPtr),
        ...lget(byteOff),
        I32_ADD,
        ...scalarLoad(true, 0),
        scalarMul(true),
        scalarAdd(true),
        ...scalarStore(true, 0),
        ...lget(idx),
        ...i32c(1),
        I32_ADD,
        ...lset(idx),
      ],
    ),
  ]

  return encodeFuncBody(
    [
      [3, VAL_I32],
      [1, VAL_V128],
    ],
    code,
  )
}

const cachedBinaries = new Map<number, Uint8Array>()

/**
 * Builds the freestanding ~5.4 KB wasm32 + simd128 micro-kernel binary
 * parameterized by outer cache-blocking tile size `tileSize` (default 32).
 * Zero WASI, zero libc, zero JSPI — imports only `env.memory`.
 */
export function buildFreestandingGemmWasmBinary(tileSize = 32): Uint8Array {
  const b = Math.max(4, Math.min(512, Math.trunc(tileSize)))
  const existing = cachedBinaries.get(b)
  if (existing) return existing

  const funcs: readonly { readonly name: keyof FreestandingGemmWasmExports; readonly body: number[] }[] = [
    { name: 'gemm_f64_naive_ijk', body: emitNaiveIjkBody(true) },
    { name: 'gemm_f64_reordered_ikj', body: emitReorderedIkjBody(true) },
    { name: 'gemm_f64_tiled_b32', body: emitTiledB32Body(true, b) },
    { name: 'gemm_f64_simd128', body: emitSimd128Body(true, b) },
    { name: 'gemm_f32_naive_ijk', body: emitNaiveIjkBody(false) },
    { name: 'gemm_f32_reordered_ikj', body: emitReorderedIkjBody(false) },
    { name: 'gemm_f32_tiled_b32', body: emitTiledB32Body(false, b) },
    { name: 'gemm_f32_simd128', body: emitSimd128Body(false, b) },
    { name: 'stream_triad_f64', body: emitStreamTriadF64Body() },
  ]

  // Section 1: Type — single signature (i32, i32, i32, i32) -> ()
  const typeSection = encodeSection(1, [
    0x01,
    0x60,
    0x04,
    VAL_I32,
    VAL_I32,
    VAL_I32,
    VAL_I32,
    0x00,
  ])

  // Section 2: Import — (import "env" "memory" (memory 1))
  const importSection = encodeSection(2, [
    0x01,
    ...encodeString('env'),
    ...encodeString('memory'),
    0x02,
    0x00,
    ...uleb(1),
  ])

  // Section 3: Function — all 9 functions share type index 0
  const funcSection = encodeSection(3, [...uleb(funcs.length), ...funcs.map(() => 0x00)])

  // Section 7: Export — export all 9 functions by name
  const exportSection = encodeSection(7, [
    ...uleb(funcs.length),
    ...funcs.flatMap((fn, idx) => [...encodeString(fn.name), 0x00, ...uleb(idx)]),
  ])

  // Section 10: Code
  const codeSection = encodeSection(10, [...uleb(funcs.length), ...funcs.flatMap(fn => fn.body)])

  const binary = new Uint8Array([
    0x00,
    0x61,
    0x73,
    0x6d,
    0x01,
    0x00,
    0x00,
    0x00,
    ...typeSection,
    ...importSection,
    ...funcSection,
    ...exportSection,
    ...codeSection,
  ])
  cachedBinaries.set(b, binary)
  return binary
}

export function getWasmGemmExportName(
  precision: KernelPrecision,
  kernelId: CpuKernelId,
): WasmGemmExportName {
  return `gemm_${precision}_${kernelId}`
}

export function instantiateFreestandingGemmWasm(
  memory: WebAssembly.Memory,
  tileSize = 32,
): {
  readonly bytes: Uint8Array
  readonly exports: FreestandingGemmWasmExports
} {
  const bytes = buildFreestandingGemmWasmBinary(tileSize)
  const mod = new WebAssembly.Module(bytes as Uint8Array<ArrayBuffer>)
  const instance = new WebAssembly.Instance(mod, { env: { memory } })
  return {
    bytes,
    exports: instance.exports as unknown as FreestandingGemmWasmExports,
  }
}
