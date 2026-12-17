import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { keyPoints, covered, suggest, cover } from '../../src/lib/recall.js';
const KG = JSON.parse(readFileSync('guides/sap/data/sap-knowledge-graph.json', 'utf8'));

describe('type your answer first', () => {
  it('splits answers into key points', () => {
    expect(keyPoints('In bank determination (FBZP), by payment method and currency; rank 0 is the highest priority.')).toEqual(['In bank determination (FBZP), by payment method and currency', 'rank 0 is the highest priority']);
    expect(keyPoints('DataSource → transformation → DTP')).toEqual(['DataSource', 'transformation', 'DTP']);
    expect(keyPoints('#MANDATORY.')).toEqual(['#MANDATORY']);
  });
  it('every model answer in the guide has at least one point, and the answer itself covers all of them', () => {
    for (const n of KG.nodes) for (const q of (n.topic || {}).quiz || []) {
      const P = keyPoints(q[1]); expect(P.length).toBeGreaterThan(0);
      expect(covered(q[1], P).every(Boolean), q[1]).toBe(true);
    }
  });
  it('matches typed answers loosely, codes exactly', () => {
    const P = keyPoints('In bank determination (FBZP), by payment method and currency; rank 0 is the highest priority.');
    expect(covered('it is set in FBZP bank determination per payment method and currency', P)).toEqual([true, false]);
    expect(covered('no idea', P)).toEqual([false, false]);
    expect(cover('settled separately per ledger', 'each ledger must be settled separately')).toBeGreaterThanOrEqual(0.5);
  });
  it('suggests a rating from the share of points', () => {
    expect(suggest([true, true])).toBe('good'); expect(suggest([true, false])).toBe('hard');
    expect(suggest([false, false, true])).toBe('again'); expect(suggest([])).toBeNull();
  });
});
