"use client";

/**
 * <PragmaBackbone3D /> — the PRAGMA backbone (Figure 4 of the paper) as an
 * explorable model.
 *
 *  - 3D model: the whole backbone as a structure that data rises through.
 *  - Inside a layer: click any layer to see its heads, attention, FFN and
 *    residual paths with their tensor shapes.
 *  - 2D diagram: the same architecture laid out like the paper's figure.
 *
 * This file pulls in three.js, so it is only ever imported lazily (see
 * components/materials/ModelStage.tsx). Its stylesheet travels with it.
 */

import "./pragma.css";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Canvas } from "@react-three/fiber";
import { Diagram2D } from "./Diagram2D";
import type { Lang } from "./lang";
import { buildLayerLayout, layerTokens, type LayerFocus } from "./layer-layout";
import { buildLayout, type Part, type Vec3 } from "./layout";
import { ENCODER_NAMES, MODELS, isModelSize, type EncoderId, type ModelSize } from "./model-config";
import { PALETTE } from "./palette";
import { describePart, type PartKey } from "./parts-info";
import { EVENTS } from "./sample-record";
import { LabelLayer } from "./scene/Labels";
import { Scene } from "./scene/Scene";
import { UI } from "./strings";
import { HoverCard } from "./ui/HoverCard";
import { Hud, type ViewMode } from "./ui/Hud";

export interface PragmaBackbone3DProps {
  /** Language of every string in the viewer. Default "en". */
  locale?: Lang;
  /** Model size shown first, unless the URL says otherwise. Default "M". */
  initialModel?: ModelSize;
  /** Mirror model, view and open layer to the URL query string. Default true. */
  syncUrl?: boolean;
  className?: string;
}

/** The HUD column on the left; the camera frames the scene clear of it. */
const HUD_COLUMN_PX = 344;

interface HoverTarget {
  key: PartKey;
  box?: { center: Vec3; size: Vec3 };
}

interface UrlState {
  model?: ModelSize;
  view?: ViewMode;
  focus?: LayerFocus;
}

function isEncoder(value: string | null): value is EncoderId {
  return value === "profile" || value === "event" || value === "history";
}

