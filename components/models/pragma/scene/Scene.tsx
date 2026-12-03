"use client";

import { memo, useCallback, useEffect, useState } from "react";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import type { Part, SceneLayout, Vec3 } from "../layout";
import { PALETTE } from "../palette";
import { CameraRig } from "./CameraRig";
import { FlowLines } from "./FlowLines";
import { HighlightBox } from "./HighlightBox";
import { InstancedBoxes } from "./InstancedBoxes";
import { LabelProjector, type LabelRefs } from "./Labels";
import { createSceneKit, type WaveClock } from "./materials";
import { PlusNodes } from "./PlusNodes";
import { RopeRings } from "./RopeRings";

interface Props {
  layout: SceneLayout;
  playing: boolean;
  /** DOM nodes of the label overlay; null when labels are hidden. */
  labelRefs: LabelRefs | null;
  /** Width in px of the overlay column the scene should stay clear of. */
  insetLeft: number;
  highlight: { center: Vec3; size: Vec3 } | null;
  resetSignal: number;
  onHover: (part: Part | null) => void;
  onSelect: (part: Part) => void;
}

/** Space kept free on the right for the text of the scene labels. */
const LABEL_ROOM_PX = 210;

function WaveDriver({ wave, playing, yMax }: { wave: WaveClock; playing: boolean; yMax: number }) {
  useFrame((_, dt) => {
    if (playing) wave.advance(dt, yMax);
  });
  return null;
}

export const Scene = memo(function Scene({
  layout,
  playing,
  labelRefs,
  insetLeft,
  highlight,
  resetSignal,
  onHover,
  onSelect,
}: Props) {
  const [kit] = useState(createSceneKit);
  useEffect(() => () => kit.dispose(), [kit]);

  const { parts } = layout;
  const hover = useCallback(
    (index: number | null) => onHover(index === null ? null : (parts[index] ?? null)),
    [parts, onHover],
  );
  const select = useCallback(
    (index: number) => {
      const part = parts[index];
      if (part) onSelect(part);
    },
    [parts, onSelect],
  );

  return (
    <>
      <color attach="background" args={[PALETTE.bg]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 24, 18]} intensity={1.5} />
      <directionalLight position={[-14, 8, -12]} intensity={0.6} color="#8fb0ff" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 12, 8]} scale={[20, 8, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-12, 2, 4]} scale={[6, 14, 1]} color="#9db8ff" />
        <Lightformer form="rect" intensity={1.0} position={[12, 4, -6]} scale={[6, 14, 1]} color="#ffd9b0" />
      </Environment>

      <WaveDriver wave={kit.wave} playing={playing} yMax={layout.yTop} />

      <InstancedBoxes
        key={`solid-${layout.id}-${layout.boxes.length}`}
        items={layout.boxes}
        material={kit.solid}
        onHover={hover}
        onSelect={select}
      />
      <InstancedBoxes
        key={`glow-${layout.id}-${layout.glowBoxes.length}`}
        items={layout.glowBoxes}
        material={kit.glow}
        onHover={hover}
        onSelect={select}
      />
      <RopeRings rings={layout.rings} playing={playing} onHover={hover} />
      <PlusNodes items={layout.plus} onHover={hover} />
      <FlowLines lines={layout.lines} />
      {labelRefs ? <LabelProjector labels={layout.labels} refs={labelRefs} /> : null}
      {highlight ? <HighlightBox center={highlight.center} size={highlight.size} /> : null}

      <CameraRig
        bounds={layout.bounds}
        resetSignal={resetSignal}
        insetLeft={insetLeft}
        insetRight={labelRefs ? LABEL_ROOM_PX : 0}
      />
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minPolarAngle={0.2}
        maxPolarAngle={Math.PI - 0.2}
      />

      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur intensity={0.55} luminanceThreshold={1} luminanceSmoothing={0.3} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
});
