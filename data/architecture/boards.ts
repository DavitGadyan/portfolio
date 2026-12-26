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
};

export const boardSrc = (slug: string, locale: string) => `/boards/${slug}/${locale}/`;
export const boardImg = (slug: string, locale: string) => `/boards/${slug}/${locale}.webp`;
