import { L, C } from './types';
import type { Pipeline } from './pipelines';

/**
 * Step-through flows of the AI Code Factory under the Code Factory mind map (rendered by PipelineLab with the factory
 * labels): the pilot's ticket → reviewed PR path, then the four loops of the "safe software factory" talk as they would
 * plug into it. Loops 1 (beyond the AI review and the policy checks) to 4 are a design. The event lines are one
 * illustrative run with example numbers, not measurements.
 */

const pilot: Pipeline = {
  id: 'pilot', tab: L('Ticket → PR', 'Ticket → PR'),
  title: L('The pilot: from a ticket to a reviewed pull request', 'El piloto: de un ticket a una pull request revisada'),
  intro: L('What the pilot builds: the gateway admits the ticket, the Writer agent plans, codes and tests, a separate Reviewer agent checks it for up to 3 rounds, and a person merges.', 'Lo que construye el piloto: el gateway admite el ticket, el Writer planifica, programa y prueba, un Reviewer separado lo revisa hasta 3 rondas y una persona fusiona.'),
  nodes: [
    { id: 'tk', kind: 'data', col: 0, row: 0, label: L('Ticket + repo tag', 'Ticket + etiqueta'), value: 'AB#4821', note: L('Created in Azure Boards; a Service Hook publishes it to Service Bus.', 'Se crea en Azure Boards; un Service Hook lo publica en Service Bus.') },
    { id: 'gw', kind: 'frozen', col: 1, row: 0, label: L('AI Gateway inbound', 'Entrada del AI Gateway'), value: 'admitted', note: L('Identity, rate limit, prompt injection scan and PII masking before any agent runs.', 'Identidad, límite de peticiones, análisis de inyección y enmascarado de datos antes de que arranque un agente.') },
    { id: 'wr', kind: 'model', col: 2, row: 0, label: L('Writer agent', 'Agente Writer'), value: 'plan · code', note: L('Analyses, checks sufficiency, plans and writes the code with parallel coder subagents.', 'Analiza, comprueba la suficiencia, planifica y escribe el código con subagentes en paralelo.') },
    { id: 'ask', kind: 'human', col: 1, row: 1, label: L('Ask the author', 'Preguntar al autor'), value: 'Needs info', note: L('When the ticket is unclear: questions on Boards, pause at a checkpoint, resume on the reply.', 'Si el ticket no está claro: preguntas en Boards, pausa en un checkpoint y se reanuda con la respuesta.') },
    { id: 'sb', kind: 'verifier', col: 3, row: 0, label: L('Sandbox tests', 'Tests en sandbox'), value: '412/412', note: L('Build and tests in a fresh container with no network; red builds are fixed from the logs, at most 3 times.', 'Compilación y tests en un contenedor nuevo sin red; las compilaciones en rojo se corrigen con los logs, como máximo 3 veces.') },
    { id: 'rv', kind: 'verifier', col: 4, row: 0, label: L('Reviewer agent', 'Agente Reviewer'), value: 'round 2: ok', note: L('Read-only, own identity and model: 6 policy checks in code, then 3 critics. Up to 3 rounds.', 'Solo lectura, identidad y modelo propios: 6 políticas en código y después 3 críticos. Hasta 3 rondas.') },
    { id: 'pr', kind: 'update', col: 5, row: 0, label: L('Pull request', 'Pull request'), value: '!1187', note: L('Opened with the plan, test results, review history and trace link; CODEOWNERS assigned.', 'Se abre con el plan, los tests, el historial de revisión y el enlace a la traza; CODEOWNERS asignados.') },
    { id: 'hu', kind: 'human', col: 5, row: 1, label: L('Human review', 'Revisión humana'), value: 'merge', note: L('In the pilot only a person merges: the agents have no merge tool.', 'En el piloto solo una persona fusiona: los agentes no tienen herramienta de merge.') },
  ],
  edges: [
    { from: 'tk', to: 'gw', label: L('event', 'evento') }, { from: 'gw', to: 'wr', label: L('admitted', 'admitido') }, { from: 'wr', to: 'ask', label: L('unclear', 'confuso') },
    { from: 'ask', to: 'gw', label: L('reply', 'respuesta') }, { from: 'wr', to: 'sb', label: L('change', 'cambio') }, { from: 'sb', to: 'rv', label: L('green', 'verde') },
    { from: 'rv', to: 'wr', label: L('findings', 'hallazgos') }, { from: 'rv', to: 'pr', label: L('approved', 'aprobado') }, { from: 'pr', to: 'hu' },
  ],
  steps: [
    { nodes: ['tk'], title: L('A ticket arrives', 'Llega un ticket'), text: L('A person writes the ticket in Azure Boards and tags the repository.', 'Una persona escribe el ticket en Azure Boards y etiqueta el repositorio.'), calc: ['AB#4821 "Add CAD to payout currencies"  tag=repo:payouts-api', 'TICKET_RECEIVED → topic tickets (session 4821)'] },
    { nodes: ['gw', 'tk'], title: L('The gateway screens it', 'El gateway lo filtra'), text: L('Nothing reaches an agent without passing the inbound chain.', 'Nada llega a un agente sin pasar la cadena de entrada.'), calc: ['identity ok · rate 3/50 · injection 0.02 · PII masked', 'TICKET_ADMITTED → writer'] },
    { nodes: ['wr', 'gw'], title: L('The Writer agent plans and codes', 'El Writer planifica y programa'), text: L('Enough information, so it plans and writes the change.', 'Hay información suficiente, así que planifica y escribe el cambio.'), calc: ['sufficiency 0.86 ≥ threshold → proceed', 'router: medium complexity → Sonnet', 'PLAN_READY: 4 files in 2 groups'] },
    { nodes: ['ask', 'wr', 'gw'], title: L('Or it asks first', 'O pregunta antes'), text: L('With an unclear ticket it asks and pauses; the reply is screened again.', 'Con un ticket confuso pregunta y se detiene; la respuesta se vuelve a filtrar.'), calc: ['sufficiency 0.41 < threshold', 'CLARIFICATION_REQUESTED → Boards: Needs info', 'checkpoint saved · 0 compute while waiting'] },
    { nodes: ['sb', 'wr'], title: L('Tests in the sandbox', 'Tests en el sandbox'), text: L('Only a green build goes to review.', 'Solo una compilación en verde pasa a revisión.'), calc: ['sandbox.run: dotnet test → 412/412', 'red → fix from logs (max 3 attempts)', 'TESTS_PASSED'] },
    { nodes: ['rv', 'sb', 'wr'], title: L('The Reviewer agent checks it', 'El Reviewer lo revisa'), text: L('Blocking findings go back to the Writer agent; a hard stop after 3 rounds.', 'Los hallazgos bloqueantes vuelven al Writer; tope fijo tras 3 rondas.'), calc: ['round 1: TEST-02 [major] no lowercase test → changes requested', 'round 2: 0 blocker · 0 major → approved', 'still blocking after round 3 → a person decides'] },
    { nodes: ['pr', 'rv'], title: L('The PR opens', 'Se abre la PR'), text: L('Reviewable in one read.', 'Se revisa en una lectura.'), calc: ['PR_OPENED !1187: plan · tests · review history · trace link', 'Boards: Active → In review'] },
    { nodes: ['hu', 'pr'], title: L('A person merges', 'Una persona fusiona'), text: L('The pilot stops here. The loops below show what comes next.', 'El piloto termina aquí. Los bucles siguientes muestran lo que viene después.'), calc: ['merge = human only (no merge tool exists)', 'PR_MERGED → Boards: Done'] },
  ],
};

