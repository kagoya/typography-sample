import './access.css';
import { unlockWithPassword, unlockWithSession } from './lyrics.js';

// Public static hosting: lyric bytes are encrypted; access is checked locally.
const SESSION_KEY = 'typography-sample-access-v2';
const form = document.getElementById('access-form');
const input = document.getElementById('access-password');
const error = document.getElementById('access-error');
const submit = document.getElementById('access-submit');
let opened = false;

function remember(value) {
  try { if (value) sessionStorage.setItem(SESSION_KEY, value); else sessionStorage.removeItem(SESSION_KEY); } catch {}
}
async function openArtwork(sessionKey) {
  if (opened) return;
  submit.disabled = true; submit.textContent = '読み込み中…';
  try {
    await import('./main.js');
    opened = true; remember(sessionKey);
    document.getElementById('access-gate').hidden = true;
    document.getElementById('artwork-app').hidden = false;
    document.getElementById('play').focus({ preventScroll: true });
  } catch {
    remember(false); error.textContent = '作品を読み込めませんでした。接続を確認して、もう一度お試しください。';
  } finally { submit.disabled = false; submit.textContent = '作品を開く'; }
}
form.addEventListener('submit', async event => {
  event.preventDefault(); error.textContent = ''; input.removeAttribute('aria-invalid');
  submit.disabled = true;
  try {
    const sessionKey = await unlockWithPassword(input.value);
    input.value = ''; await openArtwork(sessionKey);
  } catch {
    error.textContent = isSecureContext ? 'パスワードが違います。' : '安全な接続（HTTPS）でページを開き直してください。';
    input.setAttribute('aria-invalid', 'true'); input.focus(); input.select();
  } finally { submit.disabled = false; }
});
document.getElementById('access-lock').addEventListener('click', () => { remember(false); location.reload(); });
async function restoreSession() {
  try {
    const key = sessionStorage.getItem(SESSION_KEY);
    if (key) { await unlockWithSession(key); await openArtwork(key); }
  } catch { remember(false); }
}
restoreSession();
