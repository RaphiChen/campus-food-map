import Link from "next/link";
import type { Project } from "@/lib/projects";

type ProjectCardProps = {
  project: Project;
};

export default function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex h-full flex-col justify-between rounded-2xl border border-black/10 bg-white/45 p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-black/20 hover:bg-white/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40"
    >
      <div>
        <h3 className="font-serif text-3xl text-ink">{project.title}</h3>
        <p className="mt-4 text-sm leading-relaxed text-muted">{project.oneLiner}</p>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-black/12 px-3 py-1 text-[11px] uppercase tracking-[0.15em] text-muted transition-colors group-hover:text-ink"
          >
            {tag}
          </span>
        ))}
      </div>
    </Link>
  );
}
