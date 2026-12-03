import { createTimeline, stagger } from 'animejs';

export function buildScene(line) {
  const glyphs = line.querySelectorAll('.glyph');
  const timeline = createTimeline({ id: 'Near', autoplay: false });
  timeline.add(glyphs, {
    id: 'Reveal',
    opacity: { from: 0, to: 1 },
    x: { from: "0em", to: '0em' },
    y: { from: "0.08em", to: '0em' },
    rotate: { from: 0, to: 0 },
    scale: { from: 1.12, to: 1 },
    filter: { from: 'blur(18px)', to: 'blur(0px)' },
    duration: 1900,
    delay: stagger(57, { from: 'center' }),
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
  }, 5100);
  timeline.init();
  return timeline;
}
