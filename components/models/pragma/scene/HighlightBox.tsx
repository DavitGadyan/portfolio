"use client";

import * as THREE from "three";
import type { Vec3 } from "../layout";
import { UNIT_BOX, UNIT_BOX_EDGES } from "./materials";

const fill = new THREE.MeshBasicMaterial({
  color: "#ffffff",
  transparent: true,
  opacity: 0.1,
  depthWrite: false,
});
const edges = new THREE.LineBasicMaterial({ color: "#ffffff", toneMapped: false });

/** One outline box that moves to whatever is hovered. */
export function HighlightBox({ center, size }: { center: Vec3; size: Vec3 }) {
  return (
    <group position={center} scale={size}>
      <mesh geometry={UNIT_BOX} material={fill} raycast={() => null} dispose={null} />
      <lineSegments
        geometry={UNIT_BOX_EDGES}
        material={edges}
        raycast={() => null}
        dispose={null}
      />
    </group>
  );
}
