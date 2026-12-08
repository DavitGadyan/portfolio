import { logos, logoSrc, type LogoId } from '@/data/skillLogos';

/** Maps a free-text stack entry ("FastAPI", "Postgres on AWS RDS", "GPT-4") to a brand logo when we have one. Order matters. */
const ALIASES: [RegExp, LogoId][] = [
  [/next\.?js/i, 'nextjs'], [/react native/i, 'reactnative'], [/\breact\b/i, 'react'], [/typescript/i, 'typescript'], [/tailwind/i, 'tailwind'], [/\bnode(\.js)?\b/i, 'nodejs'],
  [/\bdash\b/i, 'dash'], [/fastapi/i, 'fastapi'], [/\bpython\b/i, 'python'], [/postgres/i, 'postgresql'], [/mysql/i, 'mysql'], [/mongo/i, 'mongodb'], [/\bredis\b/i, 'redis'],
  [/neo4j/i, 'neo4j'], [/bigquery/i, 'bigquery'], [/^snowflake\b/i, 'snowflake'], [/databricks/i, 'databricks'], [/supabase/i, 'supabase'], [/sql server|mssql/i, 'mssql'], [/pandas/i, 'pandas'], [/numpy/i, 'numpy'],
  [/scipy/i, 'scipy'], [/scikit|sklearn/i, 'sklearn'], [/xgboost/i, 'xgboost'], [/pytorch|\btorch\b/i, 'pytorch'], [/tensorflow|keras/i, 'tensorflow'],
  [/\byolo/i, 'yolo'], [/hugging ?face|transformers\b/i, 'huggingface'], [/langgraph/i, 'langgraph'], [/langchain/i, 'langchain'], [/\bletta\b|memgpt/i, 'letta'], [/graph ?rag/i, 'graphrag'], [/\bmcp\b/i, 'mcp'],
  [/\bn8n\b/i, 'n8n'], [/document intelligence|form recognizer/i, 'docintel'], [/ai search|cognitive search/i, 'aisearch'], [/data factory/i, 'datafactory'], [/\bfabric\b/i, 'fabric'],
  [/foundry/i, 'foundry'], [/decision-?1/i, 'decision1'], [/ollama/i, 'ollama'], [/qwen/i, 'qwen'], [/deepseek/i, 'deepseek'], [/llama/i, 'llama'], [/mistral/i, 'mistral'],
  [/openai|gpt(?!q)|whisper|dall/i, 'openai'], [/claude code/i, 'claudecode'], [/claude|anthropic/i, 'claude'], [/gemini/i, 'gemini'], [/\bgrok\b/i, 'grok'], [/cohere/i, 'cohere'], [/bedrock/i, 'bedrock'],
  [/kubernetes|\bk8s\b|\beks\b/i, 'kubernetes'], [/azure (ai|openai)/i, 'azureai'], [/\bazure\b/i, 'azure'], [/docker/i, 'docker'], [/textract/i, 'textract'],
  [/\baws\b|\bec2\b|\bs3\b|\blambda\b|sagemaker|\brds\b|cloudfront/i, 'aws'], [/\bgcp\b|google cloud|cloud run|vertex|app engine/i, 'gcp'], [/vercel/i, 'vercel'],
  [/linux|ubuntu/i, 'linux'], [/raspberry/i, 'raspberrypi'], [/qualcomm|snapdragon|\bqnn\b/i, 'qualcomm'], [/github/i, 'github'], [/gitlab/i, 'gitlab'], [/bitbucket/i, 'bitbucket'], [/figma/i, 'figma'], [/stripe/i, 'stripe'], [/hipaa/i, 'hipaa'],
  [/gdpr|rgpd/i, 'gdpr'], [/soc ?2/i, 'soc2'], [/\bga4\b|google analytics/i, 'ga4'], [/tag manager|\bgtm\b/i, 'gtm'], [/search console/i, 'gsc'],
  [/google ads/i, 'adsconv'], [/facebook|meta ads/i, 'facebook'], [/instagram/i, 'instagram'], [/tiktok/i, 'tiktok'], [/youtube/i, 'youtube'],
  [/linkedin/i, 'linkedin'], [/binance/i, 'binance'], [/bybit/i, 'bybit'], [/interactive brokers|\bibkr\b/i, 'ibkr'], [/tradingview/i, 'tradingview'],
  [/quantconnect/i, 'quantconnect'], [/bitcoin|\bbtc\b/i, 'bitcoin'], [/metamask/i, 'metamask'], [/\bkali\b/i, 'kali'], [/owasp/i, 'owasp'],
  [/burp/i, 'burp'], [/wireshark/i, 'wireshark'], [/metasploit/i, 'metasploit'],
  [/plotly/i, 'plotly'], [/\bd3(\.js)?\b/i, 'd3'], [/javascript/i, 'javascript'], [/streamlit/i, 'streamlit'], [/mlflow/i, 'mlflow'], [/\bspark\b|pyspark/i, 'spark'],
  [/kafka/i, 'kafka'], [/airflow/i, 'airflow'], [/prefect/i, 'prefect'], [/django/i, 'django'], [/power ?bi/i, 'powerbi'], [/sharepoint/i, 'sharepoint'], [/nvidia|jetson|tensorrt/i, 'nvidia'], [/\bphp\b/i, 'php'],
  [/^R\b|\bR (shiny|studio|package)/i, 'r'],
  [/three\.?js/i, 'threejs'], [/keycloak/i, 'keycloak'], [/terraform/i, 'terraform'], [/prometheus/i, 'prometheus'], [/grafana/i, 'grafana'], [/\bargo\b/i, 'argo'], [/opencv/i, 'opencv'], [/scrapy/i, 'scrapy'], [/sqlalchemy/i, 'sqlalchemy'], [/firebase/i, 'firebase'], [/\bvue(\.js)?\b/i, 'vue'], [/hubspot/i, 'hubspot'], [/duckdb/i, 'duckdb'], [/rabbitmq/i, 'rabbitmq'], [/ffmpeg/i, 'ffmpeg'], [/\bonnx\b/i, 'onnx'], [/google calendar/i, 'gcal'], [/\bgmail\b/i, 'gmail'], [/google sheets/i, 'gsheets'], [/\bx\/twitter\b|\btwitter\b|\btweet/i, 'x'], [/reddit/i, 'reddit'], [/kaggle/i, 'kaggle'], [/digitalocean/i, 'digitalocean'], [/\bhelm\b/i, 'helm'], [/tanstack/i, 'tanstack'], [/pydantic/i, 'pydantic'], [/\bzoho\b/i, 'zoho'], [/\bresend\b/i, 'resend'], [/\bapple\b|testflight|\bios\b/i, 'apple'], [/\btrivy\b/i, 'trivy'], [/openvino/i, 'intel'], [/whatsapp/i, 'whatsapp'], [/pytest/i, 'pytest'], [/\bruff\b/i, 'ruff'], [/sqlite/i, 'sqlite'], [/paperspace/i, 'paperspace'], [/\bmqtt\b/i, 'mqtt'],
  [/\bvllm\b/i, 'vllm'], [/sglang/i, 'sglang'], [/deepspeed/i, 'deepspeed'], [/\bllm-d\b/i, 'llmd'], [/\bloki\b/i, 'loki'], [/datadog/i, 'datadog'], [/\bsentry\b/i, 'sentry'],
  [/\bcelery\b/i, 'celery'], [/^ray\b|\bray (serve|cluster|train|tune|data)\b/i, 'ray'], [/\bphi-?\d/i, 'phi'], [/\bgranite\b/i, 'granite'], [/\bjev\b|typesafe/i, 'jev'], [/\blaya\b/i, 'laya'], [/\bclef\b/i, 'clef'], [/h2o[- ]lightning/i, 'h2o'], [/\bframer\b/i, 'framer'],
  [/cloudflare/i, 'cloudflare'], [/opentelemetry/i, 'opentelemetry'], [/key vault/i, 'azure'], [/dynamodb|cloudwatch|route 53|cognito|\baurora\b|secrets manager|amazon ses|\bses\b/i, 'aws'],
  [/twilio/i, 'twilio'], [/deepgram/i, 'deepgram'], [/elevenlabs/i, 'elevenlabs'], [/traefik/i, 'traefik'], [/hashicorp vault/i, 'vault'], [/\ba2a\b|agent2agent/i, 'a2a'],
];

