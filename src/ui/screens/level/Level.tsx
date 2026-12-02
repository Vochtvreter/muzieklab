/**
 * Find your level (DESIGN.md §8.7; MVP canvas, Find your level · Planned): a placement test of six checkpoints along the
 * Learning path. Three exercise screens (no tab bar; the 640 px column on tablet and desktop): the intro with the
 * checkpoints, a checkpoint passed (its scores, Stop here or Next checkpoint) and Your level (where the path starts
 * now). The checkpoints' parts play on the Read notes and Play screens (flow.ts).
 */
import { useEffect } from 'react';
import {
  CHECKPOINTS,
  checkpointDone,
  firstCheckpoint,
  LEVEL_BARS,
  LEVEL_NOTES,
  nextCheckpoint,
  NOTES_PASS,
  RHYTHM_PASS,
  startSession,
  type LevelPart,
  type LevelSession,
} from '../../../game/level';
import { findPathLesson, pathNext, PATH_UNITS } from '../../../game/tracks';
import type { Progress } from '../../../game/storage';
import { t } from '../../../i18n';
import { ExerciseFrame } from '../../components/AppShell';
import { Icon, type IconName } from '../../components/Icon';
import { useDocTitle } from '../../hooks';
import { pathText } from '../../lib/lessons';
import { Link, navigate } from '../../router';
import { useStore } from '../../store';
import { useStartPathLesson } from '../start';
import { useStartCheckpoint } from './flow';

const partName = (part: LevelPart): string => t(part === 'notes' ? 'level.partNotes' : 'level.partRhythm');
const passMark = (part: LevelPart): number => (part === 'notes' ? NOTES_PASS : RHYTHM_PASS);
const unitsText = (i: number): string => t('level.units', { first: CHECKPOINTS[i].first, last: CHECKPOINTS[i].last });
/** What a checkpoint covers, its notes named as the player names them (§8.2, *Titles in the player's note names*). */
function useWhatText(): (i: number) => string {
  const names = useStore().state.prefs.noteNames;
  return (i) => pathText('level.what' + (i + 1), names);
}

/** The screens' head: back to the Path (leaving, so Back does not open a finished screen again), title and eyebrow. */
function Head({ title, sub }: { title: string; sub: string }): JSX.Element {
  return (
    <div className="screen-head">
      <Link to="/path" leaves aria-label={t('level.back')} className="icon-btn icon-btn--edge-sm">
        <Icon name="back" />
      </Link>
      <div className="screen-head-text">
        <h1 className="screen-title">{title}</h1>
        <span className="eyebrow fyl-eyebrow">{sub}</span>
      </div>
    </div>
  );
}

type RowState = 'next' | 'done' | 'before' | 'passed' | 'missed' | 'open' | 'notTaken';

/** The checkpoints, one row each: its number, units and what it brings (intro) or how it went (Your level). */
function CheckpointList({ rows }: { rows: Array<{ state: RowState; note?: string }> }): JSX.Element {
  const whatText = useWhatText();
  return (
    <ol className="card fyl-list" aria-label={t('level.checkpoints')}>
      {rows.map(({ state, note }, i) => {
        const mark =
          state === 'passed' || state === 'before' || state === 'done' ? (
            <Icon name="check" size={16} strokeWidth={2.8} />
          ) : state === 'missed' ? (
            <Icon name="close" size={15} strokeWidth={2.8} />
          ) : (
            i + 1
          );
        return (
          <li key={i} className={'fyl-row is-' + state}>
            <span aria-hidden="true" className="fyl-badge">
              {mark}
            </span>
            <span className="fyl-row-text">
              <span className="fyl-row-title">
                <span className="sr-only">{t('level.checkpoint', { n: i + 1 })}: </span>
                {unitsText(i)}
              </span>
              {note === undefined && <span className="fyl-row-what">{whatText(i)}</span>}
            </span>
            {note !== undefined && <span className="fyl-row-note">{note}</span>}
          </li>
        );
      })}
    </ol>
  );
}

