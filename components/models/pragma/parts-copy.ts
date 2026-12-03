/**
 * The words of the hover cards, in English and Spanish. `parts-info.ts` adds
 * the numbers and the tensor shapes. The paper's names (the encoders, RoPE,
 * LayerNorm, Query / Key / Value) and its symbols are the same in both.
 */

import type { Lang } from "./lang";
import type { EncoderId } from "./model-config";
import type { ValueType } from "./sample-record";

type EncoderIo = Record<EncoderId, { input: string; output: string; time: string }>;

const en = {
  /** Cites the paper: "§2.3", "T1" for Table 1, "Eq1" for Equation 1. */
  src: (...refs: string[]) =>
    `Paper ${refs.map((r) => (r === "T1" ? "Table 1" : r === "Eq1" ? "Eq. 1" : r)).join(", ")}`,
  vtype: {
    special: "",
    categorical: "Categorical value: the whole string is a single token.",
    numerical:
      "Numerical value: mapped to a percentile bucket learned from training data, one token per bucket.",
    textual:
      "Textual value: split into subword tokens by a BPE-style tokeniser; the key is repeated for each piece.",
  } as Record<ValueType, string>,
  simulated: "Simulated teaching value, not a real PRAGMA activation.",
  standardMha:
    "Standard multi-head attention layout. The paper gives the widths, depths and head counts, not the projection details.",
  head: (h: number, total: number) => `head ${h} / ${total}`,
  heads: "heads",
  allHeads: "all heads",
  sequence: "sequence",
  nLayers: (n: number) => `${n} layer${n === 1 ? "" : "s"}`,
  layerOf: (i: number, depth: number) => `layer ${i} / ${depth}`,
  ropeOn: (symbol: string) => `RoPE on ${symbol}`,
  ropeLine: " RoPE rotates it by the token's time coordinate before queries and keys are compared.",
  encoderIo: {
    profile: {
      input: "x_a ∈ ℝ^(n_a × d)",
      output: "z_a ∈ ℝ^(n_a × d); only [USR] is passed on",
      time: "RoPE encodes t_a, the log-seconds since each life-long event.",
    },
    event: {
      input: "x_e,i ∈ ℝ^(n_i × d), one event at a time",
      output: "ẑ_e, same shape; [EVT] becomes z′_e",
      time: "No RoPE here: order inside an event comes from the within-field PosEmb.",
    },
    history: {
      input: "z = [z_a : z_e] ∈ ℝ^((1 + n_e) × d)",
      output: "z_h, same shape",
      time: "RoPE encodes t_e, the log-seconds to the most recent event.",
    },
  } as EncoderIo,

  // ---- Inside one layer ---------------------------------------------------
  lv: {
    in: {
      title: "Layer input",
      body: "One vector per token. This is the residual stream: each sub-block reads it and adds its result back.",
    },
    ln: {
      title: "LayerNorm (pre-norm)",
      body: "Normalises each token vector before the sub-block, not after it. The residual path itself stays untouched.",
    },
    proj: (hd: number, heads: number) =>
      `Each head projects every token to a query, a key and a value of ${hd} dimensions. All ${heads} heads do this in parallel on the same input.`,
    q: "What this token is looking for.",
    key: "What this token offers for matching.",
    v: "The information this token passes on to whoever attends to it.",
    attnTitle: (query: string, key: string) => `${query} attends to ${key}`,
    attn: (head: string, n: number) =>
      `Attention weight in ${head}. Each column is one query token; its weights over all ${n} keys sum to 1. Attention is bidirectional, so every token can see every other.`,
    headOut: {
      title: "Head output",
      body: "The values of all tokens, mixed according to this token's attention weights.",
    },
    concatTitle: "Concatenated heads",
    concat: (heads: number) =>
      `The ${heads} head outputs are laid end to end, giving back a vector of the full model width.`,
    wo: {
      title: "Output projection W_O",
      body: "Mixes the concatenated head outputs before they rejoin the residual stream.",
    },
    addTitle: "Residual add",
    add1: "The attention result is added to the vector that entered the layer, carried around on the side path.",
    add2: "The feed-forward result is added to the residual stream. Dropout of 0.1 is applied during training.",
    mid: {
      title: "After attention",
      body: "The residual stream after the attention sub-block. It now carries information gathered from the other tokens.",
    },
    ffn1Title: "FFN up-projection",
    ffn1: (ratio: number) =>
      `Expands each token on its own to the feed-forward width, ${ratio}× the model width.`,
    hidden: {
      title: "FFN hidden",
      body: "The widest tensor in the layer. GELU pushes negative values towards zero; the dark prisms stand for those.",
    },
    hiddenNote: "Which prisms are dark is decorative.",
    ffn2: {
      title: "FFN down-projection",
      body: "Brings each token back to the model width so it can rejoin the residual stream.",
    },
    outTitle: "Layer output",
    outLast: (encoder: string) =>
      `Same shape as the input. This is the last layer, so it is the output of the ${encoder}.`,
    outNext: (layer: number) => `Same shape as the input. It becomes the input of layer ${layer}.`,
    ropeShape: "rotates q and k, not v",
    rope: "Queries and keys are rotated by an angle that depends on each token's time coordinate, so their dot product depends on how far apart in time two tokens are. Nothing is added to the token vectors.",
    ropeNote: "The ring stands for the rotation; the paper does not give the frequency settings.",
  },

  // ---- The backbone --------------------------------------------------------
  encoder: (d: string, io: EncoderIo[EncoderId]) =>
    `A bidirectional Transformer with d = ${d}. In: ${io.input}. Out: ${io.output}. ${io.time} Click to open its layers.`,
  whereEvent: (n: number, name: string) => `Event #${n} · ${name}`,
  whereProfile: "Profile state",
  specialTitle: (key: string) => `${key} token`,
  evtToken:
    "A learnable token prepended to every event. Its output from the Event Encoder becomes the summary of the whole event.",
  usrToken:
    "A learnable token prepended to the profile state. Its output from the Profile State Encoder becomes the summary of the whole profile.",
  keyTitle: "Key",
  keyBody:
    "The semantic type of the field. Every key is a single token, and events and profile state share one key vocabulary of about 60 tokens.",
  valueTitle: "Value",
  raw: (value: string) => ` (raw: ${value})`,
  position: (pos: number) => ` Position within the field: ${pos}.`,
  vocabulary: " Values use a vocabulary of about 28k tokens.",
  dateTitle: "Timestamp",
  date: (hour: number, weekday: string, dayOfMonth: number) =>
    `Split into three calendar features: hour of day (${hour}), day of week (${weekday}) and day of month (${dayOfMonth}). Only events get calendar features.`,
  teTitle: "Time to last event",
  te: "Seconds between this event and the most recent one, squashed by a soft logarithm so old events do not swamp recent ones. The History Encoder reads it through RoPE.",
  taZeroTitle: (key: string) => `t_a for ${key} · 0`,
  taZero:
    "Ordinary profile fields describe the state at the evaluation point, so their temporal coordinate is 0. Only life-long events carry their own timestamp.",
  taSinceTitle: (value: string) => `Time since ${value}`,
  taSince:
    "A life-long event records the first time something happened. Its distance to the evaluation point survives even when the event history is truncated. The Profile State Encoder reads it through RoPE.",
  emb: {
    title: "Shared embedding table E",
    body: "One lookup table embeds every key and every value, for events and for profile state alike. The bar along the front ties the four slabs together: they are the same weights.",
  },
  embNote: "Drawn as four slabs joined by a bar; it is a single table.",
  embKeyTitle: "E(k) · key embedding",
  embValueTitle: "E(v) · value embedding",
  embVec:
    "Key and value are looked up separately in the shared table, then summed. This keeps the meaning of a field apart from the value it holds.",
  posemb: {
    title: "Sum + PosEmb",
    body: "The two embeddings are added, then a static sine/cosine positional encoding marks each value's position within its own field, not across fields.",
  },
  xEvent: {
    title: "x_e · event token embeddings",
    body: "One vector per token of the event. Each event is cut to at most 24 tokens.",
  },
  xProfile: {
    title: "x_a · profile token embeddings",
    body: "One vector per profile token. The profile state is cut to at most 200 tokens.",
  },
  layerExtra: {
    profile: "RoPE rotates its attention by t_a.",
    event:
      "Each event passes through on its own: tokens of different events do not attend to each other here. The three stacks share the same weights.",
    history: "RoPE rotates its attention by t_e.",
  } as Record<EncoderId, string>,
  layer: (heads: number, extra: string) =>
    `A bidirectional Transformer layer: self-attention over ${heads} parallel heads, then a feed-forward network. Pre-norm LayerNorm, GELU, dropout 0.1. ${extra} Click to open this layer.`,
  layerNote:
    "Plate shapes are a drawing choice: coloured strips are the parallel heads, the amber plate is the FFN.",
  encOutEventSelected: {
    title: "ẑ_e at [EVT]",
    body: "The [EVT] position of the Event Encoder output. It is the one vector carried forward as the event's summary.",
  },
  encOutEvent: {
    title: "ẑ_e · token-level outputs",
    body: "The Event Encoder's output for every token. The masked-modelling head uses these in pre-training; only the [EVT] position continues to the History Encoder.",
  },
  encOutProfileSelected: {
    title: "Profile output at [USR]",
    body: "The first element of the Profile State Encoder output. It is the one vector passed to the History Encoder.",
  },
  encOutProfile: {
    title: "Profile State Encoder outputs",
    body: "One output per profile token. Only the first, at [USR], is passed on.",
  },
  zprime: {
    title: "z′_e · event summary",
    body: "The [EVT] output of each event, used as its aggregated representation.",
  },
  za: {
    title: "z_a · profile summary",
    body: "The [USR] output of the Profile State Encoder. It travels up to become the first position of the History Encoder's input.",
  },
  proj: {
    title: "Proj · calendar projection",
    body: "Hour of day, day of week and day of month are turned into sine and cosine values, then embedded by two MLP layers into z_t.",
  },
  projNote: "Drawn once per event; it is one shared projection.",
  zt: {
    title: "z_t · calendar features",
    body: "The embedded calendar features of the event. They let the model see daily and weekly cycles.",
  },
  plus: {
    title: "Add calendar features",
    body: "The calendar embedding is added to the event summary, element by element.",
  },
  ze: {
    title: "z_e · calendar-augmented event",
    body: "The event summary with its calendar features added. One vector per event enters the History Encoder.",
  },
  zTitle: (lane: number) =>
    lane === 0 ? "z · position 0 ([USR])" : `z · position ${lane} ([EVT] #${lane})`,
  z: "The profile summary and the event summaries are concatenated into one sequence. Here n_e = 3, so the sequence has four positions.",
  ropeShape: "rotary positional embedding",
  ropeProfile:
    "Inside attention, queries and keys are rotated by an angle that depends on each token's time since its life-long event. It is a rotation applied in attention, not a vector added to the tokens.",
  ropeHistory:
    "Inside attention, queries and keys are rotated by an angle that depends on each event's time to the last event (0 for the [USR] position). This is how the History Encoder knows how far apart events are.",
  ropeNote: "The spinning ring stands for the rotation; the paper does not give the frequency settings.",
  zhTitle: (lane: number) =>
    lane === 0 ? "z_h,0 · [USR] output" : `z_h,${lane} · [EVT] #${lane} output`,
  zh: "The representation of the user record. In pre-training it feeds the masked-modelling head; downstream it is the embedding that probes and LoRA fine-tuning build on.",
};

