import NavBar from "@/components/NavBar";
import Section from "@/components/Section";

export default function ContactPage() {
  return (
    <main>
      <NavBar />
      <Section eyebrow="Contact" title="Let's Build an AI Workflow" className="pt-16">
        <div className="max-w-2xl rounded-2xl border border-black/10 bg-white/35 p-8 shadow-soft">
          <p className="text-lg text-muted">Email: hello@example.com</p>
          <p className="mt-3 text-sm text-muted">
            Replace with your final contact channels.
          </p>
        </div>
      </Section>
    </main>
  );
}
