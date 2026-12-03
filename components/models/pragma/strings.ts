/**
 * Every string of the viewer's chrome (HUD, scene labels, 2D diagram), in
 * English and Spanish. Hover copy lives in `parts-copy.ts`.
 *
 * The paper's own names stay as they are in both languages: the three
 * encoders, LayerNorm, RoPE, FFN, GELU, Query / Key / Value, the symbols and
 * the token values of the sample record.
 */

import type { Lang } from "./lang";

export interface UiStrings {
  loading: string;
  // ---- HUD: model panel
  title: string;
  subtitle: string;
  hideDetails: string;
  showDetails: string;
  modelSize: string;
  view: string;
  view3d: string;
  view2d: string;
  parameters: string;
  headsByDim: string;
  layersByEncoder: string;
  totalLayers: string;
  // ---- HUD: layer panel
  layerExplorer: string;
  backbone: string;
  insideLayer: string;
  layerOf: (index: number, depth: number) => string;
  encoder: string;
  event: string;
  eventN: (n: number) => string;
  previousLayer: string;
  nextLayer: string;
  layers: string;
  layerN: (n: number) => string;
  tensorShapes: (n: number) => string;
  inputX: string;
  qkvPerHead: (heads: number) => string;
  attentionWeights: string;
  ffnHidden: string;
  output: string;
  sameWidths: string;
  openLayer: string;
  openLayerHint: string;
  // ---- HUD: controls
  pause: string;
  play: string;
  labels: string;
  resetView: string;
  controlsHint: string;
  // ---- Legend
  legend: string;
  tokenVectors: string;
  attentionWeight: string;
  feedForward: string;
  ffnPlate: string;
  timeAndRope: string;
  embeddingTable: string;
  keyValueTokens: string;
  legendNote: (dModel: string, cells: number) => string;
  // ---- Canvas and 2D view
  sceneBackbone: (name: string) => string;
  sceneLayer: (layer: number, encoder: string, name: string) => string;
  diagramStats: (name: string, params: string, dModel: string, dFfn: string, heads: number) => string;
  diagramNote: string;
  diagramLabel: (name: string) => string;
  openItsLayers: (title: string) => string;
  illustrative: string;
  // ---- Scene labels and 2D diagram captions
  nLayers: (n: number) => string;
  profileState: string;
  profileStateSub: string;
  ropeOn: (symbol: string) => string;
  usrOutput: string;
  events: string;
  eventsSub: string;
  sharedTable: string;
  sharedTableSub: string;
  eachEventAlone: string;
  evtPlusCalendar: string;
  concatenate: string;
  userRecord: string;
  layerInput: string;
  preNorm: string;
  headsEach: (heads: number, from: number, to: number) => string;
  perHead: (shape: string) => string;
  simulated: string;
  headOutputs: string;
  residual: string;
  ffnUp: string;
  ffnDown: string;
  geluHidden: string;
  layerOutput: string;
  timeToLastEvent: [string, string];
  keys: string;
  values: string;
  timestamps: string;
  profileStateTitle: string;
  timeSinceLifelong: [string, string];
}

