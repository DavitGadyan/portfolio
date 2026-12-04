import { expect, test } from '@playwright/test';

test.describe('full-screen menu', () => {
  test('lists the pages without the name; the intro video costs nothing until the menu has been open for a while', async ({ page }) => {
    test.setTimeout(45_000);
    const intro: string[] = [];
    page.on('request', (r) => { if (r.url().includes('/videos/intro-2026')) intro.push(r.url().split('/').pop()!); });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(intro, 'nothing of the intro on page load').toEqual([]);

    await page.getByRole('button', { name: 'Open menu' }).click();
    const menu = page.locator('#fullscreen-nav');
    await expect(menu.locator('.fsnav__links a').first()).toBeVisible();
    await expect(menu).not.toContainText(/Gadyan/i);
    await expect(menu.locator('.fsnav__play')).toBeHidden();
    expect(intro).toEqual([]);

    // after the photo's zoom: the thumbnail (one small image) and the play button; still no video
    await expect(menu).toHaveAttribute('data-thumb', '', { timeout: 15_000 });
    await expect(menu.locator('.fsnav__play')).toBeVisible();
    expect(intro).toEqual(['intro-2026.jpg']);

    await menu.locator('.fsnav__play').click();
    await expect(menu).toHaveAttribute('data-playing', '');
    await expect.poll(() => intro.includes('intro-2026.mp4')).toBe(true);
    await expect(menu.locator('.fsnav__links')).toBeHidden();
    await menu.locator('.fsnav__back').click();
    await expect(menu.locator('.fsnav__links')).toBeVisible();
    expect(await menu.locator('video').evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  });
});
