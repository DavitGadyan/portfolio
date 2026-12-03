"use client";

import { memo, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import type { BoxItem } from "../layout";
import { UNIT_BOX } from "./materials";

interface Props {
  items: BoxItem[];
  material: THREE.Material;
  onHover: (part: number | null) => void;
  onSelect: (part: number) => void;
}

const matrix = new THREE.Matrix4();
const position = new THREE.Vector3();
const scale = new THREE.Vector3();
const rotation = new THREE.Quaternion();
const color = new THREE.Color();

/** Every box-shaped thing in the scene, drawn in one call. */
export const InstancedBoxes = memo(function InstancedBoxes({
  items,
  material,
  onHover,
  onSelect,
}: Props) {
  const ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach((item, i) => {
      matrix.compose(position.fromArray(item.p), rotation, scale.fromArray(item.s));
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, color.set(item.color).multiplyScalar(item.shade));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();
  }, [items]);

  const partOf = (e: ThreeEvent<PointerEvent | MouseEvent>) =>
    e.instanceId === undefined ? undefined : items[e.instanceId]?.part;

  if (items.length === 0) return null;

  return (
    <instancedMesh
      ref={ref}
      args={[UNIT_BOX, material, items.length]}
      dispose={null}
      onPointerOver={(e) => {
        e.stopPropagation();
        const part = partOf(e);
        if (part !== undefined) onHover(part);
      }}
      onPointerOut={() => onHover(null)}
      onClick={(e) => {
        e.stopPropagation();
        const part = partOf(e);
        if (part !== undefined) {
          onHover(part);
          onSelect(part);
        }
      }}
    />
  );
});
