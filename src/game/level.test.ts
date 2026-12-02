import { describe, expect, it } from 'vitest';
import {
  CHECKPOINTS,
  checkpointDone,
  checkpointOver,
  currentUnit,
  firstCheckpoint,
  LEVEL_BARS,
  LEVEL_NOTES,
  levelNoteSettings,
  levelRhythmLesson,
  levelRhythmSettings,
  nextCheckpoint,
  NOTES_PASS,
  offerLevel,
  placeAfter,
  RHYTHM_PASS,
  sanitizeSession,
  scorePart,
  sessionOver,
  startSession,
} from './level';
import { mergeProgress } from './merge';
import { defaultProgress, isEmptyProgress, sanitizeProgress, type Progress } from './storage';
import { lessonOpen, placedIn, trackLessons, unitStatesIn } from './track';
import { findPathLesson, LEARNING_PATH, PATH_UNITS, pathLessonOpen, pathNext, pathOutcome, allStars } from './tracks';

const placed = (unit: number): Progress => ({ ...defaultProgress(), placedUnit: unit });

describe('Find your level: the checkpoints (DESIGN.md §8.7)', () => {
  it('cover the whole path in order, in stretches that end where the next begins', () => {
    expect(CHECKPOINTS[0].first).toBe(1);
    expect(CHECKPOINTS[CHECKPOINTS.length - 1].last).toBe(PATH_UNITS.length);
    CHECKPOINTS.forEach((c, i) => {
      if (i > 0) expect(c.first).toBe(CHECKPOINTS[i - 1].last + 1);
      expect(c.last).toBeGreaterThanOrEqual(c.first);
    });
  });

  it('play the review of the stretch: a note lesson and a rhythm lesson inside it, the last lesson of their unit', () => {
    CHECKPOINTS.forEach((c) => {
      const n = findPathLesson(c.notes);
      expect(n?.lesson.track).not.toBe('rhythm');
      expect(n!.unit.id).toBeGreaterThanOrEqual(c.first);
      expect(n!.unit.id).toBeLessThanOrEqual(c.last);
      expect(n!.index).toBe(n!.unit.lessons.length - 1);
      if (c.rhythm) {
        const r = findPathLesson(c.rhythm);
        expect(r?.lesson.track).toBe('rhythm');
        expect(r!.unit.id).toBeGreaterThanOrEqual(c.first);
        expect(r!.unit.id).toBeLessThanOrEqual(c.last);
        expect(r!.index).toBe(r!.unit.lessons.length - 1);
      }
    });
    // Rhythm only while the stretch has rhythm units (units 1–16).
    expect(CHECKPOINTS.map((c) => c.rhythm !== null)).toEqual([true, true, true, true, false, false]);
  });

  it('give each part its lesson setup with 12 notes or 4 bars', () => {
    CHECKPOINTS.forEach((c, i) => {
      expect(levelNoteSettings(i)?.count).toBe(LEVEL_NOTES);
      const r = levelRhythmSettings(i);
      if (c.rhythm) {
        expect(r?.bars).toBe(LEVEL_BARS);
        expect(levelRhythmLesson(i)).toBe(findPathLesson(c.rhythm)!.lesson.ref);
      } else {
        expect(r).toBeNull();
        expect(levelRhythmLesson(i)).toBeNull();
      }
    });
    // Checkpoint 2 reads the four notes learned by then: sol, mi, fa, la.
    expect(levelNoteSettings(1)?.only.length).toBe(4);
  });

  it('pass at two stars’ worth', () => {
    expect(NOTES_PASS).toBe(85);
    expect(RHYTHM_PASS).toBe(75);
  });
});

describe('Find your level: where the test starts', () => {
  it('starts a new player at checkpoint 1, and offers itself on the Path', () => {
    const p = defaultProgress();
    expect(currentUnit(p)).toBe(1);
    expect(firstCheckpoint(p)).toBe(0);
    expect(offerLevel(p)).toBe(true);
  });

  it('starts at the first checkpoint past where the player is', () => {
    expect(firstCheckpoint(placed(5))).toBe(1);
    expect(firstCheckpoint(placed(6))).toBe(1);
    expect(checkpointDone(placed(9), 1)).toBe(true);
    expect(firstCheckpoint(placed(21))).toBe(5);
  });

  it('is offered while the next lesson is in units 1–20, not for the last checkpoint alone or a finished path', () => {
    expect(offerLevel(placed(20))).toBe(true);
    expect(offerLevel(placed(21))).toBe(false);
    expect(offerLevel(placed(27))).toBe(false);
    expect(firstCheckpoint(placed(27))).toBe(-1);
  });
});

