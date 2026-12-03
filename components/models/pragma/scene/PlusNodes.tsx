"use client";

import { memo } from "react";
import * as THREE from "three";
import { Billboard } from "@react-three/drei";
import type { PlusItem } from "../layout";

const ringGeometry = new THREE.TorusGeometry(0.27, 0.035, 8, 40);
const barGeometry = new THREE.BoxGeometry(0.3, 0.05, 0.05);
const pickGeometry = new THREE.CircleGeometry(0.34, 24);
const material = new THREE.MeshBasicMaterial({
  color: new THREE.Color("#ffffff").multiplyScalar(1.6),
  toneMapped: false,
});
const pickMaterial = new THREE.MeshBasicMaterial({
  color: "#04050a",
  transparent: true,
  opacity: 0.85,
});

interface Props {
  items: PlusItem[];
  onHover: (part: number | null) => void;
}

/** The ⊕ glyphs: element-wise additions. They always face the camera. */
export const PlusNodes = memo(function PlusNodes({ items, onHover }: Props) {
  return (
    <>
      {items.map((item, i) => (
        <Billboard key={i} position={item.p}>
          <mesh
            geometry={pickGeometry}
            material={pickMaterial}
            dispose={null}
            onPointerOver={(e) => {
              e.stopPropagation();
              onHover(item.part);
            }}
            onPointerOut={() => onHover(null)}
            onClick={(e) => {
              e.stopPropagation();
              onHover(item.part);
            }}
          />
          <mesh geometry={ringGeometry} material={material} raycast={() => null} dispose={null} />
          <mesh geometry={barGeometry} material={material} raycast={() => null} dispose={null} />
          <mesh
            geometry={barGeometry}
            material={material}
            rotation-z={Math.PI / 2}
            raycast={() => null}
            dispose={null}
          />
        </Billboard>
      ))}
    </>
  );
});
