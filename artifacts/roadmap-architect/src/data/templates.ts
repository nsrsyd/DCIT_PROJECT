export interface RoadmapTemplate {
  id: string;
  title: string;
  description: string;
  topic: string;
  icon: string;
  accent: string;
}

export const ROADMAP_TEMPLATES: RoadmapTemplate[] = [
  {
    id: "fullstack-web",
    title: "Full-Stack Web Development",
    description: "From HTML & CSS to React, Node.js, databases, and deployment.",
    topic: "Full-Stack Web Development",
    icon: "Globe",
    accent: "blue",
  },
  {
    id: "machine-learning",
    title: "Machine Learning & AI",
    description: "NumPy, pandas, scikit-learn, neural networks, and transformers.",
    topic: "Machine Learning and AI",
    icon: "Brain",
    accent: "purple",
  },
  {
    id: "ios-swift",
    title: "iOS Development with Swift",
    description: "Swift fundamentals, SwiftUI, networking, and App Store publishing.",
    topic: "iOS Development with Swift",
    icon: "Smartphone",
    accent: "orange",
  },
  {
    id: "devops",
    title: "Cloud & DevOps Engineering",
    description: "Linux, Docker, Kubernetes, CI/CD pipelines, and AWS fundamentals.",
    topic: "Cloud and DevOps Engineering",
    icon: "Cloud",
    accent: "green",
  },
  {
    id: "dsa",
    title: "Data Structures & Algorithms",
    description: "Arrays, trees, graphs, sorting, dynamic programming, and complexity.",
    topic: "Data Structures and Algorithms",
    icon: "GitBranch",
    accent: "red",
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity Fundamentals",
    description: "Networking, cryptography, OWASP top 10, and penetration testing basics.",
    topic: "Cybersecurity Fundamentals",
    icon: "Shield",
    accent: "yellow",
  },
];

export const ACCENT_CLASSES: Record<string, { bg: string; border: string; text: string; icon: string }> = {
  blue:   { bg: "bg-blue-500/10",   border: "border-blue-500/30 hover:border-blue-500/70",   text: "text-blue-600 dark:text-blue-400",   icon: "text-blue-500" },
  purple: { bg: "bg-purple-500/10", border: "border-purple-500/30 hover:border-purple-500/70", text: "text-purple-600 dark:text-purple-400", icon: "text-purple-500" },
  orange: { bg: "bg-orange-500/10", border: "border-orange-500/30 hover:border-orange-500/70", text: "text-orange-600 dark:text-orange-400", icon: "text-orange-500" },
  green:  { bg: "bg-green-500/10",  border: "border-green-500/30 hover:border-green-500/70",  text: "text-green-600 dark:text-green-400",  icon: "text-green-500" },
  red:    { bg: "bg-red-500/10",    border: "border-red-500/30 hover:border-red-500/70",    text: "text-red-600 dark:text-red-400",    icon: "text-red-500" },
  yellow: { bg: "bg-yellow-500/10", border: "border-yellow-500/30 hover:border-yellow-500/70", text: "text-yellow-600 dark:text-yellow-400", icon: "text-yellow-500" },
};
