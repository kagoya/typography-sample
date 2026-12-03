import { PAYLOAD } from './lyrics-data.js';

let texts;
const bytes = values => new Uint8Array(values);
const keyHex = raw => Array.from(new Uint8Array(raw), byte => byte.toString(16).padStart(2, '0')).join('');

async function decryptWithKey(key) {
  const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(PAYLOAD.iv) }, key, bytes(PAYLOAD.ciphertext));
  const result = JSON.parse(new TextDecoder().decode(plaintext));
  if (!Array.isArray(result) || result.length !== 20 || result.some(line => typeof line !== 'string')) throw new Error('Invalid lyric data');
  texts = result;
}
export async function unlockWithPassword(password) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: bytes(PAYLOAD.salt), iterations: PAYLOAD.iterations, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
  await decryptWithKey(key);
  return keyHex(await crypto.subtle.exportKey('raw', key));
}
export async function unlockWithSession(hex) {
  if (!/^[0-9a-f]{64}$/.test(hex)) throw new Error('Invalid session');
  const raw = bytes(hex.match(/../g).map(value => parseInt(value, 16)));
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  await decryptWithKey(key);
}
export function getLyricTexts() {
  if (!texts) throw new Error('Lyrics are locked');
  return texts;
}
