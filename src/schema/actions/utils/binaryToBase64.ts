/**
 * Encode a binary as a base64 string.
 *
 * @debt dependency "Use the native `Uint8Array.prototype.toBase64` once Node 25 is the minimum supported version"
 */
export const binaryToBase64 = (binary: Uint8Array): string =>
  btoa(Array.from(binary, byte => String.fromCharCode(byte)).join(''))
