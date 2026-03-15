export type CrowdMetricKey =
  | "decibel"
  | "thermalMotion"
  | "movementAmplitude"
  | "cheeringIntensity"
  | "noiseSpikes"
  | "singingAlong"
  | "negativeSignal"
  | "crowdShouting"
  | "chants"
  | "phraseCueDensity";

export type TrendState = "rising" | "falling" | "steady";

export type CrowdMetrics = Record<CrowdMetricKey, number>;

export interface CrowdSnapshot {
  timestamp: number;
  tick: number;
  phrase: string;
  metrics: CrowdMetrics;
  audienceEnergy: number;
}

export interface MetricMeta {
  label: string;
  unit: string;
  hint: string;
  category: "primary" | "secondary";
  polarity: "positive" | "negative" | "neutral";
}

export const crowdMetricMeta: Record<CrowdMetricKey, MetricMeta> = {
  decibel: {
    label: "Decibel",
    unit: "dB",
    hint: "Live loudness",
    category: "primary",
    polarity: "neutral"
  },
  thermalMotion: {
    label: "Thermal / Motion Proxy",
    unit: "%",
    hint: "Heat + movement density",
    category: "secondary",
    polarity: "positive"
  },
  movementAmplitude: {
    label: "Body Movement Amplitude",
    unit: "%",
    hint: "Dance floor motion",
    category: "primary",
    polarity: "positive"
  },
  cheeringIntensity: {
    label: "Cheering Intensity",
    unit: "%",
    hint: "Applause + cheers",
    category: "primary",
    polarity: "positive"
  },
  noiseSpikes: {
    label: "Noise Spikes",
    unit: "%",
    hint: "Sudden loud bursts",
    category: "secondary",
    polarity: "neutral"
  },
  singingAlong: {
    label: "Singing Along",
    unit: "%",
    hint: "Crowd singback behavior",
    category: "primary",
    polarity: "positive"
  },
  negativeSignal: {
    label: "Boo / Negative Signal",
    unit: "%",
    hint: "Drop-off / friction",
    category: "primary",
    polarity: "negative"
  },
  crowdShouting: {
    label: "Crowd Shouting",
    unit: "%",
    hint: "Peak vocal activation",
    category: "secondary",
    polarity: "neutral"
  },
  chants: {
    label: "Chants",
    unit: "%",
    hint: "Synchronized callouts",
    category: "secondary",
    polarity: "positive"
  },
  phraseCueDensity: {
    label: "Phrases / Verbal Cues",
    unit: "%",
    hint: "Detected phrase bursts",
    category: "secondary",
    polarity: "neutral"
  }
};

const metricOrder: CrowdMetricKey[] = [
  "decibel",
  "thermalMotion",
  "movementAmplitude",
  "cheeringIntensity",
  "noiseSpikes",
  "singingAlong",
  "negativeSignal",
  "crowdShouting",
  "chants",
  "phraseCueDensity"
];

export const primaryMetricKeys = metricOrder.filter(
  (key) => crowdMetricMeta[key].category === "primary"
);

export const secondaryMetricKeys = metricOrder.filter(
  (key) => crowdMetricMeta[key].category === "secondary"
);

const positivePhrases = [
  "One more drop!",
  "Hands up!",
  "Encore!",
  "This track hits",
  "Keep this tempo",
  "Sing with me",
  "More bass now"
];

const negativePhrases = [
  "Drop it",
  "Switch track",
  "Too much high-end",
  "Energy dip",
  "Back to chorus"
];

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, value));
}

function steer(previous: number, target: number, volatility: number): number {
  const randomDelta = (Math.random() - 0.5) * volatility;
  return clamp(previous + (target - previous) * 0.24 + randomDelta);
}

export function createInitialSnapshot(seedTick = 0): CrowdSnapshot {
  const baseMetrics: CrowdMetrics = {
    decibel: 72,
    thermalMotion: 58,
    movementAmplitude: 54,
    cheeringIntensity: 52,
    noiseSpikes: 36,
    singingAlong: 45,
    negativeSignal: 22,
    crowdShouting: 42,
    chants: 38,
    phraseCueDensity: 41
  };

  return {
    timestamp: Date.now(),
    tick: seedTick,
    phrase: "Hands up!",
    metrics: baseMetrics,
    audienceEnergy: 58
  };
}

