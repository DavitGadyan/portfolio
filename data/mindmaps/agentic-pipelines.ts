import { L, C } from './types';
import type { Pipeline } from './pipelines';

/**
 * Step-through architecture diagrams of the agent orchestration patterns (data/mindmaps/agentic.ts), drawn with the same
 * PipelineLab as the training pipelines but with the "arch" labels: data = artefact, model = agent, frozen = lead agent,
 * verifier = verifier / evals, op = orchestration step, loss = gate, update = output. The `calc` lines show what is handed
 * over at each step. Every value is one illustrative run (an invented CSV-export task), not a measurement.
 */

const builderVerifier: Pipeline = {
  id: 'p1', tab: L('1. Builder + verifier', '1. Constructor + verificador'),
  title: L('Builder + verifier: a maker and a fresh-context checker', 'Constructor + verificador: quien hace y quien revisa con contexto nuevo'),
  intro: L('The builder never grades its own work. The verifier sees only the criteria and the result, and its findings go back to the builder until it passes.', 'El constructor nunca califica su propio trabajo. El verificador solo ve los criterios y el resultado, y sus hallazgos vuelven al constructor hasta que aprueba.'),
  nodes: [
    { id: 'spec', kind: 'data', col: 0, row: 0, label: L('Task + criteria', 'Tarea + criterios'), value: '4 criteria', note: L('Written before any work starts: what must be true for the result to pass.', 'Se escriben antes de empezar: qué debe cumplirse para que el resultado apruebe.') },
    { id: 'build', kind: 'model', col: 1, row: 0, label: L('Builder agent', 'Constructor'), value: 'diff, 3 files', note: L('Implements the task. On round 2 it also receives the verifier\'s findings, verbatim.', 'Implementa la tarea. En la ronda 2 recibe además los hallazgos del verificador, literalmente.') },
    { id: 'diff', kind: 'data', col: 2, row: 0, label: L('The change (diff)', 'El cambio (diff)'), value: '+120 −14 lines', note: L('The artefact under review: the diff plus the test output, not the builder\'s explanation.', 'El artefacto que se revisa: el diff y la salida de los tests, no la explicación del constructor.') },
    { id: 'ver', kind: 'verifier', col: 3, row: 0, label: L('Fresh verifier', 'Verificador nuevo'), value: '1 blocking', note: L('A separate agent that starts clean, runs the tests and checks every criterion.', 'Un agente aparte que empieza de cero, ejecuta los tests y comprueba cada criterio.') },
    { id: 'gate', kind: 'loss', col: 4, row: 0, label: L('All criteria met?', '¿Todo cumplido?'), value: 'R1 fail, R2 pass', note: L('Pass ships; fail sends the findings back, up to a round limit.', 'Si aprueba se publica; si no, los hallazgos vuelven, hasta un límite de rondas.') },
    { id: 'out', kind: 'update', col: 4, row: 1, label: L('Merge', 'Fusionar'), value: 'shipped', note: L('Only work the verifier passed gets merged.', 'Solo se fusiona el trabajo que el verificador aprobó.') },
  ],
  edges: [
    { from: 'spec', to: 'build' }, { from: 'build', to: 'diff' }, { from: 'diff', to: 'ver' },
    { from: 'ver', to: 'gate' }, { from: 'gate', to: 'out', label: L('pass', 'aprueba') },
    { from: 'gate', to: 'build', label: L('findings, verbatim', 'hallazgos, literales') },
  ],
  steps: [
    { nodes: ['spec'], title: L('Write the task and the criteria', 'Escribe la tarea y los criterios'), text: L('The criteria are the verifier\'s contract, so they come first.', 'Los criterios son el contrato del verificador, así que van primero.'), calc: ['task: "Add CSV export to the reports page"', 'C1 tests pass · C2 ISO 8601 dates · C3 ≤ 50,000 rows · C4 no new lint errors'] },
    { nodes: ['build', 'spec'], title: L('The builder implements', 'El constructor implementa'), text: L('It gets the task and the criteria word for word.', 'Recibe la tarea y los criterios palabra por palabra.'), calc: ['builder ← task + C1..C4 (verbatim)', 'builder → diff (3 files) + test run'] },
    { nodes: ['diff', 'build'], title: L('Hand over evidence, not reasoning', 'Entrega evidencias, no razonamientos'), text: L('The verifier gets the diff and the test output; the builder\'s chat stays behind.', 'El verificador recibe el diff y la salida de los tests; la conversación del constructor se queda atrás.'), calc: ['handoff = { criteria: C1..C4, diff, test_log }', 'not included: builder conversation'] },
    { nodes: ['ver', 'diff'], title: L('A fresh verifier checks each criterion', 'Un verificador nuevo comprueba cada criterio'), text: L('It re-runs the tests itself and reads the diff against C1 to C4.', 'Vuelve a ejecutar los tests y lee el diff contra C1 a C4.'), calc: ['C1 pass · C2 FAIL · C3 pass · C4 pass', 'finding: blocking, api/export.ts:41, "dates use locale format, not ISO 8601"'] },
    { nodes: ['gate', 'ver', 'build'], title: L('Round 1 fails: findings go back', 'La ronda 1 falla: los hallazgos vuelven'), text: L('The builder gets the finding verbatim and fixes it; a new verifier instance checks again.', 'El constructor recibe el hallazgo literal y lo arregla; una nueva instancia del verificador vuelve a comprobar.'), calc: ['round 1: FAIL (C2) → builder.fix(finding)', 'round 2: C1..C4 pass → PASS', 'limit: 3 rounds, then a person'] },
    { nodes: ['out', 'gate'], title: L('Ship what passed', 'Publica lo que aprobó'), text: L('Two agents, two rounds: four agent runs for a checked change.', 'Dos agentes, dos rondas: cuatro ejecuciones de agente para un cambio comprobado.'), calc: ['agent runs = 2 per round × 2 rounds = 4'] },
  ],
};

