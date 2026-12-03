"use client";

import { memo } from "react";
import { Line } from "@react-three/drei";
import type { LineItem } from "../layout";

/** Lane guides, merge curves and temporal feeds. */
export const FlowLines = memo(function FlowLines({ lines }: { lines: LineItem[] }) {
  return (
    <>
      {lines.map((line, i) =>
        line.points.length < 2 ? null : (
          <Line
            key={i}
            points={line.points}
            segments={line.segments}
            color={line.color}
            lineWidth={line.width}
            transparent
            opacity={line.opacity}
            depthWrite={false}
            raycast={() => null}
          />
        ),
      )}
    </>
  );
});
