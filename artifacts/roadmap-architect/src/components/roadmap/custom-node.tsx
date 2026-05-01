import { Handle, Position } from "reactflow";
import { RoadmapNodeData } from "@workspace/api-client-react";
import { BookOpen } from "lucide-react";

export function CustomNode({ data, selected }: { data: RoadmapNodeData, selected?: boolean }) {
  return (
    <div
      className={`
        px-4 py-3 rounded-lg border-2 bg-card text-card-foreground shadow-sm w-[250px]
        transition-all duration-200
        ${selected ? "border-primary shadow-[0_0_15px_rgba(59,130,246,0.5)] scale-105" : "border-border hover:border-primary/50"}
      `}
    >
      <Handle type="target" position={Position.Top} className="w-2 h-2 !bg-primary" />
      
      <div className="flex flex-col gap-2">
        <div className="font-semibold text-sm leading-tight">
          {data.label}
        </div>
        
        {data.summary && (
          <div className="text-xs text-muted-foreground line-clamp-2">
            {data.summary}
          </div>
        )}
        
        {data.resources && data.resources.length > 0 && (
          <div className="flex items-center gap-1 mt-1 text-[10px] font-medium text-primary">
            <BookOpen className="w-3 h-3" />
            <span>{data.resources.length} resources</span>
          </div>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="w-2 h-2 !bg-primary" />
    </div>
  );
}
