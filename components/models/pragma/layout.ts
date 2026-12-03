/**
 * Pure geometry for the scene: given a model config, where does everything go?
 *
 * Axes: data rises in +Y, token lanes run along X, each vector's prisms run
 * along Z. Profile branch on the left, event branch on the right, History
 * Encoder above and between them.
 */

import type { Lang } from "./lang";
import { derive, type EncoderId, type ModelConfig, type ModelSize } from "./model-config";
import { PALETTE } from "./palette";
import type { PartKey } from "./parts-info";
import { EVENTS, PROFILE_TOKENS } from "./sample-record";
import { UI } from "./strings";

export type Vec3 = [number, number, number];

/** A hoverable thing: what it is, and the box to highlight. */
export interface Part {
  key: PartKey;
  center: Vec3;
  size: Vec3;
}

export interface BoxItem {
  p: Vec3;
  s: Vec3;
  color: string;
  /** Brightness multiplier; decorative, not data. */
  shade: number;
  part: number;
}

export interface RingItem {
  center: Vec3;
  radius: number;
  part: number;
}

export interface LineItem {
  points: Vec3[];
  color: string;
  opacity: number;
  width: number;
  /** When true, `points` is a list of independent pairs, not one polyline. */
  segments?: boolean;
}

export interface PlusItem {
  p: Vec3;
  part: number;
}

export interface LabelItem {
  p: Vec3;
  text: string;
  sub?: string;
  color: string;
  anchor: "left" | "right" | "center";
}

export interface SceneLayout {
  /** Changes whenever the instance counts may change; used as a React key. */
  id: string;
  boxes: BoxItem[];
  glowBoxes: BoxItem[];
  parts: Part[];
  rings: RingItem[];
  lines: LineItem[];
  plus: PlusItem[];
  labels: LabelItem[];
  bounds: { min: Vec3; max: Vec3 };
  yTop: number;
}

export const CELL_PITCH = 0.4;
export const CELL: Vec3 = [0.72, 0.2, 0.34];
const CUBE = 0.62;

/** Height of one Transformer layer, per model, so the largest still fits a screen. */
const LAYER_PITCH: Record<ModelSize, number> = { S: 0.7, M: 0.5, L: 0.34 };

const Y = {
  tokens: 0,
  slab: 1.3,
  embKey: 2.3,
  embValue: 2.75,
  pos: 3.45,
  x: 4.15,
  enc: 5.0,
};

const PROFILE_X0 = -9;
const EVENT_X0 = 4.1;
const HISTORY_LANES = [-1.5, -0.5, 0.5, 1.5];

/** Deterministic 0..1 noise for the decorative shading of prisms. */
export function hash(a: number, b: number): number {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function bezier(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, steps = 28): Vec3[] {
  const out: Vec3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const a = u * u * u;
    const b = 3 * u * u * t;
    const c = 3 * u * t * t;
    const d = t * t * t;
    out.push([
      a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
      a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
      a * p0[2] + b * p1[2] + c * p2[2] + d * p3[2],
    ]);
  }
  return out;
}

/** An S-curve that leaves and arrives vertically. */
function riseCurve(from: Vec3, to: Vec3): Vec3[] {
  const dy = to[1] - from[1];
  return bezier(
    from,
    [from[0], from[1] + dy * 0.62, from[2]],
    [to[0], to[1] - dy * 0.62, to[2]],
    to,
  );
}

export function computeBounds(
  boxes: BoxItem[],
  glowBoxes: BoxItem[],
  rings: RingItem[],
  lines: LineItem[],
  labels: LabelItem[],
): { min: Vec3; max: Vec3 } {
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  const grow = (p: Vec3, half: Vec3) => {
    for (let a = 0; a < 3; a++) {
      min[a] = Math.min(min[a], p[a] - half[a]);
      max[a] = Math.max(max[a], p[a] + half[a]);
    }
  };
  for (const b of boxes) grow(b.p, [b.s[0] / 2, b.s[1] / 2, b.s[2] / 2]);
  for (const b of glowBoxes) grow(b.p, [b.s[0] / 2, b.s[1] / 2, b.s[2] / 2]);
  for (const r of rings) grow(r.center, [r.radius, 0.1, r.radius]);
  for (const l of lines) for (const p of l.points) grow(p, [0, 0, 0]);
  for (const l of labels) grow(l.p, [0, 0.3, 0]);
  return { min, max };
}

