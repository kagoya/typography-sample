import './style.css';
import './semantic.css';
import { createSemanticLine, DIRECTIONS } from './semantic.js';
import { createWorld } from './world.js';
import { DEFAULT_CUES, END, validateTimes, cueAt } from './cues.js';

const $ = id => document.getElementById(id);
const STORAGE_KEY = 'soranji-white-reverie-v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch {}
let cues = DEFAULT_CUES.map((cue, i) => ({ ...cue, time: validateTimes(saved.times) ? saved.times[i] : cue.time }));
let offset = Number.isFinite(saved.offset) && saved.offset >= 0 && saved.offset <= 600 ? saved.offset : 0;
let gentle = typeof saved.gentle === 'boolean' ? saved.gentle : matchMedia('(prefers-reduced-motion: reduce)').matches;
let source = 'demo', running = false, engaged = false, time = 0, anchorTime = 0, anchorClock = performance.now();
let player = null, playerReady = false, youtubeStarted = false, fileURL = null, currentCue = -1, pendingPlay = false;
let animations = [], pointer = { x: 0, y: 0 };
let editorIndex = -1;
const audio = $('local-audio');
const world = createWorld($('world'), $('stage'));
const chapters = ['PROLOGUE — 光のなかへ', 'DAWN — はじまりの朝', 'MEMORY — 歩いてきた証', 'LIFE — 抱えてきたもの', 'HOPE — 小さな祈り'];

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ times: cues.map(c => c.time), offset, gentle })); }
  catch { status('設定を保存できませんでした。この画面では調整内容を保持しています。'); }
}
function status(message) { $('status').textContent = message; }
function format(value) { const n = Math.max(0, Math.floor(value)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; }
function openSettings(open = true) {
  $('settings').hidden = !open;
  $('settings-open').setAttribute('aria-expanded', String(open));
  if (open) $('settings').scrollIntoView({ behavior: gentle ? 'instant' : 'smooth', block: 'start' });
}
function buildLyrics() {
  $('stage').dataset.gentle = String(gentle);
  animations.forEach(({ timeline }) => timeline.revert());
  animations = []; $('lyric-space').replaceChildren();
  cues.forEach((cue, i) => {
    const length = (cues[i + 1]?.time ?? END) - cue.time;
    const animation = createSemanticLine(cue, i, length, gentle);
    $('lyric-space').append(animation.line);
    animations.push(animation);
  });
  currentCue = -1;
}

function renderFrame(now) {
  if (editorIndex >= 0) {
    const timeline = animations[editorIndex].timeline;
    const seconds = (cues[editorIndex + 1]?.time ?? END) - cues[editorIndex].time;
    time = cues[editorIndex].time + Math.max(0, Math.min(1, timeline.currentTime / timeline.duration)) * seconds;
  } else if (running) {
    if (source === 'demo') time = anchorTime + (now - anchorClock) / 1000;
    else if (source === 'local') time = audio.currentTime - offset;
    else if (playerReady) time = player.getCurrentTime() - offset;
    if (time >= END) { time = END; pause(); status('余韻の終わり。もう一度、最初から。'); }
  } else if (source === 'youtube' && playerReady && youtubeStarted && !pendingPlay) {
    time = Math.min(END, player.getCurrentTime() - offset);
  }
  const visibleTime = Math.max(0, Math.min(END, time));
  const idx = editorIndex >= 0 ? editorIndex : engaged && time >= 0 && time < END ? cueAt(time, cues) : -1;
  if (idx !== currentCue) {
    animations.forEach(({ line }, i) => { line.style.opacity = i === idx ? 1 : 0; });
    currentCue = idx;
    const group = idx < 5 ? 0 : idx < 9 ? 1 : idx < 13 ? 2 : idx < 16 ? 3 : 4;
    $('chapter').textContent = chapters[group];
    $('scene-label').textContent = idx < 0 ? time >= END ? '光に、還る。' : '言葉を、待つ。' : DIRECTIONS[idx].label;
    $('stage').dataset.meaning = idx < 0 ? 'idle' : DIRECTIONS[idx].id;
    $('live-lyric').textContent = idx < 0 ? '' : cues[idx].text;
    document.querySelectorAll('.cue-row').forEach((row, i) => row.classList.toggle('current', i === idx));
  }
  if (idx >= 0 && editorIndex < 0) {
    const seconds = (cues[idx + 1]?.time ?? END) - cues[idx].time;
    animations[idx].timeline.seek((time - cues[idx].time) / seconds * animations[idx].timeline.duration, true);
  }
  $('title-card').style.opacity = idx < 0 ? '1' : '0';
  $('opening').style.opacity = engaged ? '0' : '1';
  $('opening').style.pointerEvents = engaged ? 'none' : 'auto';
  $('begin').tabIndex = engaged ? -1 : 0;
  $('scrub').value = visibleTime;
  $('scrub').style.setProperty('--progress', `${visibleTime / END * 100}%`);
  $('clock').textContent = format(visibleTime);
  const cueProgress = idx < 0 ? 0 : (time - cues[idx].time) / ((cues[idx + 1]?.time ?? END) - cues[idx].time);
  const bloom = idx < 0 ? .55 : Math.max(0, Math.sin(Math.PI * cueProgress)) * (idx >= 16 ? 1 : .7);
  $('stage').style.setProperty('--bloom', bloom.toFixed(3));
  world.render(engaged ? visibleTime : 0, gentle, pointer, {
    mode: idx < 0 ? 0 : DIRECTIONS[idx].field,
    progress: cueProgress,
    ambientTime: now / 1000,
  });
  requestAnimationFrame(renderFrame);
}
function setRunning(value) {
  running = value;
  if (value) { engaged = true; anchorClock = performance.now(); anchorTime = time; }
  $('play-icon').textContent = value ? 'Ⅱ' : '▶';
  $('play').setAttribute('aria-label', value ? '一時停止' : '再生');
}
function pause() {
  pendingPlay = false;
  if (source === 'youtube' && playerReady) player.pauseVideo();
  if (source === 'local') audio.pause();
  setRunning(false);
}
async function play() {
  leaveEditor();
  if (time >= END) seek(0);
  if (source === 'demo') { setRunning(true); status('無音プレビューを再生中。音源は「音源と同期設定」から選べます。'); }
  else if (source === 'local') {
    try { if (audio.currentTime < offset || time >= END) audio.currentTime = offset; await audio.play(); }
    catch { status('音源を再生できません。ファイル形式を確認してください。'); }
  } else if (playerReady) {
    if (!youtubeStarted) { player.seekTo(Math.max(0, time) + offset, true); youtubeStarted = true; }
    pendingPlay = true; player.playVideo();
    status('公式動画の再生を待っています。始まらない場合は動画内の再生ボタンを押してください。');
    openSettings();
  } else { status('公式動画を読み込み中です。読み込み後に動画内の再生ボタンを押してください。'); openSettings(); }
}
function seek(value) {
  leaveEditor();
  time = Math.max(0, Math.min(END, Number(value)));
  engaged = true; anchorTime = time; anchorClock = performance.now();
  if (source === 'youtube' && playerReady) { youtubeStarted = true; player.seekTo(time + offset, true); }
  else if (source === 'local' && audio.readyState) audio.currentTime = Math.min(time + offset, audio.duration || Infinity);
}
function leaveEditor() {
  if (editorIndex >= 0) animations[editorIndex].timeline.pause();
  editorIndex = -1;
  document.body.dataset.editorActive = 'false';
}
function editScene(index) {
  pause(); leaveEditor();
  editorIndex = index; engaged = true;
  document.body.dataset.editorActive = 'true';
  const timeline = animations[index].timeline;
  timeline.pause().seek(timeline.duration * .35, true);
  status('編集モード：下のエディターで再生・シーク・調整し、SAVEでソースへ保存できます。');
  return timeline.id;
}
function initYouTube() {
  if (player) return;
  const mount = () => {
    player = new window.YT.Player('youtube-player', {
      width: 480, height: 270, videoId: $('video-choice').value,
      playerVars: { playsinline: 1, rel: 0, origin: location.origin },
      events: {
        onReady: () => { playerReady = true; status('公式音源の準備ができました。再生すると文字が追従します。'); },
        onStateChange: event => {
          if (source !== 'youtube') { if (event.data === 1) player.pauseVideo(); return; }
          if (event.data === 1) { youtubeStarted = true; pendingPlay = false; setRunning(true); status('公式音源と同期中。歌唱タイミングは設定から調整できます。'); }
          else { pendingPlay = false; setRunning(false); if (event.data === 3) status('公式動画の読み込みを待っています。'); }
        },
        onError: () => { pause(); status('公式動画を埋め込み再生できません。別の公式動画を選ぶか、「手元の音源」・無音プレビューをご利用ください。'); },
        onAutoplayBlocked: () => { pendingPlay = false; status('動画内の再生ボタンを押してください。再生後に文字が追従します。'); },
      },
    });
  };
  if (window.YT?.Player) mount();
  else {
    window.onYouTubeIframeAPIReady = mount;
    if (!document.querySelector('script[data-youtube-api]')) {
      const script = document.createElement('script'); script.src = 'https://www.youtube.com/iframe_api'; script.dataset.youtubeApi = '';
      script.onerror = () => status('YouTubeに接続できません。無音プレビューか手元の音源をご利用ください。');
      document.head.append(script);
    }
  }
}
function selectSource(next) {
  pause(); source = next; youtubeStarted = false;
  $('youtube-wrap').hidden = next !== 'youtube';
  audio.hidden = next !== 'local';
  document.querySelectorAll('[data-source]').forEach(button => {
    const selected = button.dataset.source === next;
    button.classList.toggle('active', selected); button.setAttribute('aria-pressed', String(selected));
  });
  document.querySelector('.file-option').classList.toggle('active', next === 'local');
  $('source-badge').textContent = next === 'demo' ? '無音プレビュー' : next === 'local' ? '手元の音源' : '公式YouTube音源';
  const openingLabel = $('opening').querySelector(':scope > span');
  openingLabel.replaceChildren(document.createTextNode(next === 'demo' ? 'プレビューを再生' : '音源と合わせて再生'));
  if (next === 'demo') { const small = document.createElement('small'); small.textContent = '音声なし'; openingLabel.append(small); }
  $('begin').setAttribute('aria-label', next === 'demo' ? '無音プレビューを再生' : '音源と合わせて再生');
  if (next === 'youtube') { initYouTube(); status('公式動画を読み込みます。'); }
  else status(next === 'demo' ? '無音プレビューを選択しました。' : '音源は端末内で再生され、アップロードされません。');
}

function buildEditor() {
  $('cue-list').replaceChildren();
  cues.forEach((cue, i) => {
    const row = document.createElement('div'); row.className = 'cue-row';
    const input = document.createElement('input'); input.type = 'number'; input.step = '.1'; input.min = '0'; input.max = String(END - 1); input.value = cue.time; input.setAttribute('aria-label', `${cue.text}の開始時刻（秒）`);
    const text = document.createElement('span'); text.textContent = cue.text;
    const mark = document.createElement('button'); mark.className = 'text-button'; mark.textContent = 'ここで表示';
    const update = value => {
      const times = cues.map((c, n) => n === i ? Number(value) : c.time);
      if (!validateTimes(times)) { $('timing-message').textContent = '時刻は前後の行の間で、0秒以上115秒未満にしてください。'; input.value = cues[i].time; return; }
      cue.time = Number(value); input.value = cue.time; $('timing-message').textContent = ''; persist(); buildLyrics();
    };
    input.addEventListener('change', () => update(input.value));
    mark.addEventListener('click', () => update(Math.round(Math.max(0, time) * 10) / 10));
    row.append(input, text, mark); $('cue-list').append(row);
  });
}
$('play').addEventListener('click', () => running ? pause() : play());
$('begin').addEventListener('click', play);
$('restart').addEventListener('click', () => seek(0));
$('scrub').addEventListener('input', event => seek(event.target.value));
$('settings-open').addEventListener('click', () => openSettings($('settings').hidden));
$('settings-close').addEventListener('click', () => { openSettings(false); $('settings-open').focus(); });
$('video-choice').addEventListener('change', event => {
  pause(); youtubeStarted = false;
  $('video-link').href = `https://www.youtube.com/watch?v=${event.target.value}`;
  if (playerReady) { player.cueVideoById(event.target.value); status('公式動画を切り替えました。動画内の再生ボタンを押してください。'); }
});
document.querySelectorAll('[data-source]').forEach(button => button.addEventListener('click', () => selectSource(button.dataset.source)));
$('offset').value = offset;
$('offset').addEventListener('change', event => {
  const next = Number(event.target.value);
  if (!Number.isFinite(next) || next < 0 || next > 600) { event.target.value = offset; return; }
  offset = next; persist(); if (source !== 'demo') seek(Math.max(0, time));
});
$('mark-start').addEventListener('click', () => {
  if (source === 'demo') { status('音源を選び、最初の歌詞が始まる位置で押してください。'); return; }
  offset = Math.round((source === 'local' ? audio.currentTime : playerReady ? player.getCurrentTime() : 0) * 10) / 10;
  $('offset').value = offset; time = 0; persist(); status('現在の音源位置を、歌詞の冒頭として保存しました。');
});
$('gentle').checked = gentle;
$('gentle').addEventListener('change', event => { gentle = event.target.checked; persist(); buildLyrics(); });
$('reset-timing').addEventListener('click', () => {
  cues = DEFAULT_CUES.map(c => ({ ...c })); offset = 0; $('offset').value = 0;
  persist(); buildLyrics(); buildEditor(); status('表示時刻を初期値に戻しました。');
});
$('export-timing').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify({ title: 'Soranji — 白の余韻', offset, cues }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = 'soranji-timing.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$('audio-file').addEventListener('change', event => {
  const file = event.target.files[0]; if (!file) return;
  pause(); if (fileURL) URL.revokeObjectURL(fileURL);
  fileURL = URL.createObjectURL(file); audio.src = fileURL; $('audio-name').textContent = file.name;
  selectSource('local'); audio.load();
});
audio.addEventListener('loadedmetadata', () => { audio.currentTime = Math.min(Math.max(0, time) + offset, Math.max(0, audio.duration - .01)); });
audio.addEventListener('play', () => { if (source === 'local') { setRunning(true); status('手元の音源と同期中。'); } });
audio.addEventListener('pause', () => { if (source === 'local') setRunning(false); });
audio.addEventListener('ended', () => { if (source === 'local') { setRunning(false); status('音源の再生が終了しました。'); } });
audio.addEventListener('seeked', () => { if (source === 'local') { engaged = true; time = audio.currentTime - offset; } });
audio.addEventListener('error', () => { if (source === 'local') { pause(); status('この音源を読み込めません。MP3、WAV、M4Aなど、ブラウザー対応の形式をお試しください。'); } });
$('fullscreen').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (source === 'youtube') { status('公式動画は表示したまま再生します。作品だけの全画面表示には、無音プレビューか手元の音源を選んでください。'); }
    else await $('presentation').requestFullscreen();
  } catch { status('このブラウザーでは全画面表示を利用できません。'); }
});
document.addEventListener('fullscreenchange', () => { $('fullscreen').setAttribute('aria-label', document.fullscreenElement ? '全画面表示を終了' : '作品を全画面表示'); });
$('stage').addEventListener('pointermove', event => { const r = $('stage').getBoundingClientRect(); pointer.x = (event.clientX - r.left) / r.width - .5; pointer.y = -((event.clientY - r.top) / r.height - .5); });
$('stage').addEventListener('pointerleave', () => { pointer = { x: 0, y: 0 }; });
document.addEventListener('keydown', event => {
  if (editorIndex >= 0) return;
  if (['INPUT', 'TEXTAREA', 'BUTTON', 'SELECT', 'SUMMARY', 'A'].includes(event.target.tagName) || event.target.isContentEditable) return;
  if (event.code === 'Space') { event.preventDefault(); running ? pause() : play(); }
  if (event.code === 'ArrowRight') { event.preventDefault(); seek(time + 5); }
  if (event.code === 'ArrowLeft') { event.preventDefault(); seek(time - 5); }
});
buildLyrics(); buildEditor(); requestAnimationFrame(renderFrame);
if (import.meta.env.DEV) {
  import('./dev-editor.js').then(({ initDevEditor }) => {
    initDevEditor({ getCues: () => cues, editScene, leaveEditor });
  }).catch(() => status('編集パネルを読み込めませんでした。開発サーバーを再起動してください。'));
}