function readUrl(enabled: boolean): UrlState {
  if (!enabled || typeof window === "undefined") return {};
  const q = new URLSearchParams(window.location.search);
  const model = q.get("model")?.toUpperCase();
  const enc = q.get("enc");
  const state: UrlState = {};
  if (isModelSize(model)) state.model = model;
  if (q.get("view") === "2d") state.view = "2d";
  if (isEncoder(enc)) {
    const layer = Number(q.get("layer") ?? 1);
    const event = Number(q.get("event") ?? 1);
    state.focus = {
      enc,
      index: Number.isFinite(layer) ? Math.max(0, Math.floor(layer) - 1) : 0,
      eventIndex: Number.isFinite(event)
        ? Math.max(0, Math.min(EVENTS.length - 1, Math.floor(event) - 1))
        : 0,
    };
  }
  return state;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function hasWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function PragmaBackbone3D({
  locale = "en",
  initialModel = "M",
  syncUrl = true,
  className,
}: PragmaBackbone3DProps) {
  const t = UI[locale];
  const [initial] = useState(() => readUrl(syncUrl));
  const [can3d] = useState(hasWebGL);
  const [model, setModel] = useState<ModelSize>(initial.model ?? initialModel);
  const [chosenView, setView] = useState<ViewMode>(initial.view ?? "3d");
  const [focus, setFocus] = useState<LayerFocus | null>(initial.focus ?? null);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [showLabels, setShowLabels] = useState(true);
  const [hovered, setHovered] = useState<HoverTarget | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  /** The render loop stops while the stage is scrolled out of view. */
  const [onScreen, setOnScreen] = useState(true);

  const view: ViewMode = can3d ? chosenView : "2d";
  const cfg = MODELS[model];

  // A layer index can outlive a switch to a shallower model; clamp it here.
  const focusEnc = focus?.enc ?? null;
  const focusIndex = focus ? Math.min(focus.index, cfg.depth[focus.enc] - 1) : 0;
  const focusEvent = focus?.eventIndex ?? 0;
  const activeFocus = useMemo<LayerFocus | null>(
    () => (focusEnc ? { enc: focusEnc, index: focusIndex, eventIndex: focusEvent } : null),
    [focusEnc, focusIndex, focusEvent],
  );
  const tokens = useMemo(() => (activeFocus ? layerTokens(activeFocus) : []), [activeFocus]);
  const layout = useMemo(
    () => (activeFocus ? buildLayerLayout(cfg, activeFocus, locale) : buildLayout(cfg, locale)),
    [cfg, activeFocus, locale],
  );

  // Only what differs from the default view goes into the URL, so a plain
  // visit keeps the page's own address.
  useEffect(() => {
    if (!syncUrl) return;
    const q = new URLSearchParams(window.location.search);
    if (model !== initialModel) q.set("model", model);
    else q.delete("model");
    if (view === "2d" && can3d) q.set("view", "2d");
    else q.delete("view");
    if (activeFocus && view === "3d") {
      q.set("enc", activeFocus.enc);
      q.set("layer", String(activeFocus.index + 1));
      if (activeFocus.enc === "event") q.set("event", String(activeFocus.eventIndex + 1));
      else q.delete("event");
    } else {
      q.delete("enc");
      q.delete("layer");
      q.delete("event");
    }
    const query = q.toString();
    const next = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next !== current) window.history.replaceState(null, "", next);
  }, [syncUrl, initialModel, can3d, model, view, activeFocus]);

  // ---- Hover card: follows the pointer without re-rendering ---------------
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const placeCard = useCallback(() => {
    const root = rootRef.current;
    const card = cardRef.current;
    if (!root || !card) return;
    const margin = 12;
    const maxX = root.clientWidth - card.offsetWidth - margin;
    const maxY = root.clientHeight - card.offsetHeight - margin;
    let x: number;
    let y: number;
    if (root.clientWidth < 640) {
      // On narrow screens the card docks to the bottom edge.
      x = margin;
      y = maxY - 48;
    } else {
      x = pointer.current.x + 18;
      y = pointer.current.y + 18;
      if (x > maxX) x = pointer.current.x - card.offsetWidth - 18;
      if (y > maxY) y = pointer.current.y - card.offsetHeight - 18;
    }
    card.style.transform = `translate3d(${Math.max(margin, x)}px, ${Math.max(margin, y)}px, 0)`;
  }, []);

  useLayoutEffect(placeCard, [hovered, placeCard]);

  const trackPointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    placeCard();
  };

  // ---- Handlers -----------------------------------------------------------
  const openLayer = useCallback((next: LayerFocus | null) => {
    setFocus(next);
    setHovered(null);
    if (next) setView("3d");
  }, []);

  const hoverPart = useCallback((part: Part | null) => {
    setHovered(part ? { key: part.key, box: { center: part.center, size: part.size } } : null);
  }, []);

  const selectPart = useCallback(
    (part: Part) => {
      if (part.key.k === "layer") {
        openLayer({
          enc: part.key.enc,
          index: part.key.index,
          eventIndex: part.key.eventIndex ?? 0,
        });
      }
    },
    [openLayer],
  );

  const hoverKey = useCallback((key: PartKey | null) => setHovered(key ? { key } : null), []);
  const selectKey = useCallback(
    (key: PartKey) => {
      if (key.k === "encoder") openLayer({ enc: key.enc, index: 0, eventIndex: 0 });
    },
    [openLayer],
  );

  const changeModel = (next: ModelSize) => {
    setModel(next);
    setHovered(null);
  };
  const changeView = (next: ViewMode) => {
    setView(next);
    setHovered(null);
  };

  const info = hovered ? describePart(hovered.key, cfg, locale) : null;
  const sceneLabel = activeFocus
    ? t.sceneLayer(activeFocus.index + 1, ENCODER_NAMES[activeFocus.enc], cfg.name)
    : t.sceneBackbone(cfg.name);
  const fmt = (n: number) => n.toLocaleString("en-US");

  return (
    <div
      ref={rootRef}
      onPointerMove={trackPointer}
      data-view={view}
      className={`pragma-root relative overflow-hidden ${className ?? ""}`}
      style={{ background: PALETTE.bg }}
    >
      {view === "3d" ? (
        <Canvas
          className="absolute inset-0"
          dpr={[1, 2]}
          frameloop={!onScreen ? "never" : playing ? "always" : "demand"}
          camera={{ fov: 40, near: 0.1, far: 600, position: [-20, 14, 48] }}
          gl={{ antialias: false, powerPreference: "high-performance" }}
          onPointerMissed={() => setHovered(null)}
          role="img"
          aria-label={sceneLabel}
        >
          <Scene
            layout={layout}
            playing={playing}
            labelRefs={showLabels ? labelRefs : null}
            insetLeft={HUD_COLUMN_PX}
            highlight={hovered?.box ?? null}
            resetSignal={resetSignal}
            onHover={hoverPart}
            onSelect={selectPart}
          />
        </Canvas>
      ) : (
        <div className="absolute inset-0 overflow-auto px-4 pb-10 pt-[10.5rem] lg:px-8">
          <Diagram2D cfg={cfg} lang={locale} onHover={hoverKey} onSelect={selectKey} />
          <p className="mx-auto mt-4 max-w-3xl text-center text-xs leading-relaxed text-slate-400">
            <span className="font-mono text-slate-200">
              {t.diagramStats(cfg.name, cfg.params, fmt(cfg.dModel), fmt(cfg.dFfn), cfg.heads)}
            </span>
            <br />
            {t.diagramNote}
          </p>
        </div>
      )}

      {view === "3d" && showLabels ? <LabelLayer labels={layout.labels} refs={labelRefs} /> : null}

      <Hud
        lang={locale}
        model={model}
        onModel={changeModel}
        view={view}
        onView={changeView}
        can3d={can3d}
        focus={activeFocus}
        tokens={tokens}
        onFocus={openLayer}
        playing={playing}
        onPlaying={setPlaying}
        showLabels={showLabels}
        onLabels={setShowLabels}
        onReset={() => setResetSignal((n) => n + 1)}
      />

      {info ? <HoverCard ref={cardRef} info={info} noteLabel={t.illustrative} /> : null}
    </div>
  );
}
