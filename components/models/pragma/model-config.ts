/**
 * PRAGMA model family — Table 1 of the paper (arXiv:2604.08649).
 * Everything else in the visualiser is derived from this one table.
 */

export type ModelSize = "S" | "M" | "L";
export type EncoderId = "profile" | "event" | "history";

export interface ModelConfig {
  id: ModelSize;
  name: string;
  params: string;
  dModel: number;
  dFfn: number;
  depth: Record<EncoderId, number>;
  heads: number;
}

export const MODELS: Record<ModelSize, ModelConfig> = {
  S: {
    id: "S",
    name: "PRAGMA-S",
    params: "10M",
    dModel: 192,
    dFfn: 768,
    depth: { profile: 1, event: 5, history: 2 },
    heads: 3,
  },
  M: {
    id: "M",
    name: "PRAGMA-M",
    params: "100M",
    dModel: 512,
    dFfn: 2048,
    depth: { profile: 3, event: 16, history: 6 },
    heads: 8,
  },
  L: {
    id: "L",
    name: "PRAGMA-L",
    params: "1B",
    dModel: 1024,
    dFfn: 4096,
    depth: { profile: 9, event: 45, history: 18 },
    heads: 16,
  },
};

export const MODEL_SIZES: ModelSize[] = ["S", "M", "L"];

/** One prism in a drawn vector stands for this many dimensions. */
export const DIMS_PER_CELL = 64;

export interface DerivedConfig {
  headDim: number;
  /** Prisms per drawn vector (d_model / 64). */
  cells: number;
  totalLayers: number;
  totalHeads: number;
}

export function derive(cfg: ModelConfig): DerivedConfig {
  const totalLayers = cfg.depth.profile + cfg.depth.event + cfg.depth.history;
  return {
    headDim: cfg.dModel / cfg.heads,
    cells: cfg.dModel / DIMS_PER_CELL,
    totalLayers,
    totalHeads: totalLayers * cfg.heads,
  };
}

export function isModelSize(value: unknown): value is ModelSize {
  return value === "S" || value === "M" || value === "L";
}

export const ENCODER_NAMES: Record<EncoderId, string> = {
  profile: "Profile State Encoder",
  event: "Event Encoder",
  history: "History Encoder",
};

export interface LayerDims {
  /** Tokens in the sequence this layer sees. */
  n: number;
  input: [number, number];
  /** Query, key and value of one head. */
  qkv: [number, number];
  /** Attention weights of all heads. */
  attention: [number, number, number];
  concat: [number, number];
  ffnHidden: [number, number];
  output: [number, number];
}

/** Tensor shapes inside one Transformer layer for a sequence of n tokens. */
export function layerDims(cfg: ModelConfig, n: number): LayerDims {
  const { headDim } = derive(cfg);
  return {
    n,
    input: [n, cfg.dModel],
    qkv: [n, headDim],
    attention: [cfg.heads, n, n],
    concat: [n, cfg.heads * headDim],
    ffnHidden: [n, cfg.dFfn],
    output: [n, cfg.dModel],
  };
}
