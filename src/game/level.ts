/**
 * Find your level (DESIGN.md §8.7): a placement test that climbs the Learning path in six checkpoints. Each checkpoint
 * ends a stretch of the path and plays the setup of that stretch's unit reviews: a note lesson (12 notes) and, while
 * the stretch has rhythm units, a rhythm lesson (4 bars). Passing both parts at two stars' worth skips every unit of
 * the stretch: they count as passed without stars (`progress.placedUnit`, game/track.ts placedIn). Pure.
 */
import { STAR_ACCURACY } from '../core/judge';
import type { NoteSettings } from '../core/noteRound';
import type { Settings } from '../core/types';
import { noteLessonSettings } from './notesPath';
import { lessonSettings } from './path';
import type { Progress } from './storage';
import { findPathLesson, pathNext, PATH_UNITS } from './tracks';

export interface Checkpoint {
  /** The stretch of the path it closes: units first…last (path numbers). */
  first: number;
  last: number;
  /** The path lesson whose setup the Read notes part plays ("7.5"). */
  notes: string;
  /** The path lesson whose setup the rhythm part plays ("8.5"), or null: notes only. */
  rhythm: string | null;
}

export const CHECKPOINTS: readonly Checkpoint[] = [
  { first: 1, last: 4, notes: '3.5', rhythm: '4.5' },
  { first: 5, last: 8, notes: '7.5', rhythm: '8.5' },
  { first: 9, last: 12, notes: '11.5', rhythm: '12.5' },
  { first: 13, last: 16, notes: '15.5', rhythm: '16.5' },
  { first: 17, last: 20, notes: '19.5', rhythm: null },
  { first: 21, last: 26, notes: '26.5', rhythm: null },
];

/** Notes in a checkpoint's Read notes part, and bars in its rhythm part. */
export const LEVEL_NOTES = 12;
export const LEVEL_BARS = 4;

/** The pass marks: two stars' worth, the scores that open the next lesson (noteStars; STAR_ACCURACY[2]). */
export const NOTES_PASS = 85;
export const RHYTHM_PASS = STAR_ACCURACY[2];

export type LevelPart = 'notes' | 'rhythm';

/** The unit the path goes on from (the next lesson's), or one past the last unit once the path is done. */
export function currentUnit(p: Progress): number {
  const next = pathNext(p);
  return next ? (findPathLesson(next.id)?.unit.id ?? 1) : PATH_UNITS.length + 1;
}

/** A checkpoint is behind the player when the path goes on past its last unit. */
export const checkpointDone = (p: Progress, i: number): boolean => currentUnit(p) > CHECKPOINTS[i].last;

/** The first checkpoint still ahead of the player (the test starts there), or -1 when none is. */
export function firstCheckpoint(p: Progress): number {
  return CHECKPOINTS.findIndex((_, i) => !checkpointDone(p, i));
}

/**
 * The Path offers Find your level while a checkpoint other than the last is ahead: the next lesson is in units 1–20.
 */
export const offerLevel = (p: Progress): boolean => {
  const i = firstCheckpoint(p);
  return i >= 0 && i < CHECKPOINTS.length - 1;
};

/** A checkpoint's Read notes part: its note lesson's setup with LEVEL_NOTES notes. */
export function levelNoteSettings(i: number): NoteSettings | null {
  const l = findPathLesson(CHECKPOINTS[i].notes)?.lesson;
  if (!l || l.track === 'rhythm') return null;
  const s = noteLessonSettings(l.track, l.ref);
  return s ? { ...s, count: LEVEL_NOTES } : null;
}

/** A checkpoint's rhythm part: its rhythm lesson's setup with LEVEL_BARS bars; null when it has none. */
export function levelRhythmSettings(i: number): Settings | null {
  const id = CHECKPOINTS[i].rhythm;
  const l = id ? findPathLesson(id)?.lesson : null;
  if (!l || l.track !== 'rhythm') return null;
  return { ...lessonSettings(l.ref), bars: LEVEL_BARS };
}

