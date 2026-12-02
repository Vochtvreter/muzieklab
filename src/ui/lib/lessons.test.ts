import { afterEach, describe, expect, it } from 'vitest';
import { PATH_UNITS } from '../../game/tracks';
import { setLocale } from '../../i18n';
import { pathText } from './lessons';

afterEach(() => setLocale('en'));

/** The titles of path unit `id`, its badge first: as the Path, Home and the results show them. */
const unitTexts = (id: number, names: 'letters' | 'solfege'): string[] => {
  const u = PATH_UNITS[id - 1];
  return [u.glyph, u.titleKey, ...u.lessons.map((l) => l.title)].map((k) => pathText(k, names));
};

describe('path titles follow the player’s note names (DESIGN.md §8.2)', () => {
  it('names sol’s unit G with letters and sol with do re mi', () => {
    expect(unitTexts(1, 'letters')).toEqual(['G', 'G: the 2nd line', 'Meet G', 'Write G', 'G on the piano', 'Write G, quickly', 'Unit review']);
    expect(unitTexts(1, 'solfege')).toEqual(['sol', 'Sol: the G line', 'Meet sol', 'Write sol', 'Sol on the piano', 'Write sol, quickly', 'Unit review']);
  });

  it('does the same for every First notes unit', () => {
    // Path units 1, 3, 5, … 13 are sol, mi, fa, la, do, re, si: G E F A C D B.
    const letters = ['G', 'E', 'F', 'A', 'C', 'D', 'B'];
    const solfege = ['sol', 'mi', 'fa', 'la', 'do', 're', 'si'];
    letters.forEach((L, i) => {
      const id = i * 2 + 1;
      expect(PATH_UNITS[id - 1].track).toBe('pitch');
      const [badge, title, meet] = unitTexts(id, 'letters');
      expect([badge, meet]).toEqual([L, 'Meet ' + L]);
      expect(title.startsWith(L + ': ')).toBe(true);
      const [sBadge, sTitle, sMeet] = unitTexts(id, 'solfege');
      expect([sBadge, sMeet]).toEqual([solfege[i], 'Meet ' + solfege[i]]);
      expect(sTitle.startsWith(solfege[i][0].toUpperCase() + solfege[i].slice(1) + ': ')).toBe(true);
      // No placeholder is left in any title.
      for (const text of [...unitTexts(id, 'letters'), ...unitTexts(id, 'solfege')]) expect(text).not.toMatch(/[{}]/);
    });
  });

  it('leaves the titles without a note as they are, in both settings', () => {
    // Unit 2 is rhythm; its badge is a note glyph and its titles name no note.
    expect(unitTexts(2, 'letters')).toEqual(unitTexts(2, 'solfege'));
    for (const u of PATH_UNITS.filter((x) => x.track !== 'pitch')) {
      for (const k of [u.titleKey, ...u.lessons.map((l) => l.title)]) expect(pathText(k, 'letters'), k).toBe(pathText(k, 'solfege'));
    }
  });

  it('names the notes of the Find your level checkpoints the same way (§8.7)', () => {
    const what = (names: 'letters' | 'solfege'): string[] => [1, 2, 3, 4, 5, 6].map((n) => pathText('level.what' + n, names).split(/ · |,/)[0]);
    expect(what('letters')).toEqual(['G and E', 'F and A', 'C and D', 'B', 'Bass clef', 'Sharps and flats']);
    expect(what('solfege')).toEqual(['Sol and mi', 'Fa and la', 'Do and re', 'Si', 'Bass clef', 'Sharps and flats']);
    setLocale('nl');
    expect(what('letters').slice(0, 4)).toEqual(['G en E', 'F en A', 'C en D', 'B']);
    expect(what('solfege').slice(0, 4)).toEqual(['Sol en mi', 'Fa en la', 'Do en re', 'Si']);
  });

  it('is translated: Dutch titles follow the setting too', () => {
    setLocale('nl');
    expect(unitTexts(1, 'letters')).toEqual(['G', 'G: de 2e lijn', 'Maak kennis met G', 'Schrijf G', 'G op de piano', 'Schrijf G, snel', 'Herhaling']);
    expect(unitTexts(1, 'solfege').slice(0, 3)).toEqual(['sol', 'Sol: de G-lijn', 'Maak kennis met sol']);
    expect(unitTexts(3, 'letters').slice(0, 4)).toEqual(['E', 'E: de onderste lijn', 'Maak kennis met E', 'Schrijf E']);
  });
});
