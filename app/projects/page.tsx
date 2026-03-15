import NavBar from "@/components/NavBar";
import ProjectCard from "@/components/ProjectCard";
import Section from "@/components/Section";
import { projects } from "@/lib/projects";

export default function ProjectsPage() {
  return (
    <main>
      <NavBar />
      <Section eyebrow="Portfolio" title="All Projects" className="pt-16">
        <div className="grid gap-5 md:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </Section>
    </main>
  );
}
