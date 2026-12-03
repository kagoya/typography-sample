import { createTimeline, stagger, utils } from 'animejs';

export function buildScene(line) {
  const glyphs = line.querySelectorAll('.glyph');
  const timeline = createTimeline({ id: 'Treasure', autoplay: false });
  timeline.add(glyphs, {
    id: 'Reveal',
    opacity: { from: 0, to: 1 },
    x: { from: utils.random({ min: -65, max: 65, perTarget: true, seed: 31 }), to: '0em' },
    y: { from: utils.random({ min: -45, max: 45, perTarget: true, seed: 67 }), to: '0em' },
    rotate: { from: utils.random({ min: -24, max: 24, perTarget: true, seed: 83 }), to: 0 },
    scale: { from: 0.45, to: 1 },
    filter: { from: 'blur(7px)', to: 'blur(0px)' },
    duration: 1900,
    delay: stagger(142, { from: 'random', seed: 37 }),
    ease: 'inOut(3)',
  }, 0);
  timeline.add(glyphs, {
    id: 'Dissolve',
    opacity: { from: 1, to: 0 },
    x: { from: '0em', to: '0em' },
    y: { from: '0em', to: '-0.16em' },
    filter: { from: 'blur(0px)', to: 'blur(8px)' },
    duration: 1100,
    ease: 'in(2)',
  }, 4400);
  timeline.init();
  return timeline;
}
