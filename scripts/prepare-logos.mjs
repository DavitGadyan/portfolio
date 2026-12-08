// Usage: node scripts/prepare-logos.mjs
// assets/logos/*.png (David's drop zone, any size) → public/logos/<slug>.png: trimmed, fitted in 160×160, max PNG compression.
// Also fetches the few marks we do not have as PNGs from Simple Icons (CC0) or the brand's own site as SVG. The Google Ads
// certificates live in assets/certs and go through scripts/prepare-certs.mjs instead. public/logos is outside public/images on
// purpose: these mount on demand in the capability graph and must not be multiplied by the image optimizer.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const SRC = 'assets/logos', DST = 'public/logos';
const slugMap = {
  'EKS Anywhere': 'eks-anywhere', 'microsoft-sql-server-light': 'sql-server', 'google-cloud-platform': 'gcp', 'github-light': 'github', 'XGBoost': 'xgboost', 'Textract': 'textract',
};
fs.mkdirSync(DST, { recursive: true });
let n = 0, bytes = 0;
for (const f of fs.readdirSync(SRC)) {
  if (!/\.png$/i.test(f)) continue;
  const base = f.replace(/\.png$/i, '');
  const slug = slugMap[base] ?? base.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const buf = await sharp(path.join(SRC, f)).trim({ threshold: 10 })
    .resize({ width: 160, height: 160, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 }, withoutEnlargement: false })
    .png({ compressionLevel: 9, effort: 10 }).toBuffer();
  fs.writeFileSync(path.join(DST, slug + '.png'), buf); n++; bytes += buf.length;
}
console.log(`${n} PNG logos → ${DST} (${Math.round(bytes / 1024)} KB)`);

const svgs = { 'kali-linux': 'kalilinux/557C94', owasp: 'owasp/000000', 'burp-suite': 'burpsuite/FF6633', wireshark: 'wireshark/1679A7', metasploit: 'metasploit/2A6478',
  ga4: 'googleanalytics/E37400', gtm: 'googletagmanager/246FDB', 'search-console': 'googlesearchconsole/458CF5', n8n: 'n8n/EA4B71', supabase: 'supabase/3FCF8E',
  vercel: 'vercel/000000', mcp: 'modelcontextprotocol/000000', typescript: 'typescript/3178C6', tailwind: 'tailwindcss/06B6D4', nodejs: 'nodedotjs/5FA04E', stripe: 'stripe/635BFF', langchain: 'langchain/1C3C3C',
  drawio: 'diagramsdotnet/F08705', plotly: 'plotly/7A76FF', d3: 'd3/F9A03C', javascript: 'javascript/F7DF1E', snowflake: 'snowflake/29B5E8', databricks: 'databricks/FF3621',
  // Snowflake mind map (data/mindmaps/snowflake.ts): the tools the course names around Snowflake
  streamlit: 'streamlit/FF4B4B', kafka: 'apachekafka/231F20', airflow: 'apacheairflow/017CEE', django: 'django/092E20', mistral: 'mistralai/FA520F', // no dbt mark on Simple Icons: the card uses a line icon
  gitlab: 'gitlab/FC6D26', bitbucket: 'bitbucket/0052CC', go: 'go/00ADD8', php: 'php/777BB4', prefect: 'prefect/070E10',
  // Azure / Fabric / Databricks / Foundry post (data/blog/azure-stacks.ts): no Simple Icons mark exists for Microsoft Fabric, OneLake, Delta Lake or Vertex AI; those cards use the Microsoft mark or a line icon
  apachespark: 'apachespark/E25A1C', mlflow: 'mlflow/0194E2',
  // AI Gateways mind map (data/mindmaps/gateway.ts): no Simple Icons mark exists for LiteLLM, Bifrost, Portkey, Apache APISIX or Langfuse; those cards use line icons
  cloudflare: 'cloudflare/F38020', kong: 'kong/003459', envoy: 'envoyproxy/AC6199', vault: 'vault/000000', opentelemetry: 'opentelemetry/425CC7', openrouter: 'openrouter/6566F1',
  // project stack chips (lib/content/techLogos.ts), brand colours
  threejs: 'threedotjs', qualcomm: 'qualcomm/3253DC', keycloak: 'keycloak', terraform: 'terraform', prometheus: 'prometheus', grafana: 'grafana', argo: 'argo', opencv: 'opencv', scrapy: 'scrapy', sqlalchemy: 'sqlalchemy', firebase: 'firebase', vue: 'vuedotjs', hubspot: 'hubspot', duckdb: 'duckdb', rabbitmq: 'rabbitmq', ffmpeg: 'ffmpeg', onnx: 'onnx', gcal: 'googlecalendar', gmail: 'gmail', gsheets: 'googlesheets', x: 'x', reddit: 'reddit', kaggle: 'kaggle', digitalocean: 'digitalocean', helm: 'helm', tanstack: 'tanstack', pydantic: 'pydantic', zoho: 'zoho', resend: 'resend', apple: 'apple', trivy: 'trivy', intel: 'intel', whatsapp: 'whatsapp', pytest: 'pytest', ruff: 'ruff', sqlite: 'sqlite', paperspace: 'paperspace', mqtt: 'mqtt',
  // DevOps/MLOps node: queues, GPU serving and monitoring (Nov 25 2026)
  celery: 'celery', ray: 'ray', datadog: 'datadog', sentry: 'sentry', framer: 'framer',
  // NexusCall (AI call center): voice and edge providers
  deepgram: 'deepgram', elevenlabs: 'elevenlabs/000000', traefik: 'traefikproxy' };
