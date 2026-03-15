"use client";

import { useId } from "react";

export interface ChartSeries {
  key: string;
  label: string;
  color: string;
  values: number[];
}

interface LiveLineChartProps {
  title?: string;
  subtitle?: string;
  series: ChartSeries[];
  height?: number;
  compact?: boolean;
}

const viewWidth = 100;
const viewHeight = 100;
const chartPadding = 6;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function toPath(values: number[]): string {
  if (values.length === 0) {
    return "";
  }

  const usableWidth = viewWidth - chartPadding * 2;
  const usableHeight = viewHeight - chartPadding * 2;

  return values
    .map((value, index) => {
      const x =
        chartPadding +
        (index / Math.max(values.length - 1, 1)) * usableWidth;
      const y =
        chartPadding + (1 - clamp(value, 0, 100) / 100) * usableHeight;
      return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

function toAreaPath(values: number[]): string {
  if (values.length === 0) {
    return "";
  }

  const linePath = toPath(values);
  const usableWidth = viewWidth - chartPadding * 2;
  const startX = chartPadding;
  const endX = chartPadding + usableWidth;
  const bottomY = viewHeight - chartPadding;

  return `${linePath} L${endX.toFixed(2)} ${bottomY.toFixed(2)} L${startX.toFixed(
    2
  )} ${bottomY.toFixed(2)} Z`;
}

export default function LiveLineChart({
  title,
  subtitle,
  series,
  height = 250,
  compact = false
}: LiveLineChartProps) {
  const gradientPrefix = useId();

  return (
    <section className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 shadow-[0_18px_80px_rgba(4,10,26,0.6)] backdrop-blur-md">
      {(title || subtitle) && (
        <header className="mb-3 flex items-end justify-between gap-4">
          <div>
            {title && (
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-100">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs tracking-[0.12em] text-slate-400">{subtitle}</p>
            )}
          </div>
        </header>
      )}

      <div className="relative overflow-hidden rounded-xl border border-white/5 bg-slate-950/40" style={{ height }}>
        <svg viewBox={`0 0 ${viewWidth} ${viewHeight}`} className="h-full w-full">
          <defs>
            {series.map((item, index) => (
              <linearGradient
                key={item.key}
                id={`${gradientPrefix}-${item.key}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={item.color} stopOpacity={0.3 - index * 0.03} />
                <stop offset="100%" stopColor={item.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>

          {[0, 1, 2, 3, 4].map((row) => {
            const y = chartPadding + (row / 4) * (viewHeight - chartPadding * 2);
            return (
              <line
                key={`row-${row}`}
                x1={chartPadding}
                y1={y}
                x2={viewWidth - chartPadding}
                y2={y}
                stroke="rgba(148, 163, 184, 0.18)"
                strokeWidth="0.35"
                strokeDasharray="1.2 1.2"
              />
            );
          })}

          {series.map((item) => (
            <path
              key={`${item.key}-area`}
              d={toAreaPath(item.values)}
              fill={`url(#${gradientPrefix}-${item.key})`}
            />
          ))}

          {series.map((item) => (
            <path
              key={`${item.key}-line`}
              d={toPath(item.values)}
              fill="none"
              stroke={item.color}
              strokeWidth="1.35"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}
        </svg>
      </div>

      {!compact && (
        <ul className="mt-3 flex flex-wrap gap-3">
          {series.map((item) => (
            <li key={`${item.key}-legend`} className="flex items-center gap-2 text-[11px] tracking-[0.1em] text-slate-300">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              {item.label}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
