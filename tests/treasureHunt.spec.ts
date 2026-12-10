import { test, expect } from '@playwright/test';

/*
 * Die Schatzsuche auf der Pirate App (https://app.urbanpirate.de).
 *
 * Normal sind alle Tests grün. `npm run test:bugmode` öffnet die App mit dem
 * Szenario CODEBEARD (?crew=CODEBEARD): Dann sind zwei Fehler eingebaut, und
 * genau die Tests, die sie finden, werden rot.
 */
const crew = process.env.CREW;
const start = crew ? `/?crew=${crew}` : '/';

const captain = { username: 'captain', password: 'treasure' };

test.beforeEach(async ({ page }) => {
  await page.goto(start);
  if (crew) {
    // Die App lädt die Fehler des Szenarios nach. Erst wenn oben „Scenario … be on deck“
    // steht, sind sie aktiv; sonst testet man aus Versehen die fehlerfreie App.
    await expect(page.getByRole('status', { name: 'Test scenario' })).toContainText(crew);
  }
  // Die App fragt beim ersten Besuch, ob man weiß, dass sie zum Testen da ist.
  await page.getByRole('button', { name: 'Aye, I understand this is a testing app' }).click();
});

test('Schatzsuche: Der Captain findet den Schatz', async ({ page }) => {
  const result = page.getByRole('main').getByRole('status');

  await test.step('Die Schatzkarte ist nur für die Crew', async () => {
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Plunder Plans' }).click();
    await page.getByRole('link', { name: /Treasure Island/ }).click();
    await expect(page).toHaveURL(/\/login/);
  });

  await test.step('Login als Captain', async () => {
    await page.getByLabel('Username').fill(captain.username);
    await page.getByLabel('Password').fill(captain.password);
    await page.getByRole('button', { name: 'Set sail' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Treasure Island' })).toBeVisible();
  });

  await test.step('Skull Island besuchen', async () => {
    await page.getByRole('button', { name: 'Skull Island' }).click();
    await expect(result).toHaveText('Only ghosts and old bones...');
  });

  await test.step('Shark Bay besuchen', async () => {
    await page.getByRole('button', { name: 'Shark Bay' }).click();
    await expect(result).toHaveText('Just sharks here.');
  });

  await test.step('Treasure Cove: Hier liegt der Schatz', async () => {
    await page.getByRole('button', { name: 'Treasure Cove' }).click();
    await expect(result).toHaveText('You found the treasure!');
  });
});

test('Falsches Passwort wird abgelehnt', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill(captain.username);
  await page.getByLabel('Password').fill('water');
  await page.getByRole('button', { name: 'Set sail' }).click();

  await expect(page.getByRole('main').getByRole('alert')).toHaveText('Wrong username or password, landlubber!');
  await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible();
});
