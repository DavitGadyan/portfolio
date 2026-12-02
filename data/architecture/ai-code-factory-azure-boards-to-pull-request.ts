import type { Flow } from './types';

/** AI Code Factory: sourced only from content/en|es/projects/ai-code-factory-azure-boards-to-pull-request.mdx. */
export const flow: Flow = {
  nodes: [
    {
      id: 'author', group: 'user', col: 0, row: 0,
      label: { en: 'Ticket author', es: 'Autor del ticket' },
      notes: {
        en: ['Creates the ticket with the repository tag and answers questions when the ticket is unclear.'],
        es: ['Crea el ticket con la etiqueta del repositorio y responde a las preguntas cuando no está claro.'],
      },
    },
    {
      id: 'boards', group: 'frontend', col: 1, row: 0, tech: 'Azure DevOps',
      label: { en: 'Azure Boards', es: 'Azure Boards' },
      notes: {
        en: ['Service Hooks publish ticket events straight to Service Bus, with no webhook code.', 'Status moves to Needs info while the agent waits for the author.'],
        es: ['Los Service Hooks publican los eventos de tickets directamente en Service Bus, sin código de webhooks.', 'El estado pasa a Needs info mientras el agente espera al autor.'],
      },
    },
    {
      id: 'bus', group: 'backend', col: 2, row: 0, tech: 'Azure Service Bus',
      label: { en: 'Azure Service Bus', es: 'Azure Service Bus' },
      notes: {
        en: ['4 topics, SQL-filtered subscriptions and a dead-letter queue.', 'The two agents talk only through its events.', 'RabbitMQ or Kafka as the open-source option.'],
        es: ['4 temas, suscripciones con filtros SQL y una cola de mensajes fallidos.', 'Los dos agentes solo se comunican mediante sus eventos.', 'RabbitMQ o Kafka como opción de código abierto.'],
      },
    },
    {
      id: 'ai-gateway', group: 'security', col: 3, row: 0, tech: 'Azure API Management',
      label: { en: 'AI Gateway', es: 'AI Gateway' },
      notes: {
        en: ['Inbound: identity, rate limit, Prompt Shields, PII and secret masking before any agent runs.', 'Outbound: model allowlist, token budget per ticket, output guard and audit on every model call.', 'Screens a ticket in 2.7 ms at the median; 0 of 5 attacks reached an agent.'],
        es: ['Entrada: identidad, límite de peticiones, Prompt Shields y enmascarado de datos antes de que se ejecute un agente.', 'Salida: modelos permitidos, presupuesto de tokens por ticket, filtro de salida y auditoría en cada llamada.', 'Revisa un ticket en 2,7 ms de mediana; 0 de 5 ataques llegaron a un agente.'],
      },
    },
    {
      id: 'writer', group: 'ai', col: 4, row: 0, tech: 'LangGraph Claude',
      label: { en: 'Writer agent', es: 'Agente Writer' },
      notes: {
        en: ['Sufficiency gate, then asks the author and pauses at a checkpoint when the ticket is unclear.', 'Resolves the repository by tag, routes each step to Haiku, Sonnet or Opus, runs coder subagents in parallel.', 'Never reviews its own code; opens the PR only when approved.'],
        es: ['Puerta de suficiencia; si el ticket no está claro, pregunta al autor y se detiene en un checkpoint.', 'Resuelve el repositorio por etiqueta, elige Haiku, Sonnet u Opus por paso y lanza subagentes en paralelo.', 'Nunca revisa su propio código; abre la PR solo cuando está aprobada.'],
      },
    },
    {
      id: 'reviewer', group: 'ai', col: 4, row: 1, tech: 'LangGraph Claude',
      label: { en: 'Reviewer agent', es: 'Agente Reviewer' },
      notes: {
        en: ['Own Container App, managed identity and model (Opus), read-only.', '6 policy checks in code, then 3 critics in parallel: correctness, tests, standards.', 'Blocking findings go back for up to 3 rounds, then a human takes over.'],
        es: ['Su propia Container App, identidad administrada y modelo (Opus), solo lectura.', '6 comprobaciones en código y después 3 críticos en paralelo: corrección, tests y estándares.', 'Los hallazgos bloqueantes vuelven hasta 3 rondas; después decide una persona.'],
      },
    },
    {
      id: 'foundry', group: 'ai', col: 5, row: 0, tech: 'Microsoft Foundry Claude',
      label: { en: 'Foundry Models', es: 'Foundry Models' },
      notes: {
        en: ['Claude by default: Haiku for triage, Sonnet to plan and code, Opus to review.', 'Another provider is an allowlist change, not a code change.', 'Open-weight coder models on vLLM as the open-source option.'],
        es: ['Claude por defecto: Haiku para clasificar, Sonnet para planificar y programar, Opus para revisar.', 'Otro proveedor es un cambio en la lista permitida, no en el código.', 'Modelos abiertos para programar en vLLM como opción de código abierto.'],
      },
    },
    {
      id: 'tool-gateway', group: 'security', col: 3, row: 1, tech: 'Azure API Management',
      label: { en: 'Tool Gateway', es: 'Tool Gateway' },
      notes: {
        en: ['The Writer agent gets 7 allowlisted tools with checked arguments; the Reviewer agent only reads.', 'No merge, shell, HTTP, environment or secrets tool. Credentials stay in Key Vault.'],
        es: ['El agente Writer tiene 7 herramientas permitidas con argumentos validados; el Reviewer solo lee.', 'Sin herramientas de merge, shell, HTTP, entorno ni secretos. Las credenciales se quedan en Key Vault.'],
      },
    },
    {
      id: 'sandbox', group: 'infra', col: 2, row: 1, tech: 'Azure Container Apps',
      label: { en: 'Code sandbox', es: 'Sandbox de código' },
      notes: {
        en: ['Builds and tests every change without network access, at most 3 fix attempts.', 'Container Apps dynamic sessions on Azure, Docker locally.'],
        es: ['Compila y prueba cada cambio sin acceso a red, con un máximo de 3 intentos de corrección.', 'Sesiones dinámicas de Container Apps en Azure, Docker en local.'],
      },
    },
    {
      id: 'repos', group: 'frontend', col: 1, row: 1, tech: 'Azure DevOps',
      label: { en: 'Azure Repos pull request', es: 'Pull request en Azure Repos' },
      notes: {
        en: ['Branch named after the ticket, PR with the round history and minor findings for the human reviewer.', 'Protected payout and fee paths need CODEOWNERS. Merge is human only.'],
        es: ['Rama con el número del ticket y PR con el historial de rondas y los hallazgos menores para el revisor humano.', 'Las rutas protegidas de pagos y comisiones requieren CODEOWNERS. El merge es solo humano.'],
      },
    },
    {
      id: 'checkpoints', group: 'data', col: 5, row: 1, tech: 'PostgreSQL',
      label: { en: 'Checkpoints and audit', es: 'Checkpoints y auditoría' },
      notes: {
        en: ['LangGraph checkpoints in PostgreSQL, Redis for rate limits and token budgets.', 'Hash-chained audit log on immutable Blob storage.'],
        es: ['Checkpoints de LangGraph en PostgreSQL, Redis para límites de peticiones y presupuestos de tokens.', 'Registro de auditoría encadenado por hash en Blob inmutable.'],
      },
    },
    {
      id: 'observability', group: 'infra', tech: 'Azure Monitor OpenTelemetry',
      label: { en: 'Observability', es: 'Observabilidad' },
      notes: {
        en: ['One OpenTelemetry trace per ticket across every service, Azure Monitor and Sentinel alerts.'],
        es: ['Una traza de OpenTelemetry por ticket a través de todos los servicios, con Azure Monitor y alertas de Sentinel.'],
      },
    },
    {
      id: 'bicep', group: 'infra', tech: 'Bicep',
      label: { en: 'Bicep infrastructure', es: 'Infraestructura en Bicep' },
      notes: {
        en: ['10 Bicep modules and 2 API Management policies, validated.', 'Docker Compose with the Service Bus emulator for local runs.'],
        es: ['10 módulos Bicep y 2 políticas de API Management, validados.', 'Docker Compose con el emulador de Service Bus para ejecutarlo en local.'],
      },
    },
  ],
  edges: [
    { from: 'author', to: 'boards', label: { en: 'Ticket', es: 'Ticket' } },
    { from: 'boards', to: 'bus', label: { en: 'Service Hook', es: 'Service Hook' } },
    { from: 'bus', to: 'ai-gateway', label: { en: 'Screen', es: 'Revisión' } },
    { from: 'ai-gateway', to: 'writer', label: { en: 'Admitted', es: 'Admitido' } },
    { from: 'writer', to: 'foundry', label: { en: 'Model calls', es: 'Llamadas' } },
    { from: 'writer', to: 'reviewer', label: { en: 'Rounds 1–3', es: 'Rondas 1–3' } },
    { from: 'reviewer', to: 'writer', label: { en: 'Verdict', es: 'Veredicto' } },
    { from: 'writer', to: 'tool-gateway', label: { en: 'Actions', es: 'Acciones' } },
    { from: 'reviewer', to: 'tool-gateway', label: { en: 'Read diff', es: 'Leer diff' } },
    { from: 'tool-gateway', to: 'sandbox', label: { en: 'Build and test', es: 'Compilar y probar' } },
    { from: 'tool-gateway', to: 'repos', label: { en: 'Branch · PR', es: 'Rama · PR' } },
    { from: 'tool-gateway', to: 'boards', label: { en: 'Questions', es: 'Preguntas' } },
    { from: 'writer', to: 'checkpoints', label: { en: 'Checkpoints', es: 'Checkpoints' } },
  ],
};