const lanes: Pipeline = {
  id: 'p2', tab: L('2. Lanes', '2. Carriles'),
  title: L('Split into lanes: a contract, disjoint owners, one integration check', 'Dividir en carriles: un contrato, propietarios disjuntos, una comprobación de integración'),
  intro: L('The lead fixes the shared contract, each lane owns its own files and runs in parallel, and a fresh verifier tests the merged whole.', 'El líder fija el contrato común, cada carril posee sus archivos y se ejecuta en paralelo, y un verificador nuevo prueba el conjunto fusionado.'),
  nodes: [
    { id: 'task', kind: 'data', col: 0, row: 1, label: L('Task', 'Tarea'), value: 'CSV export', note: L('A feature that splits cleanly into backend, frontend and tests.', 'Una funcionalidad que se divide limpiamente en backend, frontend y tests.') },
    { id: 'lead', kind: 'frozen', col: 1, row: 1, label: L('Lead + contract', 'Líder + contrato'), value: '3 lanes', note: L('Defines the interface every lane codes against and which files each lane owns.', 'Define la interfaz contra la que programa cada carril y qué archivos posee cada uno.') },
    { id: 'a', kind: 'model', col: 2, row: 0, label: L('Lane A: API', 'Carril A: API'), value: 'owns api/**', note: L('Builds the export endpoint against the contract.', 'Construye el endpoint de exportación según el contrato.') },
    { id: 'b', kind: 'model', col: 2, row: 1, label: L('Lane B: UI', 'Carril B: UI'), value: 'owns ui/**', note: L('Builds the button and the download flow against the same contract.', 'Construye el botón y la descarga según el mismo contrato.') },
    { id: 'c', kind: 'model', col: 2, row: 2, label: L('Lane C: tests', 'Carril C: tests'), value: 'owns tests/**', note: L('Writes the end-to-end and unit tests from the spec, not from the other lanes\' code.', 'Escribe los tests unitarios y de extremo a extremo a partir de la especificación, no del código de los otros carriles.') },
    { id: 'merge', kind: 'op', col: 3, row: 1, label: L('Merge lanes', 'Fusionar carriles'), value: '0 conflicts', note: L('Disjoint ownership means no file was edited twice.', 'La propiedad disjunta significa que ningún archivo se editó dos veces.') },
    { id: 'ver', kind: 'verifier', col: 4, row: 1, label: L('Integration check', 'Integración'), value: 'e2e 12/12', note: L('A fresh verifier runs the full test suite on the merged result.', 'Un verificador nuevo ejecuta toda la batería de tests sobre el resultado fusionado.') },
    { id: 'out', kind: 'update', col: 5, row: 1, label: L('Ship', 'Publicar'), value: 'shipped', note: L('One change, built in roughly the time of the slowest lane.', 'Un cambio, construido en más o menos el tiempo del carril más lento.') },
  ],
  edges: [
    { from: 'task', to: 'lead' }, { from: 'lead', to: 'a' }, { from: 'lead', to: 'b' }, { from: 'lead', to: 'c' },
    { from: 'a', to: 'merge' }, { from: 'b', to: 'merge' }, { from: 'c', to: 'merge' }, { from: 'merge', to: 'ver' }, { from: 'ver', to: 'out', label: L('pass', 'aprueba') },
  ],
  steps: [
    { nodes: ['task'], title: L('Check the parts are independent', 'Comprueba que las partes son independientes'), text: L('If two parts would edit the same file, they are one lane.', 'Si dos partes editarían el mismo archivo, son un solo carril.'), calc: ['parts: api · ui · tests', 'shared files: none (types live in the contract)'] },
    { nodes: ['lead', 'task'], title: L('Fix the contract and the owners', 'Fija el contrato y los propietarios'), text: L('Decisions that lanes would otherwise make differently are made once here.', 'Aquí se toman una vez las decisiones que los carriles tomarían de forma distinta.'), calc: ['contract: GET /api/reports/:id/export.csv → text/csv; dates ISO 8601', 'owners: A = api/**, B = ui/**, C = tests/**'] },
    { nodes: ['a', 'b', 'c', 'lead'], title: L('Lanes run in parallel', 'Los carriles se ejecutan en paralelo'), text: L('Each lane gets the original task verbatim, the contract and its own file scope.', 'Cada carril recibe la tarea original literal, el contrato y su propio ámbito de archivos.'), calc: ['lane_i ← task (verbatim) + contract + owns(glob_i)', 'wall time ≈ max(lane times), not the sum'] },
    { nodes: ['merge', 'a', 'b', 'c'], title: L('Merge', 'Fusiona'), text: L('Disjoint ownership makes the merge mechanical.', 'La propiedad disjunta hace que la fusión sea mecánica.'), calc: ['files touched: A 2 · B 3 · C 2 · overlap 0', 'merge conflicts = 0'] },
    { nodes: ['ver', 'merge'], title: L('Integration check with a fresh verifier', 'Comprobación de integración con un verificador nuevo'), text: L('Every lane passed alone; only this step proves the whole works.', 'Cada carril aprobó por separado; solo este paso demuestra que el conjunto funciona.'), calc: ['npm test && npm run test:e2e', 'e2e 12/12 pass'] },
    { nodes: ['out', 'ver'], title: L('Ship', 'Publica'), text: L('The coordination cost is the lead, the merge and one extra check.', 'El coste de coordinación es el líder, la fusión y una comprobación extra.'), calc: ['agent runs = 1 lead + 3 lanes + 1 verifier = 5'] },
  ],
};

