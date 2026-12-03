"use client";

/**
 * The backbone as a flat diagram, laid out like Figure 4 of the paper:
 * events on top, profile state below, both feeding the History Encoder on the
 * right. Every block is hoverable; encoders open their layers when clicked.
 */

import { createContext, use, useMemo, type KeyboardEvent, type ReactNode } from "react";
import type { Lang } from "./lang";
import { derive, type EncoderId, type ModelConfig } from "./model-config";
import { PALETTE } from "./palette";
import type { PartKey } from "./parts-info";
import { EVENTS, PROFILE_TOKENS } from "./sample-record";
import { UI } from "./strings";

interface Props {
  cfg: ModelConfig;
  lang: Lang;
  onHover: (key: PartKey | null) => void;
  onSelect: (key: PartKey) => void;
}

const W = 28;
const H = 56;
const PITCH = 33;
const INK = "#e2e8f0";
const MUTED = "#94a3b8";
const LINE = "#cbd5e1";

const EVENT_X = [187, 347, 474];
const ROW = { tte: 125, keys: 215, values: 305, ts: 394 };
const PROFILE_X = 451;
const PROFILE_ROW = { since: 555, keys: 644, values: 734 };
const OUT_EVENT_X = [1262, 1398, 1503];
const Z_X = [1365, 1398, 1431, 1464];
const ZH_X = [1850, 1883, 1916, 1949];

interface Handlers {
  onHover: (key: PartKey | null) => void;
  onSelect: (key: PartKey) => void;
  /** Accessible name of a clickable block, from its title. */
  openLabel: (title: string) => string;
}

const DiagramContext = createContext<Handlers>({
  onHover: () => {},
  onSelect: () => {},
  openLabel: (title) => title,
});

/** Wraps anything hoverable. */
const Hot = ({
  part,
  children,
  clickable,
  label,
}: {
  part: PartKey;
  children: ReactNode;
  clickable?: boolean;
  label?: string;
}) => {
  const { onHover, onSelect } = use(DiagramContext);
  const activate = clickable ? () => onSelect(part) : undefined;
  return (
    <g
      className={clickable ? "pragma-hot pragma-hot-click" : "pragma-hot"}
      onPointerEnter={() => onHover(part)}
      onPointerLeave={() => onHover(null)}
      onClick={activate}
      {...(clickable
        ? {
            role: "button",
            tabIndex: 0,
            "aria-label": label,
            onFocus: () => onHover(part),
            onBlur: () => onHover(null),
            onKeyDown: (e: KeyboardEvent) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(part);
              }
            },
          }
        : {})}
    >
      {children}
    </g>
  );
};

const Cell = ({
  x,
  y,
  part,
  fill,
  text,
  dotted,
}: {
  x: number;
  y: number;
  part: PartKey;
  fill: string;
  text?: string;
  dotted?: boolean;
}) => (
  <Hot part={part}>
    <rect
      x={x}
      y={y}
      width={W}
      height={H}
      rx={5}
      fill={dotted ? "rgba(255,255,255,0.03)" : fill}
      stroke={dotted ? fill : "none"}
      strokeWidth={dotted ? 2 : 0}
      strokeDasharray={dotted ? "3 4" : undefined}
    />
    {text ? (
      <text
        transform={`translate(${x + W / 2 + 6}, ${y + H / 2}) rotate(-90)`}
        textAnchor="middle"
        fontSize={15}
        fontWeight={600}
        fill="#1e293b"
      >
        {text}
      </text>
    ) : null}
  </Hot>
);

const Block = ({
  x,
  y,
  w = 132,
  h = 56,
  fill,
  title,
  sub,
  part,
  clickable,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  fill: string;
  title: string[];
  sub?: string;
  part: PartKey;
  clickable?: boolean;
}) => {
  const { openLabel } = use(DiagramContext);
  const lines = title.length + (sub ? 1 : 0);
  const top = y + h / 2 - ((lines - 1) * 22) / 2;
  return (
    <Hot part={part} clickable={clickable} label={openLabel(title.join(" "))}>
      <rect x={x} y={y} width={w} height={h} rx={10} fill={fill} />
      {title.map((t, i) => (
        <text
          key={t}
          x={x + w / 2}
          y={top + i * 22}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={21}
          fontWeight={600}
          fill="#0f172a"
        >
          {t}
        </text>
      ))}
      {sub ? (
        <text
          x={x + w / 2}
          y={top + title.length * 22}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={14.5}
          className="font-mono"
          fill="#1e293b"
        >
          {sub}
        </text>
      ) : null}
    </Hot>
  );
};

