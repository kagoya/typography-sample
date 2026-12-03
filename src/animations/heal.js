import { createTimeline, stagger } from 'animejs';

export function buildScene(line) {
  const glyphs = line.querySelectorAll('.glyph');
  const timeline = createTimeline({ id: 'Heal', autoplay: false });
  timeline.add(glyphs, {
    id: 'Reveal',
    opacity: { from: 0, to: 1 },
    x: { from: stagger(["-0.35em", "0.35em"]), to: '0em' },
    y: { from: stagger(["-0.2em", "0.2em"]), to: '0em' },
    rotate: { from: stagger([-7, 7]), to: 0 },
    scale: { from: 0.98, to: 1 },
    filter: { from: 'blur(7px)', to: 'blur(0px)' },
    duration: 1900,
    delay: stagger(94, { from: 'first' }),
    ease: 'inOut(3)',
  }, 0);
  timeline.add(line.querySelectorAll('.upper'), {
    id: 'Upper repair',
    x: { from: '-0.24em', to: '0em' },
    y: { from: '-0.06em', to: '0em' },
    duration: 3410,
    ease: 'inOut(3)',
  }, 0);
  timeline.add(line.querySelectorAll('.lower'), {
    id: 'Lower repair',
    x: { from: '0.24em', to: '0em' },
    y: { from: '0.06em', to: '0em' },
    duration: 3410,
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
