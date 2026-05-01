export type LayoutId = "linear" | "tree" | "parallel" | "phased" | "hub";

export interface LayoutTemplate {
  id: LayoutId;
  label: string;
  description: string;
  icon: string; // inline SVG path data or identifier
}

export const LAYOUT_TEMPLATES: LayoutTemplate[] = [
  {
    id: "linear",
    label: "Linear",
    description: "Single vertical chain, one step at a time",
    icon: "linear",
  },
  {
    id: "tree",
    label: "Tree",
    description: "Root node branches into tracks below",
    icon: "tree",
  },
  {
    id: "parallel",
    label: "Parallel",
    description: "Three side-by-side vertical tracks",
    icon: "parallel",
  },
  {
    id: "phased",
    label: "Phased",
    description: "Four sequential phases left to right",
    icon: "phased",
  },
  {
    id: "hub",
    label: "Hub & Spoke",
    description: "Central node with radiating topic spokes",
    icon: "hub",
  },
];
