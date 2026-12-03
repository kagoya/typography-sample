import { getLyricTexts } from './lyrics.js';
export const END = 116;
const TIMES = [0,5.4,11,16.2,19.4,29,34.3,39.8,46,51.5,57,62.5,68,74,79.5,86,94,99,104,109.5];
export const DEFAULT_CUES = TIMES.map((time,i) => ({time,text:getLyricTexts()[i]}));
export function validateTimes(times) {
 return Array.isArray(times) && times.length === TIMES.length && times.every((t,i) => Number.isFinite(t) && t >= 0 && t < END-1 && (!i || t > times[i-1]));
}
export function cueAt(time,cues) { return cues.findLastIndex(cue => time >= cue.time); }
