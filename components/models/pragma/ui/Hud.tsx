"use client";

import { useState, type ReactNode } from "react";
import type { Lang } from "../lang";
import type { LayerFocus } from "../layer-layout";
import { QKV_COLORS } from "../layer-layout";
import {
  ENCODER_NAMES,
  MODELS,
  MODEL_SIZES,
  derive,
  layerDims,
  type EncoderId,
  type ModelConfig,
  type ModelSize,
} from "../model-config";
import { PALETTE } from "../palette";
import { EVENTS } from "../sample-record";
import { UI, type UiStrings } from "../strings";

export type ViewMode = "3d" | "2d";

const ENCODERS: EncoderId[] = ["profile", "event", "history"];
const SHORT_NAME: Record<EncoderId, string> = {
  profile: "Profile",
  event: "Event",
  history: "History",
};

const fmt = (n: number) => n.toLocaleString("en-US");
const shape = (v: number[]) => `[${v.map(fmt).join(" × ")}]`;

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: ReactNode; title?: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-xl bg-white/5 p-0.5">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            title={o.title}
            onClick={() => onChange(o.value)}
            className={`flex-1 rounded-[10px] px-2 py-1.5 text-xs font-medium transition-colors ${
              active ? "bg-white text-slate-950" : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-slate-400">{label}</dt>
      <dd className="font-mono text-slate-100">{value}</dd>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className={`pragma-glass flex h-9 items-center gap-1.5 px-3 text-xs font-medium transition-colors hover:text-white ${
        pressed === false ? "text-slate-500" : "text-slate-200"
      }`}
    >
      {children}
      <span>{label}</span>
    </button>
  );
}

function LayerPanel({
  t,
  lang,
  cfg,
  focus,
  tokens,
  onFocus,
}: {
  t: UiStrings;
  lang: Lang;
  cfg: ModelConfig;
  focus: LayerFocus;
  tokens: string[];
  onFocus: (focus: LayerFocus | null) => void;
}) {
  const depth = cfg.depth[focus.enc];
  const dims = layerDims(cfg, tokens.length);
  const go = (index: number) => onFocus({ ...focus, index: Math.max(0, Math.min(depth - 1, index)) });

  return (
    <section className="pragma-glass p-3.5" aria-label={t.layerExplorer}>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onFocus(null)}
          className="rounded-lg bg-white/10 px-2 py-1 text-xs font-medium text-slate-100 hover:bg-white/20"
        >
          {t.backbone}
        </button>
        <div className="text-right text-xs text-slate-400">{t.insideLayer}</div>
      </div>

      <h2 className="mt-3 text-sm font-semibold text-white">
        {ENCODER_NAMES[focus.enc]}
        <span className="ml-1.5 font-mono font-normal text-slate-300">
          {t.layerOf(focus.index + 1, depth)}
        </span>
      </h2>

      <div className="mt-2.5 space-y-2">
        <Segmented
          label={t.encoder}
          value={focus.enc}
          options={ENCODERS.map((e) => ({ value: e, label: SHORT_NAME[e] }))}
          onChange={(enc) => onFocus({ enc, index: 0, eventIndex: focus.eventIndex })}
        />
        {focus.enc === "event" ? (
          <Segmented
            label={t.event}
            value={String(focus.eventIndex)}
            options={EVENTS.map((ev, i) => ({
              value: String(i),
              label: t.eventN(i + 1),
              title: ev.name[lang],
            }))}
            onChange={(v) => onFocus({ ...focus, eventIndex: Number(v) })}
          />
        ) : null}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          aria-label={t.previousLayer}
          disabled={focus.index === 0}
          onClick={() => go(focus.index - 1)}
          className="h-7 w-7 rounded-lg bg-white/10 text-slate-100 hover:bg-white/20 disabled:opacity-30"
        >
          ‹
        </button>
        <div className="flex flex-1 flex-wrap gap-[3px]" role="group" aria-label={t.layers}>
          {Array.from({ length: depth }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={t.layerN(i + 1)}
              aria-current={i === focus.index}
              title={t.layerN(i + 1)}
              onClick={() => go(i)}
              className="h-3.5 w-2.5 rounded-[3px] transition-colors hover:bg-white"
              style={{
                background: i === focus.index ? PALETTE[focus.enc] : "rgba(255,255,255,0.18)",
              }}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label={t.nextLayer}
          disabled={focus.index === depth - 1}
          onClick={() => go(focus.index + 1)}
          className="h-7 w-7 rounded-lg bg-white/10 text-slate-100 hover:bg-white/20 disabled:opacity-30"
        >
          ›
        </button>
      </div>

      <h3 className="mt-3.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
        {t.tensorShapes(tokens.length)}
      </h3>
      <dl className="mt-1.5 space-y-1 text-xs">
        <Stat label={t.inputX} value={shape(dims.input)} />
        <Stat label={t.qkvPerHead(cfg.heads)} value={shape(dims.qkv)} />
        <Stat label={t.attentionWeights} value={shape(dims.attention)} />
        <Stat label="Concat → W_O" value={shape(dims.concat)} />
        <Stat label={t.ffnHidden} value={shape(dims.ffnHidden)} />
        <Stat label={t.output} value={shape(dims.output)} />
      </dl>
      <p className="mt-2.5 text-[11px] leading-snug text-slate-400">{t.sameWidths}</p>
    </section>
  );
}

function Legend({
  t,
  focus,
  cells,
  dModel,
}: {
  t: UiStrings;
  focus: LayerFocus | null;
  cells: number;
  dModel: number;
}) {
  const rows: [string, string][] = focus
    ? [
        [PALETTE[focus.enc], t.tokenVectors],
        [QKV_COLORS.q, "Query"],
        [QKV_COLORS.k, "Key"],
        [QKV_COLORS.v, "Value"],
        ["#f1f5f9", t.attentionWeight],
        [PALETTE.ffn, t.feedForward],
        [PALETTE.pos, "LayerNorm"],
        ...(focus.enc === "event" ? [] : ([[PALETTE.time, "RoPE"]] as [string, string][])),
      ]
    : [
        [PALETTE.profile, ENCODER_NAMES.profile],
        [PALETTE.event, ENCODER_NAMES.event],
        [PALETTE.history, ENCODER_NAMES.history],
        [PALETTE.ffn, t.ffnPlate],
        [PALETTE.time, t.timeAndRope],
        [PALETTE.emb, t.embeddingTable],
        [PALETTE.tokenKey, t.keyValueTokens],
      ];
  return (
    <aside
      className="pragma-glass pointer-events-auto hidden max-w-[min(44rem,calc(100%-28rem))] px-3 py-2 text-[11.5px] text-slate-300 md:block"
      aria-label={t.legend}
    >
      <ul className="flex flex-wrap gap-x-3.5 gap-y-1">
        {rows.map(([color, text]) => (
          <li key={text} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: color }} />
            {text}
          </li>
        ))}
      </ul>
      <p className="mt-1.5 leading-snug text-slate-400">{t.legendNote(fmt(dModel), cells)}</p>
    </aside>
  );
}

interface HudProps {
  lang: Lang;
  model: ModelSize;
  onModel: (model: ModelSize) => void;
  view: ViewMode;
  onView: (view: ViewMode) => void;
  /** False when the browser has no WebGL: only the 2D diagram is offered. */
  can3d: boolean;
  focus: LayerFocus | null;
  tokens: string[];
  onFocus: (focus: LayerFocus | null) => void;
  playing: boolean;
  onPlaying: (playing: boolean) => void;
  showLabels: boolean;
  onLabels: (show: boolean) => void;
  onReset: () => void;
}

export function Hud({
  lang,
  model,
  onModel,
  view,
  onView,
  can3d,
  focus,
  tokens,
  onFocus,
  playing,
  onPlaying,
  showLabels,
  onLabels,
  onReset,
}: HudProps) {
  const t = UI[lang];
  const cfg = MODELS[model];
  const d = derive(cfg);
  const [open, setOpen] = useState(
    () => typeof window === "undefined" || window.innerWidth >= 640,
  );

  return (
    <>
      <div className="absolute left-3 top-3 z-30 flex max-h-[calc(100%-1.5rem)] w-[20rem] max-w-[calc(100%-1.5rem)] flex-col gap-2 overflow-y-auto md:max-h-[calc(100%-6.5rem)]">
        <section className="pragma-glass p-3.5" aria-label={t.modelSize}>
          <div className="flex items-start justify-between gap-2">
            <div>
              {/* The page already has its <h1>; inside the stage this is a caption. */}
              <p className="text-[15px] font-semibold tracking-tight text-white">{t.title}</p>
              <p className="text-[11.5px] text-slate-400">{t.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-label={open ? t.hideDetails : t.showDetails}
              className="h-7 w-7 shrink-0 rounded-lg bg-white/10 text-slate-200 hover:bg-white/20"
            >
              {open ? "–" : "+"}
            </button>
          </div>

          <div className="mt-3 space-y-2">
            <Segmented
              label={t.modelSize}
              value={model}
              options={MODEL_SIZES.map((m) => ({
                value: m,
                label: (
                  <>
                    {m} <span className="font-mono opacity-60">{MODELS[m].params}</span>
                  </>
                ),
                title: MODELS[m].name,
              }))}
              onChange={onModel}
            />
            {can3d ? (
              <Segmented
                label={t.view}
                value={view}
                options={[
                  { value: "3d", label: t.view3d },
                  { value: "2d", label: t.view2d },
                ]}
                onChange={onView}
              />
            ) : null}
          </div>

          {open && view === "3d" ? (
            <dl className="mt-3 space-y-1 text-xs">
              <Stat label={t.parameters} value={cfg.params} />
              <Stat label="d_model" value={fmt(cfg.dModel)} />
              <Stat label="d_ffn" value={fmt(cfg.dFfn)} />
              <Stat label={t.headsByDim} value={`${cfg.heads} × ${d.headDim}`} />
              <Stat
                label={t.layersByEncoder}
                value={`${cfg.depth.profile} / ${cfg.depth.event} / ${cfg.depth.history}`}
              />
              <Stat label={t.totalLayers} value={d.totalLayers} />
            </dl>
          ) : null}
        </section>

        {view === "3d" && focus && open ? (
          <LayerPanel t={t} lang={lang} cfg={cfg} focus={focus} tokens={tokens} onFocus={onFocus} />
        ) : null}

        {view === "3d" && focus && !open ? (
          <button
            type="button"
            onClick={() => onFocus(null)}
            className="pragma-glass px-3 py-2 text-left text-xs font-medium text-slate-100"
          >
            {t.backbone} · {SHORT_NAME[focus.enc]} {t.layerOf(focus.index + 1, cfg.depth[focus.enc])}
          </button>
        ) : null}

        {view === "3d" && !focus && open ? (
          <section className="pragma-glass p-3.5" aria-label={t.openLayer}>
            <p className="text-xs text-slate-300">{t.openLayerHint}</p>
            <div className="mt-2 flex gap-1.5">
              {ENCODERS.map((enc) => (
                <button
                  key={enc}
                  type="button"
                  onClick={() => onFocus({ enc, index: 0, eventIndex: 0 })}
                  className="flex-1 rounded-lg border px-2 py-1.5 text-xs font-medium text-white hover:bg-white/10"
                  style={{ borderColor: PALETTE[enc] }}
                >
                  {SHORT_NAME[enc]}
                  <span className="ml-1 font-mono text-slate-400">×{cfg.depth[enc]}</span>
                </button>
              ))}
            </div>
          </section>
        ) : null}
      </div>

      {view === "3d" ? (
        <>
          <div className="absolute bottom-3 right-3 z-30 flex flex-col items-end gap-2">
            <div className="flex gap-2">
              <IconButton label={playing ? t.pause : t.play} onClick={() => onPlaying(!playing)}>
                <span aria-hidden className="font-mono">{playing ? "❚❚" : "▶"}</span>
              </IconButton>
              <IconButton label={t.labels} pressed={showLabels} onClick={() => onLabels(!showLabels)}>
                <span aria-hidden className="font-mono">Aa</span>
              </IconButton>
              <IconButton label={t.resetView} onClick={onReset}>
                <span aria-hidden className="font-mono">⟲</span>
              </IconButton>
            </div>
            <p className="hidden text-right text-[11px] text-slate-500 sm:block">
              {t.controlsHint}
            </p>
          </div>
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-30 flex">
            <Legend t={t} focus={focus} cells={d.cells} dModel={cfg.dModel} />
          </div>
        </>
      ) : null}
    </>
  );
}
