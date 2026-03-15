"use client";

import type { TrendState } from "@/lib/eventIntel";

interface SignalCardProps {
  label: string;
  value: number;
  unit: string;
  hint: string;
  trend: TrendState;
  polarity?: "positive" | "negative" | "neutral";
}

function trendCopy(trend: TrendState): string {
  if (trend === "rising") {
    return "Rising";
  }
  if (trend === "falling") {
    return "Falling";
  }
  return "Steady";
}

function trendTone(
  trend: TrendState,
  polarity: "positive" | "negative" | "neutral"
): string {
  if (trend === "steady") {
    return "text-slate-300";
  }

  if (polarity === "negative") {
    return trend === "rising" ? "text-rose-300" : "text-emerald-300";
  }

  if (polarity === "neutral") {
    return trend === "rising" ? "text-cyan-300" : "text-amber-300";
  }

  return trend === "rising" ? "text-emerald-300" : "text-amber-300";
}

function meterTone(
  value: number,
  polarity: "positive" | "negative" | "neutral"
): string {
  if (polarity === "negative") {
    if (value > 60) {
      return "bg-gradient-to-r from-rose-500 to-rose-300";
    }
    if (value > 35) {
      return "bg-gradient-to-r from-amber-500 to-amber-300";
    }
    return "bg-gradient-to-r from-emerald-500 to-emerald-300";
  }

  if (value > 70) {
    return "bg-gradient-to-r from-emerald-500 to-cyan-300";
  }
  if (value > 45) {
    return "bg-gradient-to-r from-cyan-500 to-blue-300";
  }
  return "bg-gradient-to-r from-amber-500 to-amber-300";
}

export default function SignalCard({
  label,
  value,
  unit,
  hint,
  trend,
  polarity = "neutral"
}: SignalCardProps) {
  const roundedValue = Math.round(value);

  return (
    <article className="rounded-xl border border-white/10 bg-slate-900/80 p-3 shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="text-[11px] uppercase tracking-[0.14em] text-slate-300">{label}</h4>
          <p className="mt-1 text-[10px] tracking-[0.08em] text-slate-500">{hint}</p>
        </div>
        <p className={`text-[10px] uppercase tracking-[0.18em] ${trendTone(trend, polarity)}`}>
          {trendCopy(trend)}
        </p>
      </div>

      <div className="mt-4 flex items-end gap-1">
        <p className="text-3xl leading-none text-white">{roundedValue}</p>
        <span className="pb-1 text-xs tracking-[0.12em] text-slate-400">{unit}</span>
      </div>

      <div className="mt-3 h-1.5 rounded-full bg-white/10">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ${meterTone(
            roundedValue,
            polarity
          )}`}
          style={{ width: `${roundedValue}%` }}
        />
      </div>
    </article>
  );
}
