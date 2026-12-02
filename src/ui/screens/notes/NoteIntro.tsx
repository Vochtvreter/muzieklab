/**
 * The intro sheet of a lesson that meets a new note ("Meet sol", DESIGN.md §3.5, §8.2): before the first question, the
 * note on a small staff, its name in the player's names with the other name beside it, where it sits, and a link to
 * the Learn section about the clef; Listen plays the note, Start begins the round. The rhythm lessons' intro sheet
 * (PlaySheets.tsx) does the same for a new symbol.
 */
import { useMemo } from 'react';
import { BOTTOM_LINE, letterOf, type Clef, type Step } from '../../../core/api';
import { PitchStaff, type PitchNote } from '../../../render/PitchStaff';
import { t } from '../../../i18n';
import { Icon } from '../../components/Icon';
import { fullName, positionText, type NameSystem } from '../../lib/noteText';
import { Link } from '../../router';

/** The Learn section that explains the clef the note is read in (chapter 8: 8.2 treble, 8.3 bass). */
const CLEF_SECTION: Record<Clef, string> = { treble: '8.2', bass: '8.3' };

/** Where the note sits: the treble clef's own line is named as the hint names it ("the G line the clef curls around"). */
function placeText(clef: Clef, step: Step): string {
  return clef === 'treble' && step === BOTTOM_LINE.treble + 2 ? t('notes.play.landmark.gLine') : positionText(clef, step);
}

export function NoteIntroContent({ title, clef, step, system, onListen, onStart }: {
  title: string;
  clef: Clef;
  step: Step;
  system: NameSystem;
  onListen(): void;
  onStart(): void;
}): JSX.Element {
  const name = fullName(letterOf(step), 0, system);
  const section = CLEF_SECTION[clef];
  // The same array between renders, so the staff is not drawn again.
  const shown = useMemo((): PitchNote[] => [{ step, sign: null }], [step]);
  return (
    <>
      <div className="sheet-head">
        <span className="eyebrow">{t('intro.eyebrow')}</span>
        <h2 id="introtitle" className="sheet-title">
          {title}
        </h2>
      </div>
      <ul className="intro-list">
        <li className="intro-item">
          <span className="intro-glyph intro-glyph--staff" aria-hidden="true">
            <PitchStaff clef={clef} keyId="C" notes={shown} slots={1} barlines={false} scale={0.62} room={1.5} className="intro-staff" />
          </span>
          <span className="intro-text">
            <span>
              <b>{name}</b> · {placeText(clef, step)}
            </span>
            <Link to={`/learn/${Number(section.split('.')[0])}`} query={'s=' + section} className="text-btn text-btn--link intro-learn"
              aria-label={t('intro.learnMoreLabel', { name })}>
              {t('intro.learnMore')} →
            </Link>
          </span>
        </li>
      </ul>
      <div className="intro-actions">
        <button type="button" className="btn btn--outline" title={t('notes.intro.listenTitle')} onClick={onListen}>
          <Icon name="speaker" size={18} />
          {t('intro.listen')}
        </button>
        <button type="button" data-autofocus className="btn btn--accent" onClick={onStart}>
          <Icon name="play" size={18} />
          {t('ready.start')}
        </button>
      </div>
    </>
  );
}
