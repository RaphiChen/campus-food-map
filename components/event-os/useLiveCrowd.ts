"use client";

import { useEffect, useMemo, useState } from "react";
import { createInitialSnapshot, evolveSnapshot } from "@/lib/eventIntel";

export function useLiveCrowd(windowSize = 60, intervalMs = 1400) {
  const [history, setHistory] = useState(() => [createInitialSnapshot()]);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setHistory((previous) => {
        const next = evolveSnapshot(previous[previous.length - 1]);
        const trimmed = previous.slice(Math.max(0, previous.length - (windowSize - 1)));
        return [...trimmed, next];
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [intervalMs, running, windowSize]);

  const latest = useMemo(() => history[history.length - 1], [history]);

  return {
    history,
    latest,
    running,
    setRunning
  };
}
