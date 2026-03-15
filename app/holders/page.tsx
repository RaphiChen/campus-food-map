"use client";

import Link from "next/link";
import { type ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import LiveLineChart from "@/components/event-os/LiveLineChart";
import { useLiveCrowd } from "@/components/event-os/useLiveCrowd";
import {
  archiveEvents,
  buildHolderReview,
  trendFromSeries,
  type ArchiveMetricKey
} from "@/lib/eventIntel";

const monitoredMetrics = [
  { key: "decibel", label: "Decibel", unit: "dB" },
  { key: "movementAmplitude", label: "Movement", unit: "%" },
  { key: "cheeringIntensity", label: "Cheering", unit: "%" },
  { key: "noiseSpikes", label: "Noise Spikes", unit: "%" },
  { key: "singingAlong", label: "Singing Along", unit: "%" },
  { key: "negativeSignal", label: "Negative Signal", unit: "%" },
  { key: "crowdShouting", label: "Crowd Shouting", unit: "%" },
  { key: "chants", label: "Chants", unit: "%" }
] as const;

const momentLabels = [
  "Opening build",
  "Vocal cue",
  "Bass drop",
  "Tempo hold",
  "Transition bridge",
  "Peak segment",
  "Recovery window"
];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function buildPath(values: number[], width = 100, height = 100, padding = 6): string {
  if (values.length === 0) {
    return "";
  }

  const usableWidth = width - padding * 2;
  const usableHeight = height - padding * 2;

  return values
    .map((value, index) => {
      const x = padding + (index / Math.max(values.length - 1, 1)) * usableWidth;
      const y = padding + (1 - clamp(value, 0, 100) / 100) * usableHeight;
      return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

function formatEventDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(isoDate));
}

export default function HoldersPage() {
  const { history, latest, running, setRunning } = useLiveCrowd(72, 1300);
  const [selectedEventId, setSelectedEventId] = useState(archiveEvents[0].id);
  const [videoSource, setVideoSource] = useState<string | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState(0);
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (videoRef.current) {
        URL.revokeObjectURL(videoRef.current);
      }
    };
  }, []);

  const selectedEvent = useMemo(
    () => archiveEvents.find((event) => event.id === selectedEventId) ?? archiveEvents[0],
    [selectedEventId]
  );

  const review = useMemo(() => buildHolderReview(selectedEvent), [selectedEvent]);
  const energySeries = history.map((snapshot) => snapshot.audienceEnergy);
  const energyTrend = trendFromSeries(energySeries, 5);

  const hoveredEnergy = hoverIndex !== null ? energySeries[hoverIndex] : null;
  const hoveredMoment = hoverIndex !== null ? momentLabels[hoverIndex % momentLabels.length] : null;

  const onTimelineMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const container = timelineRef.current;
    if (!container || energySeries.length === 0) {
      return;
    }

    const rect = container.getBoundingClientRect();
    const relativeX = clamp(event.clientX - rect.left, 0, rect.width);
    const index = Math.round((relativeX / rect.width) * (energySeries.length - 1));

    setHoverX(relativeX);
    setHoverIndex(index);
  };

  const onUploadVideo = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (videoRef.current) {
      URL.revokeObjectURL(videoRef.current);
    }

    const localUrl = URL.createObjectURL(file);
    videoRef.current = localUrl;
    setVideoSource(localUrl);
  };

  const reviewMetricKeys: ArchiveMetricKey[] = [
    "decibel",
    "movementIntensity",
    "cheeringIntensity",
    "audienceEnergy"
  ];

  return (
    <main className="min-h-screen bg-[#060d1a] px-5 py-6 text-slate-100 md:px-8">
      <section className="mx-auto w-full max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0d1728] px-5 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-300">CrowdIQ • For Holders</p>
            <h1 className="mt-1 text-3xl font-bold tracking-[-0.02em] text-white">Event Intelligence Control Room</h1>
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
              className="rounded-full border border-emerald-300/35 bg-emerald-300/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-emerald-100 transition hover:bg-emerald-300/20"
            >
              Dashboard
            </Link>
          </div>
        </header>

        <section className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          <article className="rounded-2xl border border-white/10 bg-[#0d1728] p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-white">Event Monitoring Screen</h2>
              <label className="cursor-pointer rounded-full border border-white/20 px-3 py-2 text-xs font-medium uppercase tracking-[0.14em] text-slate-200 transition hover:bg-white/10">
                Upload Footage
                <input type="file" accept="video/*" className="hidden" onChange={onUploadVideo} />
              </label>
            </div>

            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#07101f]">
              {videoSource ? (
                <video src={videoSource} controls autoPlay muted loop className="aspect-video w-full object-cover" />
              ) : (
                <div className="relative aspect-video w-full bg-[radial-gradient(circle_at_14%_20%,rgba(56,189,248,0.35),transparent_34%),radial-gradient(circle_at_75%_24%,rgba(16,185,129,0.25),transparent_30%),linear-gradient(120deg,#0a1222,#07101f)]">
                  <div className="absolute inset-0 animate-pulse bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.08),transparent)]" />
                  <div className="absolute left-4 top-4 rounded-full border border-emerald-300/30 bg-emerald-300/12 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-emerald-100">
                    Live simulation active
                  </div>
                </div>
              )}
            </div>
          </article>

          <article className="rounded-2xl border border-white/10 bg-[#0d1728] p-4">
            <h2 className="text-xl font-semibold text-white">Real-Time Audience Analytics</h2>
            <p className="mt-1 text-sm text-slate-400">Signal density tuned for operations monitoring.</p>

            <div className="mt-4 space-y-3">
              {monitoredMetrics.map((metric) => {
                const value = latest.metrics[metric.key];
                const trend = trendFromSeries(history.map((snapshot) => snapshot.metrics[metric.key]), 5);
                const trendText = trend === "rising" ? "Rising" : trend === "falling" ? "Falling" : "Stable";

                return (
                  <div key={metric.key} className="rounded-lg border border-white/10 bg-[#07101f] px-3 py-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium uppercase tracking-[0.13em] text-slate-300">{metric.label}</span>
                      <span className="text-slate-400">{trendText}</span>
                    </div>
                    <div className="mt-1 flex items-end justify-between">
                      <span className="text-lg font-semibold text-white">{Math.round(value)} {metric.unit}</span>
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-[width] duration-700 ${
                          metric.key === "negativeSignal"
                            ? "bg-gradient-to-r from-amber-400 to-rose-400"
                            : "bg-gradient-to-r from-emerald-400 to-cyan-400"
                        }`}
                        style={{ width: `${Math.round(value)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#0d1728] p-5">
          <h2 className="text-xl font-semibold text-white">Real-Time Event Overview</h2>
          <p className="mt-1 text-sm text-slate-400">Hover timeline to inspect moment and crowd response level.</p>

          <div
            ref={timelineRef}
            onMouseMove={onTimelineMove}
            onMouseLeave={() => setHoverIndex(null)}
            className="relative mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#07101f] p-3"
          >
            <svg viewBox="0 0 100 100" className="h-52 w-full">
              {[0, 1, 2, 3, 4].map((line) => {
                const y = 8 + line * 21;
                return (
                  <line
                    key={line}
                    x1="4"
                    y1={y}
                    x2="96"
                    y2={y}
                    stroke="rgba(148,163,184,0.2)"
                    strokeWidth="0.35"
                    strokeDasharray="1.5 1.5"
                  />
                );
              })}
              <path
                d={buildPath(energySeries)}
                fill="none"
                stroke="#22d3ee"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {hoverIndex !== null && (
                <circle
                  cx={6 + (hoverIndex / Math.max(energySeries.length - 1, 1)) * 88}
                  cy={6 + (1 - energySeries[hoverIndex] / 100) * 88}
                  r="1.7"
                  fill="#22d3ee"
                />
              )}
            </svg>

            {hoverIndex !== null && hoveredEnergy !== null && hoveredMoment && (
              <div
                className="pointer-events-none absolute top-2 rounded-lg border border-cyan-300/35 bg-[#081628] px-3 py-2 text-xs text-cyan-100"
                style={{ left: `${clamp(hoverX, 60, (timelineRef.current?.clientWidth ?? 320) - 150)}px` }}
              >
                <p className="font-semibold">{hoveredMoment}</p>
                <p>Crowd response: {Math.round(hoveredEnergy)}%</p>
                <p>Song moment: {Math.round((hoverIndex / Math.max(energySeries.length - 1, 1)) * 100)}%</p>
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3 py-1 text-cyan-100">
              Audience Energy {Math.round(latest.audienceEnergy)}%
            </span>
            <span className="rounded-full border border-white/20 bg-white/[0.03] px-3 py-1 text-slate-200">
              Trend {energyTrend}
            </span>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-[0.9fr_1.4fr]">
          <article className="rounded-2xl border border-white/10 bg-[#0d1728] p-5">
            <h2 className="text-xl font-semibold text-white">Event Archive</h2>
            <p className="mt-1 text-sm text-slate-400">Folder-based event history with quick engagement score.</p>

            <ul className="mt-4 space-y-3">
              {archiveEvents.map((event) => (
                <li key={event.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedEventId(event.id)}
                    className={`w-full rounded-xl border px-3 py-3 text-left transition ${
                      selectedEvent.id === event.id
                        ? "border-cyan-300/40 bg-cyan-300/10"
                        : "border-white/10 bg-[#07101f] hover:border-white/25"
                    }`}
                  >
                    <p className="text-sm font-semibold text-white">{event.name}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.13em] text-slate-400">{event.venue} • {formatEventDate(event.date)}</p>
                    <p className="mt-2 text-lg text-cyan-200">Score {event.summaryScore}</p>
                  </button>
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-white/10 bg-[#0d1728] p-5">
            <h2 className="text-xl font-semibold text-white">AI Event Review</h2>
            <p className="mt-1 text-sm text-slate-400">{selectedEvent.name} • {selectedEvent.venue}</p>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {reviewMetricKeys.map((key) => (
                <LiveLineChart
                  key={key}
                  compact
                  height={165}
                  title={
                    key === "decibel"
                      ? "Decibel Curve"
                      : key === "movementIntensity"
                        ? "Movement Curve"
                        : key === "cheeringIntensity"
                          ? "Cheering Curve"
                          : "Crowd Energy Curve"
                  }
                  series={[
                    {
                      key,
                      label: key,
                      color:
                        key === "decibel"
                          ? "#60a5fa"
                          : key === "movementIntensity"
                            ? "#34d399"
                            : key === "cheeringIntensity"
                              ? "#facc15"
                              : "#22d3ee",
                      values: selectedEvent.metrics[key]
                    }
                  ]}
                />
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-white/10 bg-[#07101f] p-4">
              <h3 className="text-sm font-semibold text-white">AI Analysis</h3>
              <ul className="mt-2 space-y-2 text-sm text-slate-200">
                {review.timeline.map((line) => (
                  <li key={line} className="rounded-lg border border-white/10 bg-black/15 px-3 py-2">
                    {line}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">{review.diagnosis}</p>
            </div>

            <div className="mt-4 rounded-xl border border-emerald-300/25 bg-emerald-300/10 p-4">
              <h3 className="text-sm font-semibold text-emerald-100">Prediction & Optimization</h3>
              <ul className="mt-2 space-y-2 text-sm text-emerald-50">
                {review.prediction.map((line) => (
                  <li key={line} className="rounded-lg border border-emerald-100/20 bg-black/15 px-3 py-2">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </section>
      </section>
    </main>
  );
}
