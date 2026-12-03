import { createTimeline } from 'animejs';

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

function entry(id, i, n) {
  const c = (n - 1) / 2, d = i - c, side = d < 0 ? -1 : 1;
  switch (id) {
    case 'meet': return { x: side * (2.8 + Math.abs(d) * .18), y: -.35 * side, rotate: side * 9, scale: .78 };
    case 'birth': return { x: -d * .8, y: 1.3, rotate: d * 3, scale: .15 };
    case 'deliver': return { x: -2.3, y: .12, rotate: -4, scale: .92 };
    case 'alone': return { x: 0, y: .25, rotate: 0, scale: .96 };
    case 'remain': return { x: .08, y: .3, rotate: 0, scale: .88 };
    case 'dawn': return { x: 0, y: 1.7 + i * .025, rotate: 0, scale: 1 };
    case 'treasure': return { x: Math.sin(i * 2.7) * 2.2, y: Math.cos(i * 2.1) * 1.4, rotate: (i % 2 ? -1 : 1) * 24, scale: .45 };
    case 'near': return { x: 0, y: .08, rotate: 0, scale: 1.12 };
    case 'float': return { x: Math.sin(i) * .2, y: .7 + Math.sin(i * .6) * .3, rotate: Math.sin(i) * 7, scale: .95 };
    case 'footsteps': return { x: -.4, y: i % 2 ? .5 : .85, rotate: i % 2 ? -3 : 3, scale: .9 };
    case 'heal': return { x: side * .35, y: side * .2, rotate: side * 7, scale: .98 };
    case 'march': return { x: -1.6, y: i % 2 ? .2 : .45, rotate: 0, scale: .96 };
    case 'follow': return { x: -2.8 - (n - i) * .12, y: .35, rotate: -5, scale: .9 };
    case 'swim': return { x: -1.6, y: Math.sin(i * .7) * .8, rotate: Math.cos(i * .7) * 15, scale: .94 };
    case 'protect': return { x: d * .15, y: .8 + Math.abs(d) * .04, rotate: d * 2, scale: 1.08 };
    case 'embrace': return { x: side * 2.2, y: -Math.cos(d * .3) * .9, rotate: side * -12, scale: .92 };
    case 'endure': return { x: 0, y: .1, rotate: 0, scale: .98 };
    case 'hope': return { x: -d * .4, y: 1.0, rotate: 0, scale: .2 };
    case 'trust': return { x: side * .25, y: .2, rotate: side * 11, scale: .86 };
    case 'reach': return { x: -d * .25, y: .25, rotate: 0, scale: .72 };
    default: return { x: 0, y: .5, rotate: 0, scale: 1 };
  }
}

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
  const total = seconds * 1000;
  const timeline = createTimeline({ autoplay: false });
  const fade = Math.min(1100, total * .2);
  const entrance = Math.min(gentle ? 650 : 1900, total * .38);
  const spread = gentle ? 0 : Math.min(total * .21, 850);
  glyphs.forEach((glyph, i) => {
    const p = gentle ? { x: 0, y: 0, rotate: 0, scale: 1 } : entry(direction.id, i, glyphs.length);
    let order = i / Math.max(1, glyphs.length - 1);
    if (['near', 'hope', 'birth', 'embrace'].includes(direction.id)) order = Math.abs(i - (glyphs.length - 1) / 2) / (glyphs.length / 2);
    if (direction.id === 'treasure') order = (i * 3 % glyphs.length) / glyphs.length;
    timeline.add(glyph, {
      opacity: [0, 1], x: [`${p.x}em`, '0em'], y: [`${p.y}em`, '0em'],
      rotate: [p.rotate, 0], scale: [p.scale, 1],
      filter: [`blur(${gentle ? 0 : direction.id === 'near' ? 18 : 7}px)`, 'blur(0px)'],
      duration: entrance, ease: direction.id === 'follow' ? 'out(4)' : 'inOut(3)',
    }, order * spread);
    const holdStart = entrance + spread;
    const holdEnd = Math.max(holdStart, total - fade);
    if (!gentle && ['float', 'swim', 'trust', 'protect', 'hope'].includes(direction.id) && holdEnd > holdStart + 50) {
      const wave = direction.id === 'swim' ? .28 : direction.id === 'float' ? .2 : .06;
      timeline.add(glyph, { y: ['0em', `${Math.sin(i * .7 + .8) * -wave}em`, '0em'],
        rotate: [0, direction.id === 'trust' ? (i % 2 ? -2 : 2) : 0, 0],
        duration: holdEnd - holdStart, ease: 'inOutSine',
      }, holdStart);
    }
    const outgoingX = gentle ? 0 : ['deliver', 'reach'].includes(direction.id) ? 1.1 : 0;
    const outgoingY = gentle ? 0 : ['float', 'birth', 'hope', 'dawn'].includes(direction.id) ? -.7 : -.16;
    timeline.add(glyph, { opacity: [1, 0], x: ['0em', `${outgoingX}em`],
      y: ['0em', `${outgoingY}em`], filter: ['blur(0px)', `blur(${gentle ? 0 : 8}px)`],
      duration: fade, ease: 'in(2)',
    }, total - fade);
  });
  if (direction.id === 'heal') {
    for (const [half, sign] of [['upper', -1], ['lower', 1]]) {
      timeline.add(line.querySelectorAll(`.${half}`), { x: [gentle ? '0em' : `${sign * .24}em`, '0em'],
        y: [gentle ? '0em' : `${sign * .06}em`, '0em'], duration: total * .62, ease: 'inOut(3)' }, 0);
    }
  }
  return { line, timeline, direction };
}
