import { expect, test, type Page } from '@playwright/test';
import { generateRound } from '../src/core/noteRound';
import { BOTTOM_LINE, letterOf } from '../src/core/pitch';
import { levelNoteSettings, startSession } from '../src/game/level';
import { pathUpTo, seed, VIEWPORTS } from './helpers';

/** Find your level (DESIGN.md §8.7): a taking of the test kept for the tab, as the app keeps it. */
async function seedSession(page: Page, session: object): Promise<void> {
  await page.addInitScript((s) => sessionStorage.setItem('muzieklab.level.v1', JSON.stringify(s)), session);
}

const PREFS = { seenHowTo: true, seenHold: true, holdMode: 'tap', noteNames: 'letters' };

test.describe('Find your level', () => {
  test.use({ viewport: VIEWPORTS.phone, hasTouch: true });

  test('the Path’s card opens the intro, and Start plays checkpoint 1’s notes: no Hint, no Skip, Quit to the Path', async ({ page }) => {
    await seed(page, { prefs: PREFS });
    await page.goto('./#/path');
    await page.getByRole('link', { name: /Skip what you know/ }).click();
    await expect(page).toHaveURL(/#\/level$/);
    await expect(page.getByRole('heading', { name: 'Find your level' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Checkpoints' }).getByRole('listitem')).toHaveCount(6);
    await page.getByRole('button', { name: 'Start checkpoint 1' }).click();
    await expect(page).toHaveURL(/#\/notes\/play$/);
    await expect(page.getByText('Checkpoint 1 of 6 · Read notes')).toBeVisible();
    await expect(page.locator('.nplay-count')).toHaveText('1 / 12');
    await expect(page.getByRole('button', { name: 'Hint' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Skip to summary/ })).toHaveCount(0);
    // Only the notes the stretch has taught: sol and mi.
    await expect(page.locator('.name-btn')).toHaveCount(2);
    await page.getByRole('link', { name: 'Quit' }).click();
    await expect(page).toHaveURL(/#\/path$/);
  });

  test('checkpoint 1: notes all right, then the rhythm part untapped ends the test, and nothing is skipped', async ({ page }) => {
    test.setTimeout(90_000);
    // A round the test knows: the store draws it again from these settings and this seed.
    const settings = { ...levelNoteSettings(0)!, playNotes: false };
    const notes = generateRound(settings, 777);
    await seed(page, { prefs: PREFS });
    await seedSession(page, startSession(0));
    await page.addInitScript((run) => sessionStorage.setItem('muzieklab.noteRun.v1', JSON.stringify(run)), { settings, seed: 777, focus: [], lesson: null, level: 0 });
    await page.goto('./#/notes/play');
    for (const [i, note] of notes.entries()) {
      await expect(page.locator('.nplay-count')).toHaveText(`${i + 1} / 12`);
      if (note.task === 'write') {
        // The first arrow key puts the note on the middle line; then a step at a time to the note.
        const slider = page.getByRole('slider');
        await slider.focus();
        await page.keyboard.press('ArrowUp');
        const middle = BOTTOM_LINE[note.clef] + 4;
        const key = note.step > middle ? 'ArrowUp' : 'ArrowDown';
        for (let k = 0; k < Math.abs(note.step - middle); k++) await page.keyboard.press(key);
        await page.keyboard.press('Enter');
      } else {
        await page.keyboard.press(letterOf(note.step).toLowerCase());
      }
      await expect(page.locator('.nfeedback')).toHaveText(/^Right/);
    }
    // Every note right: the rhythm part, waiting on Ready (its Read notes part may not have let the audio start).
    await expect(page).toHaveURL(/#\/play$/, { timeout: 10_000 });
    await expect(page.getByText('Checkpoint 1 of 6 · Tap a rhythm').first()).toBeAttached();
    await expect(page.getByRole('button', { name: /^Skip to results/ })).toHaveCount(0);
    await page.getByRole('dialog', { name: 'Ready?' }).getByRole('button', { name: /^Start/ }).click();
    // Not a tap: 0%, under the pass mark, and the test ends on it.
    await expect(page).toHaveURL(/#\/level\/done$/, { timeout: 40_000 });
    await expect(page.getByRole('heading', { name: 'Your level' })).toBeVisible();
    await expect(page.getByText('Start at unit 1')).toBeVisible();
    await expect(page.getByText('Tap a rhythm 0% · needs 75%')).toBeVisible();
    await page.locator('.results-actions').getByRole('link', { name: 'Back to the path' }).click();
    await expect(page).toHaveURL(/#\/path$/);
    await expect(page.getByRole('button', { name: 'Start lesson 1.1' })).toBeVisible();
  });

  test('a checkpoint passed: Next checkpoint plays the next one; Stop here shows the level, and the Path skips its units', async ({ page }) => {
    await seed(page, { prefs: PREFS, progress: { placedUnit: 5 } });
    await seedSession(page, { from: 0, at: 0, notes: 92, rhythm: 88, passed: 0, missed: null });
    await page.goto('./#/level/checkpoint');
    await expect(page.getByRole('heading', { name: 'Checkpoint 1 passed' })).toBeVisible();
    await expect(page.getByText('Units 1–4 skipped')).toBeVisible();
    await expect(page.getByRole('img', { name: 'Read notes: 92%, pass mark 85%, passed' })).toBeVisible();
    await expect(page.getByRole('img', { name: 'Tap a rhythm: 88%, pass mark 75%, passed' })).toBeVisible();
    await page.getByRole('button', { name: 'Next checkpoint' }).click();
    await expect(page).toHaveURL(/#\/notes\/play$/);
    await expect(page.getByText('Checkpoint 2 of 6 · Read notes')).toBeVisible();
    // Sol, mi, fa and la by now.
    await expect(page.locator('.name-btn')).toHaveCount(4);

    await page.goto('./#/level/checkpoint');
    await page.evaluate(() => sessionStorage.setItem('muzieklab.level.v1', JSON.stringify({ from: 0, at: 0, notes: 92, rhythm: 88, passed: 0, missed: null })));
    await page.reload();
    await page.getByRole('button', { name: 'Stop here' }).click();
    await expect(page).toHaveURL(/#\/level\/done$/);
    await expect(page.getByText('Start at unit 5')).toBeVisible();
    await expect(page.getByText('Fa: the bottom space · 20 lessons skipped')).toBeVisible();
    await page.getByRole('button', { name: /5\.1/ }).click();
    await expect(page).toHaveURL(/#\/notes\/play$/);
    await page.goto('./#/path');
    // Units 1–4 skipped: no stars, "Skipped", and their lessons still open.
    await expect(page.getByText('Unit 5 of 26 · 0 / 390 ★')).toBeVisible();
    const sol = page.locator('.units > li.unit').first();
    await expect(sol.locator('.unit-score')).toHaveText('Skipped');
    await expect(sol.locator('.unit-node')).toHaveClass(/unit-node--skipped/);
    await expect(page.getByRole('button', { name: 'Play lesson 1.3 · Sol on the piano: skipped, no stars yet' })).toBeVisible();
  });

  test('the card goes once the next lesson is past unit 20, and a played skipped unit shows its stars', async ({ page }) => {
    await seed(page, { prefs: PREFS, progress: { placedUnit: 21, lessons: pathUpTo('1.1', 3) } });
    await page.goto('./#/path');
    await expect(page.getByText('Unit 21 of 26 · 3 / 390 ★')).toBeVisible();
    await expect(page.getByRole('link', { name: /Skip what you know/ })).toHaveCount(0);
    await expect(page.locator('.units > li.unit').first().locator('.unit-score')).toHaveText('3 / 15 ★');
  });
});
