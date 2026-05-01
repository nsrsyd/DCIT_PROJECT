import { useState } from "react";
import type { Node as FlowNode, Edge as FlowEdge } from "reactflow";
import {
  useGenerateRoadmap,
  useSaveRoadmap,
  RoadmapNode,
  Roadmap,
  getListRoadmapsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { HistoryPanel } from "@/components/roadmap/history-panel";
import { RoadmapCanvas } from "@/components/roadmap/roadmap-canvas";
import { NodeSidebar } from "@/components/roadmap/node-sidebar";
import { TemplatesGrid } from "@/components/roadmap/templates-grid";
import { LayoutSelector } from "@/components/roadmap/layout-selector";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Map, Sparkles, Save, Moon, Sun, PanelLeftClose, PanelLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/lib/theme";
import { LayoutId } from "@/data/layouts";
import { applyLayout } from "@/lib/layout";

export default function Home() {
  const [topic, setTopic] = useState("");
  const [layout, setLayout] = useState<LayoutId>("tree");
  const [currentRoadmap, setCurrentRoadmap] = useState<Roadmap | null>(null);
  const [currentTopic, setCurrentTopic] = useState("");
  const [selectedNode, setSelectedNode] = useState<RoadmapNode | null>(null);
  const [historyOpen, setHistoryOpen] = useState(true);

  const generateRoadmap = useGenerateRoadmap();
  const saveRoadmap = useSaveRoadmap();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();

  const triggerGenerate = (t: string, l: LayoutId = layout) => {
    if (!t.trim() || generateRoadmap.isPending) return;
    setSelectedNode(null);
    setCurrentTopic(t);

    generateRoadmap.mutate(
      { data: { topic: t, layout: l } },
      {
        onSuccess: (roadmap) => {
          const laidOut = {
            ...roadmap,
            nodes: applyLayout(roadmap.nodes as FlowNode[], roadmap.edges as FlowEdge[], l),
          };
          setCurrentRoadmap(laidOut as typeof roadmap);
          toast({
            title: "Roadmap generated",
            description: `Successfully architected learning path for "${t}"`,
          });
        },
        onError: () => {
          toast({
            title: "Generation failed",
            description: "Could not generate roadmap. Please try again.",
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    triggerGenerate(topic);
  };

  const handleTemplateSelect = (templateTopic: string) => {
    setTopic(templateTopic);
    triggerGenerate(templateTopic, layout);
  };

  const handleSave = () => {
    if (!currentRoadmap || !currentTopic) return;

    saveRoadmap.mutate(
      { data: { topic: currentTopic, roadmap: currentRoadmap } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListRoadmapsQueryKey() });
          toast({
            title: "Roadmap saved",
            description: "Your roadmap has been saved to history.",
          });
        },
        onError: () => {
          toast({
            title: "Save failed",
            description: "Could not save the roadmap.",
            variant: "destructive",
          });
        },
      }
    );
  };

  const showCanvas = currentRoadmap !== null || generateRoadmap.isPending;

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden font-sans">
      {/* Left Sidebar - History */}
      <div
        className={`transition-all duration-300 ease-in-out ${historyOpen ? "w-80" : "w-0"} flex-shrink-0 overflow-hidden border-r border-border bg-card`}
      >
        <HistoryPanel />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative min-w-0">
        {/* Header */}
        <header className="h-auto min-h-[4rem] border-b border-border bg-card/80 backdrop-blur-sm px-4 py-2 flex flex-col gap-2 z-10 flex-shrink-0">
          {/* Top row: logo + topic input + actions */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setHistoryOpen(!historyOpen)}
              className="text-muted-foreground hover:text-foreground flex-shrink-0"
              data-testid="button-toggle-history"
            >
              {historyOpen ? <PanelLeftClose className="w-5 h-5" /> : <PanelLeft className="w-5 h-5" />}
            </Button>

            <div className="flex items-center gap-2 font-bold text-lg tracking-tight flex-shrink-0">
              <Map className="w-6 h-6 text-primary" />
              <span>Architect</span>
            </div>

            <Separator className="h-6 mx-1 flex-shrink-0" orientation="vertical" />

            <form onSubmit={handleGenerate} className="flex flex-1 min-w-0 items-center gap-2">
              <Input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Machine Learning, Rust for Web Dev..."
                className="flex-1 min-w-0 bg-background/50 border-border focus-visible:ring-primary"
                disabled={generateRoadmap.isPending}
                data-testid="input-topic"
              />
              <Button
                type="submit"
                disabled={generateRoadmap.isPending || !topic.trim()}
                className="gap-2 shadow-sm font-medium flex-shrink-0"
                data-testid="button-generate"
              >
                <Sparkles className="w-4 h-4" />
                Generate
              </Button>
            </form>

            <div className="flex items-center gap-2 flex-shrink-0">
              {currentRoadmap && (
                <Button
                  variant="outline"
                  onClick={handleSave}
                  disabled={saveRoadmap.isPending}
                  className="gap-2 border-primary/20 hover:border-primary/50 hover:bg-primary/10"
                  data-testid="button-save"
                >
                  <Save className="w-4 h-4" />
                  Save
                </Button>
              )}

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="rounded-full"
                data-testid="button-theme-toggle"
              >
                {theme === "dark" ? (
                  <Sun className="w-5 h-5 text-yellow-500" />
                ) : (
                  <Moon className="w-5 h-5 text-slate-700" />
                )}
              </Button>
            </div>
          </div>

          {/* Bottom row: layout selector */}
          <div className="flex items-center gap-3 pl-1">
            <span className="text-xs text-muted-foreground font-medium flex-shrink-0">Layout</span>
            <LayoutSelector
              value={layout}
              onChange={setLayout}
              disabled={generateRoadmap.isPending}
            />
          </div>
        </header>

        {/* Canvas / Templates Area */}
        <main className="flex-1 relative bg-background overflow-hidden">
          {showCanvas ? (
            <RoadmapCanvas
              nodes={currentRoadmap?.nodes || []}
              edges={currentRoadmap?.edges || []}
              onNodeClick={setSelectedNode}
              isLoading={generateRoadmap.isPending}
            />
          ) : (
            <TemplatesGrid
              onSelect={handleTemplateSelect}
              isGenerating={generateRoadmap.isPending}
            />
          )}
        </main>
      </div>

      {/* Right Sidebar - Node Details */}
      {selectedNode && (
        <NodeSidebar node={selectedNode} onClose={() => setSelectedNode(null)} />
      )}
    </div>
  );
}

function Separator({
  className,
  orientation = "horizontal",
}: {
  className?: string;
  orientation?: "horizontal" | "vertical";
}) {
  return (
    <div
      className={`bg-border ${orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1px]"} ${className}`}
    />
  );
}
