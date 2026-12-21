import { describe, expect, it } from 'vitest';
import { chooseSource } from './sourceLanguage';

const track = (code: string, is_generated = false) => ({ name: code, code, is_generated });

describe('chooseSource', () => {
  it('uses English when the video has it', () => {
    expect(chooseSource([track('fr'), track('en-GB'), track('en', true)])).toEqual({
      status: 'ready',
      sourceLanguage: 'en',
    });
  });

  it('accepts a regional English track', () => {
    expect(chooseSource([track('fr'), track('en-US')])).toEqual({
      status: 'ready',
      sourceLanguage: 'en-US',
    });
  });

  it('offers each language once, manual captions first', () => {
    expect(chooseSource([track('ja', true), track('de'), track('ja')])).toEqual({
      status: 'choose',
      options: [track('de'), track('ja')],
    });
  });

  it('reports a video without captions', () => {
    expect(chooseSource([])).toEqual({ status: 'missing' });
  });
});
