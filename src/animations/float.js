import { createTimeline, stagger } from 'animejs';

export function buildScene(line) {
  const glyphs = line.querySelectorAll('.glyph');
  const timeline = createTimeline({ id: 'Float', autoplay: false });
  timeline.add(glyphs, {
    id: 'Reveal',
    opacity: { from: 0, to: 1 },
    x: { from: stagger(["-0.2em", "0.2em"]), to: '0em' },
    y: { from: stagger(["0.4em", "1em"]), to: '0em' },
    rotate: { from: stagger([-7, 7]), to: 0 },
    scale: { from: 0.95, to: 1 },
    filter: { from: 'blur(7px)', to: 'blur(0px)' },
    duration: 1900,
    delay: stagger(77, { from: 'first' }),
    ease: 'inOut(3)',
  }, 0);
  timeline.add(line.querySelectorAll('.glyph:nth-child(2n)'), {
    id: 'Even drift',
    y: ['0em', '-0.2em', '0em'],
    rotate: [0, 0, 0],
    duration: 1650,
    ease: 'inOutSine',
  }, 2750);
  timeline.add(line.querySelectorAll('.glyph:nth-child(2n+1)'), {
    id: 'Odd drift',
    y: ['0em', '0.2em', '0em'],
    rotate: [0, 0, 0],
    duration: 1650,
    ease: 'inOutSine',
  }, 2750);
  timeline.add(glyphs, {
    id: 'Dissolve',
    opacity: { from: 1, to: 0 },
    x: { from: '0em', to: '0em' },
    y: { from: '0em', to: '-0.7em' },
    filter: { from: 'blur(0px)', to: 'blur(8px)' },
    duration: 1100,
    ease: 'in(2)',
  }, 4400);
  timeline.init();
  return timeline;
}