const loop1: Pipeline = {
  id: 'loop1', tab: L('Loop 1 · PR checks', 'Bucle 1 · comprobaciones'),
  title: L('Loop 1: PR checks and a merge gate on evidence and risk', 'Bucle 1: comprobaciones de PR y puerta de merge con evidencia y riesgo'),
  intro: L('Every push to the PR runs the checks in parallel; each writes its evidence to the PR, a risk level is computed, and the merge gate decides. Failures go back to the Writer agent and everything runs again. Design: the pilot has the AI review, the policy checks and human-only merge.', 'Cada push a la PR ejecuta las comprobaciones en paralelo; cada una escribe su evidencia en la PR, se calcula un nivel de riesgo y la puerta de merge decide. Los fallos vuelven al Writer y todo se repite. Diseño: el piloto tiene la revisión con IA, las políticas y el merge solo humano.'),
  nodes: [
    { id: 'push', kind: 'data', col: 0, row: 1.5, label: L('Push to the PR', 'Push a la PR'), value: 'push #1', note: L('Every push, by the Writer agent or by a person, starts the checks again.', 'Cada push, del Writer o de una persona, vuelve a lanzar las comprobaciones.') },
    { id: 'c1', kind: 'verifier', col: 1, row: 0, label: L('AI review + rules', 'Revisión IA + reglas'), value: 'approved', note: L('The Reviewer agent and the written team rules.', 'El Reviewer y las reglas escritas del equipo.') },
    { id: 'c2', kind: 'verifier', col: 1, row: 1, label: L('Static + security', 'Estático + seguridad'), value: 'gate passed', note: L('Static analysis quality gate; vulnerabilities, secrets and dependencies.', 'Puerta de calidad del análisis estático; vulnerabilidades, secretos y dependencias.') },
    { id: 'c3', kind: 'verifier', col: 1, row: 2, label: L('Functional + E2E', 'Funcional + E2E'), value: '3/3 criteria', note: L('Does the PR do what the ticket asks, and does the app work in a browser?', '¿Hace la PR lo que pide el ticket y funciona la app en un navegador?') },
    { id: 'c4', kind: 'verifier', col: 1, row: 3, label: L('Cross-repo + cross-PR', 'Otros repos + otras PR'), value: '1 conflict', note: L('Callers in other repositories and conflicts with other open PRs.', 'Llamadas desde otros repositorios y conflictos con otras PR abiertas.') },
    { id: 'risk', kind: 'op', col: 2, row: 1.5, label: L('Risk level', 'Nivel de riesgo'), value: 'medium', note: L('Blast radius from paths, diff size and protected code: low, medium or high.', 'Alcance del daño según rutas, tamaño del diff y código protegido: bajo, medio o alto.') },
    { id: 'ev', kind: 'data', col: 3, row: 1.5, label: L('Evidence on the PR', 'Evidencia en la PR'), value: '9 pass · 1 fail', note: L('Findings, quality gates, vulnerabilities and risk, as PR statuses with an immutable copy.', 'Hallazgos, puertas de calidad, vulnerabilidades y riesgo, como estados de la PR con copia inmutable.') },
    { id: 'gate', kind: 'loss', col: 4, row: 1.5, label: L('Merge gate', 'Puerta de merge'), value: 'blocked', note: L('Checks the evidence against the criteria the team set for a mergeable PR.', 'Compara la evidencia con los criterios del equipo para una PR fusionable.') },
    { id: 'fix', kind: 'model', col: 4, row: 3, label: L('Writer agent fixes', 'El Writer corrige'), value: 'push #2', note: L('Gets the failed check through the gateway and pushes a fix.', 'Recibe la comprobación fallida por el gateway y sube una corrección.') },
    { id: 'hum', kind: 'human', col: 5, row: 1, label: L('Human review', 'Revisión humana'), value: 'medium risk', note: L('Medium and high risk, and every protected path, go to CODEOWNERS.', 'El riesgo medio y alto, y toda ruta protegida, van a los CODEOWNERS.') },
    { id: 'auto', kind: 'update', col: 5, row: 2, label: L('Auto-approve', 'Auto-aprobar'), value: 'low risk · opt-in', note: L('Low risk with every check green; off by default.', 'Riesgo bajo con todo en verde; apagado por defecto.') },
  ],
  edges: [
    { from: 'push', to: 'c1' }, { from: 'push', to: 'c2' }, { from: 'push', to: 'c3' }, { from: 'push', to: 'c4' },
    { from: 'c1', to: 'risk' }, { from: 'c2', to: 'risk' }, { from: 'c3', to: 'risk' }, { from: 'c4', to: 'risk' },
    { from: 'risk', to: 'ev' }, { from: 'ev', to: 'gate' }, { from: 'gate', to: 'hum', label: L('pass', 'pasa') }, { from: 'gate', to: 'auto' },
    { from: 'gate', to: 'fix', label: L('fail', 'falla') }, { from: 'fix', to: 'push', label: L('re-run all', 'repetir todo') },
  ],
  steps: [
    { nodes: ['push'], title: L('A push starts the checks', 'Un push lanza las comprobaciones'), text: L('Catching a problem here is still cheaper than after the merge.', 'Detectar un problema aquí sigue siendo más barato que tras el merge.'), calc: ['PR !1187 · push #1', 'checks start in parallel'] },
    { nodes: ['c1', 'push'], title: L('AI review and team rules', 'Revisión con IA y reglas'), text: L('The part the pilot already has.', 'La parte que el piloto ya tiene.'), calc: ['Reviewer agent: approved (round history attached)', 'review policies: 0 blocker · 0 major'] },
    { nodes: ['c2', 'push'], title: L('Static analysis and security', 'Análisis estático y seguridad'), text: L('Deterministic tools, no model involved.', 'Herramientas deterministas, sin modelo.'), calc: ['quality gate: passed', 'vulnerabilities 0 · secrets 0 · dependencies ok'] },
    { nodes: ['c3', 'push'], title: L('Functional validation and end-to-end test', 'Validación funcional y test E2E'), text: L('The ticket asked for something; check that it is there and works.', 'El ticket pedía algo; se comprueba que está y que funciona.'), calc: ['acceptance criteria: 3 of 3 → change + test', 'E2E: browser flow "add payout currency" passed'] },
    { nodes: ['c4', 'push'], title: L('Other repositories and other PRs', 'Otros repositorios y otras PR'), text: L('Two green PRs can be red together.', 'Dos PR en verde pueden estar en rojo juntas.'), calc: ['cross-repo: 0 callers broken', 'cross-PR: !1190 also edits CurrencyList.cs → conflict'] },
    { nodes: ['risk', 'c1', 'c2', 'c3', 'c4'], title: L('Risk assessment', 'Evaluación de riesgo'), text: L('Decides whether a person needs to look.', 'Decide si hace falta que mire una persona.'), calc: ['blast radius: payout path · 4 files', 'risk = medium'] },
    { nodes: ['ev', 'risk'], title: L('Evidence on the PR', 'Evidencia en la PR'), text: L('The gate decides on evidence, not on the fact that something ran.', 'La puerta decide con evidencia, no porque algo se haya ejecutado.'), calc: ['9 pass · 1 fail · risk medium', 'written as PR statuses + immutable copy'] },
    { nodes: ['gate', 'ev'], title: L('The gate blocks', 'La puerta bloquea'), text: L('One required check failed.', 'Falló una comprobación obligatoria.'), calc: ['rule: every required check green', 'MERGE_GATE_DECIDED: blocked (cross-PR)'] },
    { nodes: ['fix', 'gate'], title: L('The Writer agent fixes it', 'El Writer lo corrige'), text: L('The failed check goes back like a review comment.', 'La comprobación fallida vuelve como un comentario de revisión.'), calc: ['CHECKS_COMPLETED (1 fail) → gateway → writer', 'rebase on !1190 · tests 413/413 · push #2'] },
    { nodes: ['gate', 'push', 'c1', 'c2', 'c3', 'c4', 'risk', 'ev'], title: L('Everything runs again', 'Todo se repite'), text: L('Every push re-runs every check.', 'Cada push repite todas las comprobaciones.'), calc: ['push #2: 10 pass · risk medium', 'MERGE_GATE_DECIDED: passed'] },
    { nodes: ['hum', 'gate'], title: L('Medium risk: a person reviews', 'Riesgo medio: revisa una persona'), text: L('The evidence is already in the PR.', 'La evidencia ya está en la PR.'), calc: ['medium risk → CODEOWNERS review', 'approved and merged by a person'] },
    { nodes: ['auto', 'gate'], title: L('Low risk: auto-approve, if the team turns it on', 'Riesgo bajo: auto-aprobar, si el equipo lo activa'), text: L('Frees review time for the risky changes.', 'Libera tiempo de revisión para los cambios arriesgados.'), calc: ['low risk + all green → auto-approve', 'opt-in · never on protected paths'] },
  ],
};

