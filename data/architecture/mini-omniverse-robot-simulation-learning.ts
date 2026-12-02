import type { Flow } from './types';

export const flow: Flow = {
  nodes: [
    {
      id: 'user', group: 'user', col: 0, row: 0,
      label: { en: 'Browser on a laptop', es: 'Navegador en un portátil' },
      notes: {
        en: ['No NVIDIA GPU and no large install: the whole lab runs in a browser.'],
        es: ['Sin GPU de NVIDIA ni una instalación grande: todo el laboratorio funciona en un navegador.'],
      },
    },
    {
      id: 'viewport', group: 'frontend', col: 1, row: 0, tech: 'Next.js React Three Fiber',
      label: { en: '3D workspace', es: 'Espacio de trabajo 3D' },
      notes: {
        en: [
          'A live WebGL view built from the physics model\'s own geometry, so what you see is what is simulated.',
          'Start, stop, reset, speed from 25% to 400%, jog keys for each of the 7 joints and 9 stage lamps.',
        ],
        es: [
          'Una vista WebGL en directo construida con la propia geometría del modelo físico, así que lo que ves es lo que se simula.',
          'Iniciar, parar, reiniciar, velocidad del 25 % al 400 %, teclas para cada una de las 7 articulaciones y 9 luces de etapa.',
        ],
      },
    },
    {
      id: 'training', group: 'frontend', col: 1, row: 1, tech: 'React',
      label: { en: 'Training screen', es: 'Pantalla de entrenamiento' },
      notes: {
        en: ['A live policy viewer beside reward, success-rate and distance charts; every version is kept.'],
        es: ['Un visor de la política en directo junto a gráficos de recompensa, tasa de éxito y distancia; se guarda cada versión.'],
      },
    },
    {
      id: 'api', group: 'backend', col: 2, row: 0, tech: 'FastAPI',
      label: { en: 'FastAPI', es: 'FastAPI' },
      notes: {
        en: ['Projects, scenes, runs, training jobs and experiment records.'],
        es: ['Proyectos, escenas, ejecuciones, trabajos de entrenamiento y registros de experimentos.'],
      },
    },
    {
      id: 'ws', group: 'backend', col: 2, row: 1, tech: 'WebSocket',
      label: { en: 'WebSocket telemetry', es: 'Telemetría por WebSocket' },
      notes: {
        en: ['About 30 updates per second (design value) of joint angles, tool position, grip and stage.'],
        es: ['Unas 30 actualizaciones por segundo (valor de diseño) de ángulos, posición de la herramienta, agarre y etapa.'],
      },
    },
    {
      id: 'worker', group: 'backend', col: 3, row: 0, tech: 'Python',
      label: { en: 'Worker per simulation', es: 'Proceso por simulación' },
      notes: {
        en: ['Each simulation runs in its own worker process, so the API never waits on physics.'],
        es: ['Cada simulación se ejecuta en su propio proceso, así que la API nunca espera a la física.'],
      },
    },
    {
      id: 'mujoco', group: 'ai', col: 4, row: 0, tech: 'MuJoCo',
      label: { en: 'MuJoCo 3.10 physics', es: 'Física MuJoCo 3.10' },
      notes: {
        en: ['Rigid-body physics with the Franka Panda model from MuJoCo Menagerie.', 'The cube is gripped by friction, not attached.'],
        es: ['Física de sólidos rígidos con el modelo Franka Panda de MuJoCo Menagerie.', 'El cubo se sujeta por fricción, no se engancha.'],
      },
    },
    {
      id: 'ik', group: 'ai', col: 4, row: 1,
      label: { en: 'Inverse kinematics plan', es: 'Plan de cinemática inversa' },
      notes: {
        en: ['Damped least-squares inverse kinematics and a 9-stage pick-and-place plan.', '24 of 24 random positions succeeded at 3 speeds.'],
        es: ['Cinemática inversa por mínimos cuadrados amortiguados y un plan de pick and place en 9 etapas.', '24 de 24 posiciones aleatorias correctas a 3 velocidades.'],
      },
    },
    {
      id: 'cem', group: 'ai', col: 4, row: 2, tech: 'NumPy',
      label: { en: 'Cross-entropy trainer', es: 'Entrenador de entropía cruzada' },
      notes: {
        en: ['Searches a linear reach policy: tries a population, keeps the best, refits.', 'Reach success on 50 unseen targets went from 0% to 52% in 40 generations.'],
        es: ['Busca una política lineal de alcance: prueba una población, se queda con las mejores y vuelve a ajustar.', 'El éxito en 50 objetivos nuevos pasó del 0 % al 52 % en 40 generaciones.'],
      },
    },
    {
      id: 'judge', group: 'backend', col: 5, row: 0,
      label: { en: 'Judge on 5 criteria', es: 'Juez con 5 criterios' },
      notes: {
        en: ['Reached, gripped, carried without dropping, at rest in the target zone, no disallowed collision.'],
        es: ['Alcanzó, sujetó, transportó sin caerse, en reposo en la zona objetivo, sin colisiones no permitidas.'],
      },
    },
    {
      id: 'records', group: 'data', col: 5, row: 1, tech: 'SQLAlchemy SQLite',
      label: { en: 'Experiment records', es: 'Registros de experimentos' },
      notes: {
        en: ['Placement error, path length, time per stage, log and joint traces, exported as JSON or CSV.'],
        es: ['Error de colocación, longitud de la trayectoria, tiempo por etapa, registro y trazas, exportables en JSON o CSV.'],
      },
    },
    {
      id: 'pytest', group: 'infra', tech: 'pytest',
      label: { en: '37 backend tests', es: '37 pruebas del back end' },
      notes: {
        en: ['Planning, grasping, scoring and the failure cases: an unreachable target and a wall in the path.'],
        es: ['Planificación, agarre, puntuación y los casos de fallo: un objetivo inalcanzable y una pared en el camino.'],
      },
    },
    {
      id: 'playwright', group: 'infra', tech: 'Playwright',
      label: { en: 'Scripted browser run', es: 'Recorrido automatizado' },
      notes: {
        en: ['Clicks through the whole app and checks each result.'],
        es: ['Recorre toda la app en el navegador y comprueba cada resultado.'],
      },
    },
  ],
  edges: [
    { from: 'user', to: 'viewport' },
    { from: 'user', to: 'training' },
    { from: 'viewport', to: 'api' },
    { from: 'training', to: 'api' },
    { from: 'api', to: 'worker' },
    { from: 'worker', to: 'mujoco' },
    { from: 'worker', to: 'ik' },
    { from: 'worker', to: 'cem' },
    { from: 'ik', to: 'mujoco' },
    { from: 'mujoco', to: 'judge' },
    { from: 'judge', to: 'records' },
    { from: 'mujoco', to: 'ws', label: { en: 'telemetry', es: 'telemetría' } },
    { from: 'ws', to: 'viewport' },
  ],
};