/** The rhythm lesson (its own id, "4.5") a checkpoint's rhythm part plays, for the lesson's intro rules (makeLessonRun). */
export function levelRhythmLesson(i: number): string | null {
  const id = CHECKPOINTS[i].rhythm;
  const l = id ? findPathLesson(id)?.lesson : null;
  return l && l.track === 'rhythm' ? l.ref : null;
}

/** Progress with a checkpoint passed: every unit up to its last skipped. The placement only moves forward. */
export function placeAfter(p: Progress, i: number): Progress {
  const placedUnit = Math.min(PATH_UNITS.length + 1, CHECKPOINTS[i].last + 1);
  return placedUnit > (p.placedUnit ?? 1) ? { ...p, placedUnit } : p;
}

/**
 * One taking of the test, from the checkpoint it started at (`from`) to the one being played (`at`). `notes` and
 * `rhythm` are the current checkpoint's scores (whole %), null until played; `passed` the last checkpoint passed in
 * this taking (-1: none yet); `missed` the part that ended the test, with its score.
 */
export interface LevelSession {
  from: number;
  at: number;
  notes: number | null;
  rhythm: number | null;
  passed: number;
  missed: { part: LevelPart; score: number } | null;
}

export const startSession = (from: number): LevelSession => ({ from, at: from, notes: null, rhythm: null, passed: from - 1, missed: null });

/** The session moved on to the next checkpoint (after Next checkpoint). */
export const nextCheckpoint = (s: LevelSession): LevelSession => ({ ...s, at: s.at + 1, notes: null, rhythm: null });

/** Whether the current checkpoint is over: passed, or a part missed. */
export const checkpointOver = (s: LevelSession): boolean => s.missed !== null || s.passed === s.at;

/** Whether the test is over: a part missed, or the last checkpoint passed. */
export const sessionOver = (s: LevelSession): boolean => s.missed !== null || s.passed === CHECKPOINTS.length - 1;

/**
 * A part played: its score recorded, and the checkpoint passed (both parts at their pass mark; a checkpoint without
 * rhythm on its notes alone) or the test ended on a missed part. The progress gets the placement of a passed checkpoint
 * at once, so leaving the test after it keeps it. A part of a checkpoint that is over changes nothing.
 */
export function scorePart(s: LevelSession, p: Progress, part: LevelPart, score: number): { session: LevelSession; progress: Progress } {
  if (checkpointOver(s)) return { session: s, progress: p };
  const whole = Math.floor(score);
  const session = { ...s, [part]: whole };
  if (whole < (part === 'notes' ? NOTES_PASS : RHYTHM_PASS)) return { session: { ...session, missed: { part, score: whole } }, progress: p };
  const needsRhythm = CHECKPOINTS[s.at].rhythm !== null && part === 'notes';
  if (needsRhythm) return { session, progress: p };
  return { session: { ...session, passed: s.at }, progress: placeAfter(p, s.at) };
}

/** A session kept for this tab (sessionStorage) and read back: null unless it is a whole, consistent one. */
export function sanitizeSession(v: unknown): LevelSession | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  const idx = (x: unknown, min: number): number | null => (Number.isInteger(x) && (x as number) >= min && (x as number) < CHECKPOINTS.length ? (x as number) : null);
  const pct = (x: unknown): number | null | undefined => (x === null ? null : Number.isInteger(x) && (x as number) >= 0 && (x as number) <= 100 ? (x as number) : undefined);
  const from = idx(o.from, 0);
  const at = idx(o.at, 0);
  const notes = pct(o.notes);
  const rhythm = pct(o.rhythm);
  const passed = Number.isInteger(o.passed) && (o.passed as number) >= -1 && (o.passed as number) < CHECKPOINTS.length ? (o.passed as number) : null;
  if (from === null || at === null || at < from || notes === undefined || rhythm === undefined || passed === null || passed > at) return null;
  const m = o.missed as { part?: unknown; score?: unknown } | null | undefined;
  const missed = m && (m.part === 'notes' || m.part === 'rhythm') && pct(m.score) != null ? { part: m.part as LevelPart, score: m.score as number } : null;
  if (m && !missed) return null;
  return { from, at, notes, rhythm, passed, missed };
}
