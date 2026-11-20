import type { DeskMeta } from '../types';

export const meta: DeskMeta = {
  id: 'seasons',
  title: 'Why we have seasons',
  subject: 'Geography',
  level: 'Class 6',
  blurb: 'The Earth goes round the Sun on a tilted axis. See which half leans to the Sun in June and in December.',
  source: { book: 'The Earth: Our Habitat (NCERT)', where: 'Motions of the Earth', url: '/search?q=revolution%20of%20the%20earth%20and%20seasons' },
  size: 0.46,
  loopSeconds: 16,
  posterStep: 2,
  steps: [
    { id: 'orbit', title: 'Round the Sun', say: 'The Earth spins like a top, once a day. At the same time it travels round the Sun, once a year.' },
    { id: 'tilt', title: 'A tilted axis', say: 'The axis of the Earth is tilted. It points the same way all year, wherever the Earth is on its path.' },
    { id: 'june', title: 'June', say: 'In June the north leans to the Sun. The north has long days and summer. The south has winter.' },
    { id: 'december', title: 'December', say: 'In December the north leans away from the Sun. Now the north has winter and the south has summer.' },
    { id: 'equal', title: 'March and September', say: 'Halfway between, neither half leans to the Sun. Day and night are equal everywhere.' },
  ],
};
