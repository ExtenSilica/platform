"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type Simulation,
  type SimulationNodeDatum,
  type SimulationLinkDatum,
} from "d3-force";
import { drag as d3drag, type D3DragEvent } from "d3-drag";
import { select } from "d3-selection";
import {
  zoom as d3zoom,
  zoomIdentity,
  type D3ZoomEvent,
  type ZoomBehavior,
} from "d3-zoom";
import type {
  CollisionGraph,
  CollisionGraphEdge,
  CollisionGraphNode,
  ExtensionConflictSeverity,
  ExtensionConflictType,
} from "@/lib/types";

type SimNode = SimulationNodeDatum & CollisionGraphNode;
type SimEdge = SimulationLinkDatum<SimNode> & {
  edgeType: ExtensionConflictType;
  severity: ExtensionConflictSeverity;
  detail: string;
};

// Filters and styles are keyed by collision TYPE — severity is now mostly
// implied by the type, so per-type granularity is what users actually want.
type Filters = Record<ExtensionConflictType, boolean>;

const DEFAULT_FILTERS: Filters = {
  OPCODE: true,
  CSR: true,
  PARTIAL_DECODE_OVERLAP: true,
  OPCODE_SHARED: true,
  SHARED_MAJOR_OPCODE: true,
  // Shared custom space is the highest-volume, lowest-signal category — off by
  // default so the canvas isn't dominated by "both declared custom-0".
  SHARED_CUSTOM_SPACE: false,
  CUSTOM_SPACE: false, // legacy alias
};

const TYPE_STYLES: Record<
  ExtensionConflictType,
  { stroke: string; label: string; conflict: boolean; description: string }
> = {
  OPCODE: {
    stroke: "rgb(239 68 68)", // red-500
    label: "Conflict (opcode)",
    conflict: true,
    description:
      "Full encoding tuple (opcode + funct3 + funct7/funct12) matches with a different mnemonic. A real conflict: one decode slot, two distinct instructions.",
  },
  CSR: {
    stroke: "rgb(168 85 247)", // purple-500
    label: "Conflict (CSR)",
    conflict: true,
    description: "Overlapping CSR address(es). A real conflict.",
  },
  PARTIAL_DECODE_OVERLAP: {
    stroke: "rgb(234 179 8)", // yellow-500
    label: "Possible overlap",
    conflict: false,
    description:
      "Opcode + funct3 match, but funct7/funct12 isn't known, so the full mask can't be compared. A possible overlap — not a confirmed conflict.",
  },
  OPCODE_SHARED: {
    stroke: "rgb(34 211 238)", // cyan-400
    label: "Shared instruction",
    conflict: false,
    description:
      "Same encoding + same mnemonic = the same instruction in both extensions by spec (e.g. Zbkb ⊂ Zbb). Not a conflict.",
  },
  SHARED_MAJOR_OPCODE: {
    stroke: "rgb(96 165 250)", // blue-400
    label: "Shared major opcode",
    conflict: false,
    description:
      "Only the 7-bit major opcode matches (e.g. OP-V 0x57 for the whole vector ISA). Not a conflict — a true conflict needs the full decode mask/match, including fixed register/immediate fields.",
  },
  SHARED_CUSTOM_SPACE: {
    stroke: "rgb(168 162 158)", // stone-400
    label: "Shared custom space",
    conflict: false,
    description:
      "Both declare the same custom-N opcode. RISC-V does not reserve that space for one implementer, so two extensions can share it. Not a conflict — composing both needs opcode remapping or selective enable.",
  },
  CUSTOM_SPACE: {
    // legacy alias for SHARED_CUSTOM_SPACE (older cached payloads)
    stroke: "rgb(168 162 158)",
    label: "Shared custom space",
    conflict: false,
    description: "Both declare the same custom-N opcode (legacy label).",
  },
};

function rlColor(rl: number | null): string {
  switch (rl) {
    case 5:
      return "rgb(34 197 94)";
    case 4:
      return "rgb(132 204 22)";
    case 3:
      return "rgb(234 179 8)";
    case 2:
      return "rgb(249 115 22)";
    case 1:
    default:
      return "rgb(120 113 108)";
  }
}

function styleFor(type: ExtensionConflictType) {
  return TYPE_STYLES[type] ?? TYPE_STYLES.OPCODE;
}

