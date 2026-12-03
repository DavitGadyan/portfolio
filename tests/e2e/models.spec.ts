import { expect, test, type Page } from '@playwright/test';

/** three.js announces itself on window when its module is evaluated, so this tells whether a page has loaded it. */
const three = (page: Page) => page.evaluate(() => (window as unknown as { __THREE__?: string }).__THREE__);
const PRAGMA = '/materials/models/pragma/';

test.describe('3D models', () => {
  test('a folder tile on the Materials index, one tile per model, and no three.js until a model is opened', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(await three(page)).toBeUndefined(); // the home page never loads the 3D stack

    await page.goto('/materials/');
    const tile = page.locator('.tg__tile', { hasText: 'Models' });
    await expect(tile).toContainText('1 model');
    await tile.click();
    await page.waitForURL(/\/materials\/models\/$/);
    await expect(page.locator('h1')).toHaveText('Models');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/materials\/models\/$/);
    await expect(page.locator('.tg__tile')).toHaveCount(1);
    await expect(page.locator('.tg__tile')).toContainText('PRAGMA');
    await expect(page.locator('.tg__tile')).toContainText('3 sizes · 10M to 1B parameters');
    await page.waitForLoadState('networkidle');
    expect(await three(page)).toBeUndefined(); // neither does the folder, even with the tile in view

    await page.locator('.tg__tile').click();
    await page.waitForURL(/\/materials\/models\/pragma\/$/);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText('PRAGMA Backbone in 3D');
  });

  test('the PRAGMA page is the viewer at full size: sizes, a layer, the 2D diagram and the address bar', async ({ page }) => {
    test.setTimeout(90_000);
    // Reduced motion starts the viewer paused (frames on demand): the test browser draws WebGL in software, and a
    // continuous bloom pass there leaves the page no time to answer.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(PRAGMA);
    const root = page.locator('.pragma-root');
    await expect(root).toBeVisible({ timeout: 20_000 });
    expect(await three(page)).toBeTruthy();
    await expect(page.locator('.mdl__text')).toBeHidden(); // no text around the viewer
    const [stage, win] = await Promise.all([page.locator('.mdl__stage').boundingBox(), page.evaluate(() => [innerWidth, innerHeight])]);
    expect(Math.round(stage!.width)).toBe(win[0]);
    expect(Math.round(stage!.y + stage!.height)).toBeGreaterThanOrEqual(win[1] - 1); // down to the bottom of the window

    const view = await root.getAttribute('data-view'); // '2d' only where the browser has no WebGL
    if (view === '3d') await expect(root.locator('canvas')).toBeVisible();
    await expect(page.getByRole('radio', { name: /^M/ })).toHaveAttribute('aria-checked', 'true');
    expect(new URL(page.url()).search).toBe(''); // the default view keeps the page's own address

    await page.getByRole('radio', { name: /^L/ }).click();
    await expect(page).toHaveURL(/\?model=L$/);

    if (view === '3d') {
      await page.getByRole('radio', { name: '2D diagram' }).click();
      await expect(page).toHaveURL(/model=L&view=2d/);
    }
    const diagram = root.locator('svg[role="img"]');
    await expect(diagram).toBeVisible();
    await expect(diagram).toContainText('45 layers'); // the Event Encoder of PRAGMA-L
    if (view === '3d') {
      const more = page.getByRole('button', { name: 'Show details' }); // the panel starts folded on phones
      if (await more.isVisible()) await more.click();
      await diagram.getByRole('button', { name: 'History Encoder: open its layers' }).press('Enter');
      await expect(page).toHaveURL(/model=L&enc=history&layer=1$/);
      await expect(page.locator('section[aria-label="Layer explorer"] h2')).toContainText('layer 1 / 18');
      await page.getByRole('button', { name: 'Next layer' }).click();
      await expect(page).toHaveURL(/layer=2$/);
      await page.getByRole('button', { name: '← Backbone' }).click();
      await expect(page).toHaveURL(/\?model=L$/);
    }
  });

  test('a link reopens the same place, in Spanish too', async ({ page }) => {
    await page.goto(`/es${PRAGMA}?model=S&view=2d`);
    await expect(page.locator('h1')).toHaveText('El backbone de PRAGMA en 3D');
    const root = page.locator('.pragma-root');
    await expect(root).toBeVisible({ timeout: 20_000 });
    await expect(root).toHaveAttribute('data-view', '2d');
    await expect(page.getByRole('radio', { name: /^S/ })).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByRole('radiogroup', { name: 'Tamaño del modelo' })).toBeVisible();
    const diagram = root.locator('svg[role="img"]');
    await expect(diagram).toContainText('Eventos');
    await expect(diagram).toContainText('Estado del perfil');
    await expect(diagram).toContainText('5 capas');
    await expect(root).toContainText('Dispuesto como la figura 4 del artículo');
  });

  test('without JavaScript the page describes the model instead', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(PRAGMA);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.mdl__stage')).toBeHidden();
    const text = page.locator('.mdl__text');
    await expect(text).toBeVisible();
    await expect(text.locator('h2')).toHaveText(['Model sizes', 'Three views', 'How to use it', 'What is real and what is not']);
    await expect(text.locator('tbody tr')).toHaveCount(3);
    await expect(text.locator('tbody tr').nth(2)).toContainText('PRAGMA-L');
    await expect(text.locator('a[href="https://arxiv.org/abs/2604.08649"]')).toBeVisible();
    await ctx.close();
  });
});
