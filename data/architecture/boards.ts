import type { Localized } from '@/lib/content/types';

/**
 * Projects whose "Architecture design" is a full architecture-design board (official cloud icons, click popovers, tiles that
 * open) instead of the flow diagram. Source: content/boards/<slug>.<locale>.arch.js; built by `npm run boards` into
 * public/boards/<slug>/<locale>/index.html (shown in an iframe) and <locale>.webp (the picture shown without JavaScript).
 * `img` is the fallback picture's size in pixels; `alt` describes the board for screen readers and the no-JS picture.
 */
export interface Board { img: { w: number; h: number }; alt: Localized<string> }

export const boards: Record<string, Board> = {
  'erp2insights-sap-erp-google-cloud-lakehouse': {
    img: { w: 1408, h: 773 },
    alt: {
      en: 'erp2insights architecture on Google Cloud: SAP S/4HANA, Salesforce and NetSuite feed Cloud Run extractors and Pub/Sub change events; files land in a Cloud Storage lake, Dataflow loads BigQuery Bronze, Dataform builds Silver, master data and Gold under Cloud Composer; Gold feeds the Insights Console, Looker, BigQuery ML and Vertex AI, and a Gemini insight agent that answers business users with guarded SQL; Dataplex, IAM and Secret Manager govern it and Cloud Monitoring watches every run.',
      es: 'Arquitectura de erp2insights en Google Cloud: SAP S/4HANA, Salesforce y NetSuite alimentan extractores en Cloud Run y eventos de cambio en Pub/Sub; los ficheros llegan a un lago en Cloud Storage, Dataflow carga Bronze en BigQuery y Dataform construye Silver, los datos maestros y Gold bajo Cloud Composer; Gold alimenta la Insights Console, Looker, BigQuery ML y Vertex AI, y un agente de Gemini que responde a los usuarios de negocio con SQL protegido; Dataplex, IAM y Secret Manager lo gobiernan y Cloud Monitoring vigila cada ejecución.',
    },
  },
  'full-duplex-ai-video-avatar': {
    img: { w: 1408, h: 776 },
    alt: {
      en: 'Full-duplex AI video avatar architecture: the caller\'s browser sends microphone and camera over WebRTC to a duplex session that runs every 80 ms; the PersonaPlex-7B speech backbone hears the user and returns the avatar\'s voice and its hidden state, the motion head turns that state into two frames of face motion and the LivePortrait renderer draws the owner\'s enrolled face back to the browser; a thinker with a recogniser asks Claude for the words and a text injector lets the backbone time them; consent and safety gate the identity frame and the voice prompt; an event log feeds the eval suite; the cascade baseline and motion training are shown as optional.',
      es: 'Arquitectura del avatar de vídeo con IA full-duplex: el navegador envía micrófono y cámara por WebRTC a una sesión dúplex que corre cada 80 ms; el modelo de voz PersonaPlex-7B oye al usuario y devuelve la voz del avatar y su estado oculto, el modelo de gestos convierte ese estado en dos fotogramas de movimiento y el render LivePortrait dibuja la cara inscrita del propietario de vuelta al navegador; un pensador con un reconocedor pide las palabras a Claude y un inyector de texto deja que el modelo de voz marque su momento; el consentimiento y la seguridad controlan el fotograma de identidad y el prompt de voz; un registro de eventos alimenta las evaluaciones; la cascada base y el entrenamiento de gestos aparecen como opcionales.',
    },
  },
  'triage-ontology-ai-decision-platform': {
    img: { w: 1408, h: 754 },
    alt: {
      en: 'TRIAGE architecture: a business user works in a React and three.js web shell that calls one FastAPI service; the API checks every permission (default deny), writes PostgreSQL through governed actions, reads Neo4j through fixed templates and never calls a model; three worker processes take jobs from a PostgreSQL queue, project the data into Neo4j, pull rows from Databricks, Snowflake, PostgreSQL, Palantir Foundry and CSV, and run the agents (Ask the business, the insights run and the Decision Triage agent) with an evidence ledger and an answer checker; agents call Claude through a model registry with budgets; a separate voice process runs local speech models and 18 product tools over a WebSocket; MCP, A2A and the AI gateway are shown as roadmap.',
      es: 'Arquitectura de TRIAGE: una persona de negocio trabaja en una interfaz web con React y three.js que llama a un único servicio FastAPI; la API comprueba cada permiso (denegar por defecto), escribe en PostgreSQL mediante acciones gobernadas, lee Neo4j con plantillas fijas y nunca llama a un modelo; tres procesos de fondo toman trabajos de una cola en PostgreSQL, proyectan los datos en Neo4j, traen filas de Databricks, Snowflake, PostgreSQL, Palantir Foundry y CSV, y ejecutan los agentes (Ask the business, el análisis multiagente y el agente Decision Triage) con un registro de pruebas y un verificador de respuestas; los agentes llaman a Claude a través de un registro de modelos con presupuestos; un proceso de voz aparte ejecuta modelos de voz locales y 18 herramientas del producto por WebSocket; MCP, A2A y la pasarela de IA aparecen como hoja de ruta.',
    },
  },
};

export const boardSrc = (slug: string, locale: string) => `/boards/${slug}/${locale}/`;
export const boardImg = (slug: string, locale: string) => `/boards/${slug}/${locale}.webp`;