const bestOfN: Pipeline = {
  id: 'p3', tab: L('3. Best of N', '3. Mejor de N'),
  title: L('Best of N: independent attempts, automated evals pick the winner', 'Mejor de N: intentos independientes, las evaluaciones eligen el ganador'),
  intro: L('Three attempts are drawn here; the tests, not a model\'s opinion, decide which one ships.', 'Aquí se dibujan tres intentos; los tests, no la opinión de un modelo, deciden cuál se publica.'),
  nodes: [
    { id: 'task', kind: 'data', col: 0, row: 1, label: L('Task + tests', 'Tarea + tests'), value: '5 tests', note: L('The attempts see the task, not the hidden tests used to score them.', 'Los intentos ven la tarea, no los tests ocultos con los que se les puntúa.') },
    { id: 'a1', kind: 'model', col: 1, row: 0, label: L('Attempt 1', 'Intento 1'), value: 'temperature 0.2', note: L('Same task, low temperature.', 'Misma tarea, temperatura baja.') },
    { id: 'a2', kind: 'model', col: 1, row: 1, label: L('Attempt 2', 'Intento 2'), value: 'temperature 0.8', note: L('Same task, higher temperature for a different approach.', 'Misma tarea, temperatura más alta para otro enfoque.') },
    { id: 'a3', kind: 'model', col: 1, row: 2, label: L('Attempt 3', 'Intento 3'), value: 'another model', note: L('A different model family adds the most diversity.', 'Otra familia de modelos aporta la mayor diversidad.') },
    { id: 'eval', kind: 'verifier', col: 2, row: 1, label: L('Automated evals', 'Tests automáticos'), value: '3/5 · 5/5 · 4/5', note: L('Runs the hidden tests on every attempt: a program decides, not a judge.', 'Ejecuta los tests ocultos en cada intento: decide un programa, no un juez.') },
    { id: 'pick', kind: 'op', col: 3, row: 1, label: L('Pick the best', 'Elegir el mejor'), value: 'attempt 2', note: L('Highest score; ties go to the smallest diff.', 'Mayor puntuación; los empates, al diff más pequeño.') },
    { id: 'out', kind: 'update', col: 4, row: 1, label: L('Ship', 'Publicar'), value: 'shipped', note: L('The winning attempt; the others are discarded.', 'El intento ganador; los demás se descartan.') },
  ],
  edges: [
    { from: 'task', to: 'a1' }, { from: 'task', to: 'a2' }, { from: 'task', to: 'a3' },
    { from: 'a1', to: 'eval' }, { from: 'a2', to: 'eval' }, { from: 'a3', to: 'eval' },
    { from: 'eval', to: 'pick' }, { from: 'pick', to: 'out' },
  ],
  steps: [
    { nodes: ['task'], title: L('A task a program can grade', 'Una tarea que un programa puede calificar'), text: L('Without deterministic tests this pattern has nothing to select with.', 'Sin tests deterministas este patrón no tiene con qué seleccionar.'), calc: ['task: "parse the bank CSV into transactions"', 'hidden tests: 5 (dates, decimals, quotes, empty rows, encoding)'] },
    { nodes: ['a1', 'a2', 'a3', 'task'], title: L('N independent attempts in parallel', 'N intentos independientes en paralelo'), text: L('Diversity is what you pay for: vary temperature, approach or model.', 'Se paga por la diversidad: se varía temperatura, enfoque o modelo.'), calc: ['N = 3, run in parallel', 'cost ≈ 3× one attempt; wall time ≈ 1 attempt'] },
    { nodes: ['eval', 'a1', 'a2', 'a3'], title: L('Score every attempt', 'Puntúa cada intento'), text: L('The same hidden tests run on each attempt.', 'Los mismos tests ocultos se ejecutan en cada intento.'), calc: ['attempt 1: 3/5 (fails quotes, encoding)', 'attempt 2: 5/5', 'attempt 3: 4/5 (fails empty rows)'] },
    { nodes: ['pick', 'eval'], title: L('Apply the selection rule', 'Aplica la regla de selección'), text: L('Highest score wins; a cheap objective tie-break keeps it reproducible.', 'Gana la mayor puntuación; un desempate barato y objetivo lo hace reproducible.'), calc: ['best = argmax(score), tie-break = smallest diff', 'best = attempt 2 (5/5)'] },
    { nodes: ['out', 'pick'], title: L('Ship the winner', 'Publica el ganador'), text: L('If no attempt passes everything, raise N or hand the best one to a builder + verifier loop.', 'Si ningún intento pasa todo, se sube N o el mejor pasa a un bucle de constructor + verificador.'), calc: ['agent runs = N = 3 (+ 3 test runs)'] },
  ],
};