const loop2: Pipeline = {
  id: 'loop2', tab: L('Loop 2 · after deploy', 'Bucle 2 · tras desplegar'),
  title: L('Loop 2: verification after deployment', 'Bucle 2: verificación tras el despliegue'),
  intro: L('A merged change goes out as a canary; a verify agent reads production logs, traces and metrics, then widens or rolls back. Incidents get an AI-drafted root cause and come back as tickets. Design, not part of the pilot.', 'Un cambio fusionado sale como canary; un agente de verificación lee logs, trazas y métricas de producción y amplía o revierte. Las incidencias reciben una causa redactada con IA y vuelven como tickets. Diseño, no forma parte del piloto.'),
  nodes: [
    { id: 'mrg', kind: 'data', col: 0, row: 0, label: L('Merged PR', 'PR fusionada'), value: '!1192', note: L('One image, built once at merge.', 'Una imagen, compilada una vez en el merge.') },
    { id: 'can', kind: 'update', col: 1, row: 0, label: L('Canary revision', 'Revisión canary'), value: '10 % traffic', note: L('The new revision next to the previous one, with a small share of traffic.', 'La nueva revisión junto a la anterior, con una parte pequeña del tráfico.') },
    { id: 'sig', kind: 'data', col: 2, row: 0, label: L('Production signals', 'Señales de producción'), value: '2.1 % vs 0.3 %', note: L('Error rate, latency, logs and traces of both revisions.', 'Tasa de errores, latencia, logs y trazas de ambas revisiones.') },
    { id: 'ver', kind: 'model', col: 3, row: 0, label: L('Verify agent', 'Agente de verificación'), value: 'roll back', note: L('Compares against the thresholds the team set and writes down why.', 'Compara con los umbrales del equipo y deja escrito el porqué.') },
    { id: 'wid', kind: 'update', col: 4, row: 0, label: L('Widen', 'Ampliar'), value: '10 → 100 %', note: L('Healthy: more traffic, step by step.', 'Sano: más tráfico, paso a paso.') },
    { id: 'back', kind: 'loss', col: 4, row: 1, label: L('Roll back · flag off', 'Revertir · flag off'), value: 'previous rev.', note: L('Unhealthy: traffic back to the previous revision, or the feature flag off.', 'No sano: tráfico a la revisión anterior o feature flag apagado.') },
    { id: 'hum', kind: 'human', col: 5, row: 0, label: L('On-call engineer', 'Guardia'), value: 'confirms', note: L('Rollbacks and incidents stay with a person.', 'Las reversiones e incidencias siguen en manos de una persona.') },
    { id: 'tri', kind: 'model', col: 5, row: 1, label: L('AI outage triage', 'Triaje con IA'), value: 'root cause', note: L('Gathers traces, the diff and recent changes and drafts the likely root cause.', 'Reúne trazas, el diff y los cambios recientes y redacta la causa probable.') },
    { id: 'tkt', kind: 'data', col: 5, row: 2, label: L('Incident ticket', 'Ticket de incidencia'), value: 'AB#4851', note: L('The fix goes through the factory like any ticket.', 'La corrección pasa por la fábrica como cualquier ticket.') },
    { id: 'kn', kind: 'op', col: 4, row: 2, label: L('Lesson → knowledge', 'Lección → conocimiento'), value: 'approved note', note: L('A person approves a short note for Loop 4.', 'Una persona aprueba una nota breve para el Bucle 4.') },
  ],
  edges: [
    { from: 'mrg', to: 'can', label: L('deploy', 'desplegar') }, { from: 'can', to: 'sig' }, { from: 'sig', to: 'ver' },
    { from: 'ver', to: 'wid', label: L('healthy', 'sano') }, { from: 'ver', to: 'back', label: L('unhealthy', 'no sano') }, { from: 'back', to: 'tri' },
    { from: 'tri', to: 'hum' }, { from: 'tri', to: 'tkt' }, { from: 'tkt', to: 'kn', label: L('after the fix', 'tras corregir') },
  ],
  steps: [
    { nodes: ['mrg'], title: L('A merged change', 'Un cambio fusionado'), text: L('Passing tests do not prove production behaviour.', 'Que pasen los tests no demuestra cómo se comporta en producción.'), calc: ['PR !1192 merged → image built once', 'DEPLOY_STARTED'] },
    { nodes: ['can', 'mrg'], title: L('Canary', 'Canary'), text: L('Small exposure first.', 'Primero, poca exposición.'), calc: ['new revision: 10 % of traffic', 'previous revision: 90 %'] },
    { nodes: ['sig', 'can'], title: L('Read production', 'Leer producción'), text: L('Logs, traces and metrics of both revisions.', 'Logs, trazas y métricas de ambas revisiones.'), calc: ['window: 15 min', 'error rate: canary 2.1 % · previous 0.3 %', 'p95 latency: unchanged'] },
    { nodes: ['ver', 'sig'], title: L('The verify agent decides', 'El agente decide'), text: L('Against thresholds the team set, not its own judgement.', 'Con umbrales del equipo, no con su propio criterio.'), calc: ['team threshold: error rate ≤ 1 %', '2.1 % > 1 % → roll back'] },
    { nodes: ['wid', 'ver'], title: L('If healthy: widen', 'Si está sano: ampliar'), text: L('The other branch, for comparison.', 'La otra rama, para comparar.'), calc: ['10 % → 50 % → 100 %', 'ROLLOUT_WIDENED'] },
    { nodes: ['back', 'ver'], title: L('Roll back', 'Revertir'), text: L('Minutes of exposure instead of hours.', 'Minutos de exposición en lugar de horas.'), calc: ['traffic 100 % → previous revision (or flag off)', 'ROLLED_BACK'] },
    { nodes: ['tri', 'back'], title: L('AI outage triage', 'Triaje de incidencias con IA'), text: L('The incident starts with evidence.', 'La incidencia empieza con evidencias.'), calc: ['inputs: alert · traces · diff · recent changes', 'likely cause: fee calculation for another currency'] },
    { nodes: ['hum', 'tri'], title: L('A person confirms', 'Una persona confirma'), text: L('The factory runs dim, not dark.', 'La fábrica funciona en penumbra, no a oscuras.'), calc: ['on-call engineer confirms the cause'] },
    { nodes: ['tkt', 'tri'], title: L('An incident ticket', 'Un ticket de incidencia'), text: L('Back to the start of the factory.', 'Vuelta al inicio de la fábrica.'), calc: ['INCIDENT_OPENED → AB#4851', 'Writer agent → Loop 1 → merge'] },
    { nodes: ['kn', 'tkt'], title: L('A lesson for Loop 4', 'Una lección para el Bucle 4'), text: L('So the PR checks know next time.', 'Para que las comprobaciones lo sepan la próxima vez.'), calc: ['note approved: "fee changes need a cross-currency test"', 'KNOWLEDGE_ADDED'] },
  ],
};

