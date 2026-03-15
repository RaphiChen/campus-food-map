import NavBar from "@/components/NavBar";
import Section from "@/components/Section";

export default function AboutPage() {
  return (
    <main>
      <NavBar />
      <Section eyebrow="About" title="Human as AI Manager" className="pt-16">
        <p className="max-w-3xl text-lg leading-relaxed text-muted">
          I design workflows where multiple AI systems collaborate as one production unit.
          My role is to set strategy, quality bars, and orchestration logic so each model
          contributes where it performs best.
        </p>
      </Section>
    </main>
  );
}
