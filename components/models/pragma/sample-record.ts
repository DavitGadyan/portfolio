/**
 * A synthetic user record, shaped like Figures 2–4 of the paper:
 * three events of [EVT]+3, [EVT]+2 and [EVT]+4 tokens, and a profile state of
 * [USR]+5 tokens. Every value here is invented for illustration.
 */

import type { L, Lang } from "./lang";

export type ValueType = "special" | "categorical" | "numerical" | "textual";

export interface FieldToken {
  key: string;
  /** The value token as the model sees it. */
  value: string;
  /** The raw field value before tokenisation, when it differs. */
  raw?: string;
  vtype: ValueType;
  /** Position of this value token within its field. */
  pos: number;
}

export interface SampleEvent {
  name: L;
  timestamp: L;
  calendar: { hour: number; weekday: L; dayOfMonth: number };
  /** Seconds between this event and the most recent event in the history. */
  secondsToLast: number;
  tokens: FieldToken[];
}

export interface ProfileToken extends FieldToken {
  /** Seconds since the life-long event; undefined for ordinary attributes. */
  secondsSince?: number;
}

const EVT: FieldToken = { key: "[EVT]", value: "[EVT]", vtype: "special", pos: 0 };

const MINUTE = 60;
const HOUR = 3600;
const DAY = 86400;

export const EVENTS: SampleEvent[] = [
  {
    name: { en: "Card payment", es: "Pago con tarjeta" },
    timestamp: { en: "Mon 2 Nov, 12:19", es: "lun 2 nov, 12:19" },
    calendar: { hour: 12, weekday: { en: "Monday", es: "lunes" }, dayOfMonth: 2 },
    secondsToLast: 3 * DAY + 21 * HOUR + 21 * MINUTE,
    tokens: [
      EVT,
      { key: "Type", value: "card_payment", vtype: "categorical", pos: 0 },
      { key: "Amount", value: "perc_24", raw: "14.99", vtype: "numerical", pos: 0 },
      { key: "Currency", value: "gbp", vtype: "categorical", pos: 0 },
    ],
  },
  {
    name: { en: "App event", es: "Evento de la app" },
    timestamp: { en: "Fri 6 Nov, 09:13", es: "vie 6 nov, 09:13" },
    calendar: { hour: 9, weekday: { en: "Friday", es: "viernes" }, dayOfMonth: 6 },
    secondsToLast: 27 * MINUTE,
    tokens: [
      EVT,
      { key: "Type", value: "app_event", vtype: "categorical", pos: 0 },
      { key: "View", value: "p2p_amount", vtype: "categorical", pos: 0 },
    ],
  },
  {
    name: { en: "P2P transfer", es: "Transferencia P2P" },
    timestamp: { en: "Fri 6 Nov, 09:40", es: "vie 6 nov, 09:40" },
    calendar: { hour: 9, weekday: { en: "Friday", es: "viernes" }, dayOfMonth: 6 },
    secondsToLast: 0,
    tokens: [
      EVT,
      { key: "Type", value: "p2p_transfer", vtype: "categorical", pos: 0 },
      { key: "Amount", value: "perc_71", raw: "150.00", vtype: "numerical", pos: 0 },
      { key: "Description", value: "din", raw: "dinner", vtype: "textual", pos: 0 },
      { key: "Description", value: "ner", raw: "dinner", vtype: "textual", pos: 1 },
    ],
  },
];

export const PROFILE_TOKENS: ProfileToken[] = [
  { key: "[USR]", value: "[USR]", vtype: "special", pos: 0 },
  { key: "Plan", value: "metal", vtype: "categorical", pos: 0 },
  { key: "Region", value: "uk", vtype: "categorical", pos: 0 },
  { key: "Currency", value: "gbp", vtype: "categorical", pos: 0 },
  { key: "Age", value: "25-35", vtype: "categorical", pos: 0 },
  {
    key: "Lifelong",
    value: "first_topup",
    vtype: "categorical",
    pos: 0,
    secondsSince: 4 * 365 * DAY,
  },
];

/** The paper's soft-log time transform: 8 · ln(1 + t / 8), t in seconds (§2.2). */
export function softLogSeconds(seconds: number): number {
  return 8 * Math.log(1 + seconds / 8);
}

export function formatDuration(seconds: number, lang: Lang = "en"): string {
  if (seconds === 0) return "0 s";
  if (seconds >= 365 * DAY) {
    return `${Math.round(seconds / (365 * DAY))} ${lang === "es" ? "años" : "years"}`;
  }
  if (seconds >= DAY) {
    const d = Math.floor(seconds / DAY);
    const h = Math.round((seconds - d * DAY) / HOUR);
    return `${d} d ${h} h`;
  }
  if (seconds >= HOUR) return `${Math.round(seconds / HOUR)} h`;
  return `${Math.round(seconds / MINUTE)} min`;
}
