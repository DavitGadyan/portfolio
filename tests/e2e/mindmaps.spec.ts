import { expect, test, type Page } from '@playwright/test';

const card = (page: Page, id: string) => page.locator(`.react-flow__node[data-id="${id}"]`);
/** Clicks a card after centring it: a minimal scroll can leave it under the fixed header, where the click lands on the header (same guard as materials.spec.ts). */
async function tap(page: Page, id: string, times: 1 | 2 = 1) {
  const c = card(page, id);
  await c.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' })); // instant: the page scrolls smoothly otherwise and the card is never "stable"
  if (times === 2) await c.dblclick({ force: true }); else await c.click({ force: true });
}
const START = 21; // the root, eight branches and the twelve Cortex concepts open at start
const DBX_START = 19; // the root, eight branches and the ten platform capabilities open at start

test.describe('mind maps', () => {
  test('a folder tile on the Materials index, seven sections in study order, each tile inside its section', async ({ page }) => {
    await page.goto('/materials/');
    const tile = page.locator('.tg__tile', { hasText: 'Mind Maps' });
    await expect(tile).toContainText('10 maps');
    await tile.click();
    await page.waitForURL(/\/materials\/mindmaps\/$/);
    await expect(page.locator('h1')).toHaveText('Mind Maps');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/materials\/mindmaps\/$/);
    const groups = page.locator('.mmgroup');
    await expect(groups).toHaveCount(7);
    await expect(groups.locator('h2')).toHaveText(['1LLM foundations and hardware', '2Model training and alignment', '3LLM serving and inference', '4LLMOps and AI gateways', '5Agentic AI', '6AI software delivery', '7Data and ML platforms']);
    await expect(groups.first().locator('h2 svg')).toHaveCount(1); // the section icon
    await expect(page.locator('.tg__tile')).toHaveCount(10);
    await expect(page.locator('#g-agents .tg__tile')).toContainText('9 branches · 63 concepts');
    await expect(page.locator('#g-serving .tg__tile')).toHaveCount(1);
    await expect(page.locator('#g-ops .tg__tile').first()).toContainText('LLMOps');
    const data = page.locator('#g-data .tg__tile');
    await expect(data.first()).toContainText('Snowflake');
    await expect(data.first()).toContainText('8 branches · 73 concepts');
    await expect(data.first().locator('img')).toHaveAttribute('src', /\/logos\/snowflake\.svg$/);
    await expect(data.nth(1)).toContainText('8 branches · 88 concepts');
    await expect(data.nth(1).locator('img')).toHaveAttribute('src', /\/logos\/databricks\.svg$/);
    await data.first().click();
    await page.waitForURL(/\/materials\/mindmaps\/snowflake\/$/);
    await expect(page.locator('.mmgroup__chip')).toHaveText('Section 7: Data and ML platforms'); // the way back to its section
  });

  test('the Databricks map: the platform branch open at start, a figure with its lesson, nested folds, Spanish, no JavaScript', async ({ page, browser }) => {
    await page.goto('/materials/mindmaps/databricks/');
    await expect(page.locator('h1')).toHaveText(/Databricks Mind Map/);
    await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute('href', /\/es\/materials\/mindmaps\/databricks\/$/);
    await expect(page.locator('.tg__tool')).toHaveCount(10); // the switcher lists every map
    await expect(page.locator('.tg__tool[aria-current="page"]')).toContainText('Databricks');
    const nodes = page.locator('.react-flow__node');
    await expect(nodes).toHaveCount(DBX_START, { timeout: 20_000 });
    await expect(page.locator('.react-flow__node-root img')).toHaveAttribute('src', /\/logos\/databricks\.svg$/);
    await expect(card(page, 'plat-roadmap').locator('.mm__badge')).toHaveText('5'); // the toolset stays folded inside the open branch
    const panel = page.locator('#tg-panel');
    await tap(page, 'plat-photon');
    await expect(panel).toHaveAttribute('data-state', 'open');
    await expect(panel.locator('#tg-panel-title')).toHaveText('Photon');
    await expect(panel.locator('.tg__group')).toHaveText('Databricks platform');
    await expect(panel.locator('.mm__facts li').first()).toContainText('Source: How to create Spark Cluster');
    await card(page, 'nb').locator('.mm__badge').click();
    await expect(nodes).toHaveCount(DBX_START + 6); // six direct children; magic commands and dbutils keep theirs folded
    await expect(card(page, 'nb-magic').locator('.mm__badge')).toHaveText('5');
    // the unfold is still animating the layout, so a forced click at the card's old position can miss: retry until it lands
    await expect(async () => {
      await tap(page, 'nb-dbutils');
      await expect(panel.locator('#tg-panel-title')).toHaveText('Databricks Utilities (dbutils)', { timeout: 1_000 });
    }).toPass({ timeout: 15_000 });
    await expect(panel.locator('.tg__code')).toContainText('dbutils.fs.help()');
    await page.keyboard.press('Escape');
    await expect(panel).toHaveAttribute('data-state', 'empty');
    await expect(page.locator('.tg__sources')).toContainText('Packt');

    await page.goto('/es/materials/mindmaps/databricks/');
    await expect(page.locator('h1')).toHaveText(/Mapa mental de Databricks/);
    await expect(page.locator('.react-flow__node')).toHaveCount(DBX_START, { timeout: 20_000 });
    await tap(page, 'plat-unity');
    await expect(page.locator('#tg-panel .tg__group')).toHaveText('Plataforma Databricks');
    await expect(page.locator('#tg-panel-title')).toHaveText('Unity Catalog');

    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto('/materials/mindmaps/databricks/');
    await expect(p.locator('.mmlist h3')).toHaveCount(88);
    await expect(p.locator('.mmlist > li')).toHaveCount(8);
    await expect(p.locator('.mmlist .tglist__code', { hasText: 'dbutils.fs.mount' })).toHaveCount(1);
    await ctx.close();
  });

  test('the LLM map: the VRAM branch open at start, a figure with its source, the GPU tiers fold, Spanish, no JavaScript', async ({ page, browser }) => {
    await page.goto('/materials/mindmaps/llms/');
    await expect(page.locator('h1')).toHaveText(/LLM Cheatsheet Mind Map/);
    await expect(page.locator('.tg__tool[aria-current="page"]')).toContainText('LLMs');
    const nodes = page.locator('.react-flow__node');
    await expect(nodes).toHaveCount(17, { timeout: 20_000 }); // the root, eight branches and the eight VRAM concepts
    await expect(card(page, 'vram-tiers').locator('.mm__badge')).toHaveText('7');
    const panel = page.locator('#tg-panel');
    await tap(page, 'vram-kv');
    await expect(panel.locator('#tg-panel-title')).toHaveText('KV cache');
    await expect(panel.locator('.mm__facts li').first()).toContainText('Source: NVIDIA blog');
    await expect(panel.locator('.tg__code').first()).toContainText('kv_heads');
    await page.keyboard.press('Escape');
    await card(page, 'vram-tiers').locator('.mm__badge').click();
    await expect(nodes).toHaveCount(17 + 7);

    await page.goto('/es/materials/mindmaps/llms/');
    await expect(page.locator('h1')).toHaveText(/Mapa mental de LLM/);
    await expect(page.locator('.react-flow__node')).toHaveCount(17, { timeout: 20_000 });
    await tap(page, 'vram-moe');
    await expect(page.locator('#tg-panel-title')).toHaveText('La trampa de memoria del MoE');

    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto('/materials/mindmaps/llms/');
    await expect(p.locator('.mmlist h3')).toHaveCount(94);
    await expect(p.locator('.mmlist > li')).toHaveCount(8);
    await ctx.close();
  });

  test('the serving map: exam points open at start, EAGLE-3 steps, comparison tables, section chip, Spanish, no JavaScript', async ({ page, browser }) => {
    await page.goto('/materials/mindmaps/serving/');
    await expect(page.locator('.react-flow__node')).toHaveCount(20, { timeout: 20_000 }); // the root, nine branches and the ten exam points
    await expect(page.locator('.mmgroup__chip')).toHaveText('Section 3: LLM serving and inference');
    await expect(page.locator('#sec-engines table tbody tr')).toHaveCount(4);
    await expect(page.locator('#sec-spec table tbody tr')).toHaveCount(5);
    await page.goto('/es/materials/mindmaps/serving/');
    await expect(page.locator('.mmgroup__chip')).toHaveText('Sección 3: Servir LLM e inferencia');
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto('/materials/mindmaps/serving/');
    await expect(p.locator('.mmlist h3')).toHaveCount(88);
    await expect(p.locator('.mmlist > li')).toHaveCount(9);
    await expect(p.locator('.mmlist')).toContainText('EAGLE-3');
    await ctx.close();
  });

  test('the LLMOps map: exam points open at start, release and evaluation tables', async ({ page }) => {
    await page.goto('/materials/mindmaps/llmops/');
    await expect(page.locator('.react-flow__node')).toHaveCount(19, { timeout: 20_000 }); // the root, nine branches and the nine exam points
    await expect(page.locator('.mmgroup__chip')).toHaveText('Section 4: LLMOps and AI gateways');
    await expect(page.locator('#sec-release table tbody tr')).toHaveCount(4);
    await expect(page.locator('#sec-eval table tbody tr')).toHaveCount(4);
  });

  test('the GPU map: the ladder opens at start, tables and diagrams render, Spanish, no JavaScript', async ({ page, browser }) => {
    await page.goto('/materials/mindmaps/gpu/');
    await expect(page.locator('h1')).toHaveText(/GPU Mind Map/);
    await expect(page.locator('.react-flow__node')).toHaveCount(18, { timeout: 20_000 }); // the root, eleven branches and the six ladder levels
    await expect(page.locator('#sec-arch table tbody tr')).toHaveCount(6);
    await expect(page.locator('#sec-k8s svg')).toBeVisible();
    await expect(page.locator('#sec-bw svg')).toBeVisible();
    await page.goto('/es/materials/mindmaps/gpu/');
    await expect(page.locator('h1')).toHaveText(/Mapa mental de GPU/);
    await expect(page.locator('#sec-arch h2')).toContainText('Seis arquitecturas');
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto('/materials/mindmaps/gpu/');
    await expect(p.locator('.mmlist h3')).toHaveCount(85);
    await expect(p.locator('.mmlist > li')).toHaveCount(11);
    await expect(p.locator('#sec-pd table')).toBeVisible();
    await ctx.close();
  });

  test('the AI gateway map: the scenarios open at start, a sourced figure, the chooser folds, Spanish, no JavaScript', async ({ page, browser }) => {
    await page.goto('/materials/mindmaps/gateway/');
    await expect(page.locator('h1')).toHaveText(/AI Gateway Mind Map/);
    await expect(page.locator('.tg__tool[aria-current="page"]')).toContainText('AI Gateways');
    const nodes = page.locator('.react-flow__node');
    await expect(nodes).toHaveCount(19, { timeout: 20_000 }); // the root, nine branches and the nine scenarios
    await expect(card(page, 'scen-pick').locator('.mm__badge')).toHaveText('7');
    const panel = page.locator('#tg-panel');
    await expect(async () => {
      await tap(page, 'scen-enterprise');
      await expect(panel.locator('#tg-panel-title')).toHaveText('Enterprise AI gateway', { timeout: 1_000 });
    }).toPass({ timeout: 15_000 });
    await page.keyboard.press('Escape');
    await card(page, 'arch').locator('.mm__badge').click();
    await expect(nodes).toHaveCount(19 + 10);
    // the unfold is still animating the layout: retry the click until it lands
    await expect(async () => {
      await tap(page, 'arch-supply');
      await expect(panel.locator('#tg-panel-title')).toHaveText('Supply-chain hygiene', { timeout: 1_000 });
    }).toPass({ timeout: 15_000 });
    await expect(panel.locator('.mm__facts li').first()).toContainText('Source: LiteLLM security update');
    await page.keyboard.press('Escape');
    // the cards are still moving after the arch unfold: retry the badge until the chooser opens
    const pick = card(page, 'scen-pick').locator('.mm__badge');
    await expect(async () => {
      if ((await nodes.count()) !== 19 + 10 + 7) {
        await pick.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await pick.click({ force: true });
      }
      await expect(nodes).toHaveCount(19 + 10 + 7, { timeout: 1_000 });
    }).toPass({ timeout: 15_000 });

    await page.goto('/es/materials/mindmaps/gateway/');
    await expect(page.locator('h1')).toHaveText(/Mapa mental de AI Gateway/);
    await expect(page.locator('.react-flow__node')).toHaveCount(19, { timeout: 20_000 });
    await expect(async () => {
      await tap(page, 'scen-agent');
      await expect(page.locator('#tg-panel-title')).toHaveText('Gateway de agentes', { timeout: 1_000 });
    }).toPass({ timeout: 15_000 });

    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto('/materials/mindmaps/gateway/');
    await expect(p.locator('.mmlist h3')).toHaveCount(84);
    await expect(p.locator('.mmlist > li')).toHaveCount(9);
    await ctx.close();
  });

  test('the Snowflake map: the Cortex branch open at start, details panel, fold and unfold, Escape', async ({ page }) => {
    await page.goto('/materials/mindmaps/snowflake/');
    await expect(page.locator('h1')).toHaveText(/Snowflake Mind Map/);
    await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute('href', /\/es\/materials\/mindmaps\/snowflake\/$/);
    await expect(page.locator('.tg__tool[aria-current="page"]')).toContainText('Snowflake');
    const nodes = page.locator('.react-flow__node');
    await expect(nodes).toHaveCount(START, { timeout: 20_000 }); // React Flow loads after hydration
    await expect(page.locator('.react-flow__node-root img')).toHaveAttribute('src', /\/logos\/snowflake\.svg$/);
    await expect(page.locator('.mm__card[data-kind="ai"]')).toHaveCount(13);
    await expect(card(page, 'ai-complete').locator('.mm__logo')).toHaveAttribute('src', /\/logos\/mistral\.svg$/);
    await expect(page.locator('.mm__legend li')).toHaveCount(7);
    const panel = page.locator('#tg-panel');
    await expect(panel).toHaveAttribute('data-state', 'empty');
    await tap(page, 'ai-search');
    await expect(panel).toHaveAttribute('data-state', 'open');
    await expect(panel.locator('#tg-panel-title')).toHaveText('Cortex Search');
    await expect(panel.locator('.tg__group')).toHaveText('AI with Cortex');
    await expect(panel.locator('.tg__code')).toContainText('CREATE CORTEX SEARCH SERVICE');
    await expect(panel.locator('.mm__ai')).toContainText('RAG');
    await expect(page.locator('.react-flow__edge.mm__edge--lit')).toHaveCount(2); // root → AI with Cortex → Cortex Search
    // fold the Cortex branch (its selected card goes with it), unfold Core objects
    await card(page, 'ai').locator('.mm__badge').click();
    await expect(nodes).toHaveCount(9);
    await expect(panel).toHaveAttribute('data-state', 'empty');
    await expect(card(page, 'ai').locator('.mm__badge')).toHaveText('12');
    await card(page, 'core').locator('.mm__badge').click();
    await expect(nodes).toHaveCount(19); // ten direct children; the warehouse keeps its three folded
    await expect(card(page, 'core-warehouse').locator('.mm__badge')).toHaveText('3');
    // the unfold is still animating the layout, so a forced click at the card's old position can miss: retry until it lands
    await expect(async () => {
      await tap(page, 'core-warehouse');
      await expect(panel.locator('#tg-panel-title')).toHaveText('Virtual warehouse', { timeout: 1_000 });
    }).toPass({ timeout: 15_000 });
    await expect(panel.locator('.tg__group')).toHaveText('Core objects');
    await expect(panel.locator('.mm__facts li')).toHaveCount(3);
    await expect(panel.locator('.mm__facts li').first()).toContainText('Source: Virtual Warehouses');
    await page.keyboard.press('Escape');
    await expect(panel).toHaveAttribute('data-state', 'empty');
    await expect(page.locator('.tg__sources')).toContainText('Coursera');
  });

  test('edit mode: rename, delete, add, copy, reset', async ({ page }) => {
    await page.goto('/materials/mindmaps/snowflake/');
    const nodes = page.locator('.react-flow__node');
    await expect(nodes).toHaveCount(START, { timeout: 20_000 });
    await expect(page.locator('.mm')).not.toHaveAttribute('data-edit', '');
    await page.getByRole('button', { name: 'Edit the map' }).click();
    await expect(page.locator('.mm')).toHaveAttribute('data-edit', '');
    await tap(page, 'ai-search', 2);
    const input = card(page, 'ai-search').locator('input');
    await expect(input).toBeFocused();
    await input.fill('Semantic search');
    await input.press('Enter');
    await expect(card(page, 'ai-search').locator('.mm__title')).toHaveText('Semantic search');
    await tap(page, 'ai-cli');
    await page.keyboard.press('Delete');
    await expect(nodes).toHaveCount(START - 1);
    await tap(page, 'ai');
    await page.getByRole('button', { name: 'Add concept' }).click();
    await expect(nodes).toHaveCount(START);
    const fresh = page.locator('.react-flow__node[data-id^="new-"]');
    await expect(fresh.locator('input')).toBeFocused();
    await fresh.locator('input').fill('Cortex Agents');
    await fresh.locator('input').press('Enter');
    await expect(fresh.locator('.mm__title')).toHaveText('Cortex Agents');
    await expect(fresh.locator('.mm__card')).toHaveAttribute('data-kind', 'ai'); // inherits the branch
    await page.getByRole('button', { name: 'Copy JSON' }).click();
    await expect(page.locator('.mm__status')).toHaveText(/Copied|Copy failed/);
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(nodes).toHaveCount(START);
    await expect(card(page, 'ai-search').locator('.mm__title')).toHaveText('Cortex Search');
    await expect(card(page, 'ai-cli')).toHaveCount(1);
    await expect(fresh).toHaveCount(0);
    await page.getByRole('button', { name: 'Done editing' }).click();
    await expect(page.locator('.mm')).not.toHaveAttribute('data-edit', '');
  });

  test('Spanish, reduced motion, and the list without JavaScript', async ({ page, browser }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/es/materials/mindmaps/snowflake/');
    await expect(page.locator('h1')).toHaveText(/Mapa mental de Snowflake/);
    await expect(page.locator('.react-flow__node')).toHaveCount(START, { timeout: 20_000 });
    await tap(page, 'ai-search');
    await expect(page.locator('#tg-panel .tg__group')).toHaveText('IA con Cortex');
    await expect(page.locator('#tg-panel dt').first()).toHaveText('Qué es');
    const lit = page.locator('.react-flow__edge.mm__edge--lit path').first();
    expect(await lit.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    await expect(page.getByRole('button', { name: 'Editar el mapa' })).toBeVisible();

    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto('/materials/mindmaps/snowflake/');
    await expect(p.locator('.mmlist h3')).toHaveCount(73); // one heading per concept (the facts inside are lists too)
    await expect(p.locator('.mmlist > li')).toHaveCount(8);
    await expect(p.locator('.mmlist h3 .tg__icon svg, .mmlist h3 img')).toHaveCount(73);
    await expect(p.locator('.mmlist .tglist__code', { hasText: 'USE WAREHOUSE' })).toHaveCount(1);
    expect(await p.locator('.mmlist').evaluate((el) => getComputedStyle(el).display)).not.toBe('none');
    const canvases = await p.locator('.mm').count();
    if (canvases) expect(await p.locator('.mm').first().evaluate((el) => getComputedStyle(el).display)).toBe('none');
    await ctx.close();
  });
  test('post-training map: the step-through pipelines compute RLHF and GRPO numbers, Spanish too', async ({ page }) => {
    await page.goto('/materials/mindmaps/posttrain/');
    await expect(page.locator('#g-training, .mmgroup__chip').first()).toBeVisible();
    const pl = page.locator('.pl');
    await pl.scrollIntoViewIfNeeded();
    await expect(pl.locator('.pl__tab')).toHaveText(['SFT', 'Reward model', 'DPO', 'RLHF (PPO)', 'RLVR', 'GRPO', 'RLOO']);
    await pl.getByRole('tab', { name: 'RLHF (PPO)' }).click();
    await expect(pl.locator('.pl__count')).toHaveText('Step 1 of 10');
    const kl = pl.locator('.pl__node', { hasText: 'r − β·KL' });
    await expect(kl.locator('.pl__value')).toHaveText('?'); // not computed yet
    for (let i = 0; i < 3; i++) await pl.getByRole('button', { name: 'Next step' }).click();
    await expect(pl.locator('.pl__count')).toHaveText('Step 4 of 10');
    await expect(pl.locator('.pl__calc')).toContainText('0.80 − 0.1 × 0.5 = 0.75');
    await expect(kl.locator('.pl__value')).toHaveText('r_total = 0.75');
    await pl.locator('.pl__node', { hasText: 'PPO clip' }).click({ force: true }); // a card jumps to its step
    await expect(pl.locator('.pl__calc')).toContainText('min(0.195, 0.180) = 0.180');
    await pl.getByRole('tab', { name: 'GRPO' }).click();
    await expect(pl.locator('.pl__count')).toHaveText('Step 1 of 8');
    await expect(pl.locator('.pl__node[data-kind="verifier"]')).toHaveCount(1);
    await expect(pl.locator('.pl__node', { hasText: 'Critic' })).toHaveCount(0); // GRPO has no critic
    await page.goto('/es/materials/mindmaps/posttrain/');
    await expect(page.locator('.pl__h')).toHaveText('Pipelines de entrenamiento, paso a paso');
  });
  test('agent orchestration map: the chooser open at start, two figures, step-through architectures, Spanish too', async ({ page }) => {
    await page.goto('/materials/mindmaps/agentic/');
    await expect(page.locator('h1')).toContainText('7 Agent Orchestration Patterns');
    await expect(page.locator('.mmgroup__chip')).toHaveText('Section 5: Agentic AI');
    await expect(page.locator('#sec-choose svg[role="img"]')).toHaveCount(1);
    await expect(page.locator('#sec-super svg[role="img"]')).toHaveCount(1);
    await expect(page.locator('#sec-cost table tbody tr')).toHaveCount(8);
    const pl = page.locator('.pl');
    await pl.scrollIntoViewIfNeeded();
    await expect(pl).toHaveAttribute('data-set', 'arch');
    await expect(page.locator('.pl__h')).toHaveText('Agent architectures, step by step');
    await expect(pl.locator('.pl__tab')).toHaveText(['1. Builder + verifier', '2. Lanes', '3. Best of N', '4. Council', '5. Reviewers', '6. Verbatim', '7. Super team']);
    await expect(pl.locator('.pl__node[data-kind="model"] .pl__kind').first()).toHaveText('Agent');
    await pl.getByRole('tab', { name: '6. Verbatim' }).click();
    await expect(pl.locator('.pl__count')).toHaveText('Step 1 of 6');
    for (let i = 0; i < 2; i++) await pl.getByRole('button', { name: 'Next step' }).click();
    await expect(pl.locator('.pl__calc')).toContainText('lost: BOM, ISO dates, 50,000-row limit');
    await pl.getByRole('tab', { name: '7. Super team' }).click();
    await expect(pl.locator('.pl__node[data-kind="frozen"] .pl__kind')).toHaveText('Lead agent');
    await page.goto('/es/materials/mindmaps/agentic/');
    await expect(page.locator('.pl__h')).toHaveText('Arquitecturas de agentes, paso a paso');
    await expect(page.locator('.pl__calcl')).toHaveText('Traspaso');
  });
  test('AI Code Factory map: architecture board with overlays, loops and scenarios, then the loop flows, Spanish too', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/materials/mindmaps/codefactory/');
    await expect(page.locator('.mmgroup__chip')).toHaveText('Section 6: AI software delivery');
    const fb = page.locator('.fb');
    await fb.scrollIntoViewIfNeeded();
    await expect(fb.locator('.fb__node')).toHaveCount(16);
    await expect(fb.locator('.fb__node .fb__lp')).toHaveText(['1', '2', '3', '4']);
    await fb.locator('.fb__node[data-id="prgate"]').click({ force: true }); // opens the PR checks overlay
    await expect(fb.locator('.fb__ovl:not([hidden])')).toContainText('Inside PR checks');
    await expect(fb.locator('.fb__node[data-id="prgate"]')).toHaveAttribute('aria-expanded', 'true');
    await fb.locator('.fb__sub[data-id="c_risk"]').click({ force: true });
    await expect(fb.locator('.fb__dh')).toHaveText('Risk assessment');
    await page.keyboard.press('Escape');
    await expect(fb.locator('.fb__ovl:not([hidden])')).toHaveCount(0);
    await fb.getByRole('button', { name: 'Loop 2 · after deploy' }).click();
    await expect(fb.locator('.fb__node[data-near]')).toHaveCount(5);
    await fb.getByRole('button', { name: 'Malicious ticket' }).click();
    await expect(fb.locator('.fb__log li').first()).toContainText('AB#4844');
    await expect(fb.locator('.fb__sub[data-id="g_shield"][data-blocked]')).toHaveCount(1, { timeout: 10_000 });
    await expect(fb.locator('.fb__log li')).toHaveCount(4, { timeout: 10_000 }); // one step every 1.5 s
    const pl = page.locator('.pl');
    await pl.scrollIntoViewIfNeeded();
    await expect(pl.locator('.pl__h')).toHaveText('The factory loops, step by step');
    await expect(pl.locator('.pl__tab')).toHaveText(['Ticket → PR', 'Loop 1 · PR checks', 'Loop 2 · after deploy', 'Loop 3 · maintenance', 'Loop 4 · knowledge']);
    await pl.getByRole('tab', { name: 'Loop 1 · PR checks' }).click();
    for (let i = 0; i < 7; i++) await pl.getByRole('button', { name: 'Next step' }).click();
    await expect(pl.locator('.pl__count')).toHaveText('Step 8 of 12');
    await expect(pl.locator('.pl__calc')).toContainText('MERGE_GATE_DECIDED: blocked');
    await page.goto('/es/materials/mindmaps/codefactory/');
    await expect(page.locator('.fb__h')).toHaveText('Diseño de arquitectura: la AI Code Factory en Azure');
    await expect(page.locator('.pl__h')).toHaveText('Los bucles de la fábrica, paso a paso');
  });
});
