/**
 * Hover copy for every part of the scene, kept apart from the visuals.
 *
 * `source` cites the paper section a statement comes from. `note` flags what
 * is a drawing choice of this visualiser rather than a stated fact. The words
 * come from `parts-copy.ts` (English and Spanish); this file adds the numbers.
 */

import type { Lang } from "./lang";
import {
  ENCODER_NAMES,
  derive,
  layerDims,
  type EncoderId,
  type ModelConfig,
} from "./model-config";
import { COPY } from "./parts-copy";
import {
  EVENTS,
  PROFILE_TOKENS,
  formatDuration,
  softLogSeconds,
  type FieldToken,
} from "./sample-record";

export type PartKey =
  | {
      k: "token";
      role: "key" | "value";
      branch: "event" | "profile";
      eventIndex?: number;
      tokenIndex: number;
    }
  | { k: "date"; eventIndex: number }
  | { k: "te"; eventIndex: number }
  | { k: "ta"; tokenIndex: number }
  | { k: "emb" }
  | { k: "embVec"; role: "key" | "value" }
  | { k: "posemb" }
  | { k: "x"; branch: "event" | "profile" }
  | { k: "layer"; enc: EncoderId; index: number; eventIndex?: number }
  | { k: "encOut"; enc: "event" | "profile"; selected: boolean }
  | { k: "zprime" }
  | { k: "za" }
  | { k: "proj" }
  | { k: "zt" }
  | { k: "plus" }
  | { k: "ze" }
  | { k: "z"; lane: number }
  | { k: "rope"; enc: "profile" | "history" }
  | { k: "zh"; lane: number }
  | { k: "encoder"; enc: EncoderId }
  | LayerPartKey;

/** A part inside the exploded view of one Transformer layer. */
export interface LayerPartKey {
  k: "lv";
  what:
    | "in"
    | "ln1"
    | "proj"
    | "q"
    | "key"
    | "v"
    | "attn"
    | "headOut"
    | "concat"
    | "wo"
    | "add1"
    | "mid"
    | "ln2"
    | "ffn1"
    | "hidden"
    | "ffn2"
    | "add2"
    | "out"
    | "rope";
  enc: EncoderId;
  /** Zero-based layer index. */
  layer: number;
  /** Tokens in the sequence shown. */
  n: number;
  head?: number;
  token?: string;
  query?: string;
  keyToken?: string;
  weight?: number;
}

export interface PartInfo {
  title: string;
  /** Symbol or tensor shape, shown in monospace. */
  shape?: string;
  body: string;
  /** Paper section this comes from. */
  source: string;
  /** What is illustrative about how this part is drawn. */
  note?: string;
}

function tokenAt(key: Extract<PartKey, { k: "token" }>): FieldToken {
  return key.branch === "event"
    ? EVENTS[key.eventIndex ?? 0].tokens[key.tokenIndex]
    : PROFILE_TOKENS[key.tokenIndex];
}

/** Tensor sizes keep one number format in both languages. */
function fmt(n: number): string {
  return n.toLocaleString("en-US");
}

