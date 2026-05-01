import { useState, useCallback } from "react";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Map, Sparkles, Save, Moon, Sun, PanelLeftClose, PanelLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/lib/theme";

export default function Home() {
  const [topic, setTopic] = useState("");
  const [currentRoadmap, setCurrentRoadmap] = useState<Roadmap | null>(null);
  const [currentTopic, setCurrentTopic] = useState("");
  const [selectedNode, setSelectedNode] = useState<RoadmapNode | null>(null);
  const [historyOpen, setHistoryOpen] = useState(true);

  const generateRoadmap = useGenerateRoadmap();
  const saveRoadmap = useSaveRoadmap();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setSelectedNode(null);
    setCurrentTopic(topic);
    
    generateRoadmap.mutate(
      { data: { topic } },
      {
        onSuccess: (roadmap) => {
          setCurrentRoadmap(roadmap);
          toast({
            title: "Roadmap generated",
            description: `Successfully architected learning path for ${topic}`,
          });
        },
        onError: (err) => {
          toast({
            title: "Generation failed",
            description: err.error || "Failed to generate roadmap",
            variant: "destructive",
          });
        }
      }
    );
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
        onError: (err) => {
          toast({
            title: "Save failed",
            description: "Could not save the roadmap",
            variant: "destructive",
          });
        }
      }
    );
  };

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
            
            <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
              <Map className="w-6 h-6 text-primary" />
              <span>Architect</span>
            </div>

            <Separator className="h-6 mx-2" orientation="vertical" />

            <form onSubmit={handleGenerate} className="flex flex-1 max-w-xl items-center gap-2">
              <Input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Machine Learning, Rust for Web Dev..."
                className="flex-1 bg-background/50 border-border focus-visible:ring-primary"
                disabled={generateRoadmap.isPending}
              />
              <Button type="submit" disabled={generateRoadmap.isPending || !topic.trim()} className="gap-2 shadow-sm font-medium">
                <Sparkles className="w-4 h-4" />
                Generate
              </Button>
            </form>
          </div>

          <div className="flex items-center gap-2 ml-4">
            {currentRoadmap && (
              <Button variant="outline" onClick={handleSave} disabled={saveRoadmap.isPending} className="gap-2 border-primary/20 hover:border-primary/50 hover:bg-primary/10">
                <Save className="w-4 h-4" />
                Save Map
              </Button>
            )}
            
            <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="rounded-full">
              {theme === "dark" ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-slate-700" />}
            </Button>
          </div>
        </header>

        {/* Canvas Area */}
        <main className="flex-1 relative bg-background">
          <RoadmapCanvas
            nodes={currentRoadmap?.nodes || []}
            edges={currentRoadmap?.edges || []}
            onNodeClick={setSelectedNode}
            isLoading={generateRoadmap.isPending}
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
