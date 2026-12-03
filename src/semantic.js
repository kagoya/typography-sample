import { SCENES } from './animations/index.js';

// Each phrase has its own physical metaphor; all values are derived from cue time
// so seeking backwards reproduces exactly the same typography.
export const DIRECTIONS = [
  {
    "id": "meet",
    "label": "離れた想いが、寄り添う。",
    "field": 1,
    "focusStart": 3,
    "focusLength": 5
  },
  {
    "id": "birth",
    "label": "ひとつの光から、生まれる。",
    "field": 2,
    "focusStart": 0,
    "focusLength": 4
  },
  {
    "id": "deliver",
    "label": "想いを、向こうへ届ける。",
    "field": 1,
    "focusStart": 2,
    "focusLength": 4
  },
  {
    "id": "alone",
    "label": "ただ、ここにいる。",
    "vertical": true,
    "field": 0,
    "focusStart": -1,
    "focusLength": 0
  },
  {
    "id": "remain",
    "label": "まだ、灯っている。",
    "vertical": true,
    "field": 6,
    "focusStart": 2,
    "focusLength": 2
  },
  {
    "id": "dawn",
    "label": "夜明けが、言葉を照らす。",
    "field": 2,
    "focusStart": 5,
    "focusLength": 1
  },
  {
    "id": "treasure",
    "label": "探していた光が、現れる。",
    "field": 6,
    "focusStart": 0,
    "focusLength": 2
  },
  {
    "id": "near",
    "label": "遠くではなく、すぐそばに。",
    "field": 1,
    "focusStart": 7,
    "focusLength": 4
  },
  {
    "id": "float",
    "label": "今日も、浮かんでいる。",
    "field": 4,
    "focusStart": 6,
    "focusLength": 4
  },
  {
    "id": "footsteps",
    "label": "一歩ずつ、記憶を刻む。",
    "field": 3,
    "focusStart": 4,
    "focusLength": 6
  },
  {
    "id": "heal",
    "label": "傷のかたちに、光が宿る。",
    "field": 3,
    "focusStart": 2,
    "focusLength": 1
  },
  {
    "id": "march",
    "label": "それぞれの歩幅で、前へ。",
    "field": 3,
    "focusStart": 5,
    "focusLength": 5
  },
  {
    "id": "follow",
    "label": "遅れても、追いつこうと。",
    "field": 3,
    "focusStart": 7,
    "focusLength": 4
  },
  {
    "id": "swim",
    "label": "揺れる生を、泳いでゆく。",
    "field": 4,
    "focusStart": 5,
    "focusLength": 2
  },
  {
    "id": "protect",
    "label": "大事なものを、胸の内へ。",
    "field": 5,
    "focusStart": 10,
    "focusLength": 2
  },
  {
    "id": "embrace",
    "label": "抱えてきたものを、包む。",
    "field": 5,
    "focusStart": 0,
    "focusLength": 3
  },
  {
    "id": "endure",
    "label": "かすれても、消えない光。",
    "field": 6,
    "focusStart": 2,
    "focusLength": 7
  },
  {
    "id": "hope",
    "label": "小さな希望が、育ってゆく。",
    "field": 6,
    "focusStart": 5,
    "focusLength": 2
  },
  {
    "id": "trust",
    "label": "揺れながら、信じる。",
    "field": 6,
    "focusStart": 3,
    "focusLength": 3
  },
  {
    "id": "reach",
    "label": "祈りが、あなたへ届く。",
    "field": 6,
    "focusStart": 0,
    "focusLength": 3
  }
];

export function createSemanticLine(cue, index, seconds, gentle) {
  const direction = DIRECTIONS[index];
  const line = document.createElement('div');
  line.className = `lyric-line semantic-${direction.id} ${direction.vertical ? 'vertical' : ''} ${cue.text.length > 13 ? 'long' : ''} ${index >= 16 ? 'final' : ''}`;
  line.dataset.meaning = direction.id;
  const focusStart = direction.focusStart;
  const glyphs = Array.from(cue.text).map((char, i) => {
    const glyph = document.createElement('span'); glyph.className = 'glyph'; glyph.dataset.char = char;
    if (focusStart >= 0 && i >= focusStart && i < focusStart + direction.focusLength) glyph.classList.add('keyword');
    if (direction.id === 'heal') {
      glyph.classList.add('split-glyph');
      ['upper', 'lower'].forEach(half => { const face = document.createElement('span'); face.className = `glyph-face ${half}`; face.textContent = char; glyph.append(face); });
    } else glyph.textContent = char;
    line.append(glyph); return glyph;
  });
  const timeline = SCENES[index](line);
  return { line, timeline, direction };
}
