import { describe, expect, test } from 'bun:test';
import { compareVersions, migrationsBetween } from '../src/semver';
import * as knowledge from '../../knowledge/src/migrations';

describe('version ordering', () => {
  test('numeric, not lexical; pre-releases first; ranges stripped', () => {
    expect(compareVersions('0.10.0', '0.9.0')).toBe(1);
    expect(compareVersions('1.0.0-rc.1', '1.0.0')).toBe(-1);
    expect(compareVersions('^1.2.3', '1.2.3')).toBe(0);
    expect(() => compareVersions('latest', '1.0.0')).toThrow(/not a version/);
  });
  test('migrations between two versions, in order', () => {
    const list = [{ from: '0.9.0', to: '0.10.0' }, { from: '0.2.0', to: '0.3.0' }, { from: '1.0.0', to: '2.0.0' }];
    expect(migrationsBetween(list, '0.2.0', '0.10.0').map((m) => m.to)).toEqual(['0.3.0', '0.10.0']);
  });
  test('the copy matches @void-ds/knowledge', () => {
    for (const [a, b] of [['0.10.0', '0.9.0'], ['1.0.0-rc.1', '1.0.0'], ['2.0.0', '2.0.0'], ['1.0.0-a', '1.0.0-b']] as const) expect(compareVersions(a, b)).toBe(knowledge.compareVersions(a, b));
  });
});