const Arrow = ({ d: path, dot }: { d: string; dot?: [number, number] }) => (
  <>
    <path d={path} fill="none" stroke={LINE} strokeWidth={2.5} markerEnd="url(#pragma-arrow)" />
    {dot ? <circle cx={dot[0]} cy={dot[1]} r={5} fill={LINE} /> : null}
  </>
);

const Wire = ({ d: path, dot }: { d: string; dot?: [number, number] }) => (
  <>
    <path d={path} fill="none" stroke={LINE} strokeWidth={2.5} />
    {dot ? <circle cx={dot[0]} cy={dot[1]} r={5} fill={LINE} /> : null}
  </>
);

const Plus = ({ x, y, part }: { x: number; y: number; part: PartKey }) => (
  <Hot part={part}>
    <circle cx={x} cy={y} r={14} fill={PALETTE.bg} stroke={INK} strokeWidth={2.5} />
    <path d={`M${x - 7},${y} H${x + 7} M${x},${y - 7} V${y + 7}`} stroke={INK} strokeWidth={2.5} />
  </Hot>
);

/** The sine glyph the figure uses for positional encodings. */
const Wave = ({ x, y, part }: { x: number; y: number; part: PartKey }) => (
  <Hot part={part}>
    <circle cx={x} cy={y} r={16} fill={PALETTE.time} fillOpacity={0.25} stroke={PALETTE.time} strokeWidth={2.5} />
    <path
      d={`M${x - 9},${y} C${x - 6},${y - 11} ${x - 2},${y - 11} ${x},${y} S${x + 6},${y + 11} ${x + 9},${y}`}
      fill="none"
      stroke={INK}
      strokeWidth={2.5}
    />
  </Hot>
);

const Sym = ({
  x,
  y,
  children,
  dims,
  anchor = "start",
}: {
  x: number;
  y: number;
  children: ReactNode;
  dims?: string;
  anchor?: "start" | "middle" | "end";
}) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={22} fontStyle="italic" fill={INK}>
    {children}
    {dims ? (
      <tspan dx={8} fontSize={14.5} fontStyle="normal" className="font-mono" fill={PALETTE.time}>
        {dims}
      </tspan>
    ) : null}
  </text>
);

const RowLabel = ({ x, y, lines }: { x: number; y: number; lines: string[] }) => (
  <text textAnchor="end" fontSize={22} fill={MUTED}>
    {lines.map((t, i) => (
      <tspan key={t} x={x} y={y + i * 28 - ((lines.length - 1) * 28) / 2}>
        {t}
      </tspan>
    ))}
  </text>
);

const Dashed = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <rect
    x={x}
    y={y}
    width={w}
    height={h}
    fill="none"
    stroke={MUTED}
    strokeWidth={2}
    strokeDasharray="6 5"
    rx={3}
  />
);

