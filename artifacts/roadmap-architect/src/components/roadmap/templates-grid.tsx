import { Globe, Brain, Smartphone, Cloud, GitBranch, Shield, LucideIcon, Sparkles } from "lucide-react";
import { ROADMAP_TEMPLATES, ACCENT_CLASSES, RoadmapTemplate } from "@/data/templates";

const ICON_MAP: Record<string, LucideIcon> = {
  Globe,
  Brain,
  Smartphone,
  Cloud,
  GitBranch,
  Shield,
};

interface TemplatesGridProps {
  onSelect: (topic: string) => void;
  isGenerating: boolean;
}

function TemplateCard({ template, onSelect, isGenerating }: { template: RoadmapTemplate; onSelect: (topic: string) => void; isGenerating: boolean }) {
  const accent = ACCENT_CLASSES[template.accent];
  const Icon = ICON_MAP[template.icon] ?? Globe;

  return (
    <button
      data-testid={`template-card-${template.id}`}
      onClick={() => onSelect(template.topic)}
      disabled={isGenerating}
      className={`group relative text-left w-full rounded-xl border p-4 transition-all duration-200 cursor-pointer bg-card disabled:opacity-50 disabled:cursor-not-allowed ${accent.border}`}
    >
      <div className={`inline-flex items-center justify-center w-9 h-9 rounded-lg mb-3 ${accent.bg}`}>
        <Icon className={`w-5 h-5 ${accent.icon}`} />
      </div>

      <h3 className={`font-semibold text-sm mb-1 ${accent.text}`}>{template.title}</h3>
      <p className="text-xs text-muted-foreground leading-relaxed">{template.description}</p>

      <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
        <Sparkles className={`w-3.5 h-3.5 ${accent.icon}`} />
      </div>
    </button>
  );
}

export function TemplatesGrid({ onSelect, isGenerating }: TemplatesGridProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center px-8 py-12 overflow-y-auto">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold tracking-tight mb-2">Start from a Template</h2>
          <p className="text-muted-foreground text-sm">
            Pick a pre-defined learning path, or type your own topic in the header above.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {ROADMAP_TEMPLATES.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onSelect={onSelect}
              isGenerating={isGenerating}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
