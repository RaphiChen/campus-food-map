import { notFound } from "next/navigation";
import IdeaWorkspace from "@/components/chatgpt/IdeaWorkspace";
import NavBar from "@/components/NavBar";
import Section from "@/components/Section";
import { getProjectBySlug, projects } from "@/lib/projects";

type ProjectDetailPageProps = {
  params: {
    slug: string;
  };
};

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const project = getProjectBySlug(params.slug);

  if (!project) {
    notFound();
  }

  const isChatgptProject = project.slug === "chatgpt-ideation-spec-thesis";

  return (
    <main>
      <NavBar />
      <Section eyebrow="Project Detail" title={project.title} className="pt-16">
        <p className="max-w-3xl text-lg leading-relaxed text-muted">{project.oneLiner}</p>
        <div className="mt-8 flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-black/15 px-3 py-1 text-xs uppercase tracking-[0.15em] text-muted"
            >
              {tag}
            </span>
          ))}
        </div>
        {isChatgptProject ? (
          <IdeaWorkspace />
        ) : (
          <div className="mt-14 rounded-2xl border border-dashed border-black/20 bg-white/35 p-8">
            <p className="font-serif text-2xl">Case study content placeholder</p>
            <p className="mt-3 text-sm text-muted">
              This route is scaffolded and ready for full narrative, architecture diagrams, and metrics.
            </p>
          </div>
        )}
      </Section>
    </main>
  );
}