/** The intro: the six checkpoints (the first one ahead is Next, the ones behind Done), the facts and Start. */
export function LevelIntro(): JSX.Element {
  const { state, dispatch } = useStore();
  const start = useStartCheckpoint();
  useDocTitle(t('app.docTitle', { page: t('level.docTitle') }));
  const p = state.progress;
  const first = firstCheckpoint(p);
  const rows = CHECKPOINTS.map((_, i) => ({
    state: (checkpointDone(p, i) ? 'done' : i === first ? 'next' : 'open') as RowState,
    note: checkpointDone(p, i) ? t('level.done') : i === first ? t('level.next') : undefined,
  }));
  const go = (): void => {
    dispatch({ type: 'level', session: startSession(first) });
    start(first);
  };
  const facts: Array<[IconName, string]> = [
    ['clock', t('level.factTime')],
    ['pause', t('level.factStop')],
    ['trophy', t('level.factStars')],
  ];
  return (
    <ExerciseFrame className="frame--results">
      <div className="page results fyl no-scrollbar">
        <Head title={t('level.title')} sub={t('level.eyebrow', { count: CHECKPOINTS.length })} />
        <p className="fyl-lead">{t('level.lead', { notes: LEVEL_NOTES, bars: LEVEL_BARS })}</p>
        <IntroList rows={rows} />
        <ul className="fyl-facts">
          {facts.map(([icon, text]) => (
            <li key={icon}>
              <Icon name={icon} size={16} />
              {text}
            </li>
          ))}
        </ul>
        <p className="fyl-note">{t('level.note')}</p>
        <div className="results-actions">
          {first >= 0 ? (
            <button type="button" className="btn btn--accent" onClick={go}>
              {t('level.start', { n: first + 1 })}
            </button>
          ) : (
            <>
              <p className="muted-text">{t('level.none')}</p>
              <Link to="/path" leaves className="btn btn--accent">
                {t('level.back')}
              </Link>
            </>
          )}
        </div>
      </div>
    </ExerciseFrame>
  );
}

/** The intro's list: what each checkpoint brings, with Next on the one the test starts at and Done on those behind. */
function IntroList({ rows }: { rows: Array<{ state: RowState; note?: string }> }): JSX.Element {
  const whatText = useWhatText();
  return (
    <ol className="card fyl-list" aria-label={t('level.checkpoints')}>
      {rows.map(({ state, note }, i) => (
        <li key={i} className={'fyl-row is-' + state}>
          <span aria-hidden="true" className="fyl-badge">
            {state === 'done' ? <Icon name="check" size={16} strokeWidth={2.8} /> : i + 1}
          </span>
          <span className="fyl-row-text">
            <span className="fyl-row-title">
              <span className="sr-only">{t('level.checkpoint', { n: i + 1 })}: </span>
              {unitsText(i)}
            </span>
            <span className="fyl-row-what">{whatText(i)}</span>
          </span>
          {note !== undefined && <span className={'fyl-chip' + (state === 'done' ? ' is-done' : '')}>{note}</span>}
        </li>
      ))}
    </ol>
  );
}

/** Without a taking of the test (a reload after the tab's storage went, an address typed): back to the Path. */
function useSession(): LevelSession | null {
  const { state } = useStore();
  const s = state.level ?? null;
  useEffect(() => {
    if (!s) navigate('/path', { replace: true });
  }, [s]);
  return s;
}

/** A checkpoint passed, with more to come: both parts against their pass marks, what is skipped, and what comes next. */
export function LevelCheckpoint(): JSX.Element | null {
  const { dispatch } = useStore();
  const whatText = useWhatText();
  const start = useStartCheckpoint();
  const s = useSession();
  useDocTitle(t('app.docTitle', { page: t('level.docTitle') }));
  if (!s) return null;
  const i = s.passed;
  const c = CHECKPOINTS[i];
  const next = i + 1 < CHECKPOINTS.length ? i + 1 : null;
  const parts = (['notes', 'rhythm'] as const).filter((part) => s[part] !== null);
  const go = (): void => {
    if (next === null) return;
    dispatch({ type: 'level', session: nextCheckpoint(s) });
    start(next, { replace: true });
  };
  return (
    <ExerciseFrame className="frame--results">
      <div className="page results fyl no-scrollbar">
        <Head title={t('level.passedTitle', { n: i + 1 })} sub={t('level.passedEyebrow', { first: c.first, last: c.last })} />
        <div className="fyl-hero">
          <span aria-hidden="true" className="fyl-hero-check">
            <Icon name="check" size={34} strokeWidth={2.6} />
          </span>
          <span className="fyl-skipped">
            <Icon name="stairs" size={16} />
            {t('level.skipped', { first: c.first, last: c.last })}
          </span>
        </div>
        <section className="card fyl-scores" aria-labelledby="fyl-scores">
          <h2 id="fyl-scores" className="fyl-card-title">
            {t('level.scores')}
          </h2>
          {parts.map((part) => (
            <ScoreRow key={part} part={part} pct={s[part] ?? 0} />
          ))}
        </section>
        {next !== null && (
          <section className="card fyl-next" aria-labelledby="fyl-next">
            <span className="eyebrow">{t('level.nextCheckpoint', { n: next + 1, total: CHECKPOINTS.length })}</span>
            <h2 id="fyl-next" className="fyl-card-title">
              {unitsText(next)}
            </h2>
            <span className="muted-text">{t('level.nextAbout', { what: whatText(next) })}</span>
          </section>
        )}
        <p className="fyl-note">{t('level.passedNote', { last: c.last })}</p>
        <div className="results-actions">
          <div className="results-main">
            <button type="button" className="btn btn--outline" onClick={() => navigate('/level/done', { replace: true })}>
              {t('level.stop')}
            </button>
            <button type="button" className="btn btn--accent" onClick={go}>
              {t('level.go')}
            </button>
          </div>
        </div>
      </div>
    </ExerciseFrame>
  );
}