// marks the simpleicons.org CDN no longer serves but the npm package still ships (pinned version): fetched from jsDelivr and tinted with the brand colour
const jsd = { powerbi: ['powerbi', 'F2C811'], sharepoint: ['microsoftsharepoint', '0078D4'] };
// official marks served by the brands themselves or by svgl.app (no Simple Icons entry): name → URL. Microsoft Fabric comes from Microsoft's own
// MIT-licensed icon package; the LLM vendors' marks (skills map "AI Agents" node, model-comparison posts) from svgl, light variants so they read on white chips too
const direct = { grok: 'https://svgl.app/library/grok-dark.svg', base44: 'https://base44.com/logo_v2.svg', 'react-native': 'https://reactnative.dev/img/header_logo.svg',
  fabric: 'https://unpkg.com/@fabric-msft/svg-icons@6.1.0/dist/svg/fabric_28_color.svg',
  qwen: 'https://svgl.app/library/qwen_light.svg', deepseek: 'https://svgl.app/library/deepseek.svg', meta: 'https://svgl.app/library/meta.svg', ollama: 'https://svgl.app/library/ollama_light.svg',
  nvidia: 'https://svgl.app/library/nvidia-icon-light.svg', cohere: 'https://svgl.app/library/cohere.svg',
  // GPU serving marks the projects publish themselves (vLLM via the MIT @lobehub icon set) and IBM (Granite), tinted IBM blue below.
  // SGLang (rasterised from its repo's logo_square.svg), DeepSpeed, llm-d and Loki are PNGs in assets/logos cropped to the symbol from their repos' wordmarks
  vllm: 'https://unpkg.com/@lobehub/icons-static-svg@1.106.0/icons/vllm-color.svg',
  ibm: 'https://unpkg.com/@lobehub/icons-static-svg@1.106.0/icons/ibm.svg',
  // Jev-style decision models (AI Agents node): TypeSafe's mark (Jev) drawn white for the dark map, Laya Studio's own icon. H2O.ai's tile is a PNG in assets/logos
  typesafe: 'https://unpkg.com/@lobehub/icons-static-svg@1.106.0/icons/typesafeai.svg', laya: 'https://laya.studio/icon.svg',
  // Twilio is no longer on Simple Icons: its own red mark via svgl
  twilio: 'https://svgl.app/library/twilio.svg',
  // A2A (Agent2Agent protocol): the project's own mark
  a2a: 'https://a2a-protocol.org/latest/assets/a2a-logo-black.svg',
  // Letta (formerly MemGPT): the mark from its own docs site, drawn white for the dark map
  letta: 'https://docs.letta.com/favicon.svg' };