export const UI: Record<Lang, UiStrings> = {
  en: {
    loading: "Loading the PRAGMA backbone…",
    title: "PRAGMA backbone",
    subtitle: "Figure 4 of the paper, made explorable",
    hideDetails: "Hide details",
    showDetails: "Show details",
    modelSize: "Model size",
    view: "View",
    view3d: "3D model",
    view2d: "2D diagram",
    parameters: "Parameters",
    headsByDim: "Heads × head dim",
    layersByEncoder: "Layers: profile / event / history",
    totalLayers: "Total layers",
    layerExplorer: "Layer explorer",
    backbone: "← Backbone",
    insideLayer: "inside one layer",
    layerOf: (i, depth) => `layer ${i} / ${depth}`,
    encoder: "Encoder",
    event: "Event",
    eventN: (n) => `Event #${n}`,
    previousLayer: "Previous layer",
    nextLayer: "Next layer",
    layers: "Layers",
    layerN: (n) => `Layer ${n}`,
    tensorShapes: (n) => `Tensor shapes · n = ${n} tokens here`,
    inputX: "Input x",
    qkvPerHead: (heads) => `q, k, v per head (${heads} heads)`,
    attentionWeights: "Attention weights",
    ffnHidden: "FFN hidden",
    output: "Output",
    sameWidths:
      "Every layer of every encoder has these same widths. Heads run in parallel inside a layer; layers run one after another.",
    openLayer: "Open a layer",
    openLayerHint: "Click any layer plate to see the network inside it, or open one here:",
    pause: "Pause",
    play: "Play",
    labels: "Labels",
    resetView: "Reset view",
    controlsHint: "Drag to orbit · scroll to zoom · right-drag to pan · hover any part",
    legend: "Legend",
    tokenVectors: "Token vectors",
    attentionWeight: "Attention weight",
    feedForward: "Feed-forward",
    ffnPlate: "Feed-forward plate",
    timeAndRope: "Time and RoPE",
    embeddingTable: "Shared embedding table",
    keyValueTokens: "Key and value tokens",
    legendNote: (dModel, cells) =>
      `1 prism = 64 dims, so a vector of ${dModel} is ${cells} prisms. Prism shading is decorative, not real activations. The record is synthetic.`,
    sceneBackbone: (name) => `3D model of the ${name} backbone`,
    sceneLayer: (layer, encoder, name) => `3D view inside layer ${layer} of the ${encoder} of ${name}`,
    diagramStats: (name, params, dModel, dFfn, heads) =>
      `${name} · ${params} parameters · d_model ${dModel} · d_ffn ${dFfn} · ${heads} heads × 64`,
    diagramNote:
      "Laid out like Figure 4 of the paper. Shapes in teal use the paper's notation: n_i tokens in event i, n_e events, n_a profile tokens. Hover any block; click an encoder to open its layers.",
    diagramLabel: (name) =>
      `PRAGMA backbone diagram for ${name}: events and profile state are embedded, encoded by the Event Encoder and the Profile State Encoder, then fused by the History Encoder into z_h.`,
    openItsLayers: (title) => `${title}: open its layers`,
    illustrative: "Illustrative:",
    nLayers: (n) => `${n} layer${n === 1 ? "" : "s"}`,
    profileState: "Profile state",
    profileStateSub: "keys · values · time since life-long events",
    ropeOn: (symbol) => `RoPE on ${symbol}`,
    usrOutput: "[USR] output",
    events: "Events",
    eventsSub: "keys · values · timestamp · time to last event",
    sharedTable: "Shared embedding table E",
    sharedTableSub: "one table for every key and value",
    eachEventAlone: "each event on its own",
    evtPlusCalendar: "[EVT] output + calendar features",
    concatenate: "concatenate",
    userRecord: "user-record representation",
    layerInput: "x · layer input",
    preNorm: "pre-norm",
    headsEach: (heads, from, to) => `${heads} heads · ${from} → ${to} each`,
    perHead: (shape) => `per head ${shape}`,
    simulated: "simulated",
    headOutputs: "Head outputs",
    residual: "+ residual",
    ffnUp: "FFN up",
    ffnDown: "FFN down",
    geluHidden: "GELU · hidden",
    layerOutput: "layer output",
    timeToLastEvent: ["Time to", "Last Event"],
    keys: "Keys",
    values: "Values",
    timestamps: "Timestamps",
    profileStateTitle: "Profile State",
    timeSinceLifelong: ["Time since", "Life-long Events"],
  },
  es: {
    loading: "Cargando el backbone de PRAGMA…",
    title: "Backbone de PRAGMA",
    subtitle: "La figura 4 del artículo, hecha explorable",
    hideDetails: "Ocultar detalles",
    showDetails: "Mostrar detalles",
    modelSize: "Tamaño del modelo",
    view: "Vista",
    view3d: "Modelo 3D",
    view2d: "Diagrama 2D",
    parameters: "Parámetros",
    headsByDim: "Cabezas × dim. por cabeza",
    layersByEncoder: "Capas: profile / event / history",
    totalLayers: "Capas en total",
    layerExplorer: "Explorador de capas",
    backbone: "← Backbone",
    insideLayer: "dentro de una capa",
    layerOf: (i, depth) => `capa ${i} / ${depth}`,
    encoder: "Encoder",
    event: "Evento",
    eventN: (n) => `Evento n.º ${n}`,
    previousLayer: "Capa anterior",
    nextLayer: "Capa siguiente",
    layers: "Capas",
    layerN: (n) => `Capa ${n}`,
    tensorShapes: (n) => `Formas de los tensores · n = ${n} tokens aquí`,
    inputX: "Entrada x",
    qkvPerHead: (heads) => `q, k, v por cabeza (${heads} cabezas)`,
    attentionWeights: "Pesos de atención",
    ffnHidden: "FFN oculta",
    output: "Salida",
    sameWidths:
      "Todas las capas de todos los encoders tienen estos mismos anchos. Las cabezas trabajan en paralelo dentro de una capa; las capas van una detrás de otra.",
    openLayer: "Abrir una capa",
    openLayerHint: "Haz clic en la placa de cualquier capa para ver la red que hay dentro, o abre una aquí:",
    pause: "Pausa",
    play: "Reproducir",
    labels: "Etiquetas",
    resetView: "Restablecer vista",
    controlsHint:
      "Arrastra para orbitar · rueda para acercar · botón derecho para desplazar · pasa el cursor por cualquier pieza",
    legend: "Leyenda",
    tokenVectors: "Vectores de los tokens",
    attentionWeight: "Peso de atención",
    feedForward: "Feed-forward",
    ffnPlate: "Placa feed-forward",
    timeAndRope: "Tiempo y RoPE",
    embeddingTable: "Tabla de embeddings compartida",
    keyValueTokens: "Tokens de clave y de valor",
    legendNote: (dModel, cells) =>
      `1 prisma = 64 dimensiones, así que un vector de ${dModel} son ${cells} prismas. El sombreado de los prismas es decorativo, no son activaciones reales. El registro es sintético.`,
    sceneBackbone: (name) => `Modelo 3D del backbone de ${name}`,
    sceneLayer: (layer, encoder, name) => `Vista 3D del interior de la capa ${layer} del ${encoder} de ${name}`,
    diagramStats: (name, params, dModel, dFfn, heads) =>
      `${name} · ${params} de parámetros · d_model ${dModel} · d_ffn ${dFfn} · ${heads} cabezas × 64`,
    diagramNote:
      "Dispuesto como la figura 4 del artículo. Las formas en verde azulado usan la notación del artículo: n_i tokens en el evento i, n_e eventos, n_a tokens de perfil. Pasa el cursor por cualquier bloque; haz clic en un encoder para abrir sus capas.",
    diagramLabel: (name) =>
      `Diagrama del backbone de PRAGMA para ${name}: los eventos y el estado del perfil se convierten en embeddings, pasan por el Event Encoder y el Profile State Encoder, y el History Encoder los fusiona en z_h.`,
    openItsLayers: (title) => `${title}: abrir sus capas`,
    illustrative: "Ilustrativo:",
    nLayers: (n) => `${n} capa${n === 1 ? "" : "s"}`,
    profileState: "Estado del perfil",
    profileStateSub: "claves · valores · tiempo desde eventos vitalicios",
    ropeOn: (symbol) => `RoPE sobre ${symbol}`,
    usrOutput: "salida de [USR]",
    events: "Eventos",
    eventsSub: "claves · valores · fecha · tiempo al último evento",
    sharedTable: "Tabla de embeddings compartida E",
    sharedTableSub: "una tabla para claves y valores",
    eachEventAlone: "cada evento aparte",
    evtPlusCalendar: "salida [EVT] + calendario",
    concatenate: "concatenar",
    userRecord: "representación del registro",
    layerInput: "x · entrada de la capa",
    preNorm: "pre-norm",
    headsEach: (heads, from, to) => `${heads} cabezas · ${from} → ${to} cada una`,
    perHead: (shape) => `por cabeza ${shape}`,
    simulated: "simulados",
    headOutputs: "Salidas de las cabezas",
    residual: "+ residual",
    ffnUp: "FFN, subida",
    ffnDown: "FFN, bajada",
    geluHidden: "GELU · oculta",
    layerOutput: "salida de la capa",
    timeToLastEvent: ["Tiempo hasta el", "último evento"],
    keys: "Claves",
    values: "Valores",
    timestamps: "Marcas de tiempo",
    profileStateTitle: "Estado del perfil",
    timeSinceLifelong: ["Tiempo desde los", "eventos vitalicios"],
  },
};
