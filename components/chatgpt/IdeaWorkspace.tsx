"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type AnalysisResult = {
  objective: string;
  keyAssumptions: string[];
  workstreams: string[];
  risks: string[];
  milestones: string[];
  promptForClaude: string;
};

type SavedIdea = {
  id: string;
  createdAt: string;
  idea: string;
  draft: string;
  result: string;
  analysis: AnalysisResult;
};

const STORAGE_KEY = "chatgpt_idea_workspace_v1";

const emptyAnalysis: AnalysisResult = {
  objective: "",
  keyAssumptions: [],
  workstreams: [],
  risks: [],
  milestones: [],
  promptForClaude: ""
};

export default function IdeaWorkspace() {
  const [idea, setIdea] = useState("");
  const [draft, setDraft] = useState("");
  const [result, setResult] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResult>(emptyAnalysis);
  const [savedIdeas, setSavedIdeas] = useState<SavedIdea[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    try {
      const parsed = JSON.parse(raw) as SavedIdea[];
      setSavedIdeas(parsed);
    } catch {
      setSavedIdeas([]);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIdeas));
  }, [savedIdeas]);

  const canAnalyze = useMemo(
    () => idea.trim().length > 0 && result.trim().length > 0,
    [idea, result]
  );

  async function handleAnalyze(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/idea-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea, draft, result })
      });

      if (!res.ok) {
        throw new Error("Failed to analyze with model.");
      }

      const data = (await res.json()) as { analysis: AnalysisResult };
      setAnalysis(data.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  function handleSave() {
    if (!analysis.objective) return;

    const item: SavedIdea = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      idea,
      draft,
      result,
      analysis
    };

    setSavedIdeas((prev) => [item, ...prev]);
  }

  function handleRemove(id: string) {
    setSavedIdeas((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="mt-12 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="rounded-2xl border border-black/10 bg-white/55 p-6 shadow-soft">
        <h2 className="font-serif text-3xl">Idea Console</h2>
        <p className="mt-2 text-sm text-muted">
          Fill Idea, Draft, and Result. The model will decompose your concept into an
          executable structure.
        </p>

        <form onSubmit={handleAnalyze} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-xs uppercase tracking-[0.16em] text-muted">Idea</span>
            <textarea
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="Record your core raw thought."
              className="mt-2 h-28 w-full rounded-xl border border-black/15 bg-white/80 p-3 text-sm leading-relaxed outline-none transition focus:border-black/35"
            />
          </label>

          <label className="block">
            <span className="text-xs uppercase tracking-[0.16em] text-muted">Draft</span>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Add loose fragments, references, or constraints."
              className="mt-2 h-28 w-full rounded-xl border border-black/15 bg-white/80 p-3 text-sm leading-relaxed outline-none transition focus:border-black/35"
            />
          </label>

          <label className="block">
            <span className="text-xs uppercase tracking-[0.16em] text-muted">Result</span>
            <textarea
              value={result}
              onChange={(e) => setResult(e.target.value)}
              placeholder="Describe the final effect you want to achieve."
              className="mt-2 h-28 w-full rounded-xl border border-black/15 bg-white/80 p-3 text-sm leading-relaxed outline-none transition focus:border-black/35"
            />
          </label>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={!canAnalyze || loading}
              className="rounded-full border border-black/20 px-5 py-2 text-sm uppercase tracking-[0.12em] transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
            >
              {loading ? "Analyzing..." : "Analyze & Build"}
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!analysis.objective}
              className="rounded-full border border-black/20 px-5 py-2 text-sm uppercase tracking-[0.12em] transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
            >
              Save to Idea Module
            </button>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
        </form>
      </section>

      <section className="rounded-2xl border border-black/10 bg-white/45 p-6 shadow-soft">
        <h3 className="font-serif text-2xl">System Analysis</h3>
        <div className="mt-5 space-y-4 text-sm leading-relaxed text-ink/90">
          <AnalysisBlock title="Objective" content={analysis.objective || "-"} />
          <AnalysisBlock title="Key Assumptions" items={analysis.keyAssumptions} />
          <AnalysisBlock title="Workstreams" items={analysis.workstreams} />
          <AnalysisBlock title="Risks" items={analysis.risks} />
          <AnalysisBlock title="Milestones" items={analysis.milestones} />
        </div>
      </section>

      <section className="rounded-2xl border border-black/10 bg-white/55 p-6 shadow-soft lg:col-span-2">
        <h3 className="font-serif text-2xl">Saved Idea Modules</h3>
        {savedIdeas.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No saved modules yet.</p>
        ) : (
          <div className="mt-5 space-y-4">
            {savedIdeas.map((item) => (
              <article key={item.id} className="rounded-xl border border-black/10 bg-white/75 p-4">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs uppercase tracking-[0.14em] text-muted">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleRemove(item.id)}
                    className="text-xs uppercase tracking-[0.12em] text-muted transition hover:text-ink"
                  >
                    Remove
                  </button>
                </div>

                <p className="mt-3 text-sm text-ink/90">
                  <span className="font-semibold">Idea:</span> {item.idea}
                </p>
                <p className="mt-2 text-sm text-ink/90">
                  <span className="font-semibold">Result:</span> {item.result}
                </p>

                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-semibold text-ink">
                    Generate Prompt for Claude Code
                  </summary>
                  <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-lg border border-black/10 bg-canvas/70 p-3 text-xs leading-relaxed">
                    {item.analysis.promptForClaude}
                  </pre>
                </details>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

type AnalysisBlockProps = {
  title: string;
  content?: string;
  items?: string[];
};

function AnalysisBlock({ title, content, items }: AnalysisBlockProps) {
  const list = items ?? [];
  return (
    <div>
      <h4 className="text-xs uppercase tracking-[0.16em] text-muted">{title}</h4>
      {content && <p className="mt-1">{content}</p>}
      {list.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {list.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      {list.length === 0 && !content && <p className="mt-1 text-muted">-</p>}
    </div>
  );
}
