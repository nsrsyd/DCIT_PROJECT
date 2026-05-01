import { useListRoadmaps, useDeleteRoadmap, getListRoadmapsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Link } from "wouter";
import { Trash2, Map, Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export function HistoryPanel() {
  const { data: roadmaps, isLoading } = useListRoadmaps();
  const deleteRoadmap = useDeleteRoadmap();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  const handleDelete = (id: number) => {
    deleteRoadmap.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListRoadmapsQueryKey() });
      }
    });
  };

  const filteredRoadmaps = roadmaps?.filter(r => r.topic.toLowerCase().includes(search.toLowerCase())) || [];

  return (
    <div className="w-80 h-full border-l border-border bg-card flex flex-col">
      <div className="p-4 border-b border-border">
        <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
          <Map className="w-5 h-5 text-primary" /> Saved Roadmaps
        </h2>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
          <Input 
            placeholder="Search topics..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        {isLoading ? (
          <div className="p-4 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : filteredRoadmaps.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            <Map className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm">No roadmaps found</p>
          </div>
        ) : (
          <div className="p-4 flex flex-col gap-3">
            {filteredRoadmaps.map((rm) => (
              <div key={rm.id} className="group relative bg-muted/30 rounded-lg border border-border p-3 hover:border-primary/50 transition-colors">
                <Link href={`/roadmap/${rm.id}`} className="absolute inset-0 z-10" />
                <div className="flex flex-col gap-1 pr-8">
                  <h3 className="font-medium text-sm truncate">{rm.topic}</h3>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase tracking-wider font-mono">
                    <span>{rm.nodeCount} nodes</span>
                    <span>•</span>
                    <span>{format(new Date(rm.createdAt), "MMM d, yyyy")}</span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-2 h-8 w-8 z-20 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDelete(rm.id);
                  }}
                  disabled={deleteRoadmap.isPending}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