const council: Pipeline = {
  id: 'p4', tab: L('4. Council', '4. Consejo'),
  title: L('Council of models: propose, blind vote, merge', 'Consejo de modelos: proponer, votar a ciegas, fusionar'),
  intro: L('For open-ended work with no test: different models propose, vote on anonymised proposals, and the winner is merged with the best of the rest.', 'Para trabajo abierto sin test: distintos modelos proponen, votan sobre propuestas anónimas y la ganadora se fusiona con lo mejor del resto.'),
  nodes: [
    { id: 'q', kind: 'data', col: 0, row: 1, label: L('Open-ended brief', 'Encargo abierto'), value: 'design brief', note: L('A question with no deterministic answer, such as an architecture choice.', 'Una pregunta sin respuesta determinista, como una decisión de arquitectura.') },
    { id: 'm1', kind: 'model', col: 1, row: 0, label: L('Model A proposes', 'Modelo A propone'), value: 'queue + workers', note: L('Answers alone, without seeing the others.', 'Responde solo, sin ver a los demás.') },
    { id: 'm2', kind: 'model', col: 1, row: 1, label: L('Model B proposes', 'Modelo B propone'), value: 'streaming export', note: L('A different vendor or family, so different blind spots.', 'Otro proveedor o familia, con otros puntos ciegos.') },
    { id: 'm3', kind: 'model', col: 1, row: 2, label: L('Model C proposes', 'Modelo C propone'), value: 'nightly batch', note: L('A third independent proposal.', 'Una tercera propuesta independiente.') },
    { id: 'anon', kind: 'op', col: 2, row: 1, label: L('Hide + shuffle', 'Ocultar + barajar'), value: 'P1 P2 P3', note: L('Strips the author and shuffles the order, against self-preference and position bias.', 'Quita el autor y baraja el orden, contra la autopreferencia y el sesgo de posición.') },
    { id: 'vote', kind: 'verifier', col: 3, row: 1, label: L('Blind vote', 'Voto a ciegas'), value: 'P3 wins, 2 of 3', note: L('Each member ranks the anonymous proposals against the brief.', 'Cada miembro ordena las propuestas anónimas según el encargo.') },
    { id: 'merge', kind: 'frozen', col: 4, row: 1, label: L('Synthesiser', 'Sintetizador'), value: 'A + part of B', note: L('Keeps the winner as the base and folds in the strongest points of the others.', 'Toma la ganadora como base e incorpora los puntos fuertes de las demás.') },
    { id: 'out', kind: 'update', col: 5, row: 1, label: L('Design document', 'Diseño final'), value: 'design.md', note: L('The output the build stage follows.', 'La salida que sigue la etapa de construcción.') },
  ],
  edges: [
    { from: 'q', to: 'm1' }, { from: 'q', to: 'm2' }, { from: 'q', to: 'm3' },
    { from: 'm1', to: 'anon' }, { from: 'm2', to: 'anon' }, { from: 'm3', to: 'anon' },
    { from: 'anon', to: 'vote' }, { from: 'vote', to: 'merge' }, { from: 'merge', to: 'out' },
  ],
  steps: [
    { nodes: ['q'], title: L('An open-ended brief', 'Un encargo abierto'), text: L('No test can say which design is right, so judgement has to.', 'Ningún test puede decir qué diseño es el correcto, así que decide el juicio.'), calc: ['brief: "Design CSV export for reports of up to 2 million rows"'] },
    { nodes: ['m1', 'm2', 'm3', 'q'], title: L('Independent proposals', 'Propuestas independientes'), text: L('Same brief, verbatim, to every member; nobody sees the others.', 'El mismo encargo, literal, a cada miembro; nadie ve a los demás.'), calc: ['A: job queue + workers, file in object storage', 'B: stream rows straight to the response', 'C: nightly batch export'] },
    { nodes: ['anon', 'm1', 'm2', 'm3'], title: L('Anonymise and shuffle', 'Anonimiza y baraja'), text: L('Judges favour their own text and the first option; the ballot hides both.', 'Los jueces favorecen su propio texto y la primera opción; la papeleta oculta ambas cosas.'), calc: ['ballot = shuffle([B, C, A]) → P1, P2, P3', 'author names removed'] },
    { nodes: ['vote', 'anon'], title: L('Blind vote', 'Voto a ciegas'), text: L('Each member ranks the proposals against the brief.', 'Cada miembro ordena las propuestas según el encargo.'), calc: ['votes: A → P3, B → P3, C → P1', 'winner: P3 (= proposal A), 2 of 3'] },
    { nodes: ['merge', 'vote'], title: L('Merge the winner with the best parts', 'Fusiona la ganadora con lo mejor'), text: L('The synthesiser keeps the winning design and adds what the others did better.', 'El sintetizador mantiene el diseño ganador y añade lo que los demás hicieron mejor.'), calc: ['design = A (queue + workers)', '+ B: stream small reports directly (< 50,000 rows)'] },
    { nodes: ['out', 'merge'], title: L('One design document', 'Un documento de diseño'), text: L('For a high-stakes decision a person reads it before the build starts.', 'En una decisión crítica, una persona lo lee antes de empezar a construir.'), calc: ['agent runs = 3 proposals + 3 votes + 1 merge = 7'] },
  ],
};

