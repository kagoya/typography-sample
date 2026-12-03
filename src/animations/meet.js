import { createTimeline, stagger } from 'animejs';

export function buildScene(line) {
  const glyphs = line.querySelectorAll('.glyph');
  const timeline = createTimeline({ id: 'Meet', autoplay: false });
  timeline.add(glyphs, {
    id: 'Reveal',
    opacity: { from: 0, to: 1 },
    x: { from: stagger(["-3.5em", "3.5em"]), to: '0em' },
    y: { from: stagger(["-0.35em", "0.35em"]), to: '0em' },
    rotate: { from: stagger([-9, 9]), to: 0 },
    scale: { from: 0.78, to: 1 },
    filter: { from: 'blur(7px)', to: 'blur(0px)' },
    duration: 1900,
    delay: stagger(121, { from: 'first' }),
    ease: 'inOut(3)',
  }, 0);
  timeline.add(glyphs, {
    id: 'Dissolve',
    opacity: { from: 1, to: 0 },
    x: { from: '0em', to: '0em' },
    y: { from: '0em', to: '-0.16em' },
    filter: { from: 'blur(0px)', to: 'blur(8px)' },
    duration: 1080,
    ease: 'in(2)',
  }, 4320);
  timeline.init();
  return timeline;
}
