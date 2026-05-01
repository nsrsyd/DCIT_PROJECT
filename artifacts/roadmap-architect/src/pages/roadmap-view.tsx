import { useState } from "react";
import { useGetRoadmap, RoadmapNode, getGetRoadmapQueryKey } from "@workspace/api-client-react";
import { useRoute } from "wouter";
import { HistoryPanel } from "@/components/roadmap/history-panel";
import { RoadmapCanvas } from "@/components/roadmap/roadmap-canvas";
import { NodeSidebar } from "@/components/roadmap/node-sidebar";
import { Button } from "@/components/ui/button";
import { Map, Moon, Sun, PanelLeftClose, PanelLeft, ArrowLeft } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { Link } from "wouter";

export default function RoadmapView() {
  const [, params] = useRoute("/roadmap/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;
  
  const { data: roadmapSummary, isLoading } = useGetRoadmap(id, {
    query: { enabled: !!id, queryKey: getGetRoadmapQueryKey(id) }
  });

  const [selectedNode, setSelectedNode] = useState<RoadmapNode | null>(null);
  const [historyOpen, setHistoryOpen] = useState(true);
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden font-sans">
      {/* Left Sidebar - History */}
      <div className={`transition-all duration-300 ease-in-out ${historyOpen ? "w-80" : "w-0"} flex-shrink-0 overflow-hidden border-r border-border bg-card`}>
        <HistoryPanel />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative min-w-0">
        {/* Header */}
        <header className="h-16 border-b border-border bg-card/80 backdrop-blur-sm px-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-4 flex-1">
            <Button variant="ghost" size="icon" onClick={() => setHistoryOpen(!historyOpen)} className="text-muted-foreground hover:text-foreground">
              {historyOpen ? <PanelLeftClose className="w-5 h-5" /> : <PanelLeft className="w-5 h-5" />}
            </Button>
            
            <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mr-2">
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm font-medium">Back to Builder</span>
            </Link>

            <Separator className="h-6 mx-2" orientation="vertical" />

            <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
              <Map className="w-6 h-6 text-primary" />
              <span className="truncate">{roadmapSummary?.topic || "Loading..."}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-4">
            <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="rounded-full">
              {theme === "dark" ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-slate-700" />}
            </Button>
          </div>
        </header>

        {/* Canvas Area */}
        <main className="flex-1 relative bg-background">
          <RoadmapCanvas
            nodes={roadmapSummary?.roadmap?.nodes || []}
            edges={roadmapSummary?.roadmap?.edges || []}
            onNodeClick={setSelectedNode}
            isLoading={isLoading}
          />
        </main>
      </div>

      {/* Right Sidebar - Node Details */}
      {selectedNode && (
        <NodeSidebar node={selectedNode} onClose={() => setSelectedNode(null)} />
      )}
    </div>
  );
}

function Separator({ className, orientation = "horizontal" }: { className?: string, orientation?: "horizontal" | "vertical" }) {
  return (
    <div className={`bg-border ${orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1px]"} ${className}`} />
  );
}