const reviewers: Pipeline = {
  id: 'p5', tab: L('5. Reviewers', '5. Revisores'),
  title: L('Team of specialist reviewers: distinct roles, fresh each round', 'Equipo de revisores especialistas: roles distintos, nuevos en cada ronda'),
  intro: L('Four reviewers read a large change in parallel, each through one lens. Blocking findings go back to the builder and the fixed change goes through fresh reviewers again.', 'Cuatro revisores leen en paralelo un cambio grande, cada uno con una perspectiva. Los hallazgos bloqueantes vuelven al constructor y el cambio arreglado pasa de nuevo por revisores nuevos.'),
  nodes: [
    { id: 'diff', kind: 'data', col: 0, row: 1.5, label: L('Large change', 'Cambio grande'), value: '14 files', note: L('Large enough to answer yes to "Large change?".', 'Lo bastante grande para responder sí a "¿Cambio grande?".') },
    { id: 'sec', kind: 'verifier', col: 1, row: 0, label: L('Security', 'Seguridad'), value: '1 blocking', note: L('Injection, secrets, authorisation, data exposure.', 'Inyección, secretos, autorización, exposición de datos.') },
    { id: 'cor', kind: 'verifier', col: 1, row: 1, label: L('Correctness', 'Corrección'), value: '0 blocking', note: L('The spec, edge cases, error handling.', 'La especificación, casos límite, gestión de errores.') },
    { id: 'perf', kind: 'verifier', col: 1, row: 2, label: L('Performance', 'Rendimiento'), value: '1 blocking', note: L('Queries, loops, memory, payload size.', 'Consultas, bucles, memoria, tamaño de las respuestas.') },
    { id: 'tst', kind: 'verifier', col: 1, row: 3, label: L('Tests', 'Tests'), value: '2 suggestions', note: L('Coverage of the new behaviour, test quality, maintainability.', 'Cobertura del comportamiento nuevo, calidad de los tests, mantenibilidad.') },
    { id: 'tri', kind: 'op', col: 2, row: 1.5, label: L('Collect + triage', 'Clasificar'), value: '2 blocking', note: L('Merges duplicate findings and sorts them by severity.', 'Une hallazgos duplicados y los ordena por gravedad.') },
    { id: 'gate', kind: 'loss', col: 3, row: 1.5, label: L('Any blocking?', '¿Algo bloqueante?'), value: 'R1 yes, R2 no', note: L('Only blocking findings stop the ship; suggestions are logged.', 'Solo los hallazgos bloqueantes detienen la publicación; las sugerencias se anotan.') },
    { id: 'fix', kind: 'model', col: 3, row: 2.5, label: L('Builder fixes', 'Arreglos'), value: '2 fixes', note: L('Gets the blocking findings verbatim and changes the code.', 'Recibe los hallazgos bloqueantes literalmente y cambia el código.') },
    { id: 'out', kind: 'update', col: 4, row: 1.5, label: L('Ship', 'Publicar'), value: 'all approve', note: L('Ships when no reviewer has a blocking finding left.', 'Se publica cuando ningún revisor tiene un hallazgo bloqueante pendiente.') },
  ],
  edges: [
    { from: 'diff', to: 'sec' }, { from: 'diff', to: 'cor' }, { from: 'diff', to: 'perf' }, { from: 'diff', to: 'tst' },
    { from: 'sec', to: 'tri' }, { from: 'cor', to: 'tri' }, { from: 'perf', to: 'tri' }, { from: 'tst', to: 'tri' },
    { from: 'tri', to: 'gate' }, { from: 'gate', to: 'out', label: L('no', 'no') }, { from: 'gate', to: 'fix', label: L('yes', 'sí') },
    { from: 'fix', to: 'diff', label: L('re-run fresh reviewers', 'repetir con revisores nuevos') },
  ],
  steps: [
    { nodes: ['diff'], title: L('A large change arrives', 'Llega un cambio grande'), text: L('Every reviewer gets the same diff, spec and test output.', 'Cada revisor recibe el mismo diff, especificación y salida de tests.'), calc: ['change: 14 files, new export endpoint + background job', 'handoff = { spec (verbatim), diff, test_log }'] },
    { nodes: ['sec', 'cor', 'perf', 'tst', 'diff'], title: L('Four lenses in parallel', 'Cuatro perspectivas en paralelo'), text: L('Distinct checklists, so they do not all find the same thing.', 'Listas distintas, para que no encuentren todos lo mismo.'), calc: ['security:    blocking: report id not checked against the user\'s tenant', 'correctness: none', 'performance: blocking: whole report loaded into memory', 'tests:       2 suggestions'] },
    { nodes: ['tri', 'sec', 'cor', 'perf', 'tst'], title: L('Collect and triage', 'Reúne y clasifica'), text: L('Duplicates merged, findings sorted by severity.', 'Duplicados unidos, hallazgos ordenados por gravedad.'), calc: ['blocking = 2 · suggestions = 2'] },
    { nodes: ['gate', 'tri'], title: L('Blocking findings hold the ship', 'Los bloqueantes retienen la publicación'), text: L('Suggestions are logged but do not restart the loop.', 'Las sugerencias se anotan pero no reinician el bucle.'), calc: ['round 1: blocking > 0 → fix'] },
    { nodes: ['fix', 'gate', 'diff'], title: L('Fix, then fresh reviewers', 'Arregla y revisores nuevos'), text: L('New reviewer instances read the fixed change from scratch, so they also catch what the fix broke.', 'Instancias nuevas de los revisores leen el cambio arreglado desde cero, así también detectan lo que rompió el arreglo.'), calc: ['builder ← 2 blocking findings (verbatim)', 'round 2: 4 fresh reviewers → blocking = 0'] },
    { nodes: ['out', 'gate'], title: L('Ship when all approve', 'Publica cuando todos aprueban'), text: L('Two rounds of four reviewers plus one fix.', 'Dos rondas de cuatro revisores más un arreglo.'), calc: ['agent runs = 4 + 1 fix + 4 = 9'] },
  ],
};