export function evolveSnapshot(previous: CrowdSnapshot): CrowdSnapshot {
  const tick = previous.tick + 1;
  const pulse = 58 + Math.sin(tick / 4.5) * 17 + (Math.random() - 0.5) * 12;
  const postDropPulse = Math.sin(tick / 10) > 0.78 ? 10 : 0;
  const baseEnergyTarget = clamp(pulse + postDropPulse);

  const decibel = steer(previous.metrics.decibel, 45 + baseEnergyTarget * 0.58, 8);
  const movementAmplitude = steer(
    previous.metrics.movementAmplitude,
    28 + baseEnergyTarget * 0.66,
    9
  );
  const cheeringIntensity = steer(
    previous.metrics.cheeringIntensity,
    20 + baseEnergyTarget * 0.72,
    9
  );
  const singingAlong = steer(
    previous.metrics.singingAlong,
    16 + baseEnergyTarget * 0.65,
    7
  );
  const crowdShouting = steer(
    previous.metrics.crowdShouting,
    15 + decibel * 0.52 + cheeringIntensity * 0.24,
    8
  );
  const chants = steer(previous.metrics.chants, 12 + cheeringIntensity * 0.68, 7);
  const noiseSpikes = steer(
    previous.metrics.noiseSpikes,
    8 + decibel * 0.45 + Math.max(0, postDropPulse) * 1.2,
    11
  );
  const thermalMotion = steer(
    previous.metrics.thermalMotion,
    18 + movementAmplitude * 0.62 + crowdShouting * 0.18,
    7
  );
  const phraseCueDensity = steer(
    previous.metrics.phraseCueDensity,
    20 + chants * 0.5 + crowdShouting * 0.3,
    8
  );

  const negativeTarget =
    8 +
    Math.max(0, 68 - baseEnergyTarget) * 0.35 +
    Math.max(0, 90 - decibel) * 0.25 +
    Math.max(0, noiseSpikes - 72) * 0.38;

  const negativeSignal = steer(previous.metrics.negativeSignal, negativeTarget, 6);

  const audienceEnergy = clamp(
    decibel * 0.14 +
      movementAmplitude * 0.2 +
      cheeringIntensity * 0.22 +
      singingAlong * 0.17 +
      chants * 0.12 +
      crowdShouting * 0.08 -
      negativeSignal * 0.18
  );

  const phrasePool =
    negativeSignal > 42 || audienceEnergy < 45 ? negativePhrases : positivePhrases;
  const phrase = phrasePool[tick % phrasePool.length];

  return {
    timestamp: Date.now(),
    tick,
    phrase,
    metrics: {
      decibel,
      thermalMotion,
      movementAmplitude,
      cheeringIntensity,
      noiseSpikes,
      singingAlong,
      negativeSignal,
      crowdShouting,
      chants,
      phraseCueDensity
    },
    audienceEnergy
  };
}

export function trendFromSeries(values: number[], lookback = 6): TrendState {
  if (values.length < lookback + 1) {
    return "steady";
  }

  const recent = values[values.length - 1];
  const earlier = values[values.length - 1 - lookback];
  const delta = recent - earlier;

  if (delta > 4) {
    return "rising";
  }
  if (delta < -4) {
    return "falling";
  }
  return "steady";
}