/** Marks drawn in white or pale grey for the dark skills map. On a white disc they need darkening, or the chip looks empty. */
export const LIGHT_MARKS: ReadonlySet<LogoId> = new Set<LogoId>(['github', 'grok', 'mysql', 'kali', 'jev', 'letta', 'memgpt']);

const match = (text: string): LogoId | null => {
  for (const [re, id] of ALIASES) if (re.test(text)) return id;
  return null;
};

/**
 * The text before the first "(" or ";" names the technology; what follows is detail. So "Docker Compose (Postgres, Redis)"
 * gets the Docker mark, not the Postgres one. Entries whose lead names nothing we know fall back to the whole text.
 */
export function techLogo(name: string): { src: string; label: string; mono: boolean } | null {
  const id = match(name.split(/[(;]/, 1)[0]) ?? match(name);
  return id ? { src: logoSrc(id), label: logos[id][1], mono: LIGHT_MARKS.has(id) } : null;
}

/**
 * Every technology an entry names, in reading order.
 * Aliases are tried in priority order and a match may not overlap text an earlier alias already claimed, so
 * "React Native" yields only React Native and "Claude Code" only Claude Code. Capped at `max` marks.
 */
export function techLogos(name: string, max = 5): { src: string; label: string; mono: boolean }[] {
  const spans: [number, number][] = [];
  const hits: { id: LogoId; at: number }[] = [];
  for (const [re, id] of ALIASES) {
    const m = re.exec(name);
    if (!m) continue;
    const a = m.index, b = a + m[0].length;
    if (spans.some(([s, e]) => a < e && b > s)) continue;
    spans.push([a, b]);
    if (!hits.some((h) => h.id === id)) hits.push({ id, at: a });
  }
  const ids = hits.sort((x, y) => x.at - y.at).map((h) => h.id);
  const out: { src: string; label: string; mono: boolean }[] = ids.map((id) => ({ src: logoSrc(id), label: logos[id][1], mono: LIGHT_MARKS.has(id) }));
  return out.slice(0, max);
}

/** Two-letter fallback monogram for stack entries without a logo. */
export function monogram(name: string): string {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2)).toUpperCase();
}
