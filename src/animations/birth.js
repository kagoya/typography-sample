import { createTimeline, stagger } from 'animejs';

export function buildScene(line) {
  const glyphs = line.querySelectorAll('.glyph');
  const timeline = createTimeline({ id: 'Birth', autoplay: false });
  timeline.add(glyphs, {
    id: 'Reveal',
    opacity: { from: 0, to: 1 },
    x: { from: stagger(["3em", "-3em"]), to: '0em' },
    y: { from: "1.3em", to: '0em' },
    rotate: { from: stagger([-10, 10]), to: 0 },
    scale: { from: 0.15, to: 1 },
    filter: { from: 'blur(7px)', to: 'blur(0px)' },
    duration: 1900,
    delay: stagger(106, { from: 'center' }),
    ease: 'inOut(3)',
  }, 0);
  timeline.add(glyphs, {
    id: 'Dissolve',
    opacity: { from: 1, to: 0 },
    x: { from: '0em', to: '0em' },
    y: { from: '0em', to: '-0.7em' },
    filter: { from: 'blur(0px)', to: 'blur(8px)' },
    duration: 1100,
    ease: 'in(2)',
  }, 4500);
  timeline.init();
  return timeline;
}