describe('Find your level: skipped units count as passed, without stars', () => {
  it('opens every lesson below the placement and the unit it places at, and goes on from there', () => {
    const p = placed(9);
    expect(pathNext(p)?.id).toBe('9.1');
    expect(lessonOpen(p, LEARNING_PATH, '8.5')).toBe(true);
    expect(lessonOpen(p, LEARNING_PATH, '1.3')).toBe(true);
    expect(lessonOpen(p, LEARNING_PATH, '9.1')).toBe(true);
    expect(lessonOpen(p, LEARNING_PATH, '9.2')).toBe(false);
    expect(placedIn(p, LEARNING_PATH, 8)).toBe(true);
    expect(placedIn(p, LEARNING_PATH, 9)).toBe(false);
    const states = unitStatesIn(p, LEARNING_PATH);
    expect(states.slice(0, 8).every((s) => s === 'done')).toBe(true);
    expect(states[8]).toBe('current');
    expect(states[9]).toBe('locked');
    expect(allStars(p).earned).toBe(0);
  });

  it('opens the lessons of a kind too (rhythm unit 4, the path’s unit 8), as the daily challenge and practice hold read it', () => {
    expect(pathLessonOpen(placed(9), 'rhythm', '4.5')).toBe(true);
    expect(pathLessonOpen(defaultProgress(), 'rhythm', '4.5')).toBe(false);
  });

  it('keeps a skipped lesson passed when it is played under two stars, and moves on from it', () => {
    const p = { ...placed(9), lessons: { 'pitch:1.1': { stars: 1 as const, bestAccuracy: 60 } } };
    const out = pathOutcome(p, 'pitch', '1.1', 0);
    expect(out?.kind).toBe('passed');
    expect(out?.continueId).toBe('9.1');
  });

  it('places only the Learning path', () => {
    const p = placed(27);
    expect(pathNext(p)).toBeNull();
    expect(trackLessons(LEARNING_PATH).every((x) => lessonOpen(p, LEARNING_PATH, x.lesson.id))).toBe(true);
  });
});

describe('Find your level: the placement is kept and synced', () => {
  it('only moves forward', () => {
    expect(placeAfter(defaultProgress(), 1).placedUnit).toBe(9);
    const p = placed(13);
    expect(placeAfter(p, 1)).toBe(p);
    expect(placeAfter(p, 5).placedUnit).toBe(27);
  });

  it('is kept when valid, and dropped when it is 1 or not a unit number', () => {
    expect(sanitizeProgress({ placedUnit: 9 }).placedUnit).toBe(9);
    expect(sanitizeProgress({ placedUnit: 1 }).placedUnit).toBeUndefined();
    expect(sanitizeProgress({ placedUnit: 'x' }).placedUnit).toBeUndefined();
    expect(sanitizeProgress({ placedUnit: 400 }).placedUnit).toBe(27);
    expect(isEmptyProgress(placed(9))).toBe(false);
    expect(isEmptyProgress(defaultProgress())).toBe(true);
  });

  it('merges to the higher placement on either side', () => {
    expect(mergeProgress(placed(9), defaultProgress(), null).placedUnit).toBe(9);
    expect(mergeProgress(defaultProgress(), placed(13), defaultProgress()).placedUnit).toBe(13);
    expect(mergeProgress(defaultProgress(), defaultProgress(), null).placedUnit).toBeUndefined();
  });
});

describe('Find your level: a taking of the test', () => {
  it('passes a checkpoint with both parts at their pass mark, and skips its units at once', () => {
    let s = startSession(0);
    let p = defaultProgress();
    ({ session: s, progress: p } = scorePart(s, p, 'notes', 92));
    expect(checkpointOver(s)).toBe(false);
    expect(p.placedUnit).toBeUndefined();
    ({ session: s, progress: p } = scorePart(s, p, 'rhythm', 75));
    expect(s.passed).toBe(0);
    expect(checkpointOver(s)).toBe(true);
    expect(sessionOver(s)).toBe(false);
    expect(p.placedUnit).toBe(5);
    s = nextCheckpoint(s);
    expect(s).toMatchObject({ at: 1, notes: null, rhythm: null, passed: 0 });
  });

  it('ends the test on a part under its pass mark, without the rhythm part when the notes missed', () => {
    const p = defaultProgress();
    const r = scorePart(startSession(0), p, 'notes', 84.9);
    expect(r.session.missed).toEqual({ part: 'notes', score: 84 });
    expect(r.progress).toBe(p);
    expect(sessionOver(r.session)).toBe(true);
    // A part of a checkpoint that is over changes nothing.
    expect(scorePart(r.session, p, 'rhythm', 100).session).toBe(r.session);
    const rhythm = scorePart(scorePart(startSession(0), p, 'notes', 90).session, p, 'rhythm', 74);
    expect(rhythm.session.missed).toEqual({ part: 'rhythm', score: 74 });
  });

  it('passes a checkpoint without rhythm on its notes, and ends after the last one', () => {
    const r = scorePart(startSession(4), placed(17), 'notes', 85);
    expect(r.session.passed).toBe(4);
    expect(r.progress.placedUnit).toBe(21);
    const last = scorePart(nextCheckpoint(r.session), r.progress, 'notes', 100);
    expect(sessionOver(last.session)).toBe(true);
    expect(last.progress.placedUnit).toBe(27);
  });

  it('reads a kept session back only when it is consistent', () => {
    const s = { ...startSession(1), notes: 90 };
    expect(sanitizeSession(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(sanitizeSession({ ...s, at: 0 })).toBeNull();
    expect(sanitizeSession({ ...s, at: 6 })).toBeNull();
    expect(sanitizeSession({ ...s, missed: { part: 'x', score: 3 } })).toBeNull();
    expect(sanitizeSession(null)).toBeNull();
  });
});
