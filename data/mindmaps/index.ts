import type { MindMap, MindMapGroup } from './types';
import { L } from './types';
import { snowflake } from './snowflake';
import { databricks } from './databricks';
import { llms } from './llms';
import { gateway } from './gateway';
import { gpu } from './gpu';
import { serving } from './serving';
import { llmops } from './llmops';
import { posttrain } from './posttrain';
import { agentic } from './agentic';
import { codefactory } from './codefactory';

export type { MindMap, MindNode, NodeKind, MapSection, MindMapGroup } from './types';
export { NODE_KINDS } from './types';
export const MINDMAPS_PATH = '/materials/mindmaps/';
export const mapPath = (id: string) => `${MINDMAPS_PATH}${id}/`;

/**
 * The sections of /materials/mindmaps/, in study order: LLM foundations and hardware, model training and alignment,
 * serving, operations, agentic AI, then the data platforms. Every map belongs to exactly one section (tests/unit/mindmaps.test.ts).
 */
export const mindmapGroups: MindMapGroup[] = [
  { id: 'foundations', icon: 'microchip',
    title: L('LLM foundations and hardware', 'Fundamentos de LLM y hardware'),
    intro: L('Which model to run and what it needs: frontier APIs against open weights, VRAM sizing, then the GPU itself, attention, the KV cache and the links between GPUs.', 'Qué modelo ejecutar y qué necesita: API frontier frente a pesos abiertos, dimensionado de VRAM y después la propia GPU, la atención, la caché KV y los enlaces entre GPU.'),
    maps: ['llms', 'gpu'] },
  { id: 'training', icon: 'graduation',
    title: L('Model training and alignment', 'Entrenamiento y alineación de modelos'),
    intro: L('How a pretrained model becomes a useful assistant: SFT, DPO, PPO and GRPO told apart, reward models, RLHF with PPO, RLVR with verifiers, more online RL (RLOO, ReMax, DAPO, Dr. GRPO, GSPO), with the formulas and a step-through of each training loop.', 'Cómo un modelo preentrenado se convierte en un asistente útil: SFT, DPO, PPO y GRPO bien separados, modelos de recompensa, RLHF con PPO, RLVR con verificadores, más RL online (RLOO, ReMax, DAPO, Dr. GRPO, GSPO), con las fórmulas y un recorrido paso a paso por cada bucle de entrenamiento.'),
    maps: ['posttrain'] },
  { id: 'serving', icon: 'rocket',
    title: L('LLM serving and inference', 'Servir LLM e inferencia'),
    intro: L('How a model answers fast and cheaply: serving engines, batching, KV cache memory, quantization, speculative decoding with EAGLE-3, parallelism, prefill and decode split, and the metrics that prove it.', 'Cómo responde un modelo rápido y barato: motores de inferencia, batching, memoria de la caché KV, cuantización, decodificación especulativa con EAGLE-3, paralelismo, separación de prefill y decode, y las métricas que lo demuestran.'),
    maps: ['serving'] },
  { id: 'ops', icon: 'shield-check',
    title: L('LLMOps and AI gateways', 'LLMOps y gateways de IA'),
    intro: L('How an LLM application stays reliable in production: evaluation, observability, guardrails, releases, cost control and governance, then the gateway that puts keys, limits and routing in one place.', 'Cómo se mantiene fiable una aplicación con LLM en producción: evaluación, observabilidad, guardrails, despliegues, control de costes y gobernanza, y después el gateway que reúne claves, límites y enrutamiento.'),
    maps: ['llmops', 'gateway'] },
  { id: 'agents', icon: 'bot',
    title: L('Agentic AI', 'IA agéntica'),
    intro: L('How several AI agents work together without wasting tokens: when one agent is enough, builder and verifier, parallel lanes, best of N with evals, a council of models, specialist reviewers, verbatim handoffs and the super team loop, with an architecture diagram for each.', 'Cómo trabajan juntos varios agentes de IA sin malgastar tokens: cuándo basta un agente, constructor y verificador, carriles en paralelo, mejor de N con evaluaciones, un consejo de modelos, revisores especialistas, traspasos literales y el bucle del super equipo, con un diagrama de arquitectura para cada uno.'),
    maps: ['agentic'] },
  { id: 'delivery', icon: 'git-merge',
    title: L('AI software delivery', 'Entrega de software con IA'),
    intro: L('How agents ship code safely: a software factory from ticket to reviewed pull request, the four loops that verify it (PR checks with a merge gate, post-deploy verification, maintenance scans, shared knowledge), the architecture behind it and where people stay in charge.', 'Cómo entregan código los agentes de forma segura: una fábrica de software del ticket a la pull request revisada, los cuatro bucles que la verifican (comprobaciones de PR con puerta de merge, verificación tras el despliegue, escaneos de mantenimiento, conocimiento compartido), la arquitectura que la sostiene y dónde siguen mandando las personas.'),
    maps: ['codefactory'] },
  { id: 'data', icon: 'database',
    title: L('Data and ML platforms', 'Plataformas de datos y ML'),
    intro: L('Where the data behind the models lives: Snowflake and Databricks, from architecture to pipelines, AI functions and machine learning.', 'Dónde viven los datos detrás de los modelos: Snowflake y Databricks, desde la arquitectura hasta los pipelines, las funciones de IA y el machine learning.'),
    maps: ['snowflake', 'databricks'] },
];

const all: MindMap[] = [snowflake, databricks, llms, gateway, gpu, serving, llmops, posttrain, agentic, codefactory];
/** Every map, in section order (= order of the tiles and of the map switcher). */
export const mindmaps: MindMap[] = mindmapGroups.flatMap((g) => g.maps.map((id) => all.find((m) => m.id === id)!));
/** Maps that exist but sit in no section (must stay empty; the unit test checks it). */
export const ungroupedMaps = all.filter((m) => !mindmaps.includes(m)).map((m) => m.id);
export const groupOf = (id: string) => mindmapGroups.find((g) => g.maps.includes(id));
