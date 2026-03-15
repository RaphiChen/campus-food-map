"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import LiveLineChart from "@/components/event-os/LiveLineChart";
import { useLiveCrowd } from "@/components/event-os/useLiveCrowd";
import { defaultSetlist, trendFromSeries, type SetTrack } from "@/lib/eventIntel";

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function parsePlaylist(lines: string[]): SetTrack[] {
  const tracks = lines
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const bpmMatch = line.match(/(\d{2,3})\s*bpm/i);
      const bpm = bpmMatch ? clamp(Number(bpmMatch[1]), 70, 180) : 122 + (index % 4) * 2;
      const title = bpmMatch ? line.replace(bpmMatch[0], "").trim() : line;

      return {
        id: `manual-${Date.now()}-${index}`,
        title: title || `Track ${index + 1}`,
        genre: "Electronic",
        bpm,
        energyLevel: clamp(52 + (index % 5) * 8, 0, 100),
        transitionNotes: "",
        placement: index + 1
      } satisfies SetTrack;
    });

  return tracks.length > 0 ? tracks : defaultSetlist;
}

export default function DJsPage() {
  const { history, latest, running, setRunning } = useLiveCrowd(60, 1300);
  const [queue, setQueue] = useState<SetTrack[]>(defaultSetlist);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playlistDraft, setPlaylistDraft] = useState(
    defaultSetlist.map((track) => `${track.title} ${track.bpm} BPM`).join("\n")
  );
  const [trackProgress, setTrackProgress] = useState(0.2);

  useEffect(() => {
    if (!running || queue.length === 0) {
      return;
    }

    setTrackProgress((previous) => {
      const next = previous + 0.08;
      if (next < 1) {
        return next;
      }
      setCurrentIndex((index) => Math.min(index + 1, queue.length - 1));
      return 0.03;
    });
  }, [latest.tick, queue.length, running]);

  const currentTrack = queue[currentIndex];
  const nextTracks = queue.slice(currentIndex + 1, currentIndex + 4);

  const energySeries = history.map((snapshot) => snapshot.audienceEnergy);
  const movementSeries = history.map((snapshot) => snapshot.metrics.movementAmplitude);
  const cheeringSeries = history.map((snapshot) => snapshot.metrics.cheeringIntensity);

  const energyTrend = trendFromSeries(energySeries, 5);

  const aiInsight = useMemo(() => {
    const energy = latest.audienceEnergy;
    const movement = latest.metrics.movementAmplitude;
    const cheering = latest.metrics.cheeringIntensity;
    const singing = latest.metrics.singingAlong;
    const negative = latest.metrics.negativeSignal;

    const fatigueLevel = clamp(
      (latest.metrics.decibel - 75) * 0.9 + (movement - 65) * 0.35,
      0,
      100
    );

    const situationKeywords: string[] = [];

    if (energy > 78 && energyTrend === "rising") {
      situationKeywords.push("Atmosphere Peak", "Energy Strong");
    } else if (energyTrend === "falling" || energy < 55) {
      situationKeywords.push("Crowd Cooling Down", "Energy Low");
    } else {
      situationKeywords.push("Flow Stable", "Energy Controlled");
    }

    if (negative > 42) {
      situationKeywords.push("Friction Detected");
    }

    const microSignals: string[] = [];

    if (singing > 62) {
      microSignals.push("Audience singing along");
    }
    if (cheering > 70) {
      microSignals.push("Front crowd opening circle");
    }
    if (movement < 48) {
      microSignals.push("Back crowd losing energy");
    }
    if (movement >= 48 && movement <= 65) {
      microSignals.push("Left zone engagement moderate");
    }
    if (latest.metrics.noiseSpikes > 70) {
      microSignals.push("Noise spikes around transitions");
    }
    microSignals.push(`Current tempo ${currentTrack?.bpm ?? 0} BPM`);

    const suggestions: string[] = [];

    if (energyTrend === "rising" && fatigueLevel < 45) {
      suggestions.push("Maintain current style for the next 3–4 minutes.");
      suggestions.push(
        `Keep tempo near ${currentTrack?.bpm ?? 124} BPM to preserve momentum before next transition.`
      );
    }

    if (energyTrend === "falling" || movement < 52) {
      const targetBpm = clamp((currentTrack?.bpm ?? 124) + 4, 90, 140);
      suggestions.push(`Switch to a higher BPM track after the next song (target ${targetBpm} BPM).`);
      suggestions.push("Introduce a drop-heavy track in two songs to recover front-zone engagement.");
    }

    if (fatigueLevel > 58 || negative > 40) {
      suggestions.push("Allow energy recovery for approximately 2 minutes before building intensity again.");
      suggestions.push("Use a cleaner transition with reduced low-end conflict to lower crowd friction.");
    }

    if (suggestions.length === 0) {
      suggestions.push("Hold sequencing and keep a controlled transition in the next 16 bars.");
    }

    return {
      situationKeywords,
      microSignals,
      suggestions
    };
  }, [currentTrack?.bpm, energyTrend, latest]);

  const importPlaylist = () => {
    const nextQueue = parsePlaylist(playlistDraft.split("\n"));
    setQueue(nextQueue.map((track, index) => ({ ...track, placement: index + 1 })));
    setCurrentIndex(0);
    setTrackProgress(0.06);
  };

  return (
    <main className="min-h-screen bg-[#060d1a] px-5 py-6 text-slate-100 md:px-8">
      <section className="mx-auto w-full max-w-6xl space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0d1728] px-5 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-cyan-300">CrowdIQ • For DJs</p>
            <h1 className="mt-1 text-3xl font-bold tracking-[-0.02em] text-white">Live Performance Intelligence</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((value) => !value)}
              className="rounded-full border border-white/20 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-slate-200 transition hover:bg-white/10"
            >
              {running ? "Pause" : "Resume"}
            </button>
            <Link
              href="/"
              className="rounded-full border border-cyan-300/35 bg-cyan-300/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-cyan-100 transition hover:bg-cyan-300/20"
            >
              Dashboard
            </Link>
          </div>
        </header>

        <div className="grid gap-5 lg:grid-cols-2">
          <article className="rounded-2xl border border-white/10 bg-[#0d1728] p-5">
            <h2 className="text-xl font-semibold text-white">Playlist Integration</h2>
            <p className="mt-1 text-sm text-slate-400">Paste playlist lines (optional BPM), then run live queue.</p>

            <textarea
              value={playlistDraft}
              onChange={(event) => setPlaylistDraft(event.target.value)}
              className="mt-4 h-32 w-full rounded-xl border border-white/10 bg-[#070f1f] p-3 text-sm text-slate-100 outline-none transition focus:border-cyan-300/45"
              placeholder="Track Name 124 BPM"
            />
            <button
              type="button"
              onClick={importPlaylist}
              className="mt-3 rounded-full border border-cyan-300/35 bg-cyan-300/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-cyan-100 transition hover:bg-cyan-300/20"
            >
              Import Playlist
            </button>

            <div className="mt-5 rounded-xl border border-white/10 bg-[#070f1f] p-4">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-400">Current Track</p>
              <p className="mt-2 text-2xl font-semibold text-white">{currentTrack?.title}</p>
              <p className="text-sm text-cyan-200">{currentTrack?.bpm} BPM</p>
              <div className="mt-3 h-1.5 rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-[width] duration-700"
                  style={{ width: `${Math.round(trackProgress * 100)}%` }}
                />
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-white/10 bg-[#070f1f] p-4">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-400">Next Queue</p>
              <ul className="mt-2 space-y-2 text-sm text-slate-200">
                {nextTracks.length > 0 ? (
                  nextTracks.map((track) => (
                    <li key={track.id} className="flex items-center justify-between rounded-lg border border-white/10 px-3 py-2">
                      <span>{track.title}</span>
                      <span className="text-cyan-200">{track.bpm} BPM</span>
                    </li>
                  ))
                ) : (
                  <li className="text-slate-400">No upcoming tracks.</li>
                )}
              </ul>
            </div>
          </article>

          <div className="space-y-5">
            <article className="rounded-2xl border border-white/10 bg-[#0d1728] p-5">
              <h2 className="text-xl font-semibold text-white">Real-Time Crowd Response Chart</h2>
              <p className="mt-1 text-sm text-slate-400">Energy, movement, and cheering trends.</p>

              <div className="mt-4">
                <LiveLineChart
                  compact
                  height={190}
                  series={[
                    {
                      key: "energy",
                      label: "Crowd Energy Index",
                      color: "#22d3ee",
                      values: energySeries
                    },
                    {
                      key: "movement",
                      label: "Movement Intensity",
                      color: "#34d399",
                      values: movementSeries
                    },
                    {
                      key: "cheering",
                      label: "Cheering Intensity",
                      color: "#facc15",
                      values: cheeringSeries
                    }
                  ]}
                />
              </div>
            </article>

            <article className="rounded-2xl border border-cyan-300/25 bg-[#0d1728] p-5">
              <h2 className="text-xl font-semibold text-white">AI Performance Insight</h2>

              <section className="mt-4">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-400">Situation Keywords</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {aiInsight.situationKeywords.map((keyword) => (
                    <span
                      key={keyword}
                      className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-sm font-semibold text-cyan-100"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </section>

              <section className="mt-4">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-400">Micro Signals</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {aiInsight.microSignals.map((signal) => (
                    <span
                      key={signal}
                      className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-200"
                    >
                      {signal}
                    </span>
                  ))}
                </div>
              </section>

              <section className="mt-4">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-400">AI Strategy Suggestions</p>
                <ul className="mt-2 space-y-2 text-sm leading-relaxed text-slate-100">
                  {aiInsight.suggestions.map((suggestion) => (
                    <li key={suggestion} className="rounded-lg border border-white/10 bg-[#070f1f] px-3 py-2">
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </section>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