export function CompatibilityGraph({ graph }: { graph: CollisionGraph }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const innerGroupRef = useRef<SVGGElement | null>(null);
  const simRef = useRef<Simulation<SimNode, SimEdge> | null>(null);
  const zoomBehaviorRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  const [size, setSize] = useState({ width: 1000, height: 700 });
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [query, setQuery] = useState("");
  const [hideIsolated, setHideIsolated] = useState(true);
  const [hoveredEdge, setHoveredEdge] = useState<SimEdge | null>(null);
  const [hoveredNode, setHoveredNode] = useState<SimNode | null>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, k: 1 });
  const [tick, setTick] = useState(0);

  // Re-render on every simulation tick so node positions visibly update.
  void tick;

  // Visible edges from the props.
  //
  // IMPORTANT: `forceLink` mutates each edge in place, replacing the `source`
  // and `target` strings with the resolved SimNode object references. Once
  // mutated, the link force will NOT re-resolve them on a subsequent
  // simulation rebuild — it just keeps the existing object refs. So when the
  // node set changes (e.g. toggling "Hide isolated"), the edges still point
  // at the previous, now-detached SimNode instances and render disconnected.
  //
  // We defend against that by including `hideIsolated` in the dependency
  // list: every node-set change rebuilds the edge array with fresh string
  // endpoints, which forceLink then resolves against the new node set.
  // Per-type edge counts, aggregated from the type:severity stats map.
  const typeCounts = useMemo(() => {
    const acc: Record<string, number> = {};
    for (const [k, n] of Object.entries(graph.stats.byTypeSeverity)) {
      const type = k.split(":")[0];
      acc[type] = (acc[type] ?? 0) + n;
    }
    return acc as Record<ExtensionConflictType, number>;
  }, [graph.stats.byTypeSeverity]);

  const visibleEdges = useMemo<SimEdge[]>(
    () =>
      graph.edges
        .filter((e) => filters[e.type] ?? true)
        .map((e) => ({
          source: e.source,
          target: e.target,
          edgeType: e.type,
          severity: e.severity,
          detail: e.detail,
        })),
    [graph.edges, filters, hideIsolated],
  );

  // Build the set of node ids touched by at least one visible edge.
  const connectedIds = useMemo(() => {
    const s = new Set<string>();
    for (const e of visibleEdges) {
      const src = typeof e.source === "object" ? (e.source as SimNode).id : String(e.source);
      const tgt = typeof e.target === "object" ? (e.target as SimNode).id : String(e.target);
      s.add(src);
      s.add(tgt);
    }
    return s;
  }, [visibleEdges]);

  // Stable nodes list — only the ones that should be in the simulation. When
  // `hideIsolated` is on (default), drops the (usually large) tail of nodes
  // that have zero visible edges, which is what previously made the canvas
  // look mostly empty even though the graph "had" 102 nodes.
  const simNodes = useMemo<SimNode[]>(() => {
    const all = graph.nodes;
    if (!hideIsolated) return all.map((n) => ({ ...n }));
    return all.filter((n) => connectedIds.has(n.id)).map((n) => ({ ...n }));
  }, [graph.nodes, connectedIds, hideIsolated]);

  // Highlight search: returns the set of node ids matching the query, or null
  // when query is empty (no dimming).
  const highlightedIds = useMemo(() => {
    if (!query.trim()) return null;
    const needle = query.trim().toLowerCase();
    return new Set(
      simNodes
        .filter(
          (n) =>
            n.slug.toLowerCase().includes(needle) ||
            n.name.toLowerCase().includes(needle),
        )
        .map((n) => n.id),
    );
  }, [simNodes, query]);

  // Force simulation: re-create whenever the visible subgraph changes.
  useEffect(() => {
    if (!size.width) return;

    // Belt + suspenders: normalize source/target back to id strings before
    // handing the array to forceLink. If a previous simulation already mutated
    // a stray reference to point at a now-detached SimNode, forceLink would
    // happily reuse it and the edge would render at the old position. Reset
    // to strings forces fresh resolution against the current node set.
    for (const e of visibleEdges) {
      if (typeof e.source === "object") e.source = (e.source as SimNode).id;
      if (typeof e.target === "object") e.target = (e.target as SimNode).id;
    }

    const sim = forceSimulation<SimNode>(simNodes)
      .force(
        "link",
        forceLink<SimNode, SimEdge>(visibleEdges)
          .id((d) => d.id)
          .distance(70)
          .strength(0.7),
      )
      // Weak charge keeps the layout compact instead of blowing nodes out of frame.
      .force("charge", forceManyBody<SimNode>().strength(-60))
      .force("center", forceCenter(size.width / 2, size.height / 2))
      // Strong X/Y pulls so any node (especially an unlinked one) stays inside
      // the viewport instead of drifting off the canvas.
      .force("x", forceX<SimNode>(size.width / 2).strength(0.18))
      .force("y", forceY<SimNode>(size.height / 2).strength(0.18))
      .force("collide", forceCollide<SimNode>().radius(18))
      .alphaDecay(0.05)
      .on("tick", () => setTick((t) => (t + 1) % 1_000_000));

    simRef.current = sim;
    return () => {
      sim.stop();
    };
  }, [simNodes, visibleEdges, size.width, size.height]);

  // Responsive canvas sizing.
  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    const ro = new ResizeObserver(() => {
      const { width } = el.getBoundingClientRect();
      const w = Math.max(400, Math.floor(width));
      const h = Math.max(500, Math.min(800, Math.floor(w * 0.7)));
      setSize({ width: w, height: h });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Wire d3-zoom to the SVG; apply the transform via React state so nodes/edges
  // re-render in the new viewport.
  useEffect(() => {
    if (!svgRef.current) return;
    const svgSel = select(svgRef.current);
    const z = d3zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 4])
      .filter((event) => {
        // Block zoom when interacting with a node circle so drag works cleanly.
        const target = event.target as Element | null;
        if (target?.closest?.("[data-node='1']")) return false;
        return !event.ctrlKey && !event.button;
      })
      .on("zoom", (event: D3ZoomEvent<SVGSVGElement, unknown>) => {
        const { x, y, k } = event.transform;
        setTransform({ x, y, k });
      });
    zoomBehaviorRef.current = z;
    svgSel.call(z);
    return () => {
      svgSel.on(".zoom", null);
    };
  }, []);

  // Wire d3-drag for individual node movement, reheating the simulation while
  // the node is held. Re-binds after every simulation rebuild because the
  // simulation reference changes.
  useEffect(() => {
    if (!innerGroupRef.current || !simRef.current) return;
    const sim = simRef.current;
    const sel = select(innerGroupRef.current).selectAll<SVGGElement, SimNode>("[data-node='1']");
    const dragger = d3drag<SVGGElement, SimNode>()
      .on("start", (event: D3DragEvent<SVGGElement, SimNode, SimNode>, d) => {
        if (!event.active) sim.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on("drag", (event: D3DragEvent<SVGGElement, SimNode, SimNode>, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on("end", (event: D3DragEvent<SVGGElement, SimNode, SimNode>, d) => {
        if (!event.active) sim.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });
    sel.call(dragger);
  }, [simNodes, visibleEdges]);

  function resetZoom() {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    select(svgRef.current).call(zoomBehaviorRef.current.transform, zoomIdentity);
  }

  /**
   * Pan + zoom so the bounding box of every visible node is centred on the
   * canvas with a small padding. Used by the "Fit to view" button and after
   * the simulation has settled enough that positions are meaningful.
   */
  function fitToView() {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    const visible = simNodes.filter(
      (n) => n.x != null && n.y != null && (hideIsolated ? connectedIds.has(n.id) : true),
    );
    if (visible.length === 0) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const n of visible) {
      const x = n.x as number, y = n.y as number;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const pad = 60;
    const bbW = Math.max(40, maxX - minX) + pad * 2;
    const bbH = Math.max(40, maxY - minY) + pad * 2;
    const k = Math.min(size.width / bbW, size.height / bbH, 2);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const tx = size.width / 2 - cx * k;
    const ty = size.height / 2 - cy * k;
    const next = zoomIdentity.translate(tx, ty).scale(k);
    select(svgRef.current).call(zoomBehaviorRef.current.transform, next);
  }

  // Auto-fit after the simulation has settled on first load and after every
  // visible-subgraph rebuild — saves the user a click on "Fit to view". The
  // delay is long enough for the layout to converge below alpha=0.05 (with
  // alphaDecay=0.05 that's ~60 ticks @ 60fps ≈ 1s).
  useEffect(() => {
    const t = window.setTimeout(() => fitToView(), 1200);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simNodes, visibleEdges, size.width, size.height]);

  return (
    <div className="space-y-4">
      {/* Filter row */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-background p-3">
        <input
          type="search"
          placeholder="Filter nodes (slug or name)…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full min-w-0 max-w-xs rounded-md border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring sm:w-auto"
        />
        <button
          onClick={() => setHideIsolated((v) => !v)}
          className={
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs " +
            (hideIsolated
              ? "bg-background"
              : "bg-muted text-muted-foreground")
          }
          aria-pressed={hideIsolated}
          title={
            hideIsolated
              ? `Showing only the ${connectedIds.size} extensions with a visible relation`
              : `Showing all ${graph.nodes.length} extensions, including those with no visible edge`
          }
        >
          {hideIsolated ? "Hiding isolated" : "Show all"} ·{" "}
          <span className="tabular-nums">
            {simNodes.length}/{graph.nodes.length}
          </span>
        </button>
        <div className="ml-auto flex items-center gap-1.5">
          <button
            onClick={fitToView}
            className="rounded-md border bg-background px-2.5 py-1 text-xs hover:bg-muted"
            title="Fit visible nodes to the viewport"
          >
            Fit
          </button>
          <button
            onClick={resetZoom}
            className="rounded-md border bg-background px-2.5 py-1 text-xs hover:bg-muted"
            title="Reset zoom (identity transform)"
          >
            Reset
          </button>
          <span className="text-xs text-muted-foreground tabular-nums">
            {(transform.k * 100).toFixed(0)}%
          </span>
        </div>
        <div className="flex w-full flex-wrap gap-1.5">
          {(Object.entries(TYPE_STYLES) as Array<
            [ExtensionConflictType, (typeof TYPE_STYLES)[ExtensionConflictType]]
          >)
            .filter(([t]) => typeCounts[t] > 0)
            .map(([t, style]) => {
              const active = filters[t] ?? true;
              const count = typeCounts[t];
              return (
                <button
                  key={t}
                  onClick={() => setFilters((f) => ({ ...f, [t]: !(f[t] ?? true) }))}
                  className={
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition " +
                    (active ? "bg-background" : "bg-muted text-muted-foreground opacity-60")
                  }
                  aria-pressed={active}
                  title={style.description}
                >
                  <span
                    className="inline-block h-2 w-3 rounded-sm"
                    style={{ background: style.stroke }}
                    aria-hidden
                  />
                  <span className="font-medium">{style.label}</span>
                  {style.conflict && (
                    <span className="text-[10px] uppercase text-red-500">conflict</span>
                  )}
                  <span className="tabular-nums">{count}</span>
                </button>
              );
            })}
        </div>
      </div>

      {/* Graph */}
      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-lg border bg-background"
      >
        <svg
          ref={svgRef}
          width={size.width}
          height={size.height}
          role="img"
          aria-label="Extension collision graph"
          style={{ cursor: "grab", touchAction: "none" }}
        >
          <defs>
            <radialGradient id="node-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="white" stopOpacity={0.35} />
              <stop offset="100%" stopColor="white" stopOpacity={0} />
            </radialGradient>
          </defs>

          {/* All zoomable content lives in this inner group. */}
          <g
            ref={innerGroupRef}
            transform={`translate(${transform.x},${transform.y}) scale(${transform.k})`}
          >
            {/* edges */}
            <g>
              {visibleEdges.map((e, i) => {
                const src = e.source as SimNode;
                const tgt = e.target as SimNode;
                if (
                  typeof src !== "object" ||
                  typeof tgt !== "object" ||
                  src.x == null ||
                  src.y == null ||
                  tgt.x == null ||
                  tgt.y == null
                )
                  return null;
                const style = styleFor(e.edgeType);
                const dim =
                  highlightedIds &&
                  !highlightedIds.has(src.id) &&
                  !highlightedIds.has(tgt.id);
                const isHovered = hoveredEdge === e;
                return (
                  <line
                    key={i}
                    x1={src.x}
                    y1={src.y}
                    x2={tgt.x}
                    y2={tgt.y}
                    stroke={style?.stroke ?? "currentColor"}
                    strokeWidth={isHovered ? 2.6 / transform.k : 1.4 / transform.k}
                    strokeOpacity={dim ? 0.1 : isHovered ? 1 : 0.6}
                    onMouseEnter={() => setHoveredEdge(e)}
                    onMouseLeave={() => setHoveredEdge(null)}
                    style={{ cursor: "pointer" }}
                  />
                );
              })}
            </g>

            {/* nodes */}
            <g>
              {simNodes.map((n) => {
                if (n.x == null || n.y == null) return null;
                const dimByQuery = highlightedIds && !highlightedIds.has(n.id);
                const opacity = dimByQuery ? 0.18 : 1;
                const r = (hoveredNode === n ? 11 : 8) / Math.sqrt(transform.k);
                return (
                  <g
                    key={n.id}
                    data-node="1"
                    transform={`translate(${n.x},${n.y})`}
                    style={{ cursor: "grab" }}
                    opacity={opacity}
                    onMouseEnter={() => setHoveredNode(n)}
                    onMouseLeave={() => setHoveredNode(null)}
                    onClick={(e) => {
                      // Only treat as click if the user didn't drag.
                      if (e.detail >= 1) {
                        window.location.href = `/package/${encodeURIComponent(n.slug)}`;
                      }
                    }}
                  >
                    <circle r={r + 5} fill="url(#node-glow)" pointerEvents="none" />
                    <circle
                      r={r}
                      fill={rlColor(n.rl)}
                      stroke="rgba(0,0,0,0.4)"
                      strokeWidth={0.8 / transform.k}
                    />
                    {(hoveredNode === n || (highlightedIds && highlightedIds.has(n.id))) && (
                      <text
                        x={r + 6}
                        y={4}
                        fontSize={12 / transform.k}
                        fill="currentColor"
                        style={{ pointerEvents: "none", userSelect: "none" }}
                      >
                        {n.slug}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          </g>
        </svg>

        {/* Tooltip */}
        {(hoveredEdge || hoveredNode) && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 max-w-2xl rounded-md border bg-background/95 px-3 py-2 text-sm shadow-md backdrop-blur">
            {hoveredEdge ? (
              <div>
                <div className="font-semibold">
                  {styleFor(hoveredEdge.edgeType).label}
                  {styleFor(hoveredEdge.edgeType).conflict && (
                    <span className="ml-2 text-xs uppercase text-red-500">conflict</span>
                  )}
                </div>
                <div className="text-muted-foreground">{hoveredEdge.detail}</div>
              </div>
            ) : hoveredNode ? (
              <div>
                <div className="font-semibold">{hoveredNode.name}</div>
                <div className="text-xs text-muted-foreground">
                  {hoveredNode.standardStatus ?? "—"} · RL{hoveredNode.rl ?? "?"} ·{" "}
                  {hoveredNode.portStatus ?? "—"} ·{" "}
                  {hoveredNode.version ?? "no version"}
                </div>
                <div className="text-xs text-muted-foreground">
                  Click to open · drag to reposition
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* Hint row */}
        <div className="pointer-events-none absolute right-3 top-3 rounded-md bg-background/80 px-2 py-1 text-[10px] uppercase tracking-wide text-muted-foreground shadow">
          drag · scroll to zoom
        </div>
      </div>

      {/* Legend */}
      <div className="rounded-lg border bg-background p-3 text-xs text-muted-foreground">
        <div className="mb-2 font-semibold text-foreground">Reading the graph</div>
        <ul className="space-y-1">
          <li>
            <strong className="text-foreground">Nodes</strong> = published
            extensions. Color = Readiness Level (RL5 green → RL1 stone).
            Drag to reposition. Click to open the package page.
          </li>
          <li>
            <strong className="text-foreground">Edges.</strong> Only{" "}
            <strong style={{ color: "rgb(239 68 68)" }}>red</strong> (opcode) and{" "}
            <strong style={{ color: "rgb(168 85 247)" }}>purple</strong> (CSR)
            are <em>conflicts</em> — one decode slot, two different things.
            Everything else is overlap / shared-space metadata:
          </li>
          <li className="pl-3">
            <strong style={{ color: "rgb(234 179 8)" }}>Yellow</strong> = possible
            overlap (opcode+funct3 match, full mask unknown).{" "}
            <strong style={{ color: "rgb(34 211 238)" }}>Cyan</strong> = same
            instruction by spec (Zbkb&apos;s <code>rol</code> = Zbb&apos;s{" "}
            <code>rol</code>).{" "}
            <strong style={{ color: "rgb(96 165 250)" }}>Blue</strong> = shared
            major opcode (e.g. OP-V 0x57).{" "}
            <strong style={{ color: "rgb(168 162 158)" }}>Grey</strong> = shared
            custom space (off by default).
          </li>
          <li>
            <strong>Scroll</strong> to zoom · <strong>drag the canvas</strong>{" "}
            to pan. Use “Reset view” to recenter.
          </li>
          <li>
            “Hide isolated nodes” drops extensions with no visible edge from
            the canvas (otherwise they drift around as untethered points).
          </li>
        </ul>
      </div>
    </div>
  );
}

// Re-export the unused-types so TS sees them as "used" if the component is consumed.
export type { CollisionGraphEdge as _CollisionGraphEdge };
