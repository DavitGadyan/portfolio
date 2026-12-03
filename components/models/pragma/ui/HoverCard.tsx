"use client";

import type { Ref } from "react";
import type { PartInfo } from "../parts-info";

interface Props {
  info: PartInfo;
  /** The word in front of a drawing-choice note ("Illustrative:"). */
  noteLabel: string;
  ref: Ref<HTMLDivElement>;
}

/** The glass card that follows the pointer and explains the hovered part. */
export function HoverCard({ info, noteLabel, ref }: Props) {
  return (
    <div
      ref={ref}
      role="status"
      className="pragma-glass pointer-events-none absolute left-0 top-0 z-40 w-[19rem] max-w-[calc(100%-1.5rem)] p-3.5 text-[13px] leading-snug text-slate-200"
    >
      <div className="text-sm font-semibold text-white">{info.title}</div>
      {info.shape ? (
        <div className="mt-1 font-mono text-[11.5px] text-teal-200">{info.shape}</div>
      ) : null}
      <p className="mt-2 text-slate-300">{info.body}</p>
      <div className="mt-2.5 flex flex-wrap items-start gap-1.5 text-[11px]">
        <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 font-medium text-slate-100">
          {info.source}
        </span>
        {info.note ? (
          <span className="rounded-lg border border-dashed border-amber-300/50 px-2 py-0.5 text-amber-200">
            {noteLabel} {info.note}
          </span>
        ) : null}
      </div>
    </div>
  );
}
