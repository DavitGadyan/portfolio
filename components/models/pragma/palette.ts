/** One colour system shared by the 3D scene and the HTML overlays. */
export const PALETTE = {
  bg: "#04050a",
  profile: "#4c8dff",
  event: "#34d399",
  history: "#a78bfa",
  ffn: "#f5a623",
  time: "#2dd4bf",
  emb: "#f29bb0",
  pos: "#aeb6d6",
  tokenKey: "#eebb96",
  tokenValue: "#f6dcc9",
  special: "#ff9a52",
} as const;

export type Tone = keyof typeof PALETTE;
