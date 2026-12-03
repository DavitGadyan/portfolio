import type { Localized } from '@/lib/content/types';
import { MODELS, MODEL_SIZES, derive } from '@/components/models/pragma/model-config';

export const MODELS_PATH = '/materials/models/';
export const modelPath = (id: string) => `${MODELS_PATH}${id}/`;

const L = (en: string, es: string): Localized<string> => ({ en, es });

export interface ModelSection {
  id: string;
  title: Localized<string>;
  intro?: Localized<string>;
  list?: Localized<string>[];
  table?: { head: Localized<string[]>; rows: string[][] };
}

/**
 * One explorable model under /materials/models/. Its page shows only the viewer; the text and the table here are what
 * crawlers, llms.txt and visitors without JavaScript get instead. The 3D viewer itself is
 * registered by id in components/materials/ModelStage.tsx and is the only place that imports three.js.
 */
export interface ModelDoc {
  id: 'pragma';
  name: string;
  title: Localized<string>;
  tagline: Localized<string>;
  description: Localized<string>;
  /** Short line on the folder tile and in the search result. */
  facts: Localized<string>;
  sections: ModelSection[];
  source: { text: Localized<string>; label: string; url: string };
}

const n = (x: number) => x.toLocaleString('en-US');

const pragma: ModelDoc = {
  id: 'pragma',
  name: 'PRAGMA',
  title: L('PRAGMA Backbone in 3D', 'El backbone de PRAGMA en 3D'),
  tagline: L(
    'The backbone of PRAGMA, the Revolut foundation model for banking event sequences, as a 3D model you can orbit, open layer by layer and compare across its three sizes.',
    'El backbone de PRAGMA, el modelo fundacional de Revolut para secuencias de eventos bancarios, como un modelo 3D que puedes orbitar, abrir capa a capa y comparar en sus tres tamaños.',
  ),
  description: L(
    'An explorable 3D model of the PRAGMA backbone, the foundation model for banking event sequences from Revolut Research and NVIDIA (arXiv:2604.08649): the Profile State, Event and History encoders, every Transformer layer with its heads, attention, feed-forward network and tensor shapes, and Figure 4 of the paper as an interactive 2D diagram, in sizes S, M and L.',
    'Un modelo 3D explorable del backbone de PRAGMA, el modelo fundacional para secuencias de eventos bancarios de Revolut Research y NVIDIA (arXiv:2604.08649): los encoders Profile State, Event y History, cada capa Transformer con sus cabezas, la atención, la red feed-forward y las formas de los tensores, y la figura 4 del artículo como diagrama 2D interactivo, en los tamaños S, M y L.',
  ),
  facts: L('3 sizes · 10M to 1B parameters', '3 tamaños · de 10M a 1B de parámetros'),
  sections: [
    {
      id: 'sizes',
      title: L('Model sizes', 'Tamaños del modelo'),
      intro: L(
        'Table 1 of the paper: three sizes of one architecture. The width divided by the number of heads gives 64 dimensions per head in all three. The S / M / L switch in the viewer redraws the whole model from these numbers.',
        'La tabla 1 del artículo: tres tamaños de una misma arquitectura. El ancho dividido entre el número de cabezas da 64 dimensiones por cabeza en los tres. El selector S / M / L del visor redibuja todo el modelo a partir de estos números.',
      ),
      table: {
        head: {
          en: ['Model', 'Parameters', 'd_model', 'd_ffn', 'Heads', 'Profile State Encoder', 'Event Encoder', 'History Encoder', 'Layers in total'],
          es: ['Modelo', 'Parámetros', 'd_model', 'd_ffn', 'Cabezas', 'Profile State Encoder', 'Event Encoder', 'History Encoder', 'Capas en total'],
        },
        rows: MODEL_SIZES.map((id) => {
          const m = MODELS[id];
          return [m.name, m.params, n(m.dModel), n(m.dFfn), String(m.heads), String(m.depth.profile), String(m.depth.event), String(m.depth.history), String(derive(m).totalLayers)];
        }),
      },
    },
    {
      id: 'views',
      title: L('Three views', 'Tres vistas'),
      list: [
        L(
          '3D model: the whole backbone. Data rises from the tokens through the shared embedding table, the Profile State and Event encoders, and the History Encoder to z_h, the representation of the user record.',
          'Modelo 3D: el backbone completo. Los datos suben desde los tokens por la tabla de embeddings compartida, los encoders Profile State y Event, y el History Encoder hasta z_h, la representación del registro del usuario.',
        ),
        L(
          'Inside a layer: click any layer plate, or use the layer panel, to see that layer\'s heads, Query, Key and Value, attention weights, feed-forward network and residual paths, with the tensor shape at every step.',
          'Dentro de una capa: haz clic en la placa de cualquier capa, o usa el panel de capas, para ver sus cabezas, Query, Key y Value, los pesos de atención, la red feed-forward y los caminos residuales, con la forma del tensor en cada paso.',
        ),
        L(
          '2D diagram: the same architecture laid out like Figure 4 of the paper. Click an encoder to open its layers.',
          'Diagrama 2D: la misma arquitectura dispuesta como la figura 4 del artículo. Haz clic en un encoder para abrir sus capas.',
        ),
      ],
    },
    {
      id: 'use',
      title: L('How to use it', 'Cómo se usa'),
      list: [
        L('Drag to orbit, scroll to zoom, right-drag to pan. Hover any part for an explanation with its paper section.', 'Arrastra para orbitar, usa la rueda para acercar y arrastra con el botón derecho para desplazar. Pasa el cursor por cualquier pieza para ver su explicación y la sección del artículo.'),
        L('Switch the model size with S / M / L in the top-left panel.', 'Cambia el tamaño del modelo con S / M / L en el panel superior izquierdo.'),
        L('Step through layers with the arrows; "← Backbone" goes back to the whole model.', 'Recorre las capas con las flechas; «← Backbone» vuelve al modelo completo.'),
        L('Pause, Labels and Reset view are in the bottom-right corner. The address bar keeps the open model, view and layer, so a link reopens the same place.', 'Pausa, Etiquetas y Restablecer vista están en la esquina inferior derecha. La barra de direcciones guarda el modelo, la vista y la capa abiertos, así que un enlace vuelve a abrir el mismo punto.'),
      ],
    },
    {
      id: 'real',
      title: L('What is real and what is not', 'Qué es real y qué no'),
      intro: L(
        'Widths, depths, head counts and the data flow come from the paper. The example record is synthetic, the shading of the prisms is decorative, and the attention weights are simulated. The split of attention into W_Q, W_K, W_V and W_O is the standard multi-head layout; the paper does not detail it. The hover cards mark each of these.',
        'Los anchos, las profundidades, el número de cabezas y el flujo de datos salen del artículo. El registro de ejemplo es sintético, el sombreado de los prismas es decorativo y los pesos de atención están simulados. La división de la atención en W_Q, W_K, W_V y W_O es la disposición multicabeza estándar; el artículo no la detalla. Las tarjetas emergentes marcan cada uno de estos casos.',
      ),
    },
  ],
  source: {
    text: L(
      'Source: "PRAGMA: Revolut Foundation Model", Revolut Research and NVIDIA, 2026, Table 1 and Figure 4. The architecture is theirs; this visualiser is my own reading of it.',
      'Fuente: «PRAGMA: Revolut Foundation Model», Revolut Research y NVIDIA, 2026, tabla 1 y figura 4. La arquitectura es suya; este visor es mi propia lectura de ella.',
    ),
    label: 'arXiv:2604.08649',
    url: 'https://arxiv.org/abs/2604.08649',
  },
};

export const models: ModelDoc[] = [pragma];
