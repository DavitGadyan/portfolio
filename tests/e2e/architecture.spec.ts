import { expect, test } from '@playwright/test';

test.describe('architecture design on project pages', () => {
  test('sits under What I built; hover lights a path and explains the component; expand, zoom and Escape', async ({ page }) => {
    await page.goto('/portfolio/auditpro-ifrs-audit-review-llm/');
    const a = page.locator('.arch');
    await expect(a).toHaveCount(1);
    // placed right after the "What I built" section, before the next heading
    const order = await page.evaluate(() => {
      const h = [...document.querySelectorAll('h2')].find((x) => x.textContent?.trim() === 'What I built')!;
      return !!(h.compareDocumentPosition(document.querySelector('.arch')!) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(order).toBe(true);
    await a.scrollIntoViewIfNeeded();
    const nodes = a.locator('.arch__node');
    expect(await nodes.count()).toBeGreaterThan(6);
    const target = nodes.nth(2);
    if (test.info().project.name === 'mobile') await target.tap(); else await target.hover();
    const card = a.locator('.arch__card');
    await expect(card).toBeVisible();
    await expect(card.locator('.arch__card-title')).not.toBeEmpty();
    await expect(a.locator('.arch__edge[data-on]').first()).toBeAttached();
    // the diagram fits its column: no horizontal page scroll
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await a.getByRole('button', { name: 'Expand' }).click();
    await expect(a).toHaveAttribute('data-expanded', '');
    await expect(a).toHaveCSS('position', 'fixed');
    await a.getByRole('button', { name: 'Zoom in' }).click();
    await page.keyboard.press('Escape');
    await expect(a).not.toHaveAttribute('data-expanded', '');
    await expect(a.getByRole('button', { name: 'Expand' })).toBeFocused();
  });

  test('Spanish page and every project get one; without JavaScript the cards and their notes still render', async ({ page, browser }) => {
    await page.goto('/es/portfolio/r-rest-api-medical-kpis/');
    await expect(page.locator('.arch h2')).toHaveText('Diseño de arquitectura');
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto('/portfolio/virgil-ai-health-insurance-agent/');
    expect(await p.locator('.arch__node').count()).toBeGreaterThan(6);
    await expect(p.locator('.arch__btn--expand')).toBeHidden();
    await ctx.close();
  });

  test('an architecture-design board sits under What I built, sized to fit, and a click explains the service', async ({ page }) => {
    await page.goto('/portfolio/erp2insights-sap-erp-google-cloud-lakehouse/');
    const sec = page.locator('.archb');
    await expect(sec).toHaveCount(1);
    await expect(page.locator('.arch')).toHaveCount(0);
    const order = await page.evaluate(() => {
      const h = [...document.querySelectorAll('h2')].find((x) => x.textContent?.trim() === 'What I built')!;
      return !!(h.compareDocumentPosition(document.querySelector('.archb')!) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(order).toBe(true);
    await sec.scrollIntoViewIfNeeded();
    const board = page.frameLocator('.archb__frame');
    await expect(board.locator('html')).toHaveAttribute('lang', 'en');
    await expect(board.locator('html')).toHaveClass(/embed/);
    await expect(board.locator('header.hd')).toBeHidden();
    // the page sizes the frame from the height the board posts: no inner scrollbar and no empty gap
    await expect.poll(async () => {
      const frameH = (await page.locator('.archb__frame').boundingBox())?.height ?? 0;
      const innerH = await board.locator('.page').evaluate((el) => el.getBoundingClientRect().height);
      return Math.abs(frameH - innerH) <= 2;
    }).toBe(true);
    await board.locator('.node[data-id="bq"]').click();
    const pop = board.locator('#pop');
    await expect(pop).toBeVisible();
    await expect(pop).toContainText('BigQuery');
    await expect(pop).toContainText('Why it matters');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  });

  test('the Spanish page gets the Spanish board; without JavaScript its picture shows instead', async ({ page, browser }) => {
    await page.goto('/es/portfolio/erp2insights-sap-erp-google-cloud-lakehouse/');
    await expect(page.locator('.archb h2')).toHaveText('Diseño de arquitectura');
    await page.locator('.archb').scrollIntoViewIfNeeded();
    const board = page.frameLocator('.archb__frame');
    await expect(board.locator('html')).toHaveAttribute('lang', 'es');
    await expect(board.locator('#fullBtn')).toHaveText('Ampliar');
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto('/portfolio/erp2insights-sap-erp-google-cloud-lakehouse/');
    await expect(p.locator('.archb__frame')).toBeHidden();
    await expect(p.locator('.archb__img')).toBeVisible();
    await expect(p.locator('.archb__img')).toHaveAttribute('alt', /BigQuery/);
    await ctx.close();
  });

  test('the AI avatar board sits under What I built, sized to fit, and a click explains the component', async ({ page }) => {
    await page.goto('/portfolio/full-duplex-ai-video-avatar/');
    const sec = page.locator('.archb');
    await expect(sec).toHaveCount(1);
    await expect(page.locator('.arch')).toHaveCount(0);
    const order = await page.evaluate(() => {
      const h = [...document.querySelectorAll('h2')].find((x) => x.textContent?.trim() === 'What I built')!;
      return !!(h.compareDocumentPosition(document.querySelector('.archb')!) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(order).toBe(true);
    await sec.scrollIntoViewIfNeeded();
    const board = page.frameLocator('.archb__frame');
    await expect(board.locator('html')).toHaveAttribute('lang', 'en');
    await expect(board.locator('header.hd')).toBeHidden();
    // the page sizes the frame from the height the board posts: no inner scrollbar and no empty gap
    await expect.poll(async () => {
      const frameH = (await page.locator('.archb__frame').boundingBox())?.height ?? 0;
      const innerH = await board.locator('.page').evaluate((el) => el.getBoundingClientRect().height);
      return Math.abs(frameH - innerH) <= 2;
    }).toBe(true);
    await board.locator('.node[data-id="session"]').click();
    const pop = board.locator('#pop');
    await expect(pop).toBeVisible();
    await expect(pop).toContainText('DuplexSession');
    await expect(pop).toContainText('Why it matters');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  });

  test('the Spanish AI avatar page gets the Spanish board; without JavaScript its picture shows instead', async ({ page, browser }) => {
    await page.goto('/es/portfolio/full-duplex-ai-video-avatar/');
    await expect(page.locator('.archb h2')).toHaveText('Diseño de arquitectura');
    await page.locator('.archb').scrollIntoViewIfNeeded();
    const board = page.frameLocator('.archb__frame');
    await expect(board.locator('html')).toHaveAttribute('lang', 'es');
    await expect(board.locator('#fullBtn')).toHaveText('Ampliar');
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto('/portfolio/full-duplex-ai-video-avatar/');
    await expect(p.locator('.archb__frame')).toBeHidden();
    await expect(p.locator('.archb__img')).toBeVisible();
    await expect(p.locator('.archb__img')).toHaveAttribute('alt', /PersonaPlex-7B/);
    await ctx.close();
  });

  test('the TRIAGE board replaces the flow diagram, a click explains the API, and the Spanish page gets the Spanish board', async ({ page }) => {
    await page.goto('/portfolio/triage-ontology-ai-decision-platform/');
    const sec = page.locator('.archb');
    await expect(sec).toHaveCount(1);
    await expect(page.locator('.arch')).toHaveCount(0);
    await sec.scrollIntoViewIfNeeded();
    const board = page.frameLocator('.archb__frame');
    await expect(board.locator('html')).toHaveAttribute('lang', 'en');
    await board.locator('.node[data-id="api"]').click();
    const pop = board.locator('#pop');
    await expect(pop).toBeVisible();
    await expect(pop).toContainText('never calls a model');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await page.goto('/es/portfolio/triage-ontology-ai-decision-platform/');
    await expect(page.locator('.archb h2')).toHaveText('Diseño de arquitectura');
    await page.locator('.archb').scrollIntoViewIfNeeded();
    await expect(page.frameLocator('.archb__frame').locator('html')).toHaveAttribute('lang', 'es');
  });
});
