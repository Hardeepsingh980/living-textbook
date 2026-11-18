import { describe, it, expect } from 'vitest';
import { readerInstruction } from './live.js';
import { DEFAULT_A11Y } from '@living-book/scene';

describe('the tutor adapts to the reader', () => {
  it('adds nothing for a reader with the default settings, or none at all', () => {
    expect(readerInstruction(DEFAULT_A11Y)).toBe('');
    expect(readerInstruction(undefined)).toBe('');
    expect(readerInstruction({ colourVision: 'not a type', patterns: 'yes' })).toBe('');
  });
  it('never names a part by its colour alone when colour vision is not the default', () => {
    const s = readerInstruction({ ...DEFAULT_A11Y, colourVision: 'deuteranopia' });
    expect(s).toMatch(/Never name a part only by its colour/);
    expect(s).toMatch(/red and green/);
  });
  it('describes pictures, slows down and simplifies when asked', () => {
    const s = readerInstruction({ ...DEFAULT_A11Y, describeVisuals: true, tutorPace: 'slow', simpleLanguage: true, motion: 'reduced', typeToAsk: true });
    expect(s).toMatch(/Describe in words what is drawn/);
    expect(s).toMatch(/at most twelve words/);
    expect(s).toMatch(/simple, everyday words/);
    expect(s).toMatch(/nothing moves on its own/);
    expect(s).toMatch(/THE READER TYPED/);
  });
});
