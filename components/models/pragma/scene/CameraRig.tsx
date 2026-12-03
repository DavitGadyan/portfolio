"use client";

import { useEffect } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { Vec3 } from "../layout";

interface Props {
  bounds: { min: Vec3; max: Vec3 };
  /** Bump to put the camera back on the default view. */
  resetSignal: number;
  /** Width in px of an overlay on the left that the scene should stay clear of. */
  insetLeft: number;
  /** Room in px to leave on the right for label text. */
  insetRight: number;
}

const VIEW_DIRECTION = new THREE.Vector3(-0.42, 0.24, 1).normalize();
const VIEW_RIGHT = new THREE.Vector3(0, 1, 0).cross(VIEW_DIRECTION).normalize();

/** Frames the whole scene whenever it changes shape or the view is reset. */
export function CameraRig({ bounds, resetSignal, insetLeft, insetRight }: Props) {
  const get = useThree((state) => state.get);
  // Re-run once OrbitControls has registered itself.
  const controlsReady = useThree((state) => state.controls !== null);

  useEffect(() => {
    const { camera, size, invalidate } = get();
    const controls = get().controls as OrbitControlsImpl | null;
    if (!(camera instanceof THREE.PerspectiveCamera) || size.width === 0) return;

    const center = new THREE.Vector3(
      (bounds.min[0] + bounds.max[0]) / 2,
      (bounds.min[1] + bounds.max[1]) / 2,
      (bounds.min[2] + bounds.max[2]) / 2,
    );
    const w = bounds.max[0] - bounds.min[0];
    const h = bounds.max[1] - bounds.min[1];
    const d = bounds.max[2] - bounds.min[2];

    // The camera looks from the front-left, so depth adds to the apparent width.
    const apparentWidth = w * 0.92 + d * 0.4;
    const apparentHeight = h + d * 0.25;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    // On wide screens the HUD covers a column on the left; frame the scene
    // in what is left and slide it over by half that column.
    const wide = size.width >= 900;
    const left = wide ? insetLeft : 0;
    const right = wide ? insetRight : 0;
    const aspect = (size.width - left - right) / size.height;
    const distance =
      Math.max(apparentHeight / 2 / tan, apparentWidth / 2 / (tan * aspect)) * 1.1 + d / 2;
    const unitsPerPixel = (2 * tan * distance) / size.height;
    center.addScaledVector(VIEW_RIGHT, ((right - left) / 2) * unitsPerPixel);

    camera.position.copy(center).addScaledVector(VIEW_DIRECTION, distance);
    camera.near = 0.1;
    camera.far = distance * 8;
    camera.updateProjectionMatrix();

    if (controls) {
      controls.target.copy(center);
      controls.minDistance = 3;
      controls.maxDistance = distance * 2.2;
      controls.update();
    } else {
      camera.lookAt(center);
    }
    invalidate();
  }, [bounds, resetSignal, insetLeft, insetRight, controlsReady, get]);

  return null;
}
