import { expect, test } from '@playwright/test';

test.describe('project showcase', () => {
  test('portfolio index lists the six showcase projects first, in the hand-set order (two rows of three on desktop)', async ({ page }) => {
    await page.goto('/portfolio/');
    const titles = page.getByTestId('project-card').locator('h2');
    const order = [/Virgil\.ai/, /Audit Pro/, /TRIAGE/, /Pragma LLM Encoder/, /LexDistill/, /AI Code Factory/];
    for (const [i, re] of order.entries()) await expect(titles.nth(i)).toHaveText(re);
    for (const [i, re] of [/YOLO26\/27/, /yoda harness/, /Jev AlphaTrading/, /Azure AI Automation/, /HubAIOps/, /Salesforce/, /ImprovTalk/, /SentinelEdge/, /EdgeVoice/, /LocalPilot/, /AeroScan/, /Receptra/, /DuplexAI/, /Mini Omniverse/, /Snowflake/, /Real Estate/, /AI Trading Assistant/, /Lakehouse AI Studio/, /erp2insights/, /SmartSearch/, /AI Jobs MCP/, /Private AI Gateway/, /CareLens/, /AI Marketing/].entries()) await expect(titles.nth(6 + i)).toHaveText(re); // the second tier: YOLO26 (under PRAGMA), yoda harness, Jev, Azure, HubAIOps; Salesforce; the on-device row SentinelEdge, EdgeVoice, LocalPilot; AeroScan, Receptra, DuplexAI; Mini Omniverse, Snowflake, Real Estate, AI Trading Assistant, Lakehouse AI Studio; erp2insights, SmartSearch, AI Jobs MCP; Private AI Gateway, CareLens, AI Marketing
  });

  test('portfolio search finds words inside the case studies, shows an excerpt and restores the grid when cleared', async ({ page }) => {
    await page.goto('/portfolio/');
    const cards = page.getByTestId('project-grid').locator('> [data-slug]');
    const total = await cards.count();
    const box = page.getByTestId('portfolio-search');
    await box.fill('eBPF');
    await expect(page.getByTestId('portfolio-search-status')).toHaveText(/1 project mentions “eBPF”/);
    const visible = cards.filter({ visible: true });
    await expect(visible).toHaveCount(1);
    await expect(visible.locator('h2')).toHaveText(/Project Shield/);
    await expect(visible.locator('.psnip mark').first()).toHaveText(/ebpf/i);
    expect(page.url()).toContain('?q=eBPF');
    await box.fill('zzqqxx');
    await expect(page.getByTestId('portfolio-search-status')).toHaveText(/No project mentions/);
    await expect(cards.filter({ visible: true })).toHaveCount(0);
    await box.fill('');
    await expect(cards.filter({ visible: true })).toHaveCount(total);
    await expect(page.getByTestId('portfolio-search-status')).toHaveText('');
  });

  test('portfolio search ignores accents and reads ?q= on arrival (ES)', async ({ page }) => {
    await page.goto('/es/portfolio/?q=aplicacion%20movil');
    await expect(page.getByTestId('portfolio-search')).toHaveValue('aplicacion movil');
    await expect(page.getByTestId('portfolio-search-status')).toHaveText(/menciona/);
    await expect(page.getByTestId('project-grid').locator('> [data-slug]').filter({ visible: true }).first().locator('.psnip mark').first()).toHaveText(/aplicaci[oó]n|m[oó]vil/i);
  });

  test('the YOLO26 page embeds three self-hosted demos that load no video bytes until played', async ({ page }) => {
    const media: string[] = [];
    page.on('request', (r) => { if (r.url().endsWith('.mp4')) media.push(r.url()); });
    await page.goto('/portfolio/computer-vision-yolo26-demos/');
    const videos = page.locator('.prose-dg video');
    await expect(videos).toHaveCount(3);
    for (const v of await videos.all()) {
      await expect(v).toHaveAttribute('preload', 'none');
      await expect(v).toHaveAttribute('poster', /\/videos\/yolo-[a-z-]+\.jpg$/);
      await expect(v.locator('source')).toHaveAttribute('src', /\/videos\/yolo-[a-z-]+\.mp4$/);
    }
    await page.waitForTimeout(500);
    expect(media).toHaveLength(0);
    await page.goto('/es/portfolio/computer-vision-yolo26-demos/');
    await expect(page.locator('.prose-dg video')).toHaveCount(3);
  });

  test('the Receptra, real-estate and ImprovTalk pages render their new content', async ({ page }) => {
    await page.goto('/portfolio/ai-voice-receptionist-saas/');
    await expect(page.locator('h1')).toHaveText(/Receptra/);
    await page.goto('/portfolio/ai-real-estate-development-platform/');
    await expect(page.locator('.prose-dg img')).toHaveCount(5);
    await expect(page.locator('h1')).toHaveText(/Lot Analysis/);
    await page.goto('/portfolio/ai-video-ads-improvtalk/');
    await expect(page.locator('h1')).toHaveText(/React Native AI Coach/);
    await expect(page.locator('.prose-dg img:not(.facade img)')).toHaveCount(3); // design-system screenshots (the facades carry their own thumbnails)
    await expect(page.locator('.prose-dg .facade__btn')).toHaveCount(2); // the two ad videos, still click-to-load
    const phones = page.locator('.prose-dg .screen video');
    await expect(phones).toHaveCount(4); // app screen recordings: poster only until played
    for (const v of await phones.all()) {
      await expect(v).toHaveAttribute('preload', 'none');
      await expect(v).toHaveAttribute('poster', /\/videos\/improvtalk-[a-z-]+\.webp$/);
    }
    await expect(page.locator('.prose-dg .screen h3')).toHaveCount(4); // one explained screen per clip
    await expect(page.locator('a[href="https://improvtalk.vip"]')).toBeVisible();
    await page.goto('/es/portfolio/ai-video-ads-improvtalk/');
    await expect(page.locator('h1')).toHaveText(/coach de IA en React Native/);
    await page.goto('/portfolio/ai-trading-assistant-strategy-copilot/');
    await expect(page.locator('.prose-dg video')).toHaveCount(5); // sanitised demo clips, poster-only until played
    for (const v of await page.locator('.prose-dg video').all()) await expect(v).toHaveAttribute('preload', 'none');
    await expect(page.locator('.prose-dg img:not(.facade img)')).toHaveCount(4);
  });

  test('stack chips: every icon loads, the first technology named picks the mark, and the white GitHub mark is darkened on its white disc', async ({ page }) => {
    await page.goto('/portfolio/smartsearch-ecommerce-search-ranking/');
    const chip = (text: string) => page.locator('.tchip', { hasText: text }).locator('img').first();
    await expect(chip('Next.js 15')).toHaveAttribute('src', /\/logos\/nextjs\.png$/);
    await expect(chip('Docker Compose')).toHaveAttribute('src', /\/logos\/docker\.png$/); // not the Postgres named inside its brackets
    await expect(chip('MLflow model registry')).toHaveAttribute('src', /\/logos\/mlflow\.svg$/);
    await expect(page.locator('.tchip', { hasText: 'LambdaRank' }).locator('img')).toHaveCount(0); // no known mark: listed for screen readers only, never the AWS mark
    for (const img of await page.locator('.tchip img').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    }
    await expect(chip('GitHub Actions')).toHaveAttribute('data-mono', '');
    expect(await chip('GitHub Actions').evaluate((i) => getComputedStyle(i).filter)).toBe('brightness(0)');
    await expect(chip('Next.js 15')).not.toHaveAttribute('data-mono', '');
    // each logo appears once per project: Postgres, Redis and MLflow already showed in earlier layers, so Docker Compose keeps only Docker
    const docker = page.locator('.tchip', { hasText: 'Docker Compose' });
    await expect(docker.locator('.tchip__disc')).toHaveCount(1);
    await expect(docker.locator('.tchip__disc').first()).toHaveAttribute('data-tip', 'Docker');
    const srcs = await page.locator('.tchip img').evaluateAll((els) => els.map((e) => e.getAttribute('src')));
    expect(new Set(srcs).size).toBe(srcs.length);
  });
});
