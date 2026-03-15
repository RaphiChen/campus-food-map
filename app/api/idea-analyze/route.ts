import { NextResponse } from "next/server";

type Payload = {
  idea: string;
  draft?: string;
  result: string;
};

type AnalysisResult = {
  objective: string;
  keyAssumptions: string[];
  workstreams: string[];
  risks: string[];
  milestones: string[];
  promptForClaude: string;
};

function localFallback(payload: Payload): AnalysisResult {
  const objective = payload.result.trim() || payload.idea.trim();
  const assumptions = [
    "Target user and context are sufficiently clear.",
    "Primary output can be validated with measurable checkpoints.",
    "Human review remains the final quality gate."
  ];

  const workstreams = [
    `Clarify scope from idea: ${payload.idea.trim().slice(0, 100)}`,
    "Define functional requirements and constraints.",
    "Prototype and evaluate with fast iteration loops.",
    "Finalize implementation and verification checklist."
  ];

  const risks = [
    "Ambiguous success criteria may cause rework.",
    "Overly broad scope can dilute implementation quality.",
    "Model output may be plausible but not executable without stricter constraints."
  ];

  const milestones = [
    "Milestone 1: lock problem statement and acceptance criteria.",
    "Milestone 2: produce initial architecture and task decomposition.",
    "Milestone 3: implement first usable version and run validation.",
    "Milestone 4: polish and productionize."
  ];

  const promptForClaude = `You are Claude Code.\n\nGoal:\n${objective}\n\nRaw Idea:\n${payload.idea}\n\nDraft Notes:\n${payload.draft ?? ""}\n\nPlease do the following:\n1. Break this project into implementation phases.\n2. For each phase, list concrete coding tasks and expected outputs.\n3. Identify likely technical risks and mitigations.\n4. Propose the minimum shippable version first.\n5. Provide an execution order that can be done in a real codebase.`;

  return {
    objective,
    keyAssumptions: assumptions,
    workstreams,
    risks,
    milestones,
    promptForClaude
  };
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Payload;

    if (!payload.idea?.trim() || !payload.result?.trim()) {
      return NextResponse.json(
        { error: "idea and result are required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ analysis: localFallback(payload) });
    }

    const prompt = `Analyze this project idea and return JSON only with keys: objective, keyAssumptions, workstreams, risks, milestones, promptForClaude.\n\nIdea: ${payload.idea}\nDraft: ${payload.draft ?? ""}\nResult: ${payload.result}`;

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        input: prompt,
        text: {
          format: {
            type: "json_schema",
            name: "idea_analysis",
            schema: {
              type: "object",
              additionalProperties: false,
              properties: {
                objective: { type: "string" },
                keyAssumptions: {
                  type: "array",
                  items: { type: "string" }
                },
                workstreams: {
                  type: "array",
                  items: { type: "string" }
                },
                risks: {
                  type: "array",
                  items: { type: "string" }
                },
                milestones: {
                  type: "array",
                  items: { type: "string" }
                },
                promptForClaude: { type: "string" }
              },
              required: [
                "objective",
                "keyAssumptions",
                "workstreams",
                "risks",
                "milestones",
                "promptForClaude"
              ]
            }
          }
        }
      })
    });

    if (!response.ok) {
      return NextResponse.json({ analysis: localFallback(payload) });
    }

    const json = (await response.json()) as {
      output_text?: string;
    };

    const outputText = json.output_text ?? "";
    const parsed = JSON.parse(outputText) as AnalysisResult;

    return NextResponse.json({ analysis: parsed });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
