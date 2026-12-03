import { createTimeline, stagger } from 'animejs';

export function buildScene(line) {
  const glyphs = line.querySelectorAll('.glyph');
  const timeline = createTimeline({ id: 'Swim', autoplay: false });
  timeline.add(glyphs, {
    id: 'Reveal',
    opacity: { from: 0, to: 1 },
    x: { from: "-1.6em", to: '0em' },
    y: { from: stagger(["-0.8em", "0.8em"]), to: '0em' },
    rotate: { from: stagger([-15, 15]), to: 0 },
    scale: { from: 0.94, to: 1 },
    filter: { from: 'blur(7px)', to: 'blur(0px)' },
    duration: 1900,
    delay: stagger(85, { from: 'first' }),
    ease: 'inOut(3)',
  }, 0);
  timeline.add(line.querySelectorAll('.glyph:nth-child(2n)'), {
    id: 'Even drift',
    y: ['0em', '-0.28em', '0em'],
    rotate: [0, 0, 0],
    duration: 1650,
    ease: 'inOutSine',
  }, 2750);
  timeline.add(line.querySelectorAll('.glyph:nth-child(2n+1)'), {
    id: 'Odd drift',
    y: ['0em', '0.28em', '0em'],
    rotate: [0, 0, 0],
    duration: 1650,
    ease: 'inOutSine',
  }, 2750);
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