/** A part's score: its bar with the pass mark on it. */
function ScoreRow({ part, pct }: { part: LevelPart; pct: number }): JSX.Element {
  const mark = passMark(part);
  return (
    <div className="fyl-score">
      <div className="fyl-score-head">
        <span className="fyl-score-name">
          <Icon name="check" size={16} strokeWidth={2.6} className="tone-good" />
          {partName(part)}
        </span>
        <span className="stat-mono">{t('level.score', { pct })}</span>
      </div>
      <div className="fyl-bar" role="img" aria-label={t('level.scoreLabel', { part: partName(part), pct, mark })}>
        <span className="fyl-bar-fill" style={{ width: pct + '%' }} />
        <span className="fyl-bar-mark" style={{ left: mark + '%' }} />
      </div>
      <span className="muted-small">{t('level.passMark', { pct: mark })}</span>
    </div>
  );
}

/** Lessons skipped: every lesson of the units below the placement. */
const skippedLessons = (p: Progress): number => PATH_UNITS.filter((u) => u.id < (p.placedUnit ?? 1)).reduce((n, u) => n + u.lessons.length, 0);

/** Your level: where the path starts now, how each checkpoint went, and the lesson to start with. */
export function LevelDone(): JSX.Element | null {
  const { state } = useStore();
  const play = useStartPathLesson();
  const s = useSession();
  useDocTitle(t('app.docTitle', { page: t('level.docTitle') }));
  if (!s) return null;
  const p = state.progress;
  const next = pathNext(p);
  const where = next ? findPathLesson(next.id)?.unit : null;
  const skipped = skippedLessons(p);
  const lastSkipped = (p.placedUnit ?? 1) - 1;
  const rows = CHECKPOINTS.map((_, i) => {
    if (i < s.from) return { state: 'before' as RowState, note: t('level.stateBefore') };
    if (i <= s.passed) return { state: 'passed' as RowState, note: t('level.statePassed') };
    if (i === s.at && s.missed) return { state: 'missed' as RowState, note: t('level.stateMissed', { part: partName(s.missed.part), score: s.missed.score, mark: passMark(s.missed.part) }) };
    return { state: 'notTaken' as RowState, note: t('level.stateNotTaken') };
  });
  return (
    <ExerciseFrame className="frame--results">
      <div className="page results fyl no-scrollbar">
        <Head title={t('level.resultTitle')} sub={t('level.resultEyebrow')} />
        <div className="card fyl-where">
          <span aria-hidden="true" className={'fyl-where-node' + (where && /[0-9A-Za-z]/.test(pathText(where.glyph, state.prefs.noteNames)) ? ' is-text' : '')}>
            {where ? pathText(where.glyph, state.prefs.noteNames) : <Icon name="check" size={26} strokeWidth={2.6} />}
          </span>
          <span className="fyl-where-text">
            <span className="fyl-where-title">{where ? t('level.startAt', { unit: where.id }) : t('level.allOpen')}</span>
            <span className="muted-text">
              {where ? t('level.skippedCount', { title: pathText(where.titleKey, state.prefs.noteNames), count: skipped }) : t('level.allOpenSub', { count: skipped })}
            </span>
          </span>
        </div>
        <CheckpointList rows={rows} />
        <p className="fyl-note">{lastSkipped > 0 ? t('level.resultNote', { last: lastSkipped }) : t('level.resultNoteNone')}</p>
        <div className="results-actions">
          <div className={next ? 'results-main' : ''}>
            <Link to="/path" leaves className="btn btn--outline">
              {t('level.back')}
            </Link>
            {next && (
              <button type="button" className="btn btn--accent" aria-label={t('results.nextLessonLabel', { id: next.id, title: pathText(next.title, state.prefs.noteNames) })}
                onClick={() => play(next.id, { replace: true })}>
                {t('path.start', { id: next.id })}
              </button>
            )}
          </div>
        </div>
      </div>
    </ExerciseFrame>
  );
}