const loop3: Pipeline = {
  id: 'loop3', tab: L('Loop 3 · maintenance', 'Bucle 3 · mantenimiento'),
  title: L('Loop 3: continuous maintenance', 'Bucle 3: mantenimiento continuo'),
  intro: L('Beside the main loop, a scheduled scan runs the PR checks over the whole main branch. Findings a PR could not catch become remediation tickets that go through the factory. Design, not part of the pilot.', 'Junto al bucle principal, un escaneo programado ejecuta las comprobaciones de PR sobre toda la rama principal. Los hallazgos que una PR no podía detectar se convierten en tickets de corrección que pasan por la fábrica. Diseño, no forma parte del piloto.'),
  nodes: [
    { id: 'sch', kind: 'op', col: 0, row: 1, label: L('Schedule', 'Programación'), value: 'nightly', note: L('Every night, and when a new rule or advisory arrives.', 'Cada noche y cuando llega una regla o un aviso nuevo.') },
    { id: 'scan', kind: 'verifier', col: 1, row: 1, label: L('Scan main', 'Escanear main'), value: 'same checks', note: L('The PR checks over the whole main branch.', 'Las comprobaciones de PR sobre toda la rama principal.') },
    { id: 'rule', kind: 'data', col: 2, row: 0, label: L('New rule', 'Regla nueva'), value: '0 hits', note: L('A rule added after the code merged.', 'Una regla añadida después del merge.') },
    { id: 'cve', kind: 'data', col: 2, row: 1, label: L('New vulnerability', 'Vulnerabilidad nueva'), value: '1 dependency', note: L('Published after the code merged.', 'Publicada después del merge.') },
    { id: 'drift', kind: 'data', col: 2, row: 2, label: L('Slow drift', 'Deriva lenta'), value: '3 copies', note: L('Duplication and complexity that no single PR shows.', 'Duplicación y complejidad que no muestra ninguna PR sola.') },
    { id: 'tkt', kind: 'data', col: 3, row: 1, label: L('Remediation tickets', 'Tickets de corrección'), value: '2 tickets', note: L('One per finding, tagged maintenance, on the tickets topic.', 'Uno por hallazgo, etiquetado como mantenimiento, en el tema tickets.') },
    { id: 'wr', kind: 'model', col: 4, row: 1, label: L('Writer agent', 'Agente Writer'), value: 'fix + test', note: L('Same gateway, same agent, same audit trail.', 'El mismo gateway, el mismo agente, la misma auditoría.') },
    { id: 'l1', kind: 'verifier', col: 5, row: 1, label: L('Loop 1 checks', 'Comprobaciones del Bucle 1'), value: 'all green', note: L('The remediation PR is held to the same gate.', 'La PR de corrección cumple la misma puerta.') },
    { id: 'hum', kind: 'human', col: 5, row: 2, label: L('Merge', 'Merge'), value: 'low risk', note: L('A person, or auto-approve if the team turned it on.', 'Una persona, o la auto-aprobación si el equipo la activó.') },
  ],
  edges: [
    { from: 'sch', to: 'scan' }, { from: 'scan', to: 'rule' }, { from: 'scan', to: 'cve' }, { from: 'scan', to: 'drift' },
    { from: 'rule', to: 'tkt' }, { from: 'cve', to: 'tkt' }, { from: 'drift', to: 'tkt' }, { from: 'tkt', to: 'wr', label: L('via gateway', 'por el gateway') },
    { from: 'wr', to: 'l1', label: C('PR') }, { from: 'l1', to: 'hum' },
  ],
  steps: [
    { nodes: ['sch'], title: L('On a schedule', 'Programado'), text: L('The codebase changes even when nobody touches it.', 'La base de código cambia aunque nadie la toque.'), calc: ['nightly run · also on a new rule or advisory'] },
    { nodes: ['scan', 'sch'], title: L('Scan the main branch', 'Escanear la rama principal'), text: L('Many of the same checks as on a PR.', 'Muchas de las mismas comprobaciones que en una PR.'), calc: ['static analysis · security · dependencies · AI review', 'scope: whole main branch of payouts-api'] },
    { nodes: ['rule', 'scan'], title: L('Rules added after the merge', 'Reglas añadidas tras el merge'), text: L('Checked on old code too.', 'También se comprueban en código antiguo.'), calc: ['rules added since last scan: 1', 'old code breaking it: 0'] },
    { nodes: ['cve', 'scan'], title: L('Vulnerabilities published after the merge', 'Vulnerabilidades publicadas tras el merge'), text: L("Yesterday's green is today's red.", 'El verde de ayer es el rojo de hoy.'), calc: ['1 dependency: clean at merge, advisory since', 'severity: high'] },
    { nodes: ['drift', 'scan'], title: L('Slow drift', 'Deriva lenta'), text: L('Only a whole-codebase view sees it.', 'Solo una vista de todo el código lo ve.'), calc: ['rounding helper duplicated in 3 files'] },
    { nodes: ['tkt', 'cve', 'drift'], title: L('Remediation tickets', 'Tickets de corrección'), text: L('Findings re-enter the factory; nothing is fixed outside review.', 'Los hallazgos vuelven a la fábrica; nada se corrige sin revisión.'), calc: ['MAINTENANCE_FINDING × 2 → topic tickets', 'tag: maintenance · rule + location'] },
    { nodes: ['wr', 'tkt'], title: L('The Writer agent fixes', 'El Writer corrige'), text: L('Admitted by the gateway like any ticket.', 'Admitido por el gateway como cualquier ticket.'), calc: ['bump the dependency · merge 3 helpers into 1', 'tests green · Reviewer approved'] },
    { nodes: ['l1', 'wr'], title: L('Loop 1 checks the fix', 'El Bucle 1 comprueba la corrección'), text: L('Same gate as every other change.', 'La misma puerta que cualquier otro cambio.'), calc: ['CHECKS_COMPLETED: all green', 'risk: low (no protected path)'] },
    { nodes: ['hum', 'l1'], title: L('Merged', 'Fusionado'), text: L('By a person, or auto-approved if the team opted in.', 'Por una persona o con auto-aprobación si el equipo la activó.'), calc: ['PR_MERGED'] },
  ],
};

