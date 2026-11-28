export const constants = {
  Z_NO_COMPRESSION: 0,
  Z_BEST_SPEED: 1,
  Z_BEST_COMPRESSION: 9,
  Z_DEFAULT_COMPRESSION: -1,
}

export function gzipSync(): Uint8Array {
  throw new Error('gzip compression is unavailable in the browser lite runtime; use plain .tar or text files.')
}

export function gunzipSync(): Uint8Array {
  throw new Error('gunzip decompression is unavailable in the browser lite runtime; use plain .tar or text files.')
}
