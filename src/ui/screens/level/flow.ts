/**
 * Find your level (DESIGN.md §8.7): starting a checkpoint's parts, and where the test goes after each. A checkpoint
 * plays its Read notes part on the Read notes Play screen and its rhythm part on Play (waiting on Ready · Start, as
 * the notes part's last tap may not have let the audio start); after a part, the next part, the checkpoint passed, or
 * Your level.
 */
import { useCallback, useEffect } from 'react';
import { checkpointOver, levelNoteSettings, levelRhythmLesson, levelRhythmSettings, sessionOver, type LevelSession } from '../../../game/level';
import { noteLessonSeed } from '../../../game/notesPath';
import { unlockAudio } from '../../audio';
import { newSeed } from '../../lib/format';
import { guardFollowUpTap } from '../../lib/tapGuard';
import { navigate } from '../../router';
import { effectiveHold, makeLessonRun, makeNoteRun, useStore, type Run } from '../../store';

/** Starts checkpoint `i`'s Read notes part. `replace` swaps the current screen for it (the checkpoint passed). */
export function useStartCheckpoint(): (i: number, opts?: { replace?: boolean }) => void {
  const { state, dispatch } = useStore();
  const { progress } = state;
  const playNotes = state.noteSettings.playNotes;
  return useCallback(
    (i: number, opts: { replace?: boolean } = {}) => {
      const preset = levelNoteSettings(i);
      if (!preset) return;
      // The player's Hear the notes choice holds, as in a note lesson (a note to hear always sounds).
      const settings = { ...preset, playNotes };
      if (playNotes || preset.tasks.includes('hear')) unlockAudio();
      const weak = progress.notes.weak;
      dispatch({ type: 'noteStart', run: { ...makeNoteRun(settings, noteLessonSeed(settings, newSeed(), weak), weak), level: i } });
      guardFollowUpTap();
      navigate('/notes/play', opts);
    },
    [progress, playNotes, dispatch],
  );
}

/**
 * After a part (the store has scored it): the rhythm part when the notes passed and the checkpoint has one, else the
 * checkpoint passed (more to come) or Your level. Each swaps the finished part's screen, so Back does not return to it.
 */
export function useAfterPart(): (session: LevelSession | null | undefined) => void {
  const { state, dispatch } = useStore();
  const { prefs } = state;
  return useCallback(
    (s: LevelSession | null | undefined) => {
      if (!s) return navigate('/path', { replace: true });
      if (checkpointOver(s)) return navigate(sessionOver(s) ? '/level/done' : '/level/checkpoint', { replace: true });
      const settings = levelRhythmSettings(s.at);
      const ref = levelRhythmLesson(s.at);
      // A lesson run, so its exercise shows what the lesson is about; but not the lesson itself: no stars, no XP.
      const run = settings && ref ? makeLessonRun({ ...settings, hold: effectiveHold(prefs, ref) }, newSeed(), ref) : null;
      if (!run) return navigate('/level/done', { replace: true });
      // Play opens once the store holds the run (useOpenRhythmPart): this runs in an effect, where the route's change
      // would render Play before the store's, and Play without a run goes back to the setup.
      const part = { ...run, lessonId: null, level: s.at, needsGesture: true };
      pending = part;
      dispatch({ type: 'start', run: part });
    },
    [prefs, dispatch],
  );
}

/** The rhythm part useAfterPart started, until Play is open for it. */
let pending: Run | null = null;

/** Opens Play for the rhythm part useAfterPart started, once the store holds it. */
export function useOpenRhythmPart(): void {
  const { state } = useStore();
  useEffect(() => {
    if (!pending || state.run !== pending) return;
    pending = null;
    navigate('/play', { replace: true });
  }, [state.run]);
}
