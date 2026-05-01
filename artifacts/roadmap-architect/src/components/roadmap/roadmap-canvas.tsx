import { useCallback, useMemo } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  NodeTypes,
  Edge,
  Node,
  Panel,
} from "reactflow";
import { RoadmapNode, RoadmapEdge } from "@workspace/api-client-react";
import { CustomNode } from "./custom-node";
import { useTheme } from "@/lib/theme";

interface RoadmapCanvasProps {
  nodes: RoadmapNode[];
  edges: RoadmapEdge[];
  onNodeClick: (node: RoadmapNode) => void;
  isLoading?: boolean;
}

export function RoadmapCanvas({ nodes: externalNodes, edges: externalEdges, onNodeClick, isLoading }: RoadmapCanvasProps) {
  const { theme } = useTheme();

  const nodeTypes: NodeTypes = useMemo(() => ({ custom: CustomNode, default: CustomNode }), []);

  const onNodeClickInternal = useCallback(
    (_: React.MouseEvent, node: Node) => {
      onNodeClick(node as RoadmapNode);
    },
    [onNodeClick]
  );

  const flowNodes = useMemo(() => externalNodes as Node[], [externalNodes]);
  const flowEdges = useMemo(() => externalEdges as Edge[], [externalEdges]);

  if (isLoading) {
    return (
      <div className="w-full h-full relative flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <div className="text-lg font-medium text-muted-foreground">Architecting your roadmap...</div>
        </div>
      </div>
    );
  }

  if (!flowNodes.length) {
    return (
      <div className="w-full h-full relative flex items-center justify-center bg-background">
        <div className="text-center max-w-md mx-auto p-6 bg-card border border-border rounded-xl shadow-lg">
          <h2 className="text-2xl font-semibold mb-2">Ready to Build</h2>
          <p className="text-muted-foreground">Enter a topic in the header to generate a structured learning roadmap. We'll map out the concepts, dependencies, and resources you need.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        onNodeClick={onNodeClickInternal}
        nodeTypes={nodeTypes}
        fitView
        className={theme === "dark" ? "dark" : ""}
        minZoom={0.1}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
      >
        <Background gap={24} size={2} color="hsl(var(--muted-foreground))" className="opacity-20" />
        <Controls showInteractive={false} className="bg-card border-border" />
        <MiniMap
          className="bg-card border border-border rounded-lg overflow-hidden"
          maskColor="hsl(var(--primary) / 0.1)"
          nodeColor="hsl(var(--primary))"
        />
      </ReactFlow>
    </div>
  );
}