const verbatim: Pipeline = {
  id: 'p6', tab: L('6. Verbatim', '6. Literal'),
  title: L('Pass instructions verbatim: the same request, two handoffs', 'Pasar instrucciones literalmente: la misma petición, dos traspasos'),
  intro: L('The top row forwards the user\'s words unchanged; the bottom row hands over the lead\'s summary. Same worker, same skill, different result.', 'La fila de arriba reenvía las palabras del usuario sin cambios; la de abajo entrega el resumen del líder. Mismo trabajador, misma capacidad, distinto resultado.'),
  nodes: [
    { id: 'user', kind: 'human', col: 0, row: 0.5, label: L('User request', 'Petición original'), value: '4 constraints', note: L('The exact words, with every constraint the user cares about.', 'Las palabras exactas, con cada restricción que importa al usuario.') },
    { id: 'lead', kind: 'frozen', col: 1, row: 0.5, label: L('Lead agent', 'Agente líder'), value: '2 handoffs', note: L('Routes the work. Its only job here is not to lose anything.', 'Reparte el trabajo. Aquí su único trabajo es no perder nada.') },
    { id: 'vb', kind: 'data', col: 2, row: 0, label: L('Verbatim + lane', 'Literal + carril'), value: '4 of 4 kept', note: L('The original text, plus the lane-specific instruction appended.', 'El texto original, más la instrucción propia del carril añadida.') },
    { id: 'pa', kind: 'op', col: 2, row: 1, label: L('Lead\'s paraphrase', 'Paráfrasis'), value: '1 of 4 kept', note: L('A one-line summary: shorter, and missing three constraints.', 'Un resumen de una línea: más corto, y sin tres restricciones.') },
    { id: 'w1', kind: 'model', col: 3, row: 0, label: L('Worker', 'Trabajador'), value: 'builds to spec', note: L('Sees every constraint, so it can meet every constraint.', 'Ve cada restricción, así que puede cumplirlas todas.') },
    { id: 'w2', kind: 'model', col: 3, row: 1, label: L('Worker', 'Trabajador'), value: 'builds to summary', note: L('Builds the summary correctly, which is the wrong thing.', 'Construye bien el resumen, que es lo equivocado.') },
    { id: 'ok', kind: 'update', col: 4, row: 0, label: L('Meets the request', 'Cumple todo'), value: 'verifier: pass', note: L('A verifier holding the original request passes it.', 'Un verificador con la petición original lo aprueba.') },
    { id: 'bad', kind: 'loss', col: 4, row: 1, label: L('Misses 3 of 4', 'Falla 3 de 4'), value: 'verifier: fail', note: L('Caught only because the verifier also got the original words.', 'Se detecta solo porque el verificador también recibió las palabras originales.') },
  ],
  edges: [
    { from: 'user', to: 'lead' }, { from: 'lead', to: 'vb' }, { from: 'lead', to: 'pa' },
    { from: 'vb', to: 'w1' }, { from: 'pa', to: 'w2' }, { from: 'w1', to: 'ok' }, { from: 'w2', to: 'bad' },
  ],
  steps: [
    { nodes: ['user'], title: L('The user\'s exact words', 'Las palabras exactas del usuario'), text: L('Every phrase is a requirement someone will check.', 'Cada frase es un requisito que alguien comprobará.'), calc: ['"Export the report as CSV, UTF-8 with BOM so Excel opens it,', ' ISO 8601 dates, at most 50,000 rows per file."'] },
    { nodes: ['lead', 'user'], title: L('The lead routes the work', 'El líder reparte el trabajo'), text: L('Two ways to hand it over.', 'Dos formas de entregarlo.'), calc: ['option 1: forward verbatim + add the lane', 'option 2: rewrite as a summary'] },
    { nodes: ['pa', 'lead'], title: L('The paraphrase drops constraints', 'La paráfrasis pierde restricciones'), text: L('The lead kept what seemed important to it.', 'El líder se quedó con lo que le pareció importante.'), calc: ['"Add a CSV export to reports."', 'kept: CSV · lost: BOM, ISO dates, 50,000-row limit'] },
    { nodes: ['vb', 'lead'], title: L('The verbatim handoff keeps them', 'El traspaso literal las conserva'), text: L('Original text first, lane instruction after it.', 'Primero el texto original, después la instrucción del carril.'), calc: ['<original_request> …exact words… </original_request>', '<your_lane> Own api/** only. Contract: specs/contract.ts </your_lane>'] },
    { nodes: ['w2', 'bad', 'pa'], title: L('Built right, but the wrong thing', 'Bien construido, pero lo equivocado'), text: L('The worker did exactly what it was told.', 'El trabajador hizo exactamente lo que se le dijo.'), calc: ['output: plain UTF-8, locale dates, no row limit', 'verifier (original request): FAIL, 3 of 4 constraints missed'] },
    { nodes: ['w1', 'ok', 'vb'], title: L('Same worker, verbatim input', 'Mismo trabajador, entrada literal'), text: L('The only difference is the handoff.', 'La única diferencia es el traspaso.'), calc: ['output: UTF-8 + BOM, ISO 8601 dates, split at 50,000 rows', 'verifier: PASS, 4 of 4', 'extra cost: a longer prompt, 0 extra agent runs'] },
  ],
};

