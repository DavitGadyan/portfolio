"use client";

import { memo, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { RingItem } from "../layout";
import { PALETTE } from "../palette";
import { UNIT_BOX } from "./materials";

const dashMaterial = new THREE.MeshBasicMaterial({
  color: new THREE.Color(PALETTE.time).multiplyScalar(2.2),
  toneMapped: false,
});
const trackMaterial = new THREE.MeshBasicMaterial({
  color: PALETTE.time,
  transparent: true,
  opacity: 0.35,
});
const pickMaterial = new THREE.MeshBasicMaterial({
  transparent: true,
  opacity: 0,
  depthWrite: false,
});

interface RingProps {
  ring: RingItem;
  playing: boolean;
  onHover: (part: number | null) => void;
}

/** RoPE drawn as a turning ring: a rotation, not something added to tokens. */
function RopeRing({ ring, playing, onHover }: RingProps) {
  const spinner = useRef<THREE.Group>(null);
  const dashes = useRef<THREE.InstancedMesh>(null);
  const count = Math.max(12, Math.round(ring.radius * 7));

  const geometry = useMemo(
    () => ({
      track: new THREE.TorusGeometry(ring.radius, 0.022, 8, 120),
      pick: new THREE.TorusGeometry(ring.radius, 0.3, 6, 48),
    }),
    [ring.radius],
  );

  useLayoutEffect(() => {
    const mesh = dashes.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const arc = ((2 * Math.PI * ring.radius) / count) * 0.5;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      q.setFromAxisAngle(up, -(a + Math.PI / 2));
      m.compose(
        new THREE.Vector3(Math.cos(a) * ring.radius, 0, Math.sin(a) * ring.radius),
        q,
        new THREE.Vector3(arc, 0.09, 0.09),
      );
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [ring.radius, count]);

  useLayoutEffect(
    () => () => {
      geometry.track.dispose();
      geometry.pick.dispose();
    },
    [geometry],
  );

  useFrame((_, dt) => {
    if (playing && spinner.current) spinner.current.rotation.y += Math.min(dt, 0.1) * 0.45;
  });

  return (
    <group position={ring.center}>
      <mesh
        geometry={geometry.track}
        material={trackMaterial}
        rotation-x={Math.PI / 2}
        raycast={() => null}
        dispose={null}
      />
      <mesh
        geometry={geometry.pick}
        material={pickMaterial}
        rotation-x={Math.PI / 2}
        dispose={null}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(ring.part);
        }}
        onPointerOut={() => onHover(null)}
        onClick={(e) => {
          e.stopPropagation();
          onHover(ring.part);
        }}
      />
      <group ref={spinner}>
        <instancedMesh
          key={count}
          ref={dashes}
          args={[UNIT_BOX, dashMaterial, count]}
          raycast={() => null}
          dispose={null}
        />
      </group>
    </group>
  );
}

interface Props {
  rings: RingItem[];
  playing: boolean;
  onHover: (part: number | null) => void;
}

export const RopeRings = memo(function RopeRings({ rings, playing, onHover }: Props) {
  return (
    <>
      {rings.map((ring) => (
        <RopeRing key={ring.part} ring={ring} playing={playing} onHover={onHover} />
      ))}
    </>
  );
});