const tint = { ibm: '#0F62FE', typesafe: '#FFFFFF', letta: '#FFFFFF' };
// official Azure architecture icons (assets/logos/azure/README.md has the provenance and Microsoft's terms): copied as they are
const azure = fs.readdirSync('assets/logos/azure').filter((f) => f.endsWith('.svg'));
for (const f of azure) fs.copyFileSync(path.join('assets/logos/azure', f), path.join(DST, f));
let fetched = 0;
const all = [...Object.entries(svgs).map(([n, slug]) => [n, 'https://cdn.simpleicons.org/' + slug]), ...Object.entries(direct)];
for (const [name, url] of all) {
  const out = path.join(DST, name + '.svg');
  if (fs.existsSync(out)) { fetched++; continue; }
  const res = await fetch(url);
  const text = await res.text();
  if (!res.ok || !text.trimStart().startsWith('<svg')) { console.error('svg fetch failed for', url, res.status); continue; }
  fs.writeFileSync(out, tint[name] ? (name === 'letta' ? text.replaceAll('fill="#202020"', `fill="${tint[name]}"`) : text.replace('fill="currentColor"', `fill="${tint[name]}"`)) : text); fetched++;
}
for (const [name, [slug, hex]] of Object.entries(jsd)) {
  const out = path.join(DST, name + '.svg');
  if (fs.existsSync(out)) { fetched++; continue; }
  const res = await fetch(`https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/${slug}.svg`);
  const text = await res.text();
  if (!res.ok || !text.trimStart().startsWith('<svg')) { console.error('svg fetch failed for', slug, res.status); continue; }
  fs.writeFileSync(out, text.replace('<svg ', `<svg fill="#${hex}" `)); fetched++;
}
// the Microsoft mark (four squares) is not on Simple Icons any more: drawn here with the official colours
const ms = path.join(DST, 'microsoft.svg');
if (!fs.existsSync(ms)) {
  fs.writeFileSync(ms, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 23 23" role="img" aria-label="Microsoft"><rect x="1" y="1" width="10" height="10" fill="#F25022"/><rect x="12" y="1" width="10" height="10" fill="#7FBA00"/><rect x="1" y="12" width="10" height="10" fill="#00A4EF"/><rect x="12" y="12" width="10" height="10" fill="#FFB900"/></svg>\n');
  fetched++;
}
console.log(`${fetched + azure.length}/${all.length + Object.keys(jsd).length + 1 + azure.length} SVG logos present`);

// React Native shares React's atom; show it the way reactnative.dev does, on its navy tile, so the two marks read apart.
const rn = path.join(DST, 'react-native.svg');
const rnSvg = fs.readFileSync(rn, 'utf8');
if (!rnSvg.includes('<rect')) {
  const inner = rnSvg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  fs.writeFileSync(rn, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="26" fill="#20232a"/><svg x="14" y="18" width="100" height="92" viewBox="0 0 112 102">${inner}</svg></svg>`);
  console.log('react-native.svg wrapped on its navy tile');
}

// Frontier AI node (skills map): practices with no brand mark get a tile, a Lucide (ISC) line icon or a short label in white on a
// teal-to-violet square, so they read as one family next to the brand marks. Rewritten on every run (cheap, deterministic).
const lucide = async (name) => (await import(`lucide-react/dist/esm/icons/${name}.mjs`)).__iconData.node
  .map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).filter(([k]) => k !== 'key').map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('');
const tile = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d9488"/><stop offset="1" stop-color="#6d28d9"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#g)"/>${inner}</svg>\n`;
const glyph = async (name) => `<g transform="translate(10 10) scale(1.1667)" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${await lucide(name)}</g>`;
const label = (t) => `<text x="24" y="24" dy=".35em" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${t.length > 3 ? 13 : 17}" letter-spacing=".5" fill="#fff">${t}</text>`;
const tiles = { 'harness-eng': await glyph('blocks'), 'loop-eng': await glyph('refresh-cw'), 'ai-gateway': await glyph('shield-check'), 'inference-opt': await glyph('gauge'),
  tp: label('TP'), dp: label('DP'), quant: label('INT4'), moe: label('MoE'), rlhf: label('RLHF'), rlvr: label('RLVR'), 'improve-loop': await glyph('trending-up'), 'code-factory': await glyph('factory'),
  'graph-rag': await glyph('network'), 'agentic-rag': await glyph('search-check'), 'core-memory': await glyph('memory-stick'), 'archival-memory': await glyph('archive') };
for (const [name, inner] of Object.entries(tiles)) fs.writeFileSync(path.join(DST, name + '.svg'), tile(inner));
console.log(`${Object.keys(tiles).length} concept tiles`);