export function buildLayout(cfg: ModelConfig, lang: Lang = "en"): SceneLayout {
  const t = UI[lang];
  const { cells } = derive(cfg);
  const pitch = LAYER_PITCH[cfg.id];
  const depth = cells * CELL_PITCH;
  const slabDepth = Math.max(depth, 1.8) + 0.6;
  const zFront = Math.max(depth, 1.8) / 2 + 1.3;

  const boxes: BoxItem[] = [];
  const glowBoxes: BoxItem[] = [];
  const parts: Part[] = [];
  const rings: RingItem[] = [];
  const lines: LineItem[] = [];
  const plus: PlusItem[] = [];
  const labels: LabelItem[] = [];
  let seed = 1;

  const addPart = (key: PartKey, center: Vec3, size: Vec3) =>
    parts.push({ key, center, size }) - 1;

  const addBox = (
    key: PartKey,
    p: Vec3,
    s: Vec3,
    color: string,
    shade = 1,
    pad = 0.12,
  ) => {
    const part = addPart(key, p, [s[0] + pad, s[1] + pad, s[2] + pad]);
    boxes.push({ p, s, color, shade, part });
  };

  const addVector = (
    key: PartKey,
    x: number,
    y: number,
    color: string,
    opts: { dim?: boolean; glow?: boolean } = {},
  ) => {
    const part = addPart(key, [x, y, 0], [CELL[0] + 0.14, CELL[1] + 0.14, depth + 0.08]);
    const target = opts.glow ? glowBoxes : boxes;
    seed += 1;
    for (let i = 0; i < cells; i++) {
      const z = (i - (cells - 1) / 2) * CELL_PITCH;
      const shade = opts.dim ? 0.16 : 0.62 + 0.6 * hash(seed, i);
      target.push({ p: [x, y, z], s: CELL, color, shade, part });
    }
  };

  const addLine = (points: Vec3[], color: string, opacity = 0.4, width = 1.2) =>
    lines.push({ points, color, opacity, width });

  /** Key and value cubes, the embedding slab, E(k) / E(v), sum + PosEmb and x. */
  const addTokenGroup = (
    xs: number[],
    branch: "event" | "profile",
    eventIndex?: number,
  ) => {
    const tokens = branch === "event" ? EVENTS[eventIndex ?? 0].tokens : PROFILE_TOKENS;
    const color = PALETTE[branch];
    const xc = (xs[0] + xs[xs.length - 1]) / 2;
    const span = xs[xs.length - 1] - xs[0] + 1;

    tokens.forEach((t, i) => {
      const x = xs[i];
      const special = t.vtype === "special";
      addBox(
        { k: "token", role: "key", branch, eventIndex, tokenIndex: i },
        [x, Y.tokens, 0.5],
        [CUBE, CUBE, CUBE],
        special ? PALETTE.special : PALETTE.tokenKey,
      );
      addBox(
        { k: "token", role: "value", branch, eventIndex, tokenIndex: i },
        [x, Y.tokens, -0.5],
        [CUBE, CUBE, CUBE],
        special ? PALETTE.special : PALETTE.tokenValue,
      );
      addVector({ k: "embVec", role: "key" }, x, Y.embKey, PALETTE.emb);
      addVector({ k: "embVec", role: "value" }, x, Y.embValue, PALETTE.emb);
      addVector({ k: "x", branch }, x, Y.x, color);

      addLine([[x, CUBE / 2, 0.5], [x, Y.slab - 0.25, 0.5]], color, 0.35);
      addLine([[x, CUBE / 2, -0.5], [x, Y.slab - 0.25, -0.5]], color, 0.35);
    });

    addBox({ k: "emb" }, [xc, Y.slab, 0], [span, 0.45, slabDepth], PALETTE.emb, 0.8);
    addBox({ k: "posemb" }, [xc, Y.pos, 0], [span - 0.16, 0.1, depth + 0.4], PALETTE.pos, 0.7);

    return { xc, span };
  };

  /** A stack of Transformer layers: head strips plus an FFN plate per layer. */
  const addTower = (
    enc: EncoderId,
    xc: number,
    span: number,
    yBase: number,
    eventIndex?: number,
  ) => {
    const layers = cfg.depth[enc];
    const width = span - 0.16;
    const headDepth = depth / cfg.heads;
    for (let l = 0; l < layers; l++) {
      const y0 = yBase + l * pitch;
      const part = addPart(
        { k: "layer", enc, index: l, eventIndex },
        [xc, y0 + pitch / 2, 0],
        [width + 0.5, pitch, depth + 0.9],
      );
      for (let h = 0; h < cfg.heads; h++) {
        const z = (h - (cfg.heads - 1) / 2) * headDepth;
        boxes.push({
          p: [xc, y0 + 0.27 * pitch, z],
          s: [width, 0.38 * pitch, headDepth * 0.88],
          color: PALETTE[enc],
          shade: h % 2 === 0 ? 0.95 : 0.6,
          part,
        });
      }
      boxes.push({
        p: [xc, y0 + 0.72 * pitch, 0],
        s: [width - 0.3, 0.2 * pitch, Math.max(depth - 0.3, 0.6)],
        color: PALETTE.ffn,
        shade: 0.9,
        part,
      });
    }
    return yBase + layers * pitch;
  };

  const ringRadius = (span: number) => Math.hypot(span / 2, depth / 2 + 0.55) + 0.45;

  /** A temporal line: along the front row, up a riser, then into the RoPE ring. */
  const addTemporalFeed = (
    cubeXs: number[],
    riserX: number,
    ringCenter: Vec3,
    radius: number,
  ) => {
    const far = riserX < cubeXs[0] ? cubeXs[cubeXs.length - 1] : cubeXs[0];
    const dx = riserX - ringCenter[0];
    const len = Math.hypot(dx, zFront);
    addLine(
      [
        [far, Y.tokens, zFront],
        [riserX, Y.tokens, zFront],
        [riserX, ringCenter[1], zFront],
        [
          ringCenter[0] + (dx / len) * radius,
          ringCenter[1],
          (zFront / len) * radius,
        ],
      ],
      PALETTE.time,
      0.75,
      1.4,
    );
  };

  // ---- Profile branch (left) --------------------------------------------
  const profileXs = PROFILE_TOKENS.map((_, i) => PROFILE_X0 + i);
  const profile = addTokenGroup(profileXs, "profile");

  PROFILE_TOKENS.forEach((t, i) => {
    addBox(
      { k: "ta", tokenIndex: i },
      [profileXs[i], Y.tokens, zFront],
      [0.46, 0.46, 0.46],
      PALETTE.time,
      t.secondsSince === undefined ? 0.28 : 1,
    );
  });

  const yProfileTop = addTower("profile", profile.xc, profile.span, Y.enc);
  const profileRingCenter: Vec3 = [profile.xc, (Y.enc + yProfileTop) / 2, 0];
  const profileRadius = ringRadius(profile.span);
  rings.push({
    center: profileRingCenter,
    radius: profileRadius,
    part: addPart({ k: "rope", enc: "profile" }, profileRingCenter, [
      profileRadius * 2 + 0.3,
      0.5,
      profileRadius * 2 + 0.3,
    ]),
  });
  addTemporalFeed(profileXs, PROFILE_X0 - 1.6, profileRingCenter, profileRadius);

  const yProfileOut = yProfileTop + 0.7;
  const yZa = yProfileTop + 1.5;
  profileXs.forEach((x, i) => {
    addVector({ k: "encOut", enc: "profile", selected: i === 0 }, x, yProfileOut, PALETTE.profile, {
      dim: i !== 0,
    });
    addLine(
      [[x, Y.slab + 0.25, 0], [x, i === 0 ? yZa : yProfileOut, 0]],
      PALETTE.profile,
      0.3,
    );
  });
  addVector({ k: "za" }, PROFILE_X0, yZa, PALETTE.profile);

  // ---- Event branch (right) ---------------------------------------------
  const yEventTop = Y.enc + cfg.depth.event * pitch;
  const yEventOut = yEventTop + 0.7;
  const yZPrime = yEventTop + 1.5;
  const yPlus = yEventTop + 2.3;
  const yZe = yEventTop + 3.1;
  const yMerge = yEventTop + 6;

  const evtXs: number[] = [];
  let evtX = EVENT_X0;
  let eventRight = EVENT_X0;

  EVENTS.forEach((ev, e) => {
    const xs = ev.tokens.map((_, i) => evtX + i);
    const dateX = evtX - 1.1;
    const group = addTokenGroup(xs, "event", e);
    addTower("event", group.xc, group.span, Y.enc, e);

    xs.forEach((x, i) => {
      addVector({ k: "encOut", enc: "event", selected: i === 0 }, x, yEventOut, PALETTE.event, {
        dim: i !== 0,
      });
      addLine(
        [[x, Y.slab + 0.25, 0], [x, i === 0 ? yZe : yEventOut, 0]],
        PALETTE.event,
        0.3,
      );
    });
    addVector({ k: "zprime" }, evtX, yZPrime, PALETTE.event);
    addVector({ k: "ze" }, evtX, yZe, PALETTE.event);

    // Calendar path: DATE -> Proj -> z_t -> (+)
    addBox({ k: "date", eventIndex: e }, [dateX, Y.tokens, 0], [CUBE, CUBE, CUBE], PALETTE.time);
    addBox({ k: "proj" }, [dateX, 2.6, 0], [0.7, 1.3, 0.7], PALETTE.time, 0.5);
    addVector({ k: "zt" }, dateX, yZPrime, PALETTE.time);
    addLine(
      [
        [dateX, CUBE / 2, 0],
        [dateX, yPlus, 0],
        [evtX - 0.34, yPlus, 0],
      ],
      PALETTE.time,
      0.75,
      1.4,
    );
    plus.push({
      p: [evtX, yPlus, 0],
      part: addPart({ k: "plus" }, [evtX, yPlus, 0], [0.8, 0.8, 0.5]),
    });

    // Time to last event, in the front row
    addBox(
      { k: "te", eventIndex: e },
      [evtX, Y.tokens, zFront],
      [0.46, 0.46, 0.46],
      PALETTE.time,
      ev.secondsToLast === 0 ? 0.28 : 1,
    );

    evtXs.push(evtX);
    eventRight = xs[xs.length - 1] + 0.5;
    evtX = xs[xs.length - 1] + 2.4;
  });

  // ---- Concatenation and History Encoder (centre, top) -------------------
  const yHistoryBase = yMerge + 0.8;
  const historySpan = HISTORY_LANES.length;
  const yHistoryTop = addTower("history", 0, historySpan, yHistoryBase);
  const yZh = yHistoryTop + 0.8;

  HISTORY_LANES.forEach((x, lane) => {
    const fromProfile = lane === 0;
    const color = fromProfile ? PALETTE.profile : PALETTE.event;
    addVector({ k: "z", lane }, x, yMerge, color);
    const start: Vec3 = fromProfile
      ? [PROFILE_X0, yZa + 0.2, 0]
      : [evtXs[lane - 1], yZe + 0.2, 0];
    addLine(riseCurve(start, [x, yMerge - 0.2, 0]), color, 0.6, 1.6);
    addLine([[x, yMerge, 0], [x, yZh, 0]], PALETTE.history, 0.3);
    addVector({ k: "zh", lane }, x, yZh, PALETTE.history, { glow: true });
  });

  const historyRingCenter: Vec3 = [0, (yHistoryBase + yHistoryTop) / 2, 0];
  const historyRadius = ringRadius(historySpan);
  rings.push({
    center: historyRingCenter,
    radius: historyRadius,
    part: addPart({ k: "rope", enc: "history" }, historyRingCenter, [
      historyRadius * 2 + 0.3,
      0.5,
      historyRadius * 2 + 0.3,
    ]),
  });
  addTemporalFeed(evtXs, EVENT_X0 - 2, historyRingCenter, historyRadius);

  // The bar that ties the embedding slabs into one shared table.
  const tieLeft = PROFILE_X0 - 0.5;
  boxes.push({
    p: [(tieLeft + eventRight) / 2, Y.slab, slabDepth / 2 + 0.1],
    s: [eventRight - tieLeft, 0.1, 0.1],
    color: PALETTE.emb,
    shade: 1.5,
    part: addPart(
      { k: "emb" },
      [(tieLeft + eventRight) / 2, Y.slab, 0],
      [eventRight - tieLeft + 0.2, 0.6, slabDepth + 0.4],
    ),
  });

  // ---- Fixed labels ------------------------------------------------------
  // Seen from the front-left, +Z is towards screen-right. Right-hand labels
  // sit on the front plane and left-hand ones on the back plane, so neither
  // is drawn over the towers.
  const zLabel = depth / 2 + 0.5;
  const zLabelLeft = -depth / 2;
  const leftX = profile.xc - profileRadius - 0.6;
  const rightX = eventRight + 1.0;
  const historyX = HISTORY_LANES[HISTORY_LANES.length - 1] + 1.2;
  const d = cfg.depth;
  const eventCenter = (EVENT_X0 - 1.1 + eventRight) / 2;

  labels.push(
    {
      p: [profile.xc, -1.1, zFront + 0.4],
      text: t.profileState,
      sub: t.profileStateSub,
      color: PALETTE.profile,
      anchor: "center",
    },
    {
      p: [leftX, profileRingCenter[1], zLabelLeft],
      text: "Profile State Encoder",
      sub: `${t.nLayers(d.profile)} · ${t.ropeOn("t_a")}`,
      color: PALETTE.profile,
      anchor: "right",
    },
    {
      p: [PROFILE_X0 - 0.8, yZa, zLabelLeft],
      text: "z_a",
      sub: t.usrOutput,
      color: PALETTE.profile,
      anchor: "right",
    },
    {
      p: [eventCenter, -1.1, zFront + 0.4],
      text: t.events,
      sub: t.eventsSub,
      color: PALETTE.event,
      anchor: "center",
    },
    {
      p: [rightX, Y.slab, zLabel],
      text: t.sharedTable,
      sub: t.sharedTableSub,
      color: PALETTE.emb,
      anchor: "left",
    },
    {
      p: [rightX, (Y.pos + Y.x) / 2, zLabel],
      text: "E(k) + E(v) → PosEmb",
      sub: "x_e, x_a",
      color: PALETTE.pos,
      anchor: "left",
    },
    {
      p: [rightX, (Y.enc + yEventTop) / 2, zLabel],
      text: "Event Encoder",
      sub: `${t.nLayers(d.event)} · ${t.eachEventAlone}`,
      color: PALETTE.event,
      anchor: "left",
    },
    {
      p: [rightX, yPlus, zLabel],
      text: "z_e = z′_e + z_t",
      sub: t.evtPlusCalendar,
      color: PALETTE.time,
      anchor: "left",
    },
    {
      p: [historyX, yMerge, zLabel],
      text: "z = [z_a : z_e]",
      sub: t.concatenate,
      color: PALETTE.pos,
      anchor: "left",
    },
    {
      p: [historyRadius + 0.6, historyRingCenter[1], zLabel],
      text: "History Encoder",
      sub: `${t.nLayers(d.history)} · ${t.ropeOn("t_e")}`,
      color: PALETTE.history,
      anchor: "left",
    },
    {
      p: [historyX, yZh, zLabel],
      text: "z_h",
      sub: t.userRecord,
      color: PALETTE.history,
      anchor: "left",
    },
  );

  return {
    id: `backbone-${cfg.id}`,
    boxes,
    glowBoxes,
    parts,
    rings,
    lines,
    plus,
    labels,
    bounds: computeBounds(boxes, glowBoxes, rings, lines, labels),
    yTop: yZh,
  };
}
