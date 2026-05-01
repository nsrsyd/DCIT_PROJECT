import { X, ExternalLink, BookOpen, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RoadmapNode } from "@workspace/api-client-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

interface NodeSidebarProps {
  node: RoadmapNode | null;
  onClose: () => void;
}

function parseMarkdownLink(mdLink: string) {
  const match = mdLink.match(/\[([^\]]+)\]\(([^)]+)\)/);
  if (match) {
    return { text: match[1], url: match[2] };
  }
  return { text: mdLink, url: mdLink };
}

export function NodeSidebar({ node, onClose }: NodeSidebarProps) {
  if (!node) return null;

  const data = node.data;

  return (
    <div className="fixed top-0 right-0 h-screen w-full max-w-md bg-card border-l border-border shadow-2xl z-50 flex flex-col animate-in slide-in-from-right-full duration-300">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2 font-semibold text-lg">
          <Layers className="w-5 h-5 text-primary" />
          {data.label}
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
          <X className="w-5 h-5" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6 flex flex-col gap-6">
          <section>
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Summary</h3>
            <p className="text-sm leading-relaxed">{data.summary}</p>
          </section>

          <Separator />

          <section>
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Details</h3>
            <div className="prose dark:prose-invert prose-sm max-w-none">
              <p className="whitespace-pre-wrap">{data.detailedContent}</p>
            </div>
          </section>

          {data.resources && data.resources.length > 0 && (
            <>
              <Separator />
              <section>
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                  <BookOpen className="w-4 h-4" /> Resources
                </h3>
                <div className="flex flex-col gap-2">
                  {data.resources.map((res, i) => {
                    const parsed = parseMarkdownLink(res);
                    return (
                      <a
                        key={i}
                        href={parsed.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex items-center justify-between p-3 rounded-md border border-border bg-muted/50 hover:bg-muted hover:border-primary/50 transition-colors"
                      >
                        <span className="text-sm font-medium">{parsed.text}</span>
                        <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      </a>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
