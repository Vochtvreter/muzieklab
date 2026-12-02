// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { useEffect } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_NOTE_SETTINGS, LETTERS, letterOf, scoreRound, type NoteAnswer } from '../../../core/api';
import { makeNoteRun, StoreProvider, useStore } from '../../store';
import { NotesDone } from './NotesDone';

window.matchMedia = (query: string) =>
  ({
    get matches() {
      const min = /min-width: (\d+)px/.exec(query);
      return min ? 390 >= Number(min[1]) : false;
    },
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }) as unknown as MediaQueryList;

const run = makeNoteRun({ ...DEFAULT_NOTE_SETTINGS, count: 20, playNotes: false }, 7, {});
/** Every note named one letter too high. */
const answers: NoteAnswer[] = run.notes.map((n) => {
  const letter = LETTERS[(LETTERS.indexOf(letterOf(n.step)) + 1) % 7];
  return { outcome: 'wrong', ms: 1200, given: { kind: 'name', letter, alter: 0 } };
});

/** Plays the round with these answers (every note wrong unless given), then shows Round done. */
function Round({ given = answers }: { given?: NoteAnswer[] }): JSX.Element | null {
  const { state, dispatch } = useStore();
  useEffect(() => {
    dispatch({ type: 'noteStart', run });
    dispatch({ type: 'noteFinish', answers: given, today: '2026-10-29' });
  }, []);
  return state.noteLast ? <NotesDone /> : null;
}

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('Round done: Needs practice', () => {
  it('lists every note missed, as Practice missed notes drills them all', () => {
    const missed = scoreRound(run.notes, answers).missed;
    // The round misses more notes than the card once showed (6).
    expect(missed.length).toBeGreaterThan(6);
    render(
      <StoreProvider>
        <Round />
      </StoreProvider>,
    );
    expect(within(screen.getByRole('list', { name: 'Missed' })).getAllByRole('listitem')).toHaveLength(missed.length);
  });
});

describe('Round done: the score', () => {
  it('shows the accuracy rounded down, so 94.7% is not the 95% of three stars (§6.3)', () => {
    // Free practice skipped to the summary after 19 notes, 18 of them right: 94.74%, two stars.
    const given = run.notes
      .slice(0, 19)
      .map((n, i): NoteAnswer => (i === 0 ? answers[0] : { outcome: 'right', ms: 1200, given: { kind: 'name', letter: letterOf(n.step), alter: n.alter } }));
    expect(scoreRound(run.notes, given)).toMatchObject({ right: 18, total: 19, stars: 2 });
    render(
      <StoreProvider>
        <Round given={given} />
      </StoreProvider>,
    );
    expect(document.querySelector('.score-pct')?.textContent).toBe('94%');
    screen.getByRole('img', { name: '2 of 3 stars' });
    // Under 20 notes the third star's 95% is every note: the line says that, not a percentage.
    expect(document.querySelector('.score-next')?.textContent).toBe('Third star: every note right');
  });
});

describe('Round done: what the next star needs (§3.5)', () => {
  const allRight = (ms: number): NoteAnswer[] => run.notes.map((n): NoteAnswer => ({ outcome: 'right', ms, given: { kind: 'name', letter: letterOf(n.step), alter: n.alter } }));
  const show = (given: NoteAnswer[]): void => {
    render(
      <StoreProvider>
        <Round given={given} />
      </StoreProvider>,
    );
  };

  it('says the third star needs a quicker average when every note was right but slowly', () => {
    show(allRight(2500));
    screen.getByRole('img', { name: '2 of 3 stars' });
    expect(document.querySelector('.score-next')?.textContent).toBe('Third star: average under 2 s a note');
    // Nothing is listed to practise, and the line no longer calls a 2.5 s average quick.
    screen.getByText('Nothing to practise: every note right, none over 3 s.');
  });

  it('says how many right answers the next star needs', () => {
    // 18 of 20 right and quick: two stars, the third needs 95%.
    show(allRight(1200).map((a, i) => (i < 2 ? answers[i] : a)));
    expect(document.querySelector('.score-next')?.textContent).toBe('Third star: 95% right');
    cleanup();
    // 16 of 20: one star, the second needs 85%.
    show(allRight(1200).map((a, i) => (i < 4 ? answers[i] : a)));
    expect(document.querySelector('.score-next')?.textContent).toBe('Second star: 85% right');
    cleanup();
    // Every note wrong: no star yet.
    show(answers);
    expect(document.querySelector('.score-next')?.textContent).toBe('First star: 70% right');
  });

  it('has nothing to add with three stars, or when no note was answered', () => {
    show(allRight(1200));
    screen.getByRole('img', { name: '3 of 3 stars' });
    expect(document.querySelector('.score-next')).toBeNull();
    cleanup();
    show([]);
    expect(document.querySelector('.score-next')).toBeNull();
  });
});
