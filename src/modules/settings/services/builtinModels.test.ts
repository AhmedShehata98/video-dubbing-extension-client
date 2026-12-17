import { describe, expect, it } from 'vitest';
import { HABIBI_MODEL, TINY_MODEL, initialModel, pickVoice } from './builtinModels';
import { withDefaults } from './defaults';

describe('initialModel', () => {
  it('prefers tiny, and takes habibi when it is the only choice', () => {
    expect(initialModel([HABIBI_MODEL, TINY_MODEL])).toBe(TINY_MODEL);
    expect(initialModel([HABIBI_MODEL])).toBe(HABIBI_MODEL);
    expect(initialModel([])).toBe(TINY_MODEL);
  });
});

describe('pickVoice', () => {
  it('keeps a voice the model has', () => {
    expect(pickVoice('EGY', ['MSA', 'EGY'])).toBe('EGY');
  });

  it('falls back to the first voice for one the model lacks', () => {
    expect(pickVoice('am6', ['MSA', 'EGY'])).toBe('MSA');
    expect(pickVoice(undefined, ['MSA'])).toBe('MSA');
  });

  it('keeps the preference, or the first id, when the voices are unknown', () => {
    expect(pickVoice('am6', [])).toBe('am6');
    expect(pickVoice(undefined, [])).toBe('0');
  });
});

describe('withDefaults', () => {
  it('keeps the voice saved before models could be chosen', () => {
    expect(withDefaults({ voice: 'am6' }).builtinVoices).toEqual({ [TINY_MODEL]: 'am6' });
  });

  it('lets a per-model voice win over the old one', () => {
    const builtinVoices = { [TINY_MODEL]: 'nf2' };
    expect(withDefaults({ voice: 'am6', builtinVoices }).builtinVoices).toEqual(builtinVoices);
  });
});