function describeLayerPart(key: LayerPartKey, cfg: ModelConfig, lang: Lang): PartInfo {
  const c = COPY[lang];
  const t = c.lv;
  const d = cfg.dModel;
  const dims = layerDims(cfg, key.n);
  const hd = dims.qkv[1];
  const head = key.head !== undefined ? c.head(key.head + 1, cfg.heads) : "";
  const nd = `[${key.n} × ${fmt(d)}]`;
  const ropeLine = key.enc !== "event" ? c.ropeLine : "";

  switch (key.what) {
    case "in":
      return {
        title: `${t.in.title} · ${key.token}`,
        shape: `x ∈ ℝ^${fmt(d)} · ${c.sequence} ${nd}`,
        body: t.in.body,
        source: c.src("§2.3", "T1"),
      };
    case "ln1":
    case "ln2":
      return {
        title: t.ln.title,
        shape: `${nd} → ${nd}`,
        body: t.ln.body,
        source: c.src("§2.3"),
      };
    case "proj":
      return {
        title: `W_Q · W_K · W_V · ${head}`,
        shape: `3 × (${fmt(d)} → ${hd})`,
        body: t.proj(hd, cfg.heads),
        source: c.src("T1"),
        note: c.standardMha,
      };
    case "q":
      return {
        title: `Query · ${key.token} · ${head}`,
        shape: `q ∈ ℝ^${hd}`,
        body: `${t.q}${ropeLine}`,
        source: c.src("T1"),
        note: c.standardMha,
      };
    case "key":
      return {
        title: `Key · ${key.token} · ${head}`,
        shape: `k ∈ ℝ^${hd}`,
        body: `${t.key}${ropeLine}`,
        source: c.src("T1"),
        note: c.standardMha,
      };
    case "v":
      return {
        title: `Value · ${key.token} · ${head}`,
        shape: `v ∈ ℝ^${hd}`,
        body: t.v,
        source: c.src("T1"),
        note: c.standardMha,
      };
    case "attn":
      return {
        title: `${t.attnTitle(key.query ?? "", key.keyToken ?? "")} · ${((key.weight ?? 0) * 100).toFixed(0)}%`,
        shape: `softmax(q·kᵀ / √${hd}) · [${dims.attention.join(" × ")}]`,
        body: t.attn(head, key.n),
        source: c.src("§2.3"),
        note: c.simulated,
      };
    case "headOut":
      return {
        title: `${t.headOut.title} · ${key.token} · ${head}`,
        shape: `ℝ^${hd} · ${c.allHeads} [${cfg.heads} × ${key.n} × ${hd}]`,
        body: t.headOut.body,
        source: c.src("T1"),
        note: c.standardMha,
      };
    case "concat":
      return {
        title: `${t.concatTitle} · ${key.token}`,
        shape: `${cfg.heads} × ${hd} = ${fmt(dims.concat[1])} · ${c.sequence} ${nd}`,
        body: t.concat(cfg.heads),
        source: c.src("T1"),
        note: c.standardMha,
      };
    case "wo":
      return {
        title: t.wo.title,
        shape: `${fmt(d)} → ${fmt(d)}`,
        body: t.wo.body,
        source: c.src("T1"),
        note: c.standardMha,
      };
    case "add1":
      return {
        title: t.addTitle,
        shape: "x ← x + Attention(LayerNorm(x))",
        body: t.add1,
        source: c.src("§2.3"),
      };
    case "mid":
      return {
        title: `${t.mid.title} · ${key.token}`,
        shape: `ℝ^${fmt(d)} · ${c.sequence} ${nd}`,
        body: t.mid.body,
        source: c.src("§2.3"),
      };
    case "ffn1":
      return {
        title: t.ffn1Title,
        shape: `${fmt(d)} → ${fmt(cfg.dFfn)}`,
        body: t.ffn1(cfg.dFfn / d),
        source: c.src("T1"),
      };
    case "hidden":
      return {
        title: `${t.hidden.title} · ${key.token}`,
        shape: `GELU(·) ∈ ℝ^${fmt(cfg.dFfn)} · ${c.sequence} [${key.n} × ${fmt(cfg.dFfn)}]`,
        body: t.hidden.body,
        source: c.src("§2.3", "T1"),
        note: t.hiddenNote,
      };
    case "ffn2":
      return {
        title: t.ffn2.title,
        shape: `${fmt(cfg.dFfn)} → ${fmt(d)}`,
        body: t.ffn2.body,
        source: c.src("T1"),
      };
    case "add2":
      return {
        title: t.addTitle,
        shape: "x ← x + FFN(LayerNorm(x))",
        body: t.add2,
        source: c.src("§2.3"),
      };
    case "out": {
      const last = key.layer + 1 === cfg.depth[key.enc];
      return {
        title: `${t.outTitle} · ${key.token}`,
        shape: `ℝ^${fmt(d)} · ${c.sequence} ${nd}`,
        body: last ? t.outLast(ENCODER_NAMES[key.enc]) : t.outNext(key.layer + 2),
        source: c.src("§2.3", "T1"),
      };
    }
    case "rope":
      return {
        title: c.ropeOn(key.enc === "profile" ? "t_a" : "t_e"),
        shape: t.ropeShape,
        body: t.rope,
        source: c.src(key.enc === "profile" ? "§2.3.2" : "§2.3.4"),
        note: t.ropeNote,
      };
  }
}