function createSeededRandom(seed: number): () => number {
  let t = seed;
  return () => {
    t += 0x6d2b79f5;
    let n = Math.imul(t ^ (t >>> 15), 1 | t);
    n ^= n + Math.imul(n ^ (n >>> 7), 61 | n);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

function seriesPoint(
  previous: number,
  base: number,
  wave: number,
  jitter: number,
  random: () => number
): number {
  return clamp(previous + (base + wave - previous) * 0.32 + (random() - 0.5) * jitter);
}

export type ArchiveMetricKey =
  | "decibel"
  | "movementIntensity"
  | "cheeringIntensity"
  | "singingAlong"
  | "negativeSignal"
  | "chants"
  | "audienceEnergy";

export const archiveMetricMeta: Record<ArchiveMetricKey, Pick<MetricMeta, "label" | "unit">> = {
  decibel: {
    label: "Decibel",
    unit: "dB"
  },
  movementIntensity: {
    label: "Movement Intensity",
    unit: "%"
  },
  cheeringIntensity: {
    label: "Cheering Intensity",
    unit: "%"
  },
  singingAlong: {
    label: "Singing Along",
    unit: "%"
  },
  negativeSignal: {
    label: "Negative Signal",
    unit: "%"
  },
  chants: {
    label: "Chants / Phrases",
    unit: "%"
  },
  audienceEnergy: {
    label: "Audience Energy Index",
    unit: "%"
  }
};

export type ArchiveMetrics = Record<ArchiveMetricKey, number[]>;

export interface ArchiveEvent {
  id: string;
  name: string;
  date: string;
  venue: string;
  summaryScore: number;
  status: "Excellent" | "Stable" | "Needs tuning";
  metrics: ArchiveMetrics;
}

function peakIndex(values: number[]): number {
  let bestIndex = 0;
  for (let i = 1; i < values.length; i += 1) {
    if (values[i] > values[bestIndex]) {
      bestIndex = i;
    }
  }
  return bestIndex;
}

function troughIndex(values: number[]): number {
  let bestIndex = 0;
  for (let i = 1; i < values.length; i += 1) {
    if (values[i] < values[bestIndex]) {
      bestIndex = i;
    }
  }
  return bestIndex;
}

function toMinuteLabel(index: number): string {
  const minute = index * 2;
  return `${minute.toString().padStart(2, "0")}:00`;
}

function makeArchiveMetrics(seed: number, baseEnergy: number): ArchiveMetrics {
  const random = createSeededRandom(seed);
  const length = 40;

  const metrics: ArchiveMetrics = {
    decibel: [],
    movementIntensity: [],
    cheeringIntensity: [],
    singingAlong: [],
    negativeSignal: [],
    chants: [],
    audienceEnergy: []
  };

  let decibel = 64 + baseEnergy * 0.2;
  let movement = 48 + baseEnergy * 0.2;
  let cheering = 52 + baseEnergy * 0.18;
  let singing = 42 + baseEnergy * 0.2;
  let negative = 24;
  let chants = 44;

  for (let i = 0; i < length; i += 1) {
    const waveA = Math.sin(i / 5.2 + seed) * 12;
    const waveB = Math.cos(i / 7.4 + seed * 0.4) * 9;
    const sectionPulse = i > 20 && i < 29 ? 14 : 0;

    decibel = seriesPoint(decibel, 52 + baseEnergy * 0.32 + sectionPulse, waveA, 10, random);
    movement = seriesPoint(movement, 40 + baseEnergy * 0.38 + sectionPulse, waveB, 11, random);
    cheering = seriesPoint(
      cheering,
      42 + baseEnergy * 0.4 + sectionPulse * 0.6,
      waveA * 0.7,
      10,
      random
    );
    singing = seriesPoint(singing, 34 + baseEnergy * 0.42, waveB * 0.65, 9, random);
    chants = seriesPoint(chants, 28 + cheering * 0.5, waveA * 0.48, 8, random);

    const negativeBase =
      12 +
      Math.max(0, 65 - cheering) * 0.33 +
      Math.max(0, 62 - movement) * 0.28 +
      (i > 30 ? 5 : 0);
    negative = seriesPoint(negative, negativeBase, Math.cos(i / 4.6) * 4, 6, random);

    const energy = clamp(
      decibel * 0.12 +
        movement * 0.2 +
        cheering * 0.24 +
        singing * 0.18 +
        chants * 0.1 -
        negative * 0.18
    );

    metrics.decibel.push(decibel);
    metrics.movementIntensity.push(movement);
    metrics.cheeringIntensity.push(cheering);
    metrics.singingAlong.push(singing);
    metrics.negativeSignal.push(negative);
    metrics.chants.push(chants);
    metrics.audienceEnergy.push(energy);
  }

  return metrics;
}

export const archiveEvents: ArchiveEvent[] = [
  {
    id: "aurora-hall-0320",
    name: "Neon Pulse Friday",
    date: "2026-03-20",
    venue: "Aurora Hall",
    summaryScore: 91,
    status: "Excellent",
    metrics: makeArchiveMetrics(3, 78)
  },
  {
    id: "metro-live-0214",
    name: "Metro Bassline Night",
    date: "2026-02-14",
    venue: "Metro Livehouse",
    summaryScore: 84,
    status: "Stable",
    metrics: makeArchiveMetrics(7, 64)
  },
  {
    id: "harbor-stage-0118",
    name: "Harbor Signals Session",
    date: "2026-01-18",
    venue: "Harbor Stage",
    summaryScore: 72,
    status: "Needs tuning",
    metrics: makeArchiveMetrics(11, 53)
  }
];

export interface HolderReview {
  timeline: string[];
  diagnosis: string;
  prediction: string[];
}

export function buildHolderReview(event: ArchiveEvent): HolderReview {
  const { metrics } = event;
  const energyPeak = peakIndex(metrics.audienceEnergy);
  const energyDrop = troughIndex(metrics.audienceEnergy.slice(16)) + 16;
  const cheeringPeak = peakIndex(metrics.cheeringIntensity);
  const negativePeak = peakIndex(metrics.negativeSignal);

  const timeline = [
    `${toMinuteLabel(cheeringPeak)} crowd response accelerated as the chorus-heavy transition triggered synchronized cheering (${Math.round(
      metrics.cheeringIntensity[cheeringPeak]
    )}%).`,
    `${toMinuteLabel(energyPeak)} audience energy reached its peak (${Math.round(
      metrics.audienceEnergy[energyPeak]
    )}%) while movement and chants converged, indicating strong set-to-crowd fit.`,
    `${toMinuteLabel(energyDrop)} engagement dipped to ${Math.round(
      metrics.audienceEnergy[energyDrop]
    )}% immediately after a tempo break; pacing recovery was delayed.`,
    `${toMinuteLabel(negativePeak)} negative signals topped at ${Math.round(
      metrics.negativeSignal[negativePeak]
    )}%, suggesting friction during that sequence.`
  ];

  const diagnosis =
    `Set architecture produced high-intent peaks, but late-stage pacing cohesion weakened. ` +
    `The strongest reaction windows aligned with high-contrast transitions and chant-ready hooks, while low-motion segments created measurable attrition.`;

  const prediction = [
    `If you keep the same mid-set timing strategy, expected audience energy for the next event is ${Math.round(
      event.summaryScore * 0.9
    )}-${Math.round(event.summaryScore * 0.98)}% with similar peak timing.`,
    "Advancing the first high-BPM transition by 6-8 minutes should reduce early negative signal accumulation by an estimated 12-16%.",
    "Maintaining chant-friendly tracks within 3-track intervals is likely to improve retention across the final third of the event."
  ];

  return { timeline, diagnosis, prediction };
}

export type SetTrack = {
  id: string;
  title: string;
  genre: string;
  bpm: number;
  energyLevel: number;
  transitionNotes: string;
  placement: number;
};

export const defaultSetlist: SetTrack[] = [
  {
    id: "track-1",
    title: "Signal Bloom",
    genre: "Melodic Techno",
    bpm: 122,
    energyLevel: 64,
    transitionNotes: "Soft low-end handoff",
    placement: 1
  },
  {
    id: "track-2",
    title: "Neon Grid",
    genre: "Progressive House",
    bpm: 126,
    energyLevel: 70,
    transitionNotes: "Open hats at bar 16",
    placement: 2
  },
  {
    id: "track-3",
    title: "Voltage Ritual",
    genre: "Peak-Time Techno",
    bpm: 130,
    energyLevel: 82,
    transitionNotes: "Aggressive kick swap",
    placement: 3
  },
  {
    id: "track-4",
    title: "Mirror Chant",
    genre: "Tech House",
    bpm: 128,
    energyLevel: 76,
    transitionNotes: "Vocal loop bridge",
    placement: 4
  },
  {
    id: "track-5",
    title: "Velvet Echo",
    genre: "Indie Dance",
    bpm: 118,
    energyLevel: 58,
    transitionNotes: "Filter sweep cooldown",
    placement: 5
  },
  {
    id: "track-6",
    title: "Last Orbit",
    genre: "Afro House",
    bpm: 124,
    energyLevel: 68,
    transitionNotes: "Percussive outro blend",
    placement: 6
  }
];

export function mean(values: number[]): number {
  if (values.length === 0) {
    return 0;
  }
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
