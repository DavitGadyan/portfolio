import type { Flow } from './types';

/** TRIAGE: the map and API path (top row), the voice and agent path (second row) and the worker feeding Neo4j. */
export const flow: Flow = {
  nodes: [
    {
      id: 'person', group: 'user', col: 0, row: 0,
      label: { en: 'Analyst or manager', es: 'Analista o responsable' },
      notes: {
        en: ['Asks by voice or text, opens windows from the map.', 'Approves sensitive actions; agents only propose.'],
        es: ['Pregunta por voz o por texto y abre ventanas desde el mapa.', 'Aprueba las acciones sensibles; los agentes solo proponen.'],
      },
    },
    {
      id: 'web', group: 'frontend', col: 1, row: 0, tech: 'React three.js',
      label: { en: '3D map + windows', es: 'Mapa 3D + ventanas' },
      notes: {
        en: ['The business as one map: data sources, logic, models and actions, the ontology, the products.', 'More than 20 window kinds; typed client generated from OpenAPI.'],
        es: ['El negocio en un mapa: fuentes de datos, lógica, modelos y acciones, la ontología y los productos.', 'Más de 20 tipos de ventana; cliente tipado generado desde OpenAPI.'],
      },
    },
    {
      id: 'api', group: 'backend', col: 2, row: 0, tech: 'FastAPI',
      label: { en: 'TRIAGE API', es: 'API de TRIAGE' },
      notes: {
        en: ['Identity, policy engine, ontology, objects, KPIs and graph retrieval.', 'Default deny on the server; never calls a model.'],
        es: ['Identidad, motor de políticas, ontología, objetos, KPI y recuperación del grafo.', 'Deniega por defecto en el servidor; nunca llama a un modelo.'],
      },
    },
    {
      id: 'actions', group: 'backend', col: 3, row: 0,
      label: { en: 'Governed actions + KPIs', es: 'Acciones gobernadas + KPI' },
      notes: {
        en: ['Every action is estimated by a dry run: apply, recompute the 5 KPIs, roll back.', 'Sensitive actions wait for an approval; the real KPI change is measured afterwards.'],
        es: ['Cada acción se estima con una simulación: aplicar, recalcular los 5 KPI y deshacer.', 'Las acciones sensibles esperan una aprobación; después se mide el cambio real del KPI.'],
      },
    },
    {
      id: 'pg', group: 'data', col: 4, row: 0, tech: 'PostgreSQL',
      label: { en: 'PostgreSQL 16', es: 'PostgreSQL 16' },
      notes: {
        en: ['Source of truth: business data, audit, outbox, jobs and every derived artefact.'],
        es: ['Fuente de verdad: datos del negocio, auditoría, outbox, trabajos y todo lo derivado.'],
      },
    },
    {
      id: 'voice', group: 'ai', col: 1, row: 1,
      label: { en: 'Local speech', es: 'Voz en local' },
      notes: {
        en: ['Speech-to-text, voice detection and Kokoro text-to-speech run inside the deployment.', 'The person can interrupt; screen commands open windows.'],
        es: ['Reconocimiento de voz, detección de habla y síntesis con Kokoro dentro del despliegue.', 'La persona puede interrumpir; las órdenes de pantalla abren ventanas.'],
      },
    },
    {
      id: 'agents', group: 'ai', col: 2, row: 1, tech: 'Claude',
      label: { en: 'Agents', es: 'Agentes' },
      notes: {
        en: ['Ask the business, the voice assistant and the multi-agent insights run, on read-only tools.', 'Any number not found in a tool result is removed before it is shown or spoken.'],
        es: ['Ask the business, el asistente de voz y el análisis con varios agentes, con herramientas de solo lectura.', 'Cualquier cifra que no esté en el resultado de una herramienta se elimina antes de mostrarla o decirla.'],
      },
    },
    {
      id: 'worker', group: 'backend', col: 3, row: 1,
      label: { en: 'Worker + job queue', es: 'Worker + cola de trabajos' },
      notes: {
        en: ['Reads the outbox and the job queue: projection, indexing, extraction, agent turns, measurement, evaluations.', 'The only component that calls a model, each call with a token and cost budget.'],
        es: ['Lee el outbox y la cola: proyección, indexado, extracción, turnos de agentes, medición y evaluaciones.', 'El único componente que llama a un modelo, cada llamada con presupuesto de tokens y coste.'],
      },
    },
    {
      id: 'neo4j', group: 'data', col: 4, row: 1, tech: 'Neo4j',
      label: { en: 'Neo4j knowledge graph', es: 'Grafo en Neo4j' },
      notes: {
        en: ['Derived and rebuildable: entities, claims, communities, vector and full-text indexes.', 'Embeddings computed locally; access rules on every query.'],
        es: ['Derivado y reconstruible: entidades, afirmaciones, comunidades e índices vectoriales y de texto.', 'Embeddings calculados en local; reglas de acceso en cada consulta.'],
      },
    },
    {
      id: 'compose', group: 'infra', tech: 'Docker',
      label: { en: 'Docker Compose', es: 'Docker Compose' },
      notes: {
        en: ['PostgreSQL and Neo4j in Compose; API, web and worker started by one make command.'],
        es: ['PostgreSQL y Neo4j en Compose; API, web y worker se arrancan con un solo comando make.'],
      },
    },
    {
      id: 'policy', group: 'security',
      label: { en: 'Policy engine', es: 'Motor de políticas' },
      notes: {
        en: ['Roles, classifications and row markings; other workspaces return 404 and no count leaks hidden rows.', 'Personal, restricted and marked rows never reach Claude.'],
        es: ['Roles, clasificaciones y marcas por fila; otros espacios devuelven 404 y ningún recuento deja ver filas ocultas.', 'Las filas personales, restringidas o marcadas nunca llegan a Claude.'],
      },
    },
    {
      id: 'audit', group: 'security',
      label: { en: 'Append-only audit log', es: 'Auditoría de solo escritura' },
      notes: {
        en: ['Every governed action, approval and agent trace is kept for auditors.'],
        es: ['Cada acción gobernada, aprobación y traza de agente se guarda para auditoría.'],
      },
    },
  ],
  edges: [
    { from: 'person', to: 'web', label: { en: 'click', es: 'clic' } },
    { from: 'web', to: 'api', label: { en: 'REST', es: 'REST' } },
    { from: 'api', to: 'actions', label: { en: 'propose', es: 'proponer' } },
    { from: 'actions', to: 'pg', label: { en: 'dry run', es: 'simulación' } },
    { from: 'person', to: 'voice', label: { en: 'speech', es: 'voz' } },
    { from: 'voice', to: 'agents', label: { en: 'question', es: 'pregunta' } },
    { from: 'agents', to: 'worker', label: { en: 'agent turns', es: 'turnos' } },
    { from: 'worker', to: 'neo4j', label: { en: 'project', es: 'proyectar' } },
    { from: 'agents', to: 'api', label: { en: 'read-only tools', es: 'solo lectura' } },
  ],
};
