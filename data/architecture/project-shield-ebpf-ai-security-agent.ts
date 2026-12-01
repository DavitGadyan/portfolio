import type { Flow } from './types';

/**
 * Project Shield: kernel events flow left to right into detection and the Guardian (top row); the human approval, signing
 * and deployment path runs back to the daemon (second row). Sources: shield.ai docs/architecture.md, security-model.md,
 * shield-development.md and docs/upwork/UPWORK.md.
 */
export const flow: Flow = {
  nodes: [
    {
      id: 'workload', group: 'user', col: 0, row: 0,
      label: { en: 'Protected workloads', es: 'Cargas protegidas' },
      notes: {
        en: ['Services on the host and in containers; Attack Lab services run on internal Docker networks with no egress.', 'Apps that embed shield-sdk enforce application shields themselves (HTTP 403 before the handler runs).'],
        es: ['Servicios en el host y en contenedores; los del Attack Lab funcionan en redes Docker internas sin salida.', 'Las apps con shield-sdk aplican ellas mismas los escudos de aplicación (HTTP 403 antes de llegar al handler).'],
      },
    },
    {
      id: 'admin', group: 'user', col: 0, row: 1,
      label: { en: 'Analyst and admin', es: 'Analista y administrador' },
      notes: {
        en: ['Roles: admin approves, signs and deploys; analyst investigates and runs the lab; observer reads.', 'Approval must come from a person who is not the shield\'s creator.'],
        es: ['Roles: el administrador aprueba, firma y despliega; el analista investiga y usa el laboratorio; el observador solo lee.', 'La aprobación tiene que venir de una persona que no sea la autora del escudo.'],
      },
    },
    {
      id: 'ebpf', group: 'infra', col: 1, row: 0, tech: 'Linux',
      label: { en: 'eBPF in the kernel', es: 'eBPF en el kernel' },
      notes: {
        en: ['24 programs: exec, fork, exit, file open, rename, unlink, connect, set*uid and a native uprobe.', 'Four shield templates (exec, file, priv, net) driven by a policy map; no BTF needed.'],
        es: ['24 programas: exec, fork, exit, apertura, renombrado y borrado de ficheros, connect, set*uid y un uprobe nativo.', 'Cuatro plantillas de escudo (exec, fichero, privilegios, red) gobernadas por un mapa de políticas; sin BTF.'],
      },
    },
    {
      id: 'daemon', group: 'backend', col: 2, row: 0, tech: 'Rust',
      label: { en: 'Rust runtime daemon', es: 'Daemon de runtime en Rust' },
      notes: {
        en: ['Drains the ring buffers, rebuilds process trees and attributes events to containers: about 1,040 events/s, zero dropped.', 'Re-verifies every signed bundle on load, mode change, rollback and restart.'],
        es: ['Vacía los ring buffers, reconstruye árboles de procesos y asigna los eventos a contenedores: unos 1.040 eventos/s sin pérdidas.', 'Vuelve a verificar cada paquete firmado al cargar, cambiar de modo, volver atrás y reiniciar.'],
      },
    },
    {
      id: 'detect', group: 'backend', col: 3, row: 0, tech: 'FastAPI',
      label: { en: 'Detection engine', es: 'Motor de detección' },
      notes: {
        en: ['YAML rules, event sequences and an anomaly baseline; identical events merged.', 'Each alert carries its MITRE technique and supporting events.'],
        es: ['Reglas YAML, secuencias de eventos y una línea base de anomalías; los eventos idénticos se agrupan.', 'Cada alerta lleva su técnica MITRE y los eventos que la respaldan.'],
      },
    },
    {
      id: 'guardian', group: 'ai', col: 4, row: 0, tech: 'Claude LangGraph',
      label: { en: 'Guardian agent', es: 'Agente Guardian' },
      notes: {
        en: ['LangGraph on Claude Sonnet 5.5: reads the alert, process tree, events and source code.', 'Proposes the narrowest shield and replays it: 21 s and $0.058 per investigation on average.'],
        es: ['LangGraph sobre Claude Sonnet 5.5: lee la alerta, el árbol de procesos, los eventos y el código.', 'Propone el escudo más acotado y lo prueba con repetición: 21 s y 0,058 $ por investigación de media.'],
      },
    },
    {
      id: 'console', group: 'frontend', col: 1, row: 1, tech: 'React TypeScript',
      label: { en: 'Security console', es: 'Consola de seguridad' },
      notes: {
        en: ['Live events, processes, alerts, AI reports, the shield lifecycle, the audit log and the Attack Lab.', 'Live stream over WebSocket.'],
        es: ['Eventos en directo, procesos, alertas, informes de IA, el ciclo de vida de los escudos, la auditoría y el Attack Lab.', 'Flujo en directo por WebSocket.'],
      },
    },
    {
      id: 'lifecycle', group: 'backend', col: 3, row: 1,
      label: { en: 'Shield lifecycle', es: 'Ciclo de vida del escudo' },
      notes: {
        en: ['Validate, replay (at least one attack blocked, zero legitimate matches), approve, sign, shadow, enforce.', 'Enforcement of an active shield requires a reviewed shadow report, checked by the server.'],
        es: ['Validar, repetir (al menos un ataque bloqueado y ninguna coincidencia legítima), aprobar, firmar, modo sombra, aplicar.', 'Aplicar un escudo activo exige un informe en modo sombra revisado, y lo comprueba el servidor.'],
      },
    },
    {
      id: 'db', group: 'data', col: 4, row: 1, tech: 'PostgreSQL Redis',
      label: { en: 'PostgreSQL + Redis', es: 'PostgreSQL + Redis' },
      notes: {
        en: ['Events, alerts, shields, simulations, deployments and audit records.', 'Redis carries the live channel when configured.'],
        es: ['Eventos, alertas, escudos, simulaciones, despliegues y registros de auditoría.', 'Redis transporta el canal en directo cuando está configurado.'],
      },
    },
    {
      id: 'docker', group: 'infra', tech: 'Docker Prometheus Grafana',
      label: { en: 'Docker + monitoring', es: 'Docker + monitorización' },
      notes: {
        en: ['Docker Compose stack; the daemon exposes Prometheus metrics, charted in Grafana.'],
        es: ['Stack con Docker Compose; el daemon expone métricas de Prometheus que se grafican en Grafana.'],
      },
    },
    {
      id: 'signing', group: 'security',
      label: { en: 'Ed25519 signing', es: 'Firma Ed25519' },
      notes: {
        en: ['The platform manifest and every shield bundle are signed; the daemon and apps hold public keys only.', 'Expiry and a revocation list are checked on every load.'],
        es: ['El manifiesto de la plataforma y cada paquete de escudo van firmados; el daemon y las apps solo tienen claves públicas.', 'La caducidad y la lista de revocación se comprueban en cada carga.'],
      },
    },
    {
      id: 'audit', group: 'security',
      label: { en: 'Audit chain + TPM', es: 'Auditoría + TPM' },
      notes: {
        en: ['Hash-chained audit log with signed checkpoints every 10 minutes.', 'Deployments can be measured into a TPM 2.0 PCR and quoted (software TPM in development).'],
        es: ['Registro de auditoría encadenado por hash con puntos de control firmados cada 10 minutos.', 'Los despliegues pueden medirse en un PCR de TPM 2.0 y certificarse (TPM por software en desarrollo).'],
      },
    },
  ],
  edges: [
    { from: 'workload', to: 'ebpf', label: { en: 'syscalls', es: 'syscalls' } },
    { from: 'ebpf', to: 'daemon', label: { en: 'ring buffers', es: 'ring buffers' } },
    { from: 'daemon', to: 'detect', label: { en: 'events', es: 'eventos' } },
    { from: 'detect', to: 'guardian', label: { en: 'alert', es: 'alerta' } },
    { from: 'guardian', to: 'lifecycle', label: { en: 'proposed shield', es: 'escudo propuesto' } },
    { from: 'admin', to: 'console', label: { en: 'review', es: 'revisión' } },
    { from: 'console', to: 'lifecycle', label: { en: 'approve, sign', es: 'aprobar, firmar' } },
    { from: 'lifecycle', to: 'daemon', label: { en: 'deploy', es: 'desplegar' } },
    { from: 'lifecycle', to: 'db' },
  ],
};
