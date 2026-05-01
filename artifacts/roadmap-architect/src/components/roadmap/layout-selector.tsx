import { LAYOUT_TEMPLATES, LayoutId } from "@/data/layouts";

interface LayoutSelectorProps {
  value: LayoutId;
  onChange: (id: LayoutId) => void;
  disabled?: boolean;
}

function LayoutIcon({ icon }: { icon: string }) {
  const cls = "fill-current";

  if (icon === "linear") {
    return (
      <svg viewBox="0 0 40 56" className="w-full h-full" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x="10" y={i * 14} width="20" height="9" rx="2" className={cls} opacity="0.9" />
            {i < 3 && <line x1="20" y1={i * 14 + 9} x2="20" y2={i * 14 + 14} stroke="currentColor" strokeWidth="1.5" />}
          </g>
        ))}
      </svg>
    );
  }

  if (icon === "tree") {
    return (
      <svg viewBox="0 0 60 56" className="w-full h-full" aria-hidden>
        {/* Root */}
        <rect x="20" y="0" width="20" height="9" rx="2" className={cls} opacity="0.9" />
        {/* Lines to children */}
        <line x1="30" y1="9" x2="12" y2="22" stroke="currentColor" strokeWidth="1.5" />
        <line x1="30" y1="9" x2="30" y2="22" stroke="currentColor" strokeWidth="1.5" />
        <line x1="30" y1="9" x2="48" y2="22" stroke="currentColor" strokeWidth="1.5" />
        {/* Children */}
        <rect x="2" y="22" width="20" height="9" rx="2" className={cls} opacity="0.8" />
        <rect x="20" y="22" width="20" height="9" rx="2" className={cls} opacity="0.8" />
        <rect x="38" y="22" width="20" height="9" rx="2" className={cls} opacity="0.8" />
        {/* Grandchildren */}
        <line x1="12" y1="31" x2="7" y2="44" stroke="currentColor" strokeWidth="1.5" />
        <line x1="30" y1="31" x2="30" y2="44" stroke="currentColor" strokeWidth="1.5" />
        <line x1="48" y1="31" x2="53" y2="44" stroke="currentColor" strokeWidth="1.5" />
        <rect x="0" y="44" width="14" height="9" rx="2" className={cls} opacity="0.6" />
        <rect x="23" y="44" width="14" height="9" rx="2" className={cls} opacity="0.6" />
        <rect x="46" y="44" width="14" height="9" rx="2" className={cls} opacity="0.6" />
      </svg>
    );
  }

  if (icon === "parallel") {
    return (
      <svg viewBox="0 0 56 56" className="w-full h-full" aria-hidden>
        {[0, 1, 2].map((col) => (
          <g key={col}>
            {[0, 1, 2].map((row) => (
              <g key={row}>
                <rect x={col * 20} y={row * 18} width="16" height="11" rx="2" className={cls} opacity={0.9 - row * 0.15} />
                {row < 2 && (
                  <line x1={col * 20 + 8} y1={row * 18 + 11} x2={col * 20 + 8} y2={row * 18 + 18} stroke="currentColor" strokeWidth="1.5" />
                )}
              </g>
            ))}
          </g>
        ))}
        {/* cross-track edge */}
        <line x1="16" y1="22" x2="20" y2="22" stroke="currentColor" strokeWidth="1" strokeDasharray="2 1" opacity="0.5" />
      </svg>
    );
  }

  if (icon === "phased") {
    return (
      <svg viewBox="0 0 60 56" className="w-full h-full" aria-hidden>
        {[0, 1, 2, 3].map((phase) => (
          <g key={phase}>
            {[0, 1].map((row) => (
              <g key={row}>
                <rect x={phase * 15} y={row * 18 + 4} width="11" height="10" rx="2" className={cls} opacity={0.9 - phase * 0.1} />
                {row < 1 && (
                  <line x1={phase * 15 + 5.5} y1={row * 18 + 14} x2={phase * 15 + 5.5} y2={row * 18 + 22} stroke="currentColor" strokeWidth="1.2" />
                )}
              </g>
            ))}
            {/* inter-phase arrows */}
            {phase < 3 && (
              <line x1={phase * 15 + 11} y1="9" x2={phase * 15 + 15} y2="9" stroke="currentColor" strokeWidth="1.5" markerEnd="url(#arr)" />
            )}
          </g>
        ))}
        <defs>
          <marker id="arr" markerWidth="4" markerHeight="4" refX="4" refY="2" orient="auto">
            <path d="M0,0 L4,2 L0,4" fill="none" stroke="currentColor" strokeWidth="1" />
          </marker>
        </defs>
      </svg>
    );
  }

  if (icon === "hub") {
    const cx = 28, cy = 28, r = 18;
    const spokes = 5;
    const spokeNodes = Array.from({ length: spokes }, (_, i) => {
      const angle = (i / spokes) * Math.PI * 2 - Math.PI / 2;
      return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
    });
    return (
      <svg viewBox="0 0 56 56" className="w-full h-full" aria-hidden>
        {/* Spokes */}
        {spokeNodes.map((n, i) => (
          <line key={i} x1={cx} y1={cy} x2={n.x} y2={n.y} stroke="currentColor" strokeWidth="1.5" />
        ))}
        {/* Spoke nodes */}
        {spokeNodes.map((n, i) => (
          <circle key={i} cx={n.x} cy={n.y} r="5" className={cls} opacity="0.8" />
        ))}
        {/* Hub */}
        <circle cx={cx} cy={cy} r="7" className={cls} opacity="1" />
      </svg>
    );
  }

  return null;
}

export function LayoutSelector({ value, onChange, disabled }: LayoutSelectorProps) {
  return (
    <div className="flex items-center gap-1" role="group" aria-label="Roadmap layout">
      {LAYOUT_TEMPLATES.map((layout) => {
        const isActive = value === layout.id;
        return (
          <button
            key={layout.id}
            type="button"
            title={`${layout.label} — ${layout.description}`}
            onClick={() => onChange(layout.id)}
            disabled={disabled}
            data-testid={`layout-btn-${layout.id}`}
            className={`
              group relative flex flex-col items-center justify-center gap-1 rounded-lg border px-2 py-1.5 transition-all duration-150
              disabled:opacity-40 disabled:cursor-not-allowed
              ${isActive
                ? "border-primary bg-primary/10 text-primary shadow-sm"
                : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground hover:bg-muted/30"
              }
            `}
          >
            <span className="w-7 h-7 flex items-center justify-center">
              <LayoutIcon icon={layout.icon} />
            </span>
            <span className="text-[10px] font-medium leading-none whitespace-nowrap">
              {layout.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
