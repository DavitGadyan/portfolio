"use client";

import { useEffect, type RefObject } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import type { LabelItem } from "../layout";

export type LabelRefs = RefObject<(HTMLDivElement | null)[]>;

const SHIFT: Record<LabelItem["anchor"], string> = {
  left: "translate(0, -50%)",
  right: "translate(-100%, -50%)",
  center: "translate(-50%, -50%)",
};

/**
 * The label overlay: plain HTML above the canvas. It never blocks hover, and
 * `LabelProjector` moves each tag to its point in the scene on every frame.
 */
export function LabelLayer({ labels, refs }: { labels: LabelItem[]; refs: LabelRefs }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden>
      {labels.map((label, i) => (
        <div
          key={`${i}-${label.text}`}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="absolute left-0 top-0"
          style={{ visibility: "hidden", willChange: "transform" }}
        >
          <div
            className="pragma-label"
            style={{
              transform: SHIFT[label.anchor],
              textAlign: label.anchor === "right" ? "right" : label.anchor,
            }}
          >
            <div className="pragma-label-title" style={{ color: label.color }}>
              {label.text}
            </div>
            {label.sub ? <div className="pragma-label-sub">{label.sub}</div> : null}
          </div>
        </div>
      ))}
    </div>
  );
}

const projected = new THREE.Vector3();

interface Placed {
  el: HTMLDivElement;
  x: number;
  y: number;
  /** Height of the tag in px: a title, plus a second line when it has one. */
  h: number;
  /** Tags in the right-hand column can be moved apart; the others stay put. */
  column: boolean;
}

/** Tags closer than this horizontally are treated as one column. */
const COLUMN_WIDTH_PX = 190;

/** Lives inside the canvas; writes screen positions to the overlay's nodes. */
export function LabelProjector({ labels, refs }: { labels: LabelItem[]; refs: LabelRefs }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => invalidate(), [labels, invalidate]);

  useFrame(({ camera, size }) => {
    const placed: Placed[] = [];
    labels.forEach((label, i) => {
      const el = refs.current[i];
      if (!el) return;
      projected.fromArray(label.p).project(camera);
      const visible = projected.z > -1 && projected.z < 1;
      el.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;
      placed.push({
        el,
        x: (projected.x * 0.5 + 0.5) * size.width,
        y: (-projected.y * 0.5 + 0.5) * size.height,
        h: label.sub ? 30 : 16,
        column: label.anchor === "left",
      });
    });

    // The column of tags on the right names parts at different depths, so two
    // of them can land on the same spot. Walk it top to bottom and push each
    // tag below the ones it would cover.
    placed.sort((a, b) => a.y - b.y);
    for (let i = 0; i < placed.length; i++) {
      const tag = placed[i];
      if (tag.column) {
        for (let j = 0; j < i; j++) {
          const above = placed[j];
          if (!above.column || Math.abs(above.x - tag.x) > COLUMN_WIDTH_PX) continue;
          const gap = (above.h + tag.h) / 2;
          if (tag.y - above.y < gap) tag.y = above.y + gap;
        }
      }
      tag.el.style.transform = `translate3d(${tag.x.toFixed(1)}px, ${tag.y.toFixed(1)}px, 0)`;
    }
  });

  return null;
}
