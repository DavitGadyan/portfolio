import { expect, test, type Page } from '@playwright/test';

/** Requests for hover clips, recorded from before the page loads. */
function clipRequests(page: Page) {
  const urls: string[] = [];
  page.on('request', (r) => { if (r.url().includes('/videos/covers/')) urls.push(r.url()); });
  return urls;
}
const card = (page: Page, slug: string) => page.locator(`[data-slug="${slug}"] .pcard`);

test.describe('project cards', () => {
  test('the caption is the title alone: no categories, no date', async ({ page }) => {
    await page.goto('/portfolio/');
    const cap = card(page, 'virgil-ai-health-insurance-agent').locator('.pcard__cap');
    await expect(cap.locator('h2')).toHaveText(/Virgil\.ai/);
    await expect(cap.locator('time')).toHaveCount(0);
    await expect(cap.locator('p')).toHaveCount(0);
    expect((await cap.innerText()).trim()).toBe((await cap.locator('h2').innerText()).trim());
  });

  test('no clip is downloaded until a card is used; hover plays it, leaving stops it', async ({ page, isMobile }) => {
    test.skip(isMobile, 'hover is a pointer-device behaviour; the touch behaviour has its own test');
    const urls = clipRequests(page);
    for (const path of ['/', '/portfolio/']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      expect(urls, `no clip on load of ${path}`).toEqual([]);
    }
    const c = card(page, 'lexdistill-llm-distillation-edge');
    await expect(c.locator('video.pcard__vid')).toHaveCount(1);
    expect(await c.locator('video').getAttribute('src')).toBeNull();
    await c.scrollIntoViewIfNeeded();
    await c.hover();
    await expect(c).toHaveAttribute('data-on', '');
    expect(urls.filter((u) => u.endsWith('/videos/covers/lexdistill.mp4')).length).toBeGreaterThan(0);
    expect(new Set(urls).size).toBe(1); // only the hovered card's clip
    expect(await c.locator('video').evaluate((v: HTMLVideoElement) => !v.paused && v.muted && v.loop)).toBe(true);
    await page.mouse.move(2, 2);
    await expect(c).not.toHaveAttribute('data-on', '');
    expect(await c.locator('video').evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    // a card without a clip has no video element at all
    await expect(card(page, 'ai-voice-receptionist-saas').locator('video')).toHaveCount(0);
  });

  test('reduced motion: the cover stays a still image and nothing is downloaded', async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const urls = clipRequests(page);
    await page.goto('/portfolio/');
    const c = card(page, 'lexdistill-llm-distillation-edge');
    await c.scrollIntoViewIfNeeded();
    if (!isMobile) await c.hover();
    await page.waitForTimeout(600);
    expect(urls).toEqual([]);
    await expect(c).not.toHaveAttribute('data-on', '');
  });

  test('touch screens: the clip plays while its card is in the middle of the screen', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'touch behaviour');
    const urls = clipRequests(page);
    await page.goto('/portfolio/');
    const c = card(page, 'lexdistill-llm-distillation-edge');
    await c.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await expect(c).toHaveAttribute('data-on', '');
    expect(urls.some((u) => u.endsWith('/videos/covers/lexdistill.mp4'))).toBe(true);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(c).not.toHaveAttribute('data-on', '');
  });
});