const loop4: Pipeline = {
  id: 'loop4', tab: L('Loop 4 · knowledge', 'Bucle 4 · conocimiento'),
  title: L('Loop 4: shared knowledge for every loop', 'Bucle 4: conocimiento compartido para todos los bucles'),
  intro: L('Docs, decisions and lessons from past reviews and outages are proposed, curated by a person, indexed and served read-only to every agent and check. Design, not part of the pilot.', 'Documentación, decisiones y lecciones de revisiones e incidencias pasadas se proponen, las cura una persona, se indexan y se ofrecen en solo lectura a cada agente y comprobación. Diseño, no forma parte del piloto.'),
  nodes: [
    { id: 'docs', kind: 'data', col: 0, row: 0, label: L('Docs + decisions', 'Docs + decisiones'), value: 'wiki · specs', note: L('Product intent, trade-offs and business decisions.', 'Intención de producto, compromisos y decisiones de negocio.') },
    { id: 'revs', kind: 'data', col: 0, row: 1, label: L('Past review findings', 'Hallazgos de revisión'), value: 'TEST-02 × 4', note: L('Recurring findings grouped by policy and path.', 'Hallazgos recurrentes agrupados por política y ruta.') },
    { id: 'outs', kind: 'data', col: 0, row: 2, label: L('Outage notes', 'Notas de incidencias'), value: '1 rollback', note: L('From Loop 2.', 'Del Bucle 2.') },
    { id: 'prop', kind: 'op', col: 1, row: 1, label: L('Propose notes', 'Proponer notas'), value: '2 candidates', note: L('A candidate note per repeated finding or incident.', 'Una nota candidata por hallazgo repetido o incidencia.') },
    { id: 'cur', kind: 'human', col: 2, row: 1, label: L('Curate', 'Curar'), value: '2 approved', note: L('A person approves, edits or drops; each note has an owner and a date.', 'Una persona aprueba, edita o descarta; cada nota tiene responsable y fecha.') },
    { id: 'idx', kind: 'update', col: 3, row: 1, label: L('Knowledge index', 'Índice de conocimiento'), value: 'repo · path · policy', note: L('Keyword and vector search, tagged by repository, path and policy.', 'Búsqueda por texto y vectores, etiquetada por repositorio, ruta y política.') },
    { id: 'tool', kind: 'frozen', col: 4, row: 1, label: C('knowledge.search'), value: 'read-only', note: L('Served through the Tool Gateway; agents never write knowledge.', 'Se ofrece por el Tool Gateway; los agentes nunca escriben conocimiento.') },
    { id: 'wr', kind: 'model', col: 5, row: 0, label: L('Writer agent', 'Agente Writer'), value: '2 notes in plan', note: L('Gets the notes for the files in its plan.', 'Recibe las notas de los archivos de su plan.') },
    { id: 'rv', kind: 'verifier', col: 5, row: 1, label: L('Reviewer + checks', 'Reviewer + comprobaciones'), value: 'same notes', note: L('The Reviewer agent, the PR checks, the scan and the verify agent read the same notes.', 'El Reviewer, las comprobaciones de PR, el escaneo y el agente de verificación leen las mismas notas.') },
    { id: 'met', kind: 'op', col: 5, row: 2, label: L('Review rounds per PR', 'Rondas por PR'), value: 'before vs after', note: L('How to tell whether the loop works.', 'Cómo saber si el bucle funciona.') },
  ],
  edges: [
    { from: 'docs', to: 'prop' }, { from: 'revs', to: 'prop' }, { from: 'outs', to: 'prop' }, { from: 'prop', to: 'cur' }, { from: 'cur', to: 'idx', label: L('approved', 'aprobado') },
    { from: 'idx', to: 'tool' }, { from: 'tool', to: 'wr' }, { from: 'tool', to: 'rv' }, { from: 'rv', to: 'met' },
  ],
  steps: [
    { nodes: ['docs'], title: L('What people know', 'Lo que saben las personas'), text: L('Agents cannot infer the why from the code.', 'Los agentes no pueden deducir el porqué a partir del código.'), calc: ['wiki pages · product specs · decision records'] },
    { nodes: ['revs'], title: L('What reviews keep finding', 'Lo que las revisiones encuentran una y otra vez'), text: L('A repeated finding is a missing note.', 'Un hallazgo repetido es una nota que falta.'), calc: ['TEST-02 (boundary tests) flagged 4 times on fee code'] },
    { nodes: ['outs'], title: L('What broke in production', 'Lo que falló en producción'), text: L('From Loop 2.', 'Del Bucle 2.'), calc: ['ROLLED_BACK !1192: fee calculation, other currency'] },
    { nodes: ['prop', 'docs', 'revs', 'outs'], title: L('Propose notes', 'Proponer notas'), text: L('Proposed automatically, never published automatically.', 'Se proponen solas, nunca se publican solas.'), calc: ['2 candidate notes · paths: Fees/*', 'each with owner + date'] },
    { nodes: ['cur', 'prop'], title: L('A person curates', 'Una persona cura'), text: L('Stale or wrong knowledge does more harm than none.', 'El conocimiento viejo o erróneo hace más daño que no tener ninguno.'), calc: ['2 approved · 0 dropped', 'agents never write knowledge'] },
    { nodes: ['idx', 'cur'], title: L('Index it', 'Indexar'), text: L('Findable by the files an agent is about to touch.', 'Localizable por los archivos que un agente va a tocar.'), calc: ['keyword + vector index', 'tags: repo · path · policy'] },
    { nodes: ['tool', 'idx'], title: L('Serve it read-only', 'Ofrecerlo en solo lectura'), text: L('One tool for every loop.', 'Una herramienta para todos los bucles.'), calc: ['knowledge.search(files in plan) via Tool Gateway'] },
    { nodes: ['wr', 'tool'], title: L('The Writer agent gets it right first', 'El Writer acierta a la primera'), text: L('Known mistakes are avoided before review.', 'Los errores conocidos se evitan antes de la revisión.'), calc: ['plan prompt gets 2 notes for Fees/*', 'writes the boundary and cross-currency tests up front'] },
    { nodes: ['rv', 'tool'], title: L('Reviewers and checks read the same notes', 'Revisores y comprobaciones leen las mismas notas'), text: L('The same mistake should not pass twice.', 'El mismo error no debería pasar dos veces.'), calc: ['Reviewer · PR checks · scan · verify agent'] },
    { nodes: ['met', 'rv'], title: L('Measure it', 'Medirlo'), text: L('Fewer review laps is the expected effect; measure it before claiming it.', 'Menos rondas de revisión es el efecto esperado; hay que medirlo antes de afirmarlo.'), calc: ['metric: review rounds per PR, before vs after', 'no result claimed yet'] },
  ],
};

export const factoryFlows: Pipeline[] = [pilot, loop1, loop2, loop3, loop4];
