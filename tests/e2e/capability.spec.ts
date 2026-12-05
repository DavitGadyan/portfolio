import { expect, test } from '@playwright/test';

test.describe('skills map', () => {
  test('shareable home anchors /#stack (the graph) and /#portfolio land on their section, EN and ES', async ({ page }) => {
    for (const [hash, cls] of [['stack', /\bbrain\b/], ['portfolio', /\bsection\b/]] as const) {
      for (const path of [`/#${hash}`, `/es/#${hash}`]) {
        await page.goto(path);
        const el = page.locator(`#${hash}`);
        await expect(el, path).toHaveCount(1);
        await expect(el, path).toHaveClass(cls);
        await expect(el, path).toBeInViewport();
      }
    }
  });

  test('clicking a skill opens its tools; Escape and the close button collapse it', async ({ page }) => {
    const logoRequests: string[] = [];
    page.on('request', (r) => { if (r.url().includes('/logos/')) logoRequests.push(r.url()); });
    await page.goto('/');
    const b = page.locator('.brain');
    await b.scrollIntoViewIfNeeded();
    await expect(b.locator('.brain__node')).toHaveCount(9);
    expect(logoRequests).toHaveLength(0);

    const ai = b.locator('.brain__node[data-id="ai"]');
    await expect(ai).toContainText(/AI Agents|Agentes IA/);
    const spokes = b.locator('.brain__spoke');
    const spokeClosed = await spokes.nth(0).evaluate((e) => parseFloat(getComputedStyle(e).width)); // 222 px on desktop, 124 px on a phone
    await ai.click({ force: true }); // force: the gentle float animation never lets Playwright's stability check pass
    await expect(ai).toHaveAttribute('aria-expanded', 'true');
    const icons = b.locator('.brain__icon');
    await expect(icons).toHaveCount(28); // Letta, the LLM vendors (Mistral, Meta Llama, Qwen, DeepSeek, Microsoft Decision-1, Phi, IBM Granite), the Jev-style decision models (Jev, Laya, Clef, H2O-Lightning) and Microsoft Foundry joined the agent tools
    await expect(b.locator('.brain__icon[aria-label="LangGraph"]')).toBeVisible();
    await expect(b.locator('.brain__icon[aria-label="Letta"]')).toBeVisible();
    await expect(b.locator('.brain__icon[aria-label="Grok (xAI)"]')).toBeVisible();
    await expect(b.locator('.brain__icon[aria-label="Meta Llama"]')).toBeVisible();
    await expect(b.locator('.brain__icon[aria-label="Microsoft Decision-1"]')).toBeVisible();
    await expect(b.locator('.brain__icon[aria-label="Jev (TypeSafe)"]')).toBeVisible();
    await expect.poll(() => icons.locator('img').evaluateAll((imgs) => imgs.every((i) => (i as HTMLImageElement).naturalWidth > 0)), { timeout: 10000 }).toBe(true);
    expect(logoRequests.length).toBeGreaterThan(0);
    // the expanded node sits at the centre of the map
    await page.waitForTimeout(600);
    const mb = (await b.boundingBox())!, nb = (await ai.boundingBox())!;
    expect(Math.abs(nb.x + nb.width / 2 - (mb.x + mb.width / 2))).toBeLessThan(6);
    // twenty or more marks alternate between two rings, and no two of them overlap
    await expect(b).toHaveAttribute('data-dense', '');
    const boxes = await icons.evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => [r.x + r.width / 2, r.y + r.height / 2, r.width]));
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const d = Math.hypot(boxes[i][0] - boxes[j][0], boxes[i][1] - boxes[j][1]);
      expect(d, `marks ${i} and ${j} overlap`).toBeGreaterThan((boxes[i][2] + boxes[j][2]) / 2 * 0.9);
    }
    // the connector pulse slides along its rotated connector (transform), never along the page's x-axis (the individual translate property)
    const pulse = await icons.nth(1).evaluate((e) => { const cs = getComputedStyle(e, '::after'); return { translate: cs.translate, anim: cs.animationName }; });
    expect(pulse.translate).toBe('none');
    // the spokes stretch to the nodes that stepped outward; the open node's own spoke fades
    await expect.poll(() => spokes.nth(0).evaluate((e) => parseFloat(getComputedStyle(e).width))).toBeGreaterThan(spokeClosed + 30);
    await expect(b.locator('.brain__spoke[data-active]')).toHaveCount(1);
    await expect.poll(() => b.locator('.brain__spoke[data-active]').evaluate((e) => getComputedStyle(e).opacity)).toBe('0');

    await page.keyboard.press('Escape');
    await expect(icons).toHaveCount(0);
    await expect(ai).toHaveAttribute('aria-expanded', 'false');

    await b.locator('.brain__node[data-id="data"]').click({ force: true }); // the busiest node: twenty-four tools, two rings
    await expect(icons).toHaveCount(24);
    await expect(b.locator('.brain__icon[aria-label="Snowflake"]')).toBeVisible();
    await expect(b.locator('.brain__icon[aria-label="Databricks"]')).toBeVisible();
    await expect(b.locator('.brain__icon[aria-label="Microsoft Fabric"]')).toBeVisible();
    await expect(b.locator('.brain__icon[aria-label="Azure AI Search"]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(icons).toHaveCount(0);
    const deploy = b.locator('.brain__node[data-id="deploy"]');
    await expect(deploy).toContainText('DevOps/MLOps');
    await deploy.click({ force: true }); // queues, GPU serving and monitoring: thirty-two tools on two rings
    await expect(icons).toHaveCount(32);
    for (const l of ['RabbitMQ', 'Celery', 'Apache Kafka', 'vLLM', 'SGLang', 'NVIDIA TensorRT-LLM', 'NVIDIA DCGM', 'Grafana Loki']) await expect(b.locator(`.brain__icon[aria-label="${l}"]`)).toBeVisible();
    await expect.poll(() => icons.locator('img').evaluateAll((imgs) => imgs.every((i) => (i as HTMLImageElement).naturalWidth > 0)), { timeout: 10000 }).toBe(true);
    await page.waitForTimeout(600);
    const dboxes = await icons.evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => [r.x + r.width / 2, r.y + r.height / 2, r.width]));
    for (let i = 0; i < dboxes.length; i++) for (let j = i + 1; j < dboxes.length; j++) {
      expect(Math.hypot(dboxes[i][0] - dboxes[j][0], dboxes[i][1] - dboxes[j][1]), `DevOps marks ${i} and ${j} overlap`).toBeGreaterThan((dboxes[i][2] + dboxes[j][2]) / 2 * 0.9);
    }
    await page.keyboard.press('Escape'); // collapse before the next click: a forced click on a node still gliding can miss it on phones
    await expect(icons).toHaveCount(0);
    // the newest skills: first node, tagged "New", twenty-five marks on two rings
    const frontier = b.locator('.brain__node[data-id="frontier"]');
    await expect(frontier).toHaveAttribute('data-fresh', '');
    await expect(frontier.locator('.brain__new')).toHaveText(/New|Nuevo/);
    await frontier.click({ force: true });
    await expect(icons).toHaveCount(25);
    for (const l of ['Harness Engineering', 'Loop Engineering', 'A2A (Agent2Agent)', 'MCP', 'OWASP Top 10 for LLM & GenAI', 'AI Gateway', 'Inference Optimization', 'Tensor Parallelism (TP)', 'Data Parallelism (DP)', 'Quantization (FP8, INT4, AWQ, GPTQ, NVFP4)', 'Mixture of Experts (MoE)', 'Improvement Loop', 'MemGPT', 'Core Memory', 'Archival Memory', 'GraphRAG', 'Agentic RAG']) await expect(b.locator(`.brain__icon[aria-label="${l}"]`)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(icons).toHaveCount(0);
    await b.locator('.brain__node[data-id="security"]').click({ force: true });
    await expect(b.locator('.brain__icon[aria-label="Kali Linux"]')).toBeVisible();
    await ai.click({ force: true }); // switching straight to another node
    await expect(b.locator('.brain__icon[aria-label="OpenAI"]')).toBeVisible();
    await page.waitForTimeout(700); // let it finish gliding to the centre
    await ai.click({ force: true }); // clicking the centred node collapses
    await expect(icons).toHaveCount(0);
  });

  test('without JavaScript the seven stages are a readable list', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.locator('.capmap li')).toHaveCount(7);
    expect(await page.locator('.capmap').evaluate((el) => getComputedStyle(el).display)).not.toBe('none');
    expect(await page.locator('.brain').evaluate((el) => getComputedStyle(el).display)).toBe('none');
    await ctx.close();
  });
});