export function describePart(key: PartKey, cfg: ModelConfig, lang: Lang = "en"): PartInfo {
  const c = COPY[lang];
  const d = cfg.dModel;
  const { headDim } = derive(cfg);
  const ffn = `FFN ${fmt(d)} → ${fmt(cfg.dFfn)} → ${fmt(d)}`;

  switch (key.k) {
    case "lv":
      return describeLayerPart(key, cfg, lang);

    case "encoder":
      return {
        title: ENCODER_NAMES[key.enc],
        shape: `${c.nLayers(cfg.depth[key.enc])} · ${cfg.heads} ${c.heads} × ${headDim} · ${ffn}`,
        body: c.encoder(fmt(d), c.encoderIo[key.enc]),
        source: c.src("§2.3", "T1"),
      };

    case "token": {
      const t = tokenAt(key);
      const event = EVENTS[key.eventIndex ?? 0];
      const where =
        key.branch === "event"
          ? c.whereEvent((key.eventIndex ?? 0) + 1, event.name[lang])
          : c.whereProfile;
      if (t.vtype === "special") {
        return {
          title: c.specialTitle(t.key),
          shape: where,
          body: t.key === "[EVT]" ? c.evtToken : c.usrToken,
          source: c.src("§2.3.1"),
        };
      }
      if (key.role === "key") {
        return {
          title: `${c.keyTitle} · ${t.key}`,
          shape: where,
          body: c.keyBody,
          source: c.src("§2.2"),
        };
      }
      const raw = t.raw ? c.raw(t.raw) : "";
      const pos = t.vtype === "textual" ? c.position(t.pos) : "";
      return {
        title: `${c.valueTitle} · ${t.value}${raw}`,
        shape: `${where} · ${t.key}`,
        body: `${c.vtype[t.vtype]}${pos}${c.vocabulary}`,
        source: c.src("§2.2"),
      };
    }

    case "date": {
      const ev = EVENTS[key.eventIndex];
      return {
        title: `${c.dateTitle} · ${ev.timestamp[lang]}`,
        shape: "x_t ∈ ℝ^(n_e × 3)",
        body: c.date(ev.calendar.hour, ev.calendar.weekday[lang], ev.calendar.dayOfMonth),
        source: c.src("§2.2", "§2.3.3"),
      };
    }

    case "te": {
      const ev = EVENTS[key.eventIndex];
      return {
        title: `${c.teTitle} · ${formatDuration(ev.secondsToLast, lang)}`,
        shape: `t_e = 8·ln(1 + t/8) = ${softLogSeconds(ev.secondsToLast).toFixed(1)}`,
        body: c.te,
        source: c.src("§2.2", "§2.3.4"),
      };
    }

    case "ta": {
      const t = PROFILE_TOKENS[key.tokenIndex];
      if (t.secondsSince === undefined) {
        return {
          title: c.taZeroTitle(t.key),
          shape: "t_a = 0",
          body: c.taZero,
          source: c.src("§2.3.2"),
        };
      }
      return {
        title: `${c.taSinceTitle(t.value)} · ${formatDuration(t.secondsSince, lang)}`,
        shape: `t_a = 8·ln(1 + t/8) = ${softLogSeconds(t.secondsSince).toFixed(1)}`,
        body: c.taSince,
        source: c.src("§2.1.2", "§2.3.2"),
      };
    }

    case "emb":
      return {
        title: c.emb.title,
        shape: `E : token → ℝ^${d}`,
        body: c.emb.body,
        source: c.src("§2.3.1"),
        note: c.embNote,
      };

    case "embVec":
      return {
        title: key.role === "key" ? c.embKeyTitle : c.embValueTitle,
        shape: `ℝ^${d}`,
        body: c.embVec,
        source: c.src("§2.3.1", "Eq1"),
      };

    case "posemb":
      return {
        title: c.posemb.title,
        shape: "x = PosEmb(E(k) + E(v))",
        body: c.posemb.body,
        source: c.src("§2.3.1", "Eq1"),
      };

    case "x":
      return key.branch === "event"
        ? { ...c.xEvent, shape: `x_e,i ∈ ℝ^(n_i × ${d})`, source: c.src("§2.3.1", "§2.4") }
        : { ...c.xProfile, shape: `x_a ∈ ℝ^(n_a × ${d})`, source: c.src("§2.3.1", "§2.4") };

    case "layer":
      return {
        title: `${ENCODER_NAMES[key.enc]} · ${c.layerOf(key.index + 1, cfg.depth[key.enc])}`,
        shape: `${cfg.heads} ${c.heads} × ${headDim} · ${ffn}`,
        body: c.layer(cfg.heads, c.layerExtra[key.enc]),
        source: c.src("§2.3", "T1"),
        note: c.layerNote,
      };

    case "encOut":
      if (key.enc === "event") {
        return key.selected
          ? { ...c.encOutEventSelected, shape: `ℝ^${d}`, source: c.src("§2.3.3") }
          : { ...c.encOutEvent, shape: `ℝ^(n_i × ${d})`, source: c.src("§2.3.3") };
      }
      return key.selected
        ? { ...c.encOutProfileSelected, shape: `ℝ^${d}`, source: c.src("§2.3.2") }
        : { ...c.encOutProfile, shape: `ℝ^(n_a × ${d})`, source: c.src("§2.3.2") };

    case "zprime":
      return { ...c.zprime, shape: `z′_e ∈ ℝ^(n_e × ${d})`, source: c.src("§2.3.3") };

    case "za":
      return { ...c.za, shape: `z_a ∈ ℝ^(1 × ${d})`, source: c.src("§2.3.2") };

    case "proj":
      return { ...c.proj, shape: `ℝ^3 → ℝ^${d}`, source: c.src("§2.3.3"), note: c.projNote };

    case "zt":
      return { ...c.zt, shape: `z_t ∈ ℝ^(n_e × ${d})`, source: c.src("§2.3.3") };

    case "plus":
      return { ...c.plus, shape: "z_e = z′_e + z_t", source: c.src("§2.3.3") };

    case "ze":
      return { ...c.ze, shape: `z_e ∈ ℝ^(n_e × ${d})`, source: c.src("§2.3.3") };

    case "z":
      return {
        title: c.zTitle(key.lane),
        shape: `z = [z_a : z_e] ∈ ℝ^((1 + n_e) × ${d})`,
        body: c.z,
        source: c.src("§2.3.4"),
      };

    case "rope":
      return {
        title: c.ropeOn(key.enc === "profile" ? "t_a" : "t_e"),
        shape: c.ropeShape,
        body: key.enc === "profile" ? c.ropeProfile : c.ropeHistory,
        source: c.src(key.enc === "profile" ? "§2.3.2" : "§2.3.4"),
        note: c.ropeNote,
      };

    case "zh":
      return {
        title: c.zhTitle(key.lane),
        shape: `z_h ∈ ℝ^((1 + n_e) × ${d})`,
        body: c.zh,
        source: c.src("§2.3.4", "§2.3.5"),
      };
  }
}