/** Spanish is typed against English, so the two can never drift apart. */
export type PartsCopy = typeof en;

const es: PartsCopy = {
  src: (...refs) =>
    `Artículo ${refs.map((r) => (r === "T1" ? "Tabla 1" : r === "Eq1" ? "Ec. 1" : r)).join(", ")}`,
  vtype: {
    special: "",
    categorical: "Valor categórico: toda la cadena es un único token.",
    numerical:
      "Valor numérico: se asigna a un intervalo de percentiles aprendido de los datos de entrenamiento, con un token por intervalo.",
    textual:
      "Valor textual: un tokenizador de tipo BPE lo divide en subpalabras; la clave se repite para cada fragmento.",
  },
  simulated: "Valor simulado con fines didácticos, no es una activación real de PRAGMA.",
  standardMha:
    "Disposición estándar de la atención multicabeza. El artículo da los anchos, las profundidades y el número de cabezas, no los detalles de las proyecciones.",
  head: (h, total) => `cabeza ${h} / ${total}`,
  heads: "cabezas",
  allHeads: "todas las cabezas",
  sequence: "secuencia",
  nLayers: (n) => `${n} capa${n === 1 ? "" : "s"}`,
  layerOf: (i, depth) => `capa ${i} / ${depth}`,
  ropeOn: (symbol) => `RoPE sobre ${symbol}`,
  ropeLine: " RoPE lo rota según la coordenada temporal del token antes de comparar queries y keys.",
  encoderIo: {
    profile: {
      input: "x_a ∈ ℝ^(n_a × d)",
      output: "z_a ∈ ℝ^(n_a × d); solo [USR] sigue adelante",
      time: "RoPE codifica t_a, el logaritmo de los segundos transcurridos desde cada evento vitalicio.",
    },
    event: {
      input: "x_e,i ∈ ℝ^(n_i × d), un evento cada vez",
      output: "ẑ_e, con la misma forma; [EVT] pasa a ser z′_e",
      time: "Aquí no hay RoPE: el orden dentro de un evento lo da el PosEmb interno de cada campo.",
    },
    history: {
      input: "z = [z_a : z_e] ∈ ℝ^((1 + n_e) × d)",
      output: "z_h, con la misma forma",
      time: "RoPE codifica t_e, el logaritmo de los segundos hasta el evento más reciente.",
    },
  },

  lv: {
    in: {
      title: "Entrada de la capa",
      body: "Un vector por token. Es el flujo residual: cada subbloque lo lee y le suma su resultado.",
    },
    ln: {
      title: "LayerNorm (pre-norm)",
      body: "Normaliza el vector de cada token antes del subbloque, no después. El camino residual queda intacto.",
    },
    proj: (hd, heads) =>
      `Cada cabeza proyecta cada token a una query, una key y un value de ${hd} dimensiones. Las ${heads} cabezas lo hacen en paralelo sobre la misma entrada.`,
    q: "Lo que este token busca.",
    key: "Lo que este token ofrece para la comparación.",
    v: "La información que este token entrega a quien le presta atención.",
    attnTitle: (query, key) => `${query} atiende a ${key}`,
    attn: (head, n) =>
      `Peso de atención en la ${head}. Cada columna es un token de consulta; sus pesos sobre las ${n} keys suman 1. La atención es bidireccional, así que cada token puede ver a todos los demás.`,
    headOut: {
      title: "Salida de la cabeza",
      body: "Los values de todos los tokens, mezclados según los pesos de atención de este token.",
    },
    concatTitle: "Cabezas concatenadas",
    concat: (heads) =>
      `Las salidas de las ${heads} cabezas se colocan una a continuación de otra y devuelven un vector con el ancho completo del modelo.`,
    wo: {
      title: "Proyección de salida W_O",
      body: "Mezcla las salidas concatenadas de las cabezas antes de que vuelvan al flujo residual.",
    },
    addTitle: "Suma residual",
    add1: "El resultado de la atención se suma al vector que entró en la capa, que viaja por el camino lateral.",
    add2: "El resultado de la red feed-forward se suma al flujo residual. Durante el entrenamiento se aplica un dropout de 0,1.",
    mid: {
      title: "Después de la atención",
      body: "El flujo residual tras el subbloque de atención. Ahora lleva información recogida de los demás tokens.",
    },
    ffn1Title: "FFN, proyección de subida",
    ffn1: (ratio) =>
      `Expande cada token por separado hasta el ancho de la red feed-forward, ${ratio}× el ancho del modelo.`,
    hidden: {
      title: "FFN, capa oculta",
      body: "El tensor más ancho de la capa. GELU empuja los valores negativos hacia cero; los prismas oscuros los representan.",
    },
    hiddenNote: "Qué prismas aparecen oscuros es decorativo.",
    ffn2: {
      title: "FFN, proyección de bajada",
      body: "Devuelve cada token al ancho del modelo para que pueda volver al flujo residual.",
    },
    outTitle: "Salida de la capa",
    outLast: (encoder) =>
      `Misma forma que la entrada. Es la última capa, así que es la salida del ${encoder}.`,
    outNext: (layer) => `Misma forma que la entrada. Pasa a ser la entrada de la capa ${layer}.`,
    ropeShape: "rota q y k, no v",
    rope: "Las queries y las keys se rotan un ángulo que depende de la coordenada temporal de cada token, de modo que su producto escalar depende de la distancia en el tiempo entre dos tokens. No se suma nada a los vectores de los tokens.",
    ropeNote: "El anillo representa la rotación; el artículo no da los ajustes de frecuencia.",
  },

  encoder: (d, io) =>
    `Un Transformer bidireccional con d = ${d}. Entrada: ${io.input}. Salida: ${io.output}. ${io.time} Haz clic para abrir sus capas.`,
  whereEvent: (n, name) => `Evento n.º ${n} · ${name}`,
  whereProfile: "Estado del perfil",
  specialTitle: (key) => `Token ${key}`,
  evtToken:
    "Un token entrenable que se antepone a cada evento. Su salida del Event Encoder pasa a ser el resumen de todo el evento.",
  usrToken:
    "Un token entrenable que se antepone al estado del perfil. Su salida del Profile State Encoder pasa a ser el resumen de todo el perfil.",
  keyTitle: "Clave",
  keyBody:
    "El tipo semántico del campo. Cada clave es un único token, y los eventos y el estado del perfil comparten un vocabulario de claves de unos 60 tokens.",
  valueTitle: "Valor",
  raw: (value) => ` (original: ${value})`,
  position: (pos) => ` Posición dentro del campo: ${pos}.`,
  vocabulary: " Los valores usan un vocabulario de unos 28 000 tokens.",
  dateTitle: "Marca de tiempo",
  date: (hour, weekday, dayOfMonth) =>
    `Se divide en tres rasgos de calendario: hora del día (${hour}), día de la semana (${weekday}) y día del mes (${dayOfMonth}). Solo los eventos tienen rasgos de calendario.`,
  teTitle: "Tiempo hasta el último evento",
  te: "Segundos entre este evento y el más reciente, comprimidos con un logaritmo suave para que los eventos antiguos no eclipsen a los recientes. El History Encoder lo lee a través de RoPE.",
  taZeroTitle: (key) => `t_a de ${key} · 0`,
  taZero:
    "Los campos ordinarios del perfil describen el estado en el punto de evaluación, así que su coordenada temporal es 0. Solo los eventos vitalicios llevan su propia marca de tiempo.",
  taSinceTitle: (value) => `Tiempo desde ${value}`,
  taSince:
    "Un evento vitalicio registra la primera vez que ocurrió algo. Su distancia al punto de evaluación se conserva aunque el historial de eventos esté truncado. El Profile State Encoder lo lee a través de RoPE.",
  emb: {
    title: "Tabla de embeddings compartida E",
    body: "Una sola tabla de búsqueda convierte en embedding cada clave y cada valor, tanto de los eventos como del estado del perfil. La barra del frente une los cuatro bloques: son los mismos pesos.",
  },
  embNote: "Dibujada como cuatro bloques unidos por una barra; es una sola tabla.",
  embKeyTitle: "E(k) · embedding de la clave",
  embValueTitle: "E(v) · embedding del valor",
  embVec:
    "La clave y el valor se buscan por separado en la tabla compartida y después se suman. Así el significado de un campo queda separado del valor que contiene.",
  posemb: {
    title: "Suma + PosEmb",
    body: "Los dos embeddings se suman y después una codificación posicional fija de senos y cosenos marca la posición de cada valor dentro de su propio campo, no entre campos.",
  },
  xEvent: {
    title: "x_e · embeddings de los tokens del evento",
    body: "Un vector por token del evento. Cada evento se recorta a 24 tokens como máximo.",
  },
  xProfile: {
    title: "x_a · embeddings de los tokens del perfil",
    body: "Un vector por token del perfil. El estado del perfil se recorta a 200 tokens como máximo.",
  },
  layerExtra: {
    profile: "RoPE rota su atención según t_a.",
    event:
      "Cada evento pasa por separado: aquí los tokens de eventos distintos no se atienden entre sí. Las tres pilas comparten los mismos pesos.",
    history: "RoPE rota su atención según t_e.",
  },
  layer: (heads, extra) =>
    `Una capa Transformer bidireccional: autoatención con ${heads} cabezas en paralelo y después una red feed-forward. LayerNorm pre-norm, GELU, dropout 0,1. ${extra} Haz clic para abrir esta capa.`,
  layerNote:
    "La forma de las placas es una decisión de dibujo: las tiras de color son las cabezas en paralelo y la placa ámbar es la FFN.",
  encOutEventSelected: {
    title: "ẑ_e en [EVT]",
    body: "La posición [EVT] de la salida del Event Encoder. Es el único vector que sigue adelante como resumen del evento.",
  },
  encOutEvent: {
    title: "ẑ_e · salidas por token",
    body: "La salida del Event Encoder para cada token. La cabeza de modelado enmascarado las usa en el preentrenamiento; solo la posición [EVT] continúa hacia el History Encoder.",
  },
  encOutProfileSelected: {
    title: "Salida del perfil en [USR]",
    body: "El primer elemento de la salida del Profile State Encoder. Es el único vector que pasa al History Encoder.",
  },
  encOutProfile: {
    title: "Salidas del Profile State Encoder",
    body: "Una salida por token del perfil. Solo la primera, en [USR], sigue adelante.",
  },
  zprime: {
    title: "z′_e · resumen del evento",
    body: "La salida [EVT] de cada evento, usada como su representación agregada.",
  },
  za: {
    title: "z_a · resumen del perfil",
    body: "La salida [USR] del Profile State Encoder. Sube hasta convertirse en la primera posición de la entrada del History Encoder.",
  },
  proj: {
    title: "Proj · proyección de calendario",
    body: "La hora del día, el día de la semana y el día del mes se convierten en valores de seno y coseno, y dos capas MLP los transforman en z_t.",
  },
  projNote: "Dibujada una vez por evento; es una sola proyección compartida.",
  zt: {
    title: "z_t · rasgos de calendario",
    body: "Los rasgos de calendario del evento, ya como embedding. Permiten al modelo ver los ciclos diarios y semanales.",
  },
  plus: {
    title: "Sumar los rasgos de calendario",
    body: "El embedding de calendario se suma al resumen del evento, elemento a elemento.",
  },
  ze: {
    title: "z_e · evento con calendario",
    body: "El resumen del evento con sus rasgos de calendario sumados. Un vector por evento entra en el History Encoder.",
  },
  zTitle: (lane) =>
    lane === 0 ? "z · posición 0 ([USR])" : `z · posición ${lane} ([EVT] n.º ${lane})`,
  z: "El resumen del perfil y los resúmenes de los eventos se concatenan en una sola secuencia. Aquí n_e = 3, así que la secuencia tiene cuatro posiciones.",
  ropeShape: "embedding posicional rotatorio",
  ropeProfile:
    "Dentro de la atención, las queries y las keys se rotan un ángulo que depende del tiempo transcurrido desde el evento vitalicio de cada token. Es una rotación aplicada en la atención, no un vector que se suma a los tokens.",
  ropeHistory:
    "Dentro de la atención, las queries y las keys se rotan un ángulo que depende del tiempo de cada evento hasta el último (0 para la posición [USR]). Así sabe el History Encoder cuánto separa a los eventos.",
  ropeNote: "El anillo que gira representa la rotación; el artículo no da los ajustes de frecuencia.",
  zhTitle: (lane) =>
    lane === 0 ? "z_h,0 · salida de [USR]" : `z_h,${lane} · salida de [EVT] n.º ${lane}`,
  zh: "La representación del registro del usuario. En el preentrenamiento alimenta la cabeza de modelado enmascarado; después es el embedding sobre el que trabajan las sondas y el ajuste fino con LoRA.",
};

export const COPY: Record<Lang, PartsCopy> = { en, es };
