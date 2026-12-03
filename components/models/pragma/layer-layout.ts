/**
 * Geometry for the exploded view of one Transformer layer.
 *
 * Same axes as the backbone: data rises in +Y, token lanes run along X.
 * The parallel attention heads are stacked along Z as separate panes, so it
 * is visible that they sit side by side, not one after another.
 *
 * The block order is the pre-norm layer the paper states (§2.3):
 *   x ← x + Attention(LayerNorm(x));  x ← x + FFN(LayerNorm(x))
 * The split into W_Q / W_K / W_V and W_O is the standard multi-head attention
 * layout. Attention weights are simulated.
 */

import {
  CELL,
  CELL_PITCH,
  computeBounds,
  hash,
  type BoxItem,
  type LabelItem,
  type LineItem,
  type Part,
  type PlusItem,
  type RingItem,
  type SceneLayout,
  type Vec3,
} from "./layout";
import type { Lang } from "./lang";
import { derive, layerDims, type EncoderId, type ModelConfig } from "./model-config";
import { PALETTE } from "./palette";
import type { LayerPartKey } from "./parts-info";
import { EVENTS, PROFILE_TOKENS } from "./sample-record";
import { UI } from "./strings";

export interface LayerFocus {
  enc: EncoderId;
  /** Zero-based layer index. */
  index: number;
  /** Which event's tokens to show; only used by the Event Encoder. */
  eventIndex: number;
}

export const QKV_COLORS = { q: "#38bdf8", k: "#fb7185", v: "#a3e635" } as const;
const ATTENTION_COLOR = "#f1f5f9";
const NEUTRAL = "#e2e8f0";

/** Names of the tokens in the sequence a layer of this encoder sees. */
export function layerTokens(focus: LayerFocus): string[] {
  if (focus.enc === "profile") return PROFILE_TOKENS.map((t) => t.key);
  if (focus.enc === "event") {
    return EVENTS[focus.eventIndex].tokens.map((t) =>
      t.vtype === "textual" ? `${t.key}·${t.pos}` : t.key,
    );
  }
  return ["[USR]", ...EVENTS.map((_, i) => `[EVT] ${i + 1}`)];
}

/** Simulated attention: weights[query][key], each query's row sums to 1. */
export function simulatedAttention(n: number, seed: number): number[][] {
  const pattern = seed % 3;
  const out: number[][] = [];
  for (let q = 0; q < n; q++) {
    const scores: number[] = [];
    for (let k = 0; k < n; k++) {
      let s = 2.2 * hash(seed * 1.7 + q * 7.13, k * 3.31 + 0.5);
      if (pattern === 0 && k === q) s += 1.6;
      if (pattern === 1 && k === 0) s += 1.8;
      if (pattern === 2 && Math.abs(k - q) === 1) s += 1.4;
      scores.push(s);
    }
    const m = Math.max(...scores);
    const exps = scores.map((s) => Math.exp(s - m));
    const sum = exps.reduce((a, b) => a + b, 0);
    out.push(exps.map((e) => e / sum));
  }
  return out;
}

const ENCODER_SEED: Record<EncoderId, number> = { profile: 11, event: 23, history: 37 };
const HEAD_SLOT = 1.0;
const GRID_ROW = 0.36;