export function Diagram2D({ cfg, lang, onHover, onSelect }: Props) {
  const t = UI[lang];
  const { headDim } = derive(cfg);
  const d = cfg.dModel.toLocaleString("en-US");
  const handlers = useMemo(
    () => ({ onHover, onSelect, openLabel: UI[lang].openItsLayers }),
    [onHover, onSelect, lang],
  );

  const encoderSub = (enc: EncoderId) =>
    `${t.nLayers(cfg.depth[enc])} · ${cfg.heads}×${headDim}`;

  return (
    <DiagramContext value={handlers}>
    <svg
      viewBox="-40 0 2040 830"
      className="h-auto w-full min-w-[1080px]"
      role="img"
      aria-label={t.diagramLabel(cfg.name)}
    >
      <defs>
        <marker id="pragma-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
          <path d="M1,1 L9,5 L1,9" fill="none" stroke={LINE} strokeWidth={1.8} />
        </marker>
      </defs>

      {/* ---------------- Events ---------------- */}
      <text x={410} y={48} textAnchor="middle" fontSize={30} fontWeight={600} fill="#fff">
        {t.events}
      </text>
      {EVENTS.map((ev, e) => {
        const x0 = EVENT_X[e];
        const x1 = x0 + (ev.tokens.length - 1) * PITCH + W;
        return (
          <g key={e}>
            <text x={(x0 + x1) / 2} y={88} textAnchor="middle" fontSize={18} fill={MUTED}>
              {t.eventN(e + 1)}
            </text>
            <path d={`M${x0},92 V102 M${x0},97 H${x1} M${x1},92 V102`} stroke={MUTED} strokeWidth={2} />
            <Dashed x={x0 - 9} y={206} w={x1 - x0 + 18} h={164} />
            <Cell x={x0} y={ROW.tte} part={{ k: "te", eventIndex: e }} fill={PALETTE.time} />
            <Cell x={x0} y={ROW.ts} part={{ k: "date", eventIndex: e }} fill={PALETTE.time} text="DATE" />
            {ev.tokens.map((t, i) => {
              const special = t.vtype === "special";
              return (
                <g key={i}>
                  <Cell
                    x={x0 + i * PITCH}
                    y={ROW.keys}
                    part={{ k: "token", role: "key", branch: "event", eventIndex: e, tokenIndex: i }}
                    fill={special ? PALETTE.special : PALETTE.tokenKey}
                    text={special ? "EVT" : undefined}
                  />
                  <Cell
                    x={x0 + i * PITCH}
                    y={ROW.values}
                    part={{ k: "token", role: "value", branch: "event", eventIndex: e, tokenIndex: i }}
                    fill={special ? PALETTE.special : PALETTE.tokenValue}
                    text={special ? "EVT" : undefined}
                  />
                </g>
              );
            })}
          </g>
        );
      })}
      <Dashed x={178} y={116} w={466} h={74} />
      <Dashed x={178} y={385} w={466} h={75} />
      <RowLabel x={157} y={153} lines={t.timeToLastEvent} />
      <RowLabel x={157} y={250} lines={[t.keys]} />
      <RowLabel x={157} y={340} lines={[t.values]} />
      <RowLabel x={157} y={430} lines={[t.timestamps]} />

      <Arrow d="M652,243 H694" dot={[652, 243]} />
      <Arrow d="M652,333 H694" dot={[652, 333]} />
      <Arrow d="M652,422 H694" dot={[652, 422]} />
      <Block x={700} y={215} fill={PALETTE.emb} title={["Emb"]} part={{ k: "emb" }} />
      <Block x={700} y={305} fill={PALETTE.emb} title={["Emb"]} part={{ k: "emb" }} />
      <Block x={700} y={394} fill={PALETTE.time} title={["Proj"]} part={{ k: "proj" }} />
      <Sym x={660} y={478} dims="[n_e × 3]">x_t</Sym>

      <Wire d="M840,243 H860 Q879,243 879,262 V274" dot={[840, 243]} />
      <Wire d="M840,333 H860 Q879,333 879,314 V302" dot={[840, 333]} />
      <Plus x={879} y={288} part={{ k: "posemb" }} />
      <Wire d="M893,288 H920" />
      <Wave x={936} y={288} part={{ k: "posemb" }} />
      <Arrow d="M952,288 H977" />
      <Sym x={900} y={340} dims={`[n_i × ${d}]`}>x_e</Sym>
      <Block
        x={983}
        y={256}
        w={236}
        h={64}
        fill={PALETTE.event}
        title={["Event Encoder"]}
        sub={encoderSub("event")}
        part={{ k: "encoder", enc: "event" }}
        clickable
      />
      <Arrow d="M1227,288 H1246" dot={[1227, 288]} />

      <Dashed x={1252} y={250} w={420} h={75} />
      {EVENTS.map((ev, e) =>
        ev.tokens.map((_, i) => (
          <Cell
            key={`${e}-${i}`}
            x={OUT_EVENT_X[e] + i * PITCH}
            y={260}
            part={{ k: "encOut", enc: "event", selected: i === 0 }}
            fill={i === 0 ? PALETTE.special : PALETTE.event}
            text={i === 0 ? "EVT" : undefined}
            dotted={i !== 0}
          />
        )),
      )}
      <Sym x={1262} y={240} dims={`[n_i × ${d}]`}>ẑ_e</Sym>

      <Arrow d="M1435,325 V404" dot={[1435, 325]} />
      <Sym x={1452} y={372} dims={`[n_e × ${d}]`}>z′_e</Sym>
      <Arrow d="M840,422 H1415" dot={[840, 422]} />
      <Sym x={1150} y={410} dims={`[n_e × ${d}]`}>z_t</Sym>
      <Plus x={1435} y={422} part={{ k: "plus" }} />
      <Arrow d="M1435,436 V490" />
      <Sym x={1452} y={470}>z_e</Sym>

      {/* ---------------- History ---------------- */}
      {Z_X.map((x, lane) => (
        <Cell
          key={x}
          x={x}
          y={498}
          part={{ k: "z", lane }}
          fill={PALETTE.special}
          text={lane === 0 ? "USR" : "EVT"}
        />
      ))}
      <Arrow d="M1500,526 H1561" dot={[1500, 526]} />
      <Sym x={1396} y={590} dims={`[(1+n_e) × ${d}]`}>z</Sym>
      <Block
        x={1567}
        y={494}
        w={236}
        h={64}
        fill={PALETTE.history}
        title={["History Encoder"]}
        sub={encoderSub("history")}
        part={{ k: "encoder", enc: "history" }}
        clickable
      />
      <Arrow d="M1811,526 H1844" dot={[1811, 526]} />
      {ZH_X.map((x, lane) => (
        <Cell key={x} x={x} y={498} part={{ k: "zh", lane }} fill={PALETTE.history} />
      ))}
      <Sym x={1913} y={588} anchor="middle" dims={`[(1+n_e) × ${d}]`}>z_h</Sym>

      <Wire d="M652,153 H1650 Q1680,153 1680,183 V430" dot={[652, 153]} />
      <Wave x={1680} y={446} part={{ k: "rope", enc: "history" }} />
      <Arrow d="M1680,462 V488" />
      <text x={1708} y={453} fontSize={22} fontWeight={600} fill="#fff">RoPE</text>
      <Sym x={1640} y={420} anchor="end" dims="[1+n_e]">t_e</Sym>

      {/* ---------------- Profile state ---------------- */}
      <text x={545} y={528} textAnchor="middle" fontSize={30} fontWeight={600} fill="#fff">
        {t.profileStateTitle}
      </text>
      {PROFILE_TOKENS.map((t, i) => {
        const special = t.vtype === "special";
        const x = PROFILE_X + i * PITCH;
        return (
          <g key={i}>
            <Cell x={x} y={PROFILE_ROW.since} part={{ k: "ta", tokenIndex: i }} fill={PALETTE.time} />
            <Cell
              x={x}
              y={PROFILE_ROW.keys}
              part={{ k: "token", role: "key", branch: "profile", tokenIndex: i }}
              fill={special ? PALETTE.special : PALETTE.tokenKey}
              text={special ? "USR" : undefined}
            />
            <Cell
              x={x}
              y={PROFILE_ROW.values}
              part={{ k: "token", role: "value", branch: "profile", tokenIndex: i }}
              fill={special ? PALETTE.special : PALETTE.tokenValue}
              text={special ? "USR" : undefined}
            />
          </g>
        );
      })}
      <RowLabel x={435} y={583} lines={t.timeSinceLifelong} />
      <RowLabel x={435} y={679} lines={[t.keys]} />
      <RowLabel x={435} y={769} lines={[t.values]} />

      <Arrow d="M652,672 H694" dot={[652, 672]} />
      <Arrow d="M652,762 H694" dot={[652, 762]} />
      <Block x={700} y={644} fill={PALETTE.emb} title={["Emb"]} part={{ k: "emb" }} />
      <Block x={700} y={734} fill={PALETTE.emb} title={["Emb"]} part={{ k: "emb" }} />
      <Wire d="M840,672 H860 Q879,672 879,691 V703" dot={[840, 672]} />
      <Wire d="M840,762 H860 Q879,762 879,743 V731" dot={[840, 762]} />
      <Plus x={879} y={717} part={{ k: "posemb" }} />
      <Wire d="M893,717 H920" />
      <Wave x={936} y={717} part={{ k: "posemb" }} />
      <Arrow d="M952,717 H985" />
      <Sym x={900} y={770} dims={`[n_a × ${d}]`}>x_a</Sym>
      <Block
        x={991}
        y={675}
        w={236}
        h={84}
        fill={PALETTE.profile}
        title={["Profile State", "Encoder"]}
        sub={encoderSub("profile")}
        part={{ k: "encoder", enc: "profile" }}
        clickable
      />

      <Wire d="M652,582 H1079 Q1109,582 1109,606" dot={[652, 582]} />
      <Wave x={1109} y={622} part={{ k: "rope", enc: "profile" }} />
      <Arrow d="M1109,638 V669" />
      <text x={1137} y={629} fontSize={22} fontWeight={600} fill="#fff">RoPE</text>
      <Sym x={1085} y={662} anchor="end" dims="[n_a]">t_a</Sym>

      <Arrow d="M1235,717 H1359" dot={[1235, 717]} />
      {PROFILE_TOKENS.slice(0, 5).map((_, i) => (
        <Cell
          key={i}
          x={1365 + i * PITCH}
          y={689}
          part={{ k: "encOut", enc: "profile", selected: i === 0 }}
          fill={i === 0 ? PALETTE.special : PALETTE.profile}
          text={i === 0 ? "USR" : undefined}
          dotted={i !== 0}
        />
      ))}
      <Arrow d="M1379,677 V562" dot={[1379, 677]} />
      <Sym x={1362} y={632} anchor="end" dims={`[1 × ${d}]`}>z_a</Sym>
    </svg>
    </DiagramContext>
  );
}
