/**
 * Release notes for Settings → What's new, newest first. The first entry is the version in package.json (a test checks
 * it), so a release that bumps the version adds its entry here. Titles, changes and action labels are message keys.
 */
import type { Route } from '../router';

export type ChangeKind = 'new' | 'better' | 'fix';

export interface Change {
  kind: ChangeKind;
  text: string;
}

export interface Release {
  version: string;
  /** Release day, yyyy-mm-dd. */
  date: string;
  title: string;
  changes: Change[];
  /** A link to try the release's main feature: on the latest card, and in the release's panel once it is older. */
  action?: { to: Route; label: string };
}

export const KINDS: ChangeKind[] = ['new', 'better', 'fix'];

export const RELEASES: Release[] = [
  {
    version: '0.26.0',
    date: '2026-12-02',
    title: 'changelog.v0_26_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_26_0.intro' },
      { kind: 'better', text: 'changelog.v0_26_0.names' },
      { kind: 'better', text: 'changelog.v0_26_0.short' },
      { kind: 'better', text: 'changelog.v0_26_0.stars' },
    ],
    action: { to: '/path', label: 'changelog.v0_26_0.try' },
  },
  {
    version: '0.25.0',
    date: '2026-12-02',
    title: 'changelog.v0_25_0.title',
    changes: [{ kind: 'new', text: 'changelog.v0_25_0.level' }],
    action: { to: '/level', label: 'changelog.v0_25_0.try' },
  },
  {
    version: '0.24.2',
    date: '2026-11-26',
    title: 'changelog.v0_24_2.title',
    changes: [{ kind: 'better', text: 'changelog.v0_24_2.rhythm' }],
    action: { to: '/settings', label: 'changelog.v0_23_0.try' },
  },
  {
    version: '0.24.1',
    date: '2026-11-26',
    title: 'changelog.v0_24_1.title',
    changes: [{ kind: 'better', text: 'changelog.v0_24_1.reference' }],
  },
  {
    version: '0.24.0',
    date: '2026-11-26',
    title: 'changelog.v0_24_0.title',
    changes: [{ kind: 'new', text: 'changelog.v0_24_0.reference' }],
    action: { to: '/setup', label: 'changelog.v0_24_0.try' },
  },
  {
    version: '0.23.1',
    date: '2026-11-26',
    title: 'changelog.v0_23_1.title',
    changes: [{ kind: 'better', text: 'changelog.v0_23_1.firstListen' }],
  },
  {
    version: '0.23.0',
    date: '2026-11-26',
    title: 'changelog.v0_23_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_23_0.instrument' },
      { kind: 'better', text: 'changelog.v0_23_0.piano' },
    ],
    action: { to: '/settings', label: 'changelog.v0_23_0.try' },
  },
  {
    version: '0.22.0',
    date: '2026-11-26',
    title: 'changelog.v0_22_0.title',
    changes: [{ kind: 'new', text: 'changelog.v0_22_0.start' }],
    action: { to: '/setup', label: 'changelog.v0_22_0.try' },
  },
  {
    version: '0.21.0',
    date: '2026-11-26',
    title: 'changelog.v0_21_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_21_0.write' },
      { kind: 'new', text: 'changelog.v0_21_0.mix' },
    ],
    action: { to: '/setup', label: 'changelog.v0_21_0.try' },
  },
  {
    version: '0.20.0',
    date: '2026-11-12',
    title: 'changelog.v0_20_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_20_0.listen' },
      { kind: 'new', text: 'changelog.v0_20_0.melody' },
      { kind: 'new', text: 'changelog.v0_20_0.check' },
      { kind: 'better', text: 'changelog.v0_20_0.home' },
    ],
    action: { to: '/setup', label: 'changelog.v0_20_0.try' },
  },
  {
    version: '0.19.1',
    date: '2026-10-31',
    title: 'changelog.v0_19_1.title',
    changes: [
      { kind: 'fix', text: 'changelog.v0_19_1.tabs' },
      { kind: 'fix', text: 'changelog.v0_19_1.pause' },
      { kind: 'fix', text: 'changelog.v0_19_1.rhythm' },
      { kind: 'fix', text: 'changelog.v0_19_1.staves' },
      { kind: 'fix', text: 'changelog.v0_19_1.fit' },
      { kind: 'fix', text: 'changelog.v0_19_1.readNotes' },
      { kind: 'fix', text: 'changelog.v0_19_1.scales' },
      { kind: 'fix', text: 'changelog.v0_19_1.learn' },
      { kind: 'fix', text: 'changelog.v0_19_1.accounts' },
      { kind: 'fix', text: 'changelog.v0_19_1.admin' },
      { kind: 'fix', text: 'changelog.v0_19_1.keyboard' },
      { kind: 'fix', text: 'changelog.v0_19_1.misc' },
    ],
  },
  {
    version: '0.19.0',
    date: '2026-10-27',
    title: 'changelog.v0_19_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_19_0.tab' },
      { kind: 'new', text: 'changelog.v0_19_0.weakSpots' },
      { kind: 'new', text: 'changelog.v0_19_0.skills' },
      { kind: 'new', text: 'changelog.v0_19_0.achievements' },
      { kind: 'better', text: 'changelog.v0_19_0.levelUp' },
    ],
    action: { to: '/progress', label: 'changelog.v0_19_0.try' },
  },
  {
    version: '0.18.0',
    date: '2026-10-26',
    title: 'changelog.v0_18_0.title',
    changes: [{ kind: 'new', text: 'changelog.v0_18_0.mode' }],
  },
  {
    version: '0.17.1',
    date: '2026-10-26',
    title: 'changelog.v0_17_1.title',
    changes: [{ kind: 'fix', text: 'changelog.v0_17_1.tabs' }],
  },
  {
    version: '0.17.0',
    date: '2026-10-25',
    title: 'changelog.v0_17_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_17_0.feedback' },
      { kind: 'better', text: 'changelog.v0_17_0.roles' },
    ],
  },
  {
    version: '0.16.1',
    date: '2026-10-25',
    title: 'changelog.v0_16_1.title',
    changes: [{ kind: 'fix', text: 'changelog.v0_16_1.signedIn' }],
  },
  {
    version: '0.16.0',
    date: '2026-10-25',
    title: 'changelog.v0_16_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_16_0.choice' },
      { kind: 'new', text: 'changelog.v0_16_0.feedback' },
      { kind: 'new', text: 'changelog.v0_16_0.admin' },
    ],
    action: { to: '/privacy', label: 'changelog.v0_16_0.try' },
  },
  {
    version: '0.15.0',
    date: '2026-10-25',
    title: 'changelog.v0_15_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_15_0.sync' },
      { kind: 'new', text: 'changelog.v0_15_0.merge' },
      { kind: 'better', text: 'changelog.v0_15_0.signOut' },
    ],
    action: { to: '/settings', label: 'changelog.v0_15_0.try' },
  },
  {
    version: '0.14.0',
    date: '2026-10-25',
    title: 'changelog.v0_14_0.title',
    changes: [
      { kind: 'better', text: 'changelog.v0_14_0.signedIn' },
      { kind: 'better', text: 'changelog.v0_14_0.safer' },
    ],
  },
  {
    version: '0.13.2',
    date: '2026-10-24',
    title: 'changelog.v0_13_2.title',
    changes: [{ kind: 'fix', text: 'changelog.v0_13_2.scrollbar' }],
  },
  {
    version: '0.13.1',
    date: '2026-10-24',
    title: 'changelog.v0_13_1.title',
    changes: [{ kind: 'fix', text: 'changelog.v0_13_1.sections' }],
  },
  {
    version: '0.13.0',
    date: '2026-10-24',
    title: 'changelog.v0_13_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_13_0.settings' },
      { kind: 'better', text: 'changelog.v0_13_0.setups' },
      { kind: 'better', text: 'changelog.v0_13_0.results' },
      { kind: 'better', text: 'changelog.v0_13_0.play' },
      { kind: 'better', text: 'changelog.v0_13_0.calibrate' },
    ],
    action: { to: '/settings', label: 'changelog.v0_13_0.try' },
  },
  {
    version: '0.12.0',
    date: '2026-10-23',
    title: 'changelog.v0_12_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_12_0.signIn' },
      { kind: 'new', text: 'changelog.v0_12_0.admin' },
      { kind: 'new', text: 'changelog.v0_12_0.privacy' },
    ],
    action: { to: '/settings', label: 'changelog.v0_12_0.try' },
  },
  {
    version: '0.11.3',
    date: '2026-10-23',
    title: 'changelog.v0_11_3.title',
    changes: [{ kind: 'better', text: 'changelog.v0_11_3.icon' }],
  },
  {
    version: '0.11.2',
    date: '2026-10-23',
    title: 'changelog.v0_11_2.title',
    changes: [{ kind: 'better', text: 'changelog.v0_11_2.branch' }],
  },
  {
    version: '0.11.1',
    date: '2026-10-23',
    title: 'changelog.v0_11_1.title',
    changes: [
      { kind: 'better', text: 'changelog.v0_11_1.desktop' },
      { kind: 'better', text: 'changelog.v0_11_1.tablet' },
    ],
  },
  {
    version: '0.11.0',
    date: '2026-10-23',
    title: 'changelog.v0_11_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_11_0.path' },
      { kind: 'new', text: 'changelog.v0_11_0.notes' },
      { kind: 'new', text: 'changelog.v0_11_0.write' },
      { kind: 'new', text: 'changelog.v0_11_0.hear' },
      { kind: 'better', text: 'changelog.v0_11_0.home' },
    ],
    action: { to: '/path', label: 'changelog.v0_11_0.try' },
  },
  {
    version: '0.10.0',
    date: '2026-10-23',
    title: 'changelog.v0_10_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_10_0.learn' },
      { kind: 'new', text: 'changelog.v0_10_0.notes' },
      { kind: 'new', text: 'changelog.v0_10_0.intro' },
      { kind: 'better', text: 'changelog.v0_10_0.coach' },
      { kind: 'better', text: 'changelog.v0_10_0.home' },
      { kind: 'better', text: 'changelog.v0_10_0.readNotes' },
      { kind: 'fix', text: 'changelog.v0_10_0.fit' },
      { kind: 'fix', text: 'changelog.v0_10_0.misc' },
    ],
    action: { to: '/learn/1', label: 'changelog.v0_10_0.try' },
  },
  {
    version: '0.9.0',
    date: '2026-10-22',
    title: 'changelog.v0_9_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_9_0.paths' },
      { kind: 'better', text: 'changelog.v0_9_0.names' },
      { kind: 'better', text: 'changelog.v0_9_0.learn' },
      { kind: 'better', text: 'changelog.v0_9_0.scrollbar' },
      { kind: 'fix', text: 'changelog.v0_9_0.keys' },
      { kind: 'fix', text: 'changelog.v0_9_0.preview' },
    ],
    action: { to: '/path', label: 'changelog.v0_9_0.try' },
  },
  {
    version: '0.8.0',
    date: '2026-10-22',
    title: 'changelog.v0_8_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_8_0.nextLesson' },
      { kind: 'new', text: 'changelog.v0_8_0.hold' },
      { kind: 'better', text: 'changelog.v0_8_0.scales' },
      { kind: 'better', text: 'changelog.v0_8_0.screens' },
      { kind: 'fix', text: 'changelog.v0_8_0.notes' },
      { kind: 'fix', text: 'changelog.v0_8_0.misc' },
    ],
    action: { to: '/path', label: 'changelog.v0_8_0.try' },
  },
  {
    version: '0.7.1',
    date: '2026-10-21',
    title: 'changelog.v0_7_1.title',
    changes: [{ kind: 'better', text: 'changelog.v0_7_1.letters' }],
    action: { to: '/scales', label: 'changelog.v0_7_0.try' },
  },
  {
    version: '0.7.0',
    date: '2026-10-21',
    title: 'changelog.v0_7_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_7_0.scales' },
      { kind: 'new', text: 'changelog.v0_7_0.learn' },
      { kind: 'better', text: 'changelog.v0_7_0.home' },
    ],
    action: { to: '/scales', label: 'changelog.v0_7_0.try' },
  },
  {
    version: '0.6.4',
    date: '2026-10-21',
    title: 'changelog.v0_6_4.title',
    changes: [{ kind: 'fix', text: 'changelog.v0_6_4.green' }],
  },
  {
    version: '0.6.3',
    date: '2026-10-18',
    title: 'changelog.v0_6_3.title',
    changes: [
      { kind: 'better', text: 'changelog.v0_6_3.lift' },
      { kind: 'better', text: 'changelog.v0_6_3.cost' },
    ],
  },
  {
    version: '0.6.2',
    date: '2026-10-18',
    title: 'changelog.v0_6_2.title',
    changes: [{ kind: 'fix', text: 'changelog.v0_6_2.desktop' }],
  },
  {
    version: '0.6.1',
    date: '2026-10-18',
    title: 'changelog.v0_6_1.title',
    changes: [{ kind: 'fix', text: 'changelog.v0_6_1.language' }],
  },
  {
    version: '0.6.0',
    date: '2026-10-18',
    title: 'changelog.v0_6_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_6_0.checks' },
      { kind: 'better', text: 'changelog.v0_6_0.read' },
    ],
    action: { to: '/learn/1', label: 'changelog.v0_6_0.try' },
  },
  {
    version: '0.5.0',
    date: '2026-10-18',
    title: 'changelog.v0_5_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_5_0.chapters' },
      { kind: 'new', text: 'changelog.v0_5_0.counting' },
      { kind: 'new', text: 'changelog.v0_5_0.practice' },
    ],
    action: { to: '/learn/1', label: 'changelog.v0_5_0.try' },
  },
  {
    version: '0.4.0',
    date: '2026-10-18',
    title: 'changelog.v0_4_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_4_0.dutch' },
      { kind: 'new', text: 'changelog.v0_4_0.language' },
    ],
    action: { to: '/settings', label: 'changelog.v0_4_0.try' },
  },
  {
    version: '0.3.4',
    date: '2026-10-18',
    title: 'changelog.v0_3_4.title',
    changes: [
      { kind: 'better', text: 'changelog.v0_3_4.split' },
      { kind: 'new', text: 'changelog.v0_3_4.practice' },
      { kind: 'new', text: 'changelog.v0_3_4.steps' },
    ],
    action: { to: '/learn', label: 'changelog.v0_3_4.try' },
  },
  {
    version: '0.3.3',
    date: '2026-10-18',
    title: 'changelog.v0_3_3.title',
    changes: [
      { kind: 'better', text: 'changelog.v0_3_3.chapter' },
      { kind: 'better', text: 'changelog.v0_3_3.list' },
    ],
    action: { to: '/learn', label: 'changelog.v0_3_3.try' },
  },
  {
    version: '0.3.2',
    date: '2026-10-18',
    title: 'changelog.v0_3_2.title',
    changes: [{ kind: 'better', text: 'changelog.v0_3_2.whatsNew' }],
  },
  {
    version: '0.3.1',
    date: '2026-10-18',
    title: 'changelog.v0_3_1.title',
    changes: [
      { kind: 'fix', text: 'changelog.v0_3_1.calibrate' },
      { kind: 'fix', text: 'changelog.v0_3_1.touch' },
    ],
  },
  {
    version: '0.3.0',
    date: '2026-10-18',
    title: 'changelog.v0_3_0.title',
    action: { to: '/notes', label: 'changelog.v0_3_0.try' },
    changes: [
      { kind: 'new', text: 'changelog.v0_3_0.readNotes' },
      { kind: 'new', text: 'changelog.v0_3_0.answer' },
      { kind: 'new', text: 'changelog.v0_3_0.roundDone' },
      { kind: 'new', text: 'changelog.v0_3_0.learn' },
      { kind: 'better', text: 'changelog.v0_3_0.homeTiles' },
    ],
  },
  {
    version: '0.2.2',
    date: '2026-10-18',
    title: 'changelog.v0_2_2.title',
    changes: [{ kind: 'better', text: 'changelog.v0_2_2.stars' }],
  },
  {
    version: '0.2.1',
    date: '2026-10-17',
    title: 'changelog.v0_2_1.title',
    changes: [
      { kind: 'fix', text: 'changelog.v0_2_1.pad' },
      { kind: 'better', text: 'changelog.v0_2_1.resume' },
    ],
  },
  {
    version: '0.2.0',
    date: '2026-10-17',
    title: 'changelog.v0_2_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_2_0.daily' },
      { kind: 'new', text: 'changelog.v0_2_0.xp' },
      { kind: 'new', text: 'changelog.v0_2_0.codes' },
      { kind: 'new', text: 'changelog.v0_2_0.echo' },
    ],
  },
  {
    version: '0.1.0',
    date: '2026-10-17',
    title: 'changelog.v0_1_0.title',
    changes: [
      { kind: 'new', text: 'changelog.v0_1_0.rhythm' },
      { kind: 'new', text: 'changelog.v0_1_0.calibrate' },
      { kind: 'new', text: 'changelog.v0_1_0.offline' },
      { kind: 'new', text: 'changelog.v0_1_0.analog' },
      { kind: 'fix', text: 'changelog.v0_1_0.layouts' },
    ],
  },
];

/** A bug-fix release (0.x.y with y > 0) rather than a feature release. */
export function isPatch(version: string): boolean {
  return !/\.0$/.test(version);
}

/** How many changes of each kind, in KINDS order, leaving out kinds with none. */
export function countKinds(changes: Change[]): { kind: ChangeKind; count: number }[] {
  return KINDS.map((kind) => ({ kind, count: changes.filter((c) => c.kind === kind).length })).filter((x) => x.count > 0);
}