export function buildLayerLayout(
  cfg: ModelConfig,
  focus: LayerFocus,
  lang: Lang = "en",
): SceneLayout {
  const ui = UI[lang];
  const { cells } = derive(cfg);
  const tokens = layerTokens(focus);
  const n = tokens.length;
  const dims = layerDims(cfg, n);
  const heads = cfg.heads;
  const depth = cells * CELL_PITCH;
  const hiddenCells = cfg.dFfn / 64;
  const hiddenDepth = hiddenCells * CELL_PITCH;
  const color = PALETTE[focus.enc];

  const boxes: BoxItem[] = [];
  const glowBoxes: BoxItem[] = [];
  const parts: Part[] = [];
  const rings: RingItem[] = [];
  const lines: LineItem[] = [];
  const plus: PlusItem[] = [];
  const labels: LabelItem[] = [];

  const xs = tokens.map((_, i) => i - (n - 1) / 2);
  const span = n - 0.16;
  const xLeft = xs[0] - 0.5;
  const headZ = (h: number) => (h - (heads - 1) / 2) * HEAD_SLOT;
  const cellZ = (i: number, count: number) => (i - (count - 1) / 2) * CELL_PITCH;
  let seed = 100 + focus.index * 13 + ENCODER_SEED[focus.enc];

  const key = (what: LayerPartKey["what"], extra: Partial<LayerPartKey> = {}): LayerPartKey => ({
    k: "lv",
    what,
    enc: focus.enc,
    layer: focus.index,
    n,
    ...extra,
  });
  const addPart = (k: LayerPartKey, center: Vec3, size: Vec3) =>
    parts.push({ key: k, center, size }) - 1;

  const addPlate = (k: LayerPartKey, y: number, h: number, zDepth: number, c: string, shade = 1) => {
    const part = addPart(k, [0, y, 0], [span + 0.14, h + 0.14, zDepth + 0.14]);
    boxes.push({ p: [0, y, 0], s: [span, h, zDepth], color: c, shade, part });
  };

  /** One vector per token lane, `count` prisms deep. */
  const addVectorRow = (
    what: LayerPartKey["what"],
    y: number,
    c: string,
    count: number,
    opts: { glow?: boolean; gelu?: boolean } = {},
  ) => {
    const target = opts.glow ? glowBoxes : boxes;
    xs.forEach((x, t) => {
      seed += 1;
      const part = addPart(key(what, { token: tokens[t] }), [x, y, 0], [
        CELL[0] + 0.14,
        CELL[1] + 0.14,
        count * CELL_PITCH + 0.08,
      ]);
      for (let i = 0; i < count; i++) {
        const r = hash(seed, i);
        const shade = opts.gelu && r < 0.45 ? 0.12 : 0.62 + 0.6 * r;
        target.push({ p: [x, y, cellZ(i, count)], s: CELL, color: c, shade, part });
      }
    });
  };

  /** The side path that carries x around a sub-block to the add. */
  const addResidual = (yFrom: number, yAdd: number, what: "add1" | "add2") => {
    const x = xLeft - 1.1;
    lines.push({
      points: [
        [xLeft, yFrom, 0],
        [x, yFrom, 0],
        [x, yAdd, 0],
        [xLeft - 0.62, yAdd, 0],
      ],
      color: NEUTRAL,
      opacity: 0.8,
      width: 1.6,
    });
    const part = addPart(key(what), [-0.3, yAdd, 0], [span + 0.9, 0.5, depth + 0.3]);
    boxes.push({ p: [0, yAdd, 0], s: [span, 0.07, depth + 0.2], color: NEUTRAL, shade: 0.9, part });
    plus.push({ p: [xLeft - 0.3, yAdd, 0], part });
  };

  // ---- Input and first LayerNorm -----------------------------------------
  const yIn = 0;
  const yLn1 = 0.8;
  addVectorRow("in", yIn, color, cells);
  addPlate(key("ln1"), yLn1, 0.1, depth + 0.4, PALETTE.pos, 0.7);

  // ---- Multi-head attention: one pane per head, stacked along Z ----------
  const yProj = 1.7;
  const yQ = 2.4;
  const yK = 2.75;
  const yV = 3.1;
  const yGrid = 3.9;
  const yGridTop = yGrid + (n - 1) * GRID_ROW;
  const yHeadOut = yGridTop + 0.65;
  const yConcat = yHeadOut + 1.1;
  const fan: Vec3[] = [];

  for (let h = 0; h < heads; h++) {
    const z = headZ(h);
    const projPart = addPart(key("proj", { head: h }), [0, yProj, z], [span + 0.14, 0.36, 0.94]);
    boxes.push({ p: [0, yProj, z], s: [span, 0.22, 0.8], color, shade: 0.5, part: projPart });

    const weights = simulatedAttention(n, focus.index * 31 + h * 7 + ENCODER_SEED[focus.enc]);

    xs.forEach((x, t) => {
      const rows: [LayerPartKey["what"], number, string][] = [
        ["q", yQ, QKV_COLORS.q],
        ["key", yK, QKV_COLORS.k],
        ["v", yV, QKV_COLORS.v],
      ];
      for (const [what, y, c] of rows) {
        const part = addPart(key(what, { head: h, token: tokens[t] }), [x, y, z], [
          CELL[0] + 0.1,
          CELL[1] + 0.1,
          CELL[2] + 0.1,
        ]);
        boxes.push({ p: [x, y, z], s: CELL, color: c, shade: 0.7 + 0.4 * hash(h + t, y), part });
      }

      // Column t is the query; rows are the keys it attends to.
      for (let k = 0; k < n; k++) {
        const w = weights[t][k];
        const y = yGrid + k * GRID_ROW;
        const part = addPart(
          key("attn", { head: h, query: tokens[t], keyToken: tokens[k], weight: w }),
          [x, y, z],
          [0.8, 0.36, 0.2],
        );
        boxes.push({
          p: [x, y, z],
          s: [0.72, 0.28, 0.08],
          color: ATTENTION_COLOR,
          shade: 0.07 + 1.5 * w,
          part,
        });
      }

      const outPart = addPart(key("headOut", { head: h, token: tokens[t] }), [x, yHeadOut, z], [
        CELL[0] + 0.1,
        CELL[1] + 0.1,
        CELL[2] + 0.1,
      ]);
      boxes.push({
        p: [x, yHeadOut, z],
        s: CELL,
        color,
        shade: 0.7 + 0.5 * hash(h * 3 + t, 9),
        part: outPart,
      });

      // Head outputs fan in to their slot of the concatenated vector.
      fan.push([x, yHeadOut + 0.1, z], [x, yConcat - 0.1, cellZ(h, heads)]);
    });
  }
  lines.push({ points: fan, color, opacity: 0.35, width: 1, segments: true });

  if (focus.enc !== "event") {
    const center: Vec3 = [0, (yQ + yK) / 2, 0];
    const radius = Math.hypot(n / 2, (heads * HEAD_SLOT) / 2) + 0.6;
    rings.push({
      center,
      radius,
      part: addPart(key("rope"), center, [radius * 2 + 0.3, 0.5, radius * 2 + 0.3]),
    });
  }

  // ---- Concat, W_O, residual add -----------------------------------------
  const yWo = yConcat + 0.6;
  const yAdd1 = yWo + 0.7;
  const yMid = yAdd1 + 0.7;
  addVectorRow("concat", yConcat, color, cells);
  addPlate(key("wo"), yWo, 0.16, depth + 0.4, color, 0.5);
  addResidual(yIn, yAdd1, "add1");
  addVectorRow("mid", yMid, color, cells);

  // ---- Feed-forward network ----------------------------------------------
  const yLn2 = yMid + 0.8;
  const yF1 = yLn2 + 0.9;
  const yHidden = yF1 + 0.95;
  const yF2 = yHidden + 0.95;
  const yAdd2 = yF2 + 0.9;
  const yOut = yAdd2 + 0.8;
  addPlate(key("ln2"), yLn2, 0.1, depth + 0.4, PALETTE.pos, 0.7);
  addPlate(key("ffn1"), yF1, 0.28, hiddenDepth + 0.4, PALETTE.ffn, 0.85);
  addVectorRow("hidden", yHidden, PALETTE.ffn, hiddenCells, { gelu: true });
  addPlate(key("ffn2"), yF2, 0.28, hiddenDepth + 0.4, PALETTE.ffn, 0.85);
  addResidual(yMid, yAdd2, "add2");
  addVectorRow("out", yOut, color, cells, { glow: true });

  // Lane guides: the residual stream of each token.
  const guides: Vec3[] = [];
  xs.forEach((x) => {
    guides.push([x, yIn, 0], [x, yProj, 0], [x, yConcat, 0], [x, yOut, 0]);
  });
  lines.push({ points: guides, color, opacity: 0.3, width: 1, segments: true });

  // ---- Labels ------------------------------------------------------------
  // Seen from the front-left, +Z is towards screen-right, so each label sits
  // just past the front edge of the thing it names.
  const rightX = xs[n - 1] + 1.0;
  const zVector = depth / 2 + 0.5;
  const zHeads = (heads * HEAD_SLOT) / 2 + 0.5;
  const zHidden = hiddenDepth / 2 + 0.6;
  const shape = (v: number[]) => `[${v.map((x) => x.toLocaleString("en-US")).join(" × ")}]`;
  const label = (y: number, z: number, text: string, sub: string | undefined, c: string) =>
    labels.push({ p: [rightX, y, z], text, sub, color: c, anchor: "left" });

  // Token names, staggered over two rows so neighbours do not collide.
  tokens.forEach((t, i) =>
    labels.push({
      p: [xs[i], yIn - (i % 2 === 0 ? 0.7 : 1.25), zVector],
      text: t,
      color,
      anchor: "center",
    }),
  );
  label(yIn, zVector, ui.layerInput, shape(dims.input), color);
  label(yLn1, zVector, "LayerNorm", ui.preNorm, PALETTE.pos);
  label(yProj, zHeads, "W_Q · W_K · W_V", ui.headsEach(heads, cfg.dModel, dims.qkv[1]), color);
  label(yK, zHeads, "q · k · v", ui.perHead(shape(dims.qkv)), QKV_COLORS.q);
  label(
    (yGrid + yGridTop) / 2,
    zHeads,
    ui.attentionWeights,
    `${shape(dims.attention)} · ${ui.simulated}`,
    ATTENTION_COLOR,
  );
  label(yHeadOut, zHeads, ui.headOutputs, shape([heads, n, dims.qkv[1]]), color);
  label((yConcat + yWo) / 2, zVector, "Concat → W_O", shape(dims.concat), color);
  label(yAdd1, zVector, ui.residual, "x + Attention(LayerNorm(x))", NEUTRAL);
  label(yLn2, zVector, "LayerNorm", ui.preNorm, PALETTE.pos);
  label(yF1, zHidden, ui.ffnUp, `${cfg.dModel} → ${cfg.dFfn.toLocaleString("en-US")}`, PALETTE.ffn);
  label(yHidden, zHidden, ui.geluHidden, shape(dims.ffnHidden), PALETTE.ffn);
  label(yF2, zHidden, ui.ffnDown, `${cfg.dFfn.toLocaleString("en-US")} → ${cfg.dModel}`, PALETTE.ffn);
  label(yAdd2, zVector, ui.residual, "x + FFN(LayerNorm(x))", NEUTRAL);
  label(yOut, zVector, ui.layerOutput, shape(dims.output), color);

  return {
    id: `layer-${cfg.id}-${focus.enc}-${n}`,
    boxes,
    glowBoxes,
    parts,
    rings,
    lines,
    plus,
    labels,
    bounds: computeBounds(boxes, glowBoxes, rings, lines, labels),
    yTop: yOut,
  };
}
