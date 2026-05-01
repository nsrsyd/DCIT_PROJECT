import dagre from "@dagrejs/dagre";
import { Node, Edge } from "reactflow";
import { LayoutId } from "@/data/layouts";

const NODE_WIDTH = 260;
const NODE_HEIGHT = 90;

function applyDagre(nodes: Node[], edges: Edge[], direction: "TB" | "LR" = "TB"): Node[] {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: direction, nodesep: 60, ranksep: 80, marginx: 40, marginy: 40 });

  nodes.forEach((n) => g.setNode(n.id, { width: NODE_WIDTH, height: NODE_HEIGHT }));
  edges.forEach((e) => g.setEdge(e.source, e.target));
  dagre.layout(g);

  return nodes.map((n) => {
    const pos = g.node(n.id);
    return { ...n, position: { x: pos.x - NODE_WIDTH / 2, y: pos.y - NODE_HEIGHT / 2 } };
  });
}

function applyLinear(nodes: Node[]): Node[] {
  const GAP = 140;
  return nodes.map((n, i) => ({
    ...n,
    position: { x: 250, y: i * (NODE_HEIGHT + GAP) },
  }));
}

function applyParallel(nodes: Node[], edges: Edge[]): Node[] {
  const total = nodes.length;
  const trackSize = Math.ceil(total / 3);
  const GAP_Y = 140;
  const TRACK_X = [80, 400, 720];

  const tracks: Node[][] = [[], [], []];
  nodes.forEach((n, i) => {
    const track = Math.min(Math.floor(i / trackSize), 2);
    tracks[track].push(n);
  });

  const positioned: Node[] = [];
  tracks.forEach((track, col) => {
    track.forEach((n, row) => {
      positioned.push({ ...n, position: { x: TRACK_X[col], y: row * (NODE_HEIGHT + GAP_Y) } });
    });
  });
  return positioned;
}

function applyPhased(nodes: Node[]): Node[] {
  const total = nodes.length;
  const perPhase = Math.ceil(total / 4);
  const GAP_Y = 140;
  const PHASE_X = [80, 380, 680, 980];

  const phases: Node[][] = [[], [], [], []];
  nodes.forEach((n, i) => {
    const phase = Math.min(Math.floor(i / perPhase), 3);
    phases[phase].push(n);
  });

  const positioned: Node[] = [];
  phases.forEach((phase, col) => {
    phase.forEach((n, row) => {
      positioned.push({ ...n, position: { x: PHASE_X[col], y: 80 + row * (NODE_HEIGHT + GAP_Y) } });
    });
  });
  return positioned;
}

function applyHub(nodes: Node[], edges: Edge[]): Node[] {
  if (nodes.length === 0) return nodes;

  const hubIdx = 0;
  const hub = nodes[hubIdx];
  const spokes = nodes.slice(1);

  const CX = 500;
  const CY = 350;
  const SPOKE_RADIUS = 300;
  const LEAF_EXTRA = 180;

  const spokeCount = Math.min(spokes.length, 8);
  const leavePerSpoke = Math.max(0, Math.floor((spokes.length - spokeCount) / spokeCount));

  const positioned: Node[] = [{ ...hub, position: { x: CX - NODE_WIDTH / 2, y: CY - NODE_HEIGHT / 2 } }];

  let nodeIdx = 0;
  for (let i = 0; i < spokeCount; i++) {
    const angle = (i / spokeCount) * Math.PI * 2 - Math.PI / 2;
    const sx = CX + Math.cos(angle) * SPOKE_RADIUS;
    const sy = CY + Math.sin(angle) * SPOKE_RADIUS;
    if (nodeIdx >= spokes.length) break;
    positioned.push({ ...spokes[nodeIdx], position: { x: sx - NODE_WIDTH / 2, y: sy - NODE_HEIGHT / 2 } });
    nodeIdx++;

    for (let l = 0; l < leavePerSpoke && nodeIdx < spokes.length; l++) {
      const lx = CX + Math.cos(angle) * (SPOKE_RADIUS + LEAF_EXTRA);
      const ly = CY + Math.sin(angle) * (SPOKE_RADIUS + LEAF_EXTRA);
      positioned.push({ ...spokes[nodeIdx], position: { x: lx - NODE_WIDTH / 2 + l * 40, y: ly - NODE_HEIGHT / 2 + l * 40 } });
      nodeIdx++;
    }
  }

  while (nodeIdx < spokes.length) {
    positioned.push({ ...spokes[nodeIdx], position: { x: CX + nodeIdx * 50, y: CY + 450 } });
    nodeIdx++;
  }

  return positioned;
}

export function applyLayout(nodes: Node[], edges: Edge[], layout: LayoutId): Node[] {
  if (nodes.length === 0) return nodes;

  switch (layout) {
    case "linear":
      return applyLinear(nodes);
    case "tree":
      return applyDagre(nodes, edges, "TB");
    case "parallel":
      return applyParallel(nodes, edges);
    case "phased":
      return applyPhased(nodes);
    case "hub":
      return applyHub(nodes, edges);
    default:
      return applyDagre(nodes, edges, "TB");
  }
}
