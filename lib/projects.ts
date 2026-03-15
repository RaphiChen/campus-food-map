export type Project = {
  slug: string;
  title: string;
  oneLiner: string;
  tags: string[];
};

export const projects: Project[] = [
  {
    slug: "chatgpt-ideation-spec-thesis",
    title: "ChatGPT",
    oneLiner: "Ideation, spec drafting, and thesis framing for AI-native product direction.",
    tags: ["Ideation", "Specification", "Thesis"]
  },
  {
    slug: "claude-code-agentic-building",
    title: "Claude Code",
    oneLiner: "Execution-heavy coding and agentic building loops for production scaffolds.",
    tags: ["Execution", "Agentic Build", "System Design"]
  },
  {
    slug: "cursor-iteration-refactor-optimization",
    title: "Cursor",
    oneLiner: "Fast iteration, codebase refactor, and optimization passes with context-aware edits.",
    tags: ["Iteration", "Refactor", "Optimization"]
  },
  {
    slug: "replit-deployment-demo-presentation",
    title: "Replit",
    oneLiner: "Deployment, live demos, and presentation-ready environments for stakeholder review.",
    tags: ["Deployment", "Demo", "Presentation"]
  }
];

export const getProjectBySlug = (slug: string) =>
  projects.find((project) => project.slug === slug);