const superTeam: Pipeline = {
  id: 'p7', tab: L('7. Super team', '7. Super equipo'),
  title: L('Super team: design, build + check, specialist review, ship', 'Super equipo: diseño, construir + comprobar, revisión especialista, publicar'),
  intro: L('The other patterns as stages under one lead with verbatim handoffs. Blocking review findings go back to the build stage, and fresh reviewers run again.', 'Los demás patrones como etapas bajo un líder con traspasos literales. Los hallazgos bloqueantes de la revisión vuelven a la etapa de construcción y revisores nuevos repasan.'),
  nodes: [
    { id: 'lead', kind: 'frozen', col: 0, row: 0, label: L('Super team lead', 'Líder del equipo'), value: 'verbatim handoffs', note: L('Holds the original request and starts each stage with it, word for word.', 'Guarda la petición original y arranca cada etapa con ella, palabra por palabra.') },
    { id: 'design', kind: 'op', col: 1, row: 0, label: L('1. Design', '1. Diseño'), value: 'propose · vote', note: L('Council of models: propose, blind vote, merge.', 'Consejo de modelos: proponer, votar a ciegas, fusionar.') },
    { id: 'build', kind: 'model', col: 2, row: 0, label: L('2. Build + check', '2. Construcción'), value: 'disjoint files', note: L('Lanes + verifier: disjoint files and a fresh check.', 'Carriles + verificador: archivos disjuntos y una comprobación nueva.') },
    { id: 'review', kind: 'verifier', col: 3, row: 0, label: L('3. Review', '3. Revisión'), value: '3 to 4 roles', note: L('Team of reviewers with 3 to 4 distinct roles.', 'Equipo de revisores con 3 a 4 roles distintos.') },
    { id: 'gate', kind: 'loss', col: 4, row: 0, label: L('All approve?', '¿Todos aprueban?'), value: 'R1 no, R2 yes', note: L('One blocking finding from any reviewer holds the ship.', 'Un hallazgo bloqueante de cualquier revisor retiene la publicación.') },
    { id: 'ship', kind: 'update', col: 5, row: 0, label: L('Ship', 'Publicar'), value: 'all approve', note: L('Merged and deployed.', 'Fusionado y desplegado.') },
  ],
  edges: [
    { from: 'lead', to: 'design' }, { from: 'design', to: 'build' }, { from: 'build', to: 'review', label: C('diff') },
    { from: 'review', to: 'gate' }, { from: 'gate', to: 'ship', label: L('yes', 'sí') },
    { from: 'gate', to: 'build', label: L('fix blocking findings, re-run fresh reviewers', 'arreglar bloqueantes, repetir con revisores nuevos') },
  ],
  steps: [
    { nodes: ['lead'], title: L('The lead holds the request', 'El líder guarda la petición'), text: L('It keeps only summaries and file paths from the stages, so its context stays small.', 'De las etapas solo guarda resúmenes y rutas de archivo, así su contexto sigue pequeño.'), calc: ['request (verbatim) → every stage', 'results ← files + 3-line summaries'] },
    { nodes: ['design', 'lead'], title: L('Stage 1: design by council', 'Etapa 1: diseño por consejo'), text: L('Different models propose, vote blind and the winner is merged.', 'Distintos modelos proponen, votan a ciegas y se fusiona la ganadora.'), calc: ['3 proposals → blind vote → merge → design.md + contract'] },
    { nodes: ['build', 'design'], title: L('Stage 2: build in lanes, check each one', 'Etapa 2: construir en carriles y comprobar cada uno'), text: L('Disjoint files, a fresh-context verifier per lane and an integration check.', 'Archivos disjuntos, un verificador con contexto nuevo por carril y una comprobación de integración.'), calc: ['lanes: api · ui · tests (disjoint files)', 'each lane → fresh verifier; merged → integration check'] },
    { nodes: ['review', 'build'], title: L('Stage 3: specialist review', 'Etapa 3: revisión especialista'), text: L('Three or four distinct roles read the merged change in parallel.', 'Tres o cuatro roles distintos leen en paralelo el cambio fusionado.'), calc: ['security · correctness · performance · tests', 'round 1: 1 blocking finding'] },
    { nodes: ['gate', 'review', 'build'], title: L('Fix blocking findings, re-run fresh reviewers', 'Arregla los bloqueantes, repite con revisores nuevos'), text: L('Back to stage 2 for the fix; new reviewer instances check the result.', 'Vuelta a la etapa 2 para el arreglo; instancias nuevas de los revisores comprueban el resultado.'), calc: ['finding (verbatim) → owning lane → fix → verifier', 'round 2: 4 fresh reviewers → 0 blocking'] },
    { nodes: ['ship', 'gate'], title: L('Ship when all approve', 'Publica cuando todos aprueban'), text: L('The most expensive pattern; reserve it for large, high-stakes changes.', 'El patrón más caro; se reserva para cambios grandes y críticos.'), calc: ['agent runs ≈ 7 (council) + 7 (3 lanes, 3 verifiers, 1 check) + 4 + 1 fix + 1 re-check + 4 = 24'] },
  ],
};

export const agenticPipelines: Pipeline[] = [builderVerifier, lanes, bestOfN, council, reviewers, verbatim, superTeam];
