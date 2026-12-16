export function base64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function wavBlob(base64: string): Blob {
  return new Blob([base64ToBytes(base64)], { type: 'audio/wav' });
}
