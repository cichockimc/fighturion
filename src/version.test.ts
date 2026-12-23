import { describe, expect, it } from 'vitest';
import { formatVersion } from './version';

describe('formatVersion', () => {
  it('adds the short commit hash', () => {
    expect(formatVersion('0.0.1', 'a0ab62ec1f00d')).toBe('0.0.1 (a0ab62e)');
  });

  it('says so when the build has no commit', () => {
    expect(formatVersion('0.0.1')).toBe('0.0.1 (local)');
    expect(formatVersion('0.0.1', '')).toBe('0.0.1 (local)');
  });
});
