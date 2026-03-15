"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { HomeMealBuddyPanel } from "@/components/campus-food-map/HomeMealBuddyPanel";
import { IllustratedMap } from "@/components/campus-food-map/IllustratedMap";
import {
  AiRecommendation,
  CampusId,
  FilterState,
  Restaurant,
  TimeSlot,
  assistantName,
  analyzeDiningIntent,
  averageBusyLevel,
  buildRecommendationReason,
  campusZones,
  cuisines,
  defaultFilterState,
  defaultLists,
  defaultResultIds,
  estimateWaitMinutes,
  filterTags,
  getBusyMeta,
  getDistanceCopy,
  getPaceCopy,
  getTimeSlotFromDate,
  getVibeCopy,
  groupSizeCopy,
  isRestaurantOpenAt,
  restaurants,
  restaurantMatchesSearch,
  samplePrompts,
  scoreRestaurantForFilters,
  summarizeFilters,
  timeSlots
} from "@/lib/campusFoodMapData";
import { buildLazyPickRecommendation } from "@/lib/campusFoodMapSocial";

type OverlayView = "none" | "search" | "ai" | "filter" | "collections" | "lazyPick";
type ResultSource = "default" | "ai" | "filter" | "search" | "list" | "campus";
type QuickMapFilter = "all" | "open" | "nearby";

interface SavedList {
  id: string;
  name: string;
  restaurantIds: string[];
}

interface ResultState {
  source: ResultSource;
  title: string;
  subtitle: string;
  ids: string[];
}

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

function formatClock(date: Date) {
  return date.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
}

function formatDistance(distanceKm: number) {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m`;
  }

  return `${distanceKm.toFixed(1)}km`;
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 16L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path
        d="M12 3L13.9 9.1L20 11L13.9 12.9L12 19L10.1 12.9L4 11L10.1 9.1L12 3Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HeartIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill={filled ? "currentColor" : "none"} aria-hidden="true">
      <path
        d="M12 20C6 16.1 3 13.2 3 8.9C3 6.1 5.2 4 8 4C9.8 4 11.2 4.8 12 6.1C12.8 4.8 14.2 4 16 4C18.8 4 21 6.1 21 8.9C21 13.2 18 16.1 12 20Z"
        stroke="currentColor"
        strokeWidth={filled ? "0" : "1.7"}
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WalkIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
      <circle cx="13" cy="5" r="2" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M10 21L12 15L9.5 12.5L11.5 8.5L14 10.5L17 10M14 14L17 21"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function ArrowLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path
        d="M15 5L8 12L15 19M9 12H20"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CompassIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="M15.8 8.2L13.6 13.6L8.2 15.8L10.4 10.4L15.8 8.2Z" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function SectionTitle({
  eyebrow,
  title
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <div>
      <div className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#9c7f4e]">{eyebrow}</div>
      <h2 className="mt-2 font-display text-[1.75rem] tracking-[-0.04em] text-[#28343d]">{title}</h2>
    </div>
  );
}

function ToggleChip({
  label,
  active,
  onClick
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        "rounded-full border px-3 py-2 text-sm font-semibold transition",
        active
          ? "border-[#3e6972] bg-[#3e6972] text-white shadow-[0_12px_20px_rgba(62,105,114,0.22)]"
          : "border-[#ddcfb6] bg-white text-[#534733] hover:border-[#c7b28b]"
      )}
    >
      {label}
    </button>
  );
}

function SurfaceButton({
  children,
  onClick,
  tone = "light",
  className = ""
}: {
  children: React.ReactNode;
  onClick: () => void;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition",
        tone === "dark"
          ? "bg-[#28434d] text-white shadow-[0_18px_30px_rgba(40,67,77,0.28)] hover:bg-[#335762]"
          : "border border-[#e1d3b7] bg-white/92 text-[#433829] shadow-[0_14px_28px_rgba(117,97,68,0.08)] hover:bg-white",
        className
      )}
    >
      {children}
    </button>
  );
}

function PanelFrame({
  title,
  subtitle,
  titleAddon,
  children,
  onBack,
  onClose,
  size = "wide",
  showBackButton = true,
  showCloseButton = true
}: {
  title: string;
  subtitle?: string;
  titleAddon?: React.ReactNode;
  children: React.ReactNode;
  onBack: () => void;
  onClose: () => void;
  size?: "medium" | "wide" | "full";
  showBackButton?: boolean;
  showCloseButton?: boolean;
}) {
  const widthClass =
    size === "medium" ? "max-w-4xl" : size === "full" ? "max-w-[96rem]" : "max-w-6xl";

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.98 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className={cx(
        "relative w-full overflow-hidden rounded-[34px] border border-white/70 bg-[rgba(249,243,231,0.92)] shadow-[0_30px_80px_rgba(51,45,35,0.18)] backdrop-blur-xl",
        widthClass
      )}
    >
      <div className="border-b border-[#e6d8bf] px-5 py-4 md:px-7 md:py-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            {showBackButton ? (
              <button
                type="button"
                onClick={onBack}
                className="mt-1 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#e0d2b8] bg-white text-[#4f4331] transition hover:border-[#c6b28f]"
                aria-label="返回地图"
              >
                <ArrowLeftIcon />
              </button>
            ) : null}
            <div>
              {showBackButton ? (
                <div className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#9c7f4e]">返回地图</div>
              ) : null}
              <div className={cx("flex flex-wrap items-center gap-2", showBackButton ? "mt-1" : "")}>
                <h2 className="font-display text-[1.9rem] tracking-[-0.04em] text-[#27343b]">{title}</h2>
                {titleAddon ? <div className="text-sm font-semibold text-[#9c7f4e]">{titleAddon}</div> : null}
              </div>
              {subtitle ? <p className="mt-1 text-sm leading-6 text-[#685c49]">{subtitle}</p> : null}
            </div>
          </div>

          {showCloseButton ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#e0d2b8] bg-white text-[#4f4331] transition hover:border-[#c6b28f]"
              aria-label="关闭"
            >
              <CloseIcon />
            </button>
          ) : null}
        </div>
      </div>

      <div className="max-h-[78vh] overflow-y-auto px-5 py-5 md:px-7 md:py-6">{children}</div>
    </motion.div>
  );
}

function RestaurantCard({
  restaurant,
  timeSlot,
  selected,
  reason,
  favorite,
  distanceKm,
  waitMinutes,
  isOpenNow,
  onOpen,
  onToggleFavorite
}: {
  restaurant: Restaurant;
  timeSlot: TimeSlot;
  selected?: boolean;
  reason: string;
  favorite: boolean;
  distanceKm?: number | null;
  waitMinutes?: number;
  isOpenNow?: boolean;
  onOpen: () => void;
  onToggleFavorite: () => void;
}) {
  const busy = getBusyMeta(restaurant.busyLevelByTime[timeSlot]);
  const displayWait = waitMinutes ?? estimateWaitMinutes(restaurant, timeSlot);
  const openState = isOpenNow ?? restaurant.isOpen;

  return (
    <article
      className={cx(
        "rounded-[28px] border bg-white/96 p-4 shadow-[0_18px_40px_rgba(112,92,63,0.09)] transition",
        selected ? "border-[#345d66] shadow-[0_22px_48px_rgba(62,105,114,0.14)]" : "border-[#eadcc4]"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9c7f4e]">{restaurant.campus}</div>
          <h3 className="mt-1 font-display text-[1.25rem] tracking-[-0.03em] text-[#253138]">{restaurant.name}</h3>
          <p className="mt-1 text-sm text-[#665b48]">
            {restaurant.cuisine} · {restaurant.priceRange}
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleFavorite}
          className={cx(
            "inline-flex h-10 w-10 items-center justify-center rounded-full border transition",
            favorite ? "border-[#e7b4a9] bg-[#fff0ec] text-[#c86b57]" : "border-[#eadcc4] bg-white text-[#7e7057]"
          )}
          aria-label={favorite ? "取消收藏" : "加入收藏"}
        >
          <HeartIcon filled={favorite} />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-[#514635] sm:grid-cols-5">
        <div className="rounded-2xl bg-[#f7efe0] px-3 py-2">
          <div className="text-[0.68rem] uppercase tracking-[0.18em] text-[#9a8360]">人均</div>
          <div className="mt-1 font-semibold">¥{restaurant.averagePrice}</div>
        </div>
        <div className="rounded-2xl bg-[#f7efe0] px-3 py-2">
          <div className="text-[0.68rem] uppercase tracking-[0.18em] text-[#9a8360]">步行</div>
          <div className="mt-1 inline-flex items-center gap-1 font-semibold">
            <WalkIcon />
            {restaurant.walkingTime} 分钟
          </div>
        </div>
        <div className="rounded-2xl bg-[#f7efe0] px-3 py-2">
          <div className="text-[0.68rem] uppercase tracking-[0.18em] text-[#9a8360]">当前繁忙</div>
          <div className="mt-1 font-semibold" style={{ color: busy.color }}>
            {busy.label}
          </div>
        </div>
        <div className="rounded-2xl bg-[#f7efe0] px-3 py-2">
          <div className="text-[0.68rem] uppercase tracking-[0.18em] text-[#9a8360]">距你</div>
          <div className="mt-1 font-semibold">{distanceKm != null ? formatDistance(distanceKm) : "待定位"}</div>
        </div>
        <div className="rounded-2xl bg-[#f7efe0] px-3 py-2">
          <div className="text-[0.68rem] uppercase tracking-[0.18em] text-[#9a8360]">约等待</div>
          <div className="mt-1 font-semibold">{displayWait} 分钟</div>
        </div>
      </div>

      <p className="mt-4 rounded-[22px] bg-[#f2f6f4] px-4 py-3 text-sm leading-6 text-[#36545d]">{reason}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {restaurant.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="rounded-full bg-[#f6ecd7] px-3 py-1 text-xs font-semibold text-[#68583c]">
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="text-sm text-[#7a6b54]">{openState ? "营业中" : "已打烊"}</div>
        <SurfaceButton onClick={onOpen} className="shrink-0">
          查看详情
        </SurfaceButton>
      </div>
    </article>
  );
}

function RangeField({
  label,
  value,
  min,
  max,
  step = 1,
  leftLabel,
  rightLabel,
  valueLabel,
  onChange
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  leftLabel: string;
  rightLabel: string;
  valueLabel: string;
  onChange: (nextValue: number) => void;
}) {
  return (
    <div className="rounded-[26px] border border-[#e9dcc6] bg-white/94 p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-[#403424]">{label}</div>
          <div className="mt-1 text-xs tracking-[0.06em] text-[#8a7b61]">
            {leftLabel} · {rightLabel}
          </div>
        </div>
        <div className="rounded-full bg-[#f5ecdc] px-3 py-1 text-sm font-semibold text-[#4d4231]">{valueLabel}</div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-4 campus-slider w-full"
      />
    </div>
  );
}

function BusyTimeline({
  selected,
  restaurantsToMeasure,
  onChange
}: {
  selected: TimeSlot;
  restaurantsToMeasure: Restaurant[];
  onChange: (timeSlot: TimeSlot) => void;
}) {
  return (
    <div className="rounded-[28px] border border-[#e9dcc6] bg-white/94 p-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-[#403424]">用餐时间</div>
        </div>
        <div className="rounded-full bg-[#f5ecdc] px-3 py-1 text-sm font-semibold text-[#4d4231]">
          {timeSlots.find((slot) => slot.id === selected)?.label}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-5 gap-2">
        {timeSlots.map((slot) => {
          const avg = averageBusyLevel(restaurantsToMeasure, slot.id);
          const isActive = slot.id === selected;
          const height = `${24 + avg * 12}px`;

          return (
            <button
              key={slot.id}
              type="button"
              onClick={() => onChange(slot.id)}
              className={cx(
                "rounded-[22px] border px-3 py-3 text-left transition",
                isActive ? "border-[#375f68] bg-[#edf5f3]" : "border-[#ede0cb] bg-[#fbf7ef] hover:border-[#ccb892]"
              )}
            >
              <div className="text-xs font-semibold text-[#84745a]">{slot.label}</div>
              <div className="mt-1 text-[0.65rem] tracking-[0.12em] text-[#9a8a70]">{slot.window}</div>
              <div className="mt-4 flex h-[88px] items-end">
                <div
                  className="w-full rounded-t-[14px] transition"
                  style={{
                    height,
                    background: isActive ? "linear-gradient(180deg, #4c7d85 0%, #355d65 100%)" : "linear-gradient(180deg, #f2bf77 0%, #d98752 100%)"
                  }}
                />
              </div>
              <div className="mt-2 text-xs font-semibold text-[#5b4f3d]">{getBusyMeta(Math.round(avg)).label}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SearchPanel({
  query,
  results,
  favorites,
  onChangeQuery,
  onApply,
  onOpenRestaurant,
  onToggleFavorite,
  onBack,
  onClose
}: {
  query: string;
  results: Restaurant[];
  favorites: string[];
  onChangeQuery: (nextQuery: string) => void;
  onApply: () => void;
  onOpenRestaurant: (restaurantId: string) => void;
  onToggleFavorite: (restaurantId: string) => void;
  onBack: () => void;
  onClose: () => void;
}) {
  return (
    <PanelFrame title="搜索" onBack={onBack} onClose={onClose} size="medium">
      <div className="space-y-4">
        <SectionTitle eyebrow="Search" title="搜索" />
        <div className="rounded-[28px] border border-[#e7dac1] bg-white/96 p-4">
          <div className="flex items-center gap-3 rounded-[22px] border border-[#eadcc4] bg-[#fbf8f1] px-4 py-3">
            <SearchIcon />
            <input
              id="search-query"
              value={query}
              onChange={(event) => onChangeQuery(event.target.value)}
              placeholder="比如：咖啡 / 夜宵 / 适合聊天 / A大学附近"
              className="w-full border-0 bg-transparent text-base text-[#2f3a41] outline-none placeholder:text-[#9f9279]"
            />
          </div>
        </div>

        <div className="rounded-[28px] border border-[#e7dac1] bg-white/96 p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm font-semibold text-[#413524]">搜索联想</div>
            <SurfaceButton
              onClick={onApply}
              tone="dark"
              className={results.length === 0 ? "pointer-events-none opacity-50" : ""}
            >
              带回地图查看
            </SurfaceButton>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {results.slice(0, 6).map((restaurant) => (
              <div key={restaurant.id} className="rounded-[22px] border border-[#efe2cc] bg-[#fbf7ef] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9c7f4e]">{restaurant.campus}</div>
                    <div className="mt-1 font-display text-xl tracking-[-0.03em] text-[#2a353b]">{restaurant.name}</div>
                    <div className="mt-1 text-sm text-[#716451]">{restaurant.cuisine}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(restaurant.id)}
                    className={cx(
                      "inline-flex h-9 w-9 items-center justify-center rounded-full border",
                      favorites.includes(restaurant.id)
                        ? "border-[#e7b4a9] bg-[#fff0ec] text-[#c86b57]"
                        : "border-[#eadcc4] bg-white text-[#7e7057]"
                    )}
                  >
                    <HeartIcon filled={favorites.includes(restaurant.id)} />
                  </button>
                </div>
                <p className="mt-3 text-sm leading-6 text-[#5f5341]">{restaurant.quickReason}</p>
                <div className="mt-3 flex items-center justify-between gap-3 text-sm text-[#7a6b54]">
                  <span>{restaurant.walkingTime} 分钟步行</span>
                  <SurfaceButton onClick={() => onOpenRestaurant(restaurant.id)}>查看详情</SurfaceButton>
                </div>
              </div>
            ))}
            {results.length === 0 ? (
              <div className="rounded-[22px] border border-dashed border-[#d8c7a9] bg-[#fbf8f1] p-5 text-sm text-[#7c6d57]">无结果</div>
            ) : null}
          </div>
        </div>
      </div>
    </PanelFrame>
  );
}

function AiPanel({
  prompt,
  result,
  favorites,
  onChangePrompt,
  onAnalyze,
  onApply,
  onOpenRestaurant,
  onToggleFavorite,
  onBack,
  onClose
}: {
  prompt: string;
  result: AiRecommendation | null;
  favorites: string[];
  onChangePrompt: (nextPrompt: string) => void;
  onAnalyze: () => void;
  onApply: () => void;
  onOpenRestaurant: (restaurantId: string) => void;
  onToggleFavorite: (restaurantId: string) => void;
  onBack: () => void;
  onClose: () => void;
}) {
  return (
    <PanelFrame title={assistantName} subtitle="直抒胸臆 小饭帮你" onBack={onBack} onClose={onClose} size="wide">
      <div className="grid gap-6 lg:grid-cols-[0.96fr_1.04fr]">
        <div className="space-y-4">
          <SectionTitle eyebrow="Prompt" title="输入需求" />
          <div className="rounded-[28px] border border-[#eadcc4] bg-white/96 p-4">
            <label htmlFor="ai-prompt" className="text-sm font-semibold text-[#4c402f]">
              自然语言输入
            </label>
            <textarea
              id="ai-prompt"
              value={prompt}
              onChange={(event) => onChangePrompt(event.target.value)}
              rows={6}
              placeholder="输入需求"
              className="mt-3 w-full rounded-[24px] border border-[#eadcc4] bg-[#fbf8f1] px-4 py-4 text-base leading-7 text-[#2f3a41] outline-none placeholder:text-[#9f9279]"
            />

            <div className="mt-4 flex flex-wrap gap-2">
              {samplePrompts.map((sample) => (
                <ToggleChip key={sample} label={sample} active={prompt === sample} onClick={() => onChangePrompt(sample)} />
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <SurfaceButton onClick={onAnalyze} tone="dark">
                <SparkIcon />
                分析并推荐
              </SurfaceButton>
              {result ? <SurfaceButton onClick={onApply}>同步到地图主结果</SurfaceButton> : null}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <SectionTitle eyebrow="Analysis" title={result ? "AI 理解结果" : "推荐结果"} />

          {result ? (
            <>
              <div className="rounded-[28px] border border-[#e4d6bd] bg-[linear-gradient(135deg,#f6efe2_0%,#eff7f4_100%)] p-5">
                <div className="text-sm font-semibold text-[#405660]">需求理解</div>
                <p className="mt-3 text-sm leading-7 text-[#5d5444]">
                  你现在更像是在找一顿
                  <span className="font-semibold text-[#294850]"> {result.intent.scene || result.intent.target} </span>
                  ，希望
                  <span className="font-semibold text-[#294850]"> {result.intent.groupSize} 人</span>
                  能顺利坐下，
                  <span className="font-semibold text-[#294850]">预算控制在 ¥{result.intent.budgetMax}</span>
                  左右，
                  <span className="font-semibold text-[#294850]">
                    {timeSlots.find((slot) => slot.id === result.intent.timeSlot)?.label}
                  </span>
                  去吃，整体偏向
                  <span className="font-semibold text-[#294850]"> {getPaceCopy(result.intent.preferredPace)}</span>
                  和
                  <span className="font-semibold text-[#294850]"> {getVibeCopy(result.intent.preferredVibe)}</span>
                  的店。
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {result.intent.extractedTags.map((tag) => (
                    <span key={tag} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#526364]">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {result.recommendations.map(({ restaurant, reason }) => (
                  <RestaurantCard
                    key={restaurant.id}
                    restaurant={restaurant}
                    timeSlot={result.intent.timeSlot}
                    reason={reason}
                    favorite={favorites.includes(restaurant.id)}
                    onOpen={() => onOpenRestaurant(restaurant.id)}
                    onToggleFavorite={() => onToggleFavorite(restaurant.id)}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-[28px] border border-dashed border-[#d8c7a9] bg-[#faf6ee] p-6 text-sm text-[#7b6d57]">待分析</div>
          )}
        </div>
      </div>
    </PanelFrame>
  );
}

function FilterPanel({
  filters,
  summary,
  results,
  miniMapHighlightIds,
  favorites,
  onChangeFilters,
  onResetFilters,
  onApply,
  onOpenRestaurant,
  onToggleFavorite,
  onBack,
  onClose
}: {
  filters: FilterState;
  summary: string[];
  results: Restaurant[];
  miniMapHighlightIds: string[];
  favorites: string[];
  onChangeFilters: (nextFilters: FilterState) => void;
  onResetFilters: () => void;
  onApply: () => void;
  onOpenRestaurant: (restaurantId: string) => void;
  onToggleFavorite: (restaurantId: string) => void;
  onBack: () => void;
  onClose: () => void;
}) {
  const busyScopeRestaurants = restaurants.filter((restaurant) => {
    if (filters.campuses.length > 0 && !filters.campuses.includes(restaurant.campus)) {
      return false;
    }

    if (filters.cuisines.length > 0 && !filters.cuisines.includes(restaurant.cuisine)) {
      return false;
    }

    if (filters.onlyOpen && !restaurant.isOpen) {
      return false;
    }

    if (filters.studentsOnly && !restaurant.isPopularWithStudents) {
      return false;
    }

    if (filters.lateNightFriendly && !restaurant.isLateNightFriendly) {
      return false;
    }

    if (filters.tags.length > 0 && !filters.tags.some((tag) => restaurant.tags.includes(tag))) {
      return false;
    }

    return true;
  });

  const selectedTimeSlot = filters.timeSlot;

  return (
    <PanelFrame title="筛选推荐页" onBack={onBack} onClose={onClose} size="full">
      <div className="grid gap-6 xl:grid-cols-[440px_minmax(0,1fr)]">
        <div className="space-y-4">
          <SectionTitle eyebrow="Controls" title="筛选条件" />

          <div className="rounded-[28px] border border-[#eadcc4] bg-white/96 p-4">
            <div className="text-sm font-semibold text-[#403424]">校区</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {campusZones.map((campus) => (
                <ToggleChip
                  key={campus.id}
                  label={campus.label}
                  active={filters.campuses.includes(campus.id)}
                  onClick={() =>
                    onChangeFilters({
                      ...filters,
                      campuses: filters.campuses.includes(campus.id)
                        ? filters.campuses.filter((campusId) => campusId !== campus.id)
                        : [...filters.campuses, campus.id]
                    })
                  }
                />
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-[#eadcc4] bg-white/96 p-4">
            <div className="text-sm font-semibold text-[#403424]">菜系</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {cuisines.map((cuisine) => (
                <ToggleChip
                  key={cuisine}
                  label={cuisine}
                  active={filters.cuisines.includes(cuisine)}
                  onClick={() =>
                    onChangeFilters({
                      ...filters,
                      cuisines: filters.cuisines.includes(cuisine)
                        ? filters.cuisines.filter((item) => item !== cuisine)
                        : [...filters.cuisines, cuisine]
                    })
                  }
                />
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-[#eadcc4] bg-white/96 p-4">
            <div className="text-sm font-semibold text-[#403424]">即时标签</div>
            <div className="mt-3 flex flex-wrap gap-2">
              <ToggleChip
                label="营业中"
                active={filters.onlyOpen}
                onClick={() => onChangeFilters({ ...filters, onlyOpen: !filters.onlyOpen })}
              />
              <ToggleChip
                label="学生常去"
                active={filters.studentsOnly}
                onClick={() => onChangeFilters({ ...filters, studentsOnly: !filters.studentsOnly })}
              />
              <ToggleChip
                label="夜宵友好"
                active={filters.lateNightFriendly}
                onClick={() => onChangeFilters({ ...filters, lateNightFriendly: !filters.lateNightFriendly })}
              />
            </div>
          </div>

          <RangeField
            label="预算范围"
            value={filters.budget}
            min={0}
            max={80}
            leftLabel="0 元"
            rightLabel="80+ 元"
            valueLabel={filters.budget >= 80 ? "¥80+" : `¥${filters.budget}`}
            onChange={(budget) => onChangeFilters({ ...filters, budget })}
          />
          <RangeField
            label="用餐人数"
            value={filters.groupSize}
            min={1}
            max={6}
            leftLabel="1 人"
            rightLabel="6 人以上"
            valueLabel={filters.groupSize >= 6 ? "6+ 人" : `${filters.groupSize} 人`}
            onChange={(groupSize) => onChangeFilters({ ...filters, groupSize })}
          />
          <RangeField
            label="距离容忍度"
            value={filters.distance}
            min={1}
            max={5}
            leftLabel="只想很近"
            rightLabel="远一点也可以"
            valueLabel={getDistanceCopy(filters.distance)}
            onChange={(distance) => onChangeFilters({ ...filters, distance })}
          />
          <RangeField
            label="用餐节奏"
            value={filters.pace}
            min={0}
            max={100}
            leftLabel="快速吃完"
            rightLabel="可以慢慢坐"
            valueLabel={getPaceCopy(filters.pace)}
            onChange={(pace) => onChangeFilters({ ...filters, pace })}
          />
          <RangeField
            label="氛围偏好"
            value={filters.vibe}
            min={0}
            max={100}
            leftLabel="安静"
            rightLabel="热闹"
            valueLabel={getVibeCopy(filters.vibe)}
            onChange={(vibe) => onChangeFilters({ ...filters, vibe })}
          />

          <BusyTimeline
            selected={selectedTimeSlot}
            restaurantsToMeasure={busyScopeRestaurants.length > 0 ? busyScopeRestaurants : restaurants}
            onChange={(timeSlot) => onChangeFilters({ ...filters, timeSlot })}
          />

          <div className="rounded-[28px] border border-[#eadcc4] bg-white/96 p-4">
            <div className="text-sm font-semibold text-[#403424]">学生标签</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {filterTags.map((tag) => (
                <ToggleChip
                  key={tag}
                  label={tag}
                  active={filters.tags.includes(tag)}
                  onClick={() =>
                    onChangeFilters({
                      ...filters,
                      tags: filters.tags.includes(tag)
                        ? filters.tags.filter((item) => item !== tag)
                        : [...filters.tags, tag]
                    })
                  }
                />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-[30px] border border-[#e7dac1] bg-[linear-gradient(180deg,#fbf6ed_0%,#f4ecde_100%)] p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <SectionTitle
                eyebrow="Summary"
                title="当前筛选摘要"
              />
              <div className="flex flex-wrap gap-2">
                {summary.map((item) => (
                  <span key={item} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#5f5341]">
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-5 overflow-hidden rounded-[28px] border border-[#eadcc4]">
              <div className="h-[320px]">
                <IllustratedMap
                  campuses={campusZones}
                  restaurants={restaurants}
                  selectedRestaurantId={null}
                  highlightedRestaurantIds={miniMapHighlightIds}
                  onSelectRestaurant={onOpenRestaurant}
                  onSelectCampus={(campusId) =>
                    onChangeFilters({
                      ...filters,
                      campuses: filters.campuses.includes(campusId)
                        ? filters.campuses.filter((id) => id !== campusId)
                        : [campusId]
                    })
                  }
                  compact
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <SurfaceButton onClick={onApply} tone="dark">
                同步到地图主结果
              </SurfaceButton>
              <SurfaceButton onClick={onResetFilters}>重置条件</SurfaceButton>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {results.slice(0, 6).map((restaurant) => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={restaurant}
                timeSlot={filters.timeSlot}
                reason={buildRecommendationReason(restaurant, {
                  summary: "",
                  target: "筛选匹配",
                  scene: "",
                  budgetMax: filters.budget,
                  groupSize: filters.groupSize,
                  timeSlot: filters.timeSlot,
                  preferredPace: filters.pace,
                  preferredVibe: filters.vibe,
                  wantsWarmFood: filters.tags.includes("热乎"),
                  prefersLateNight: filters.timeSlot === "lateNight",
                  extractedTags: filters.tags
                })}
                favorite={favorites.includes(restaurant.id)}
                onOpen={() => onOpenRestaurant(restaurant.id)}
                onToggleFavorite={() => onToggleFavorite(restaurant.id)}
              />
            ))}

            {results.length === 0 ? (
              <div className="rounded-[26px] border border-dashed border-[#d8c7a9] bg-[#faf6ee] p-6 text-sm text-[#7c6d57]">无结果</div>
            ) : null}
          </div>
        </div>
      </div>
    </PanelFrame>
  );
}

function CollectionsPanel({
  lists,
  favorites,
  recentIds,
  activeListId,
  newListName,
  onChangeActiveList,
  onChangeNewListName,
  onCreateList,
  onLocateRestaurant,
  onBack,
  onClose
}: {
  lists: SavedList[];
  favorites: string[];
  recentIds: string[];
  activeListId: string;
  newListName: string;
  onChangeActiveList: (listId: string) => void;
  onChangeNewListName: (nextValue: string) => void;
  onCreateList: () => void;
  onLocateRestaurant: (restaurantId: string, sourceLabel: string) => void;
  onBack: () => void;
  onClose: () => void;
}) {
  const activeList = lists.find((list) => list.id === activeListId) ?? lists[0];
  const favoriteRestaurants = favorites.map((id) => restaurants.find((restaurant) => restaurant.id === id)).filter(Boolean) as Restaurant[];
  const recentRestaurants = recentIds.map((id) => restaurants.find((restaurant) => restaurant.id === id)).filter(Boolean) as Restaurant[];
  const activeListRestaurants = activeList.restaurantIds
    .map((id) => restaurants.find((restaurant) => restaurant.id === id))
    .filter(Boolean) as Restaurant[];
  const frequentRestaurants = recentRestaurants.slice(0, 3);
  const wishRestaurants = favoriteRestaurants.filter((restaurant) => !frequentRestaurants.some((item) => item.id === restaurant.id));

  return (
    <PanelFrame title="我的收藏 / 我的清单" onBack={onBack} onClose={onClose} size="wide">
      <div className="space-y-5">
        <SectionTitle eyebrow="Lists" title="我的清单" />
        <div className="rounded-[28px] border border-[#eadcc4] bg-white/96 p-4">
          <div className="text-sm font-semibold text-[#403424]">创建自定义清单</div>
          <div className="mt-3 flex gap-3">
            <input
              value={newListName}
              onChange={(event) => onChangeNewListName(event.target.value)}
              placeholder="例如：一个人吃饭清单"
              className="min-w-0 flex-1 rounded-full border border-[#e8dac2] bg-[#fbf8f1] px-4 py-3 text-sm outline-none placeholder:text-[#a19176]"
            />
            <SurfaceButton onClick={onCreateList} tone="dark">
              创建
            </SurfaceButton>
          </div>
        </div>

        <div className="rounded-[28px] border border-[#eadcc4] bg-white/96 p-4">
          <div className="text-sm font-semibold text-[#403424]">我的清单</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {lists.map((list) => (
              <ToggleChip
                key={list.id}
                label={list.name}
                active={activeListId === list.id}
                onClick={() => onChangeActiveList(list.id)}
              />
            ))}
          </div>
        </div>

        <div className="rounded-[30px] border border-[#e7dac1] bg-[linear-gradient(180deg,#fbf6ed_0%,#f4ecde_100%)] p-5">
          <SectionTitle eyebrow="Active List" title={activeList.name} />
          <div className="mt-5 grid gap-4">
            {activeListRestaurants.map((restaurant) => (
              <button
                key={restaurant.id}
                type="button"
                onClick={() => onLocateRestaurant(restaurant.id, activeList.name)}
                className="rounded-[24px] border border-[#eadcc4] bg-white p-4 text-left transition hover:border-[#ccb892]"
              >
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9c7f4e]">{restaurant.campus}</div>
                <div className="mt-1 font-display text-xl tracking-[-0.03em] text-[#2a353c]">{restaurant.name}</div>
                <div className="mt-1 text-sm text-[#685c49]">{restaurant.quickReason}</div>
                <div className="mt-3 text-sm font-semibold text-[#355d65]">回到地图定位</div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] border border-[#eadcc4] bg-white/96 p-5">
          <SectionTitle eyebrow="Favorites" title="我的收藏" />
          <div className="mt-4 space-y-3">
            {favoriteRestaurants.length > 0 ? (
              favoriteRestaurants.map((restaurant) => (
                <button
                  key={restaurant.id}
                  type="button"
                  onClick={() => onLocateRestaurant(restaurant.id, "我的收藏")}
                  className="flex w-full items-center justify-between rounded-[20px] border border-[#efe2cc] bg-[#fbf7ef] px-4 py-3 text-left transition hover:border-[#ccb892]"
                >
                  <div>
                    <div className="font-semibold text-[#2f3a41]">{restaurant.name}</div>
                    <div className="mt-1 text-sm text-[#70634f]">{restaurant.tags.slice(0, 2).join(" · ")}</div>
                  </div>
                  <HeartIcon filled />
                </button>
              ))
            ) : (
              <div className="rounded-[22px] border border-dashed border-[#d8c7a9] bg-[#faf6ee] p-4 text-sm text-[#7c6d57]">暂无收藏</div>
            )}
          </div>
        </div>

        <div className="rounded-[28px] border border-[#eadcc4] bg-white/96 p-5">
          <SectionTitle eyebrow="Recent" title="最近浏览" />
          <div className="mt-4 space-y-3">
            {recentRestaurants.map((restaurant) => (
              <button
                key={restaurant.id}
                type="button"
                onClick={() => onLocateRestaurant(restaurant.id, "最近浏览")}
                className="flex w-full items-center justify-between rounded-[20px] border border-[#efe2cc] bg-[#fbf7ef] px-4 py-3 text-left transition hover:border-[#ccb892]"
              >
                <div>
                  <div className="font-semibold text-[#2f3a41]">{restaurant.name}</div>
                  <div className="mt-1 text-sm text-[#70634f]">{restaurant.campus} · {restaurant.walkingTime} 分钟</div>
                </div>
                <CompassIcon />
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] border border-[#eadcc4] bg-white/96 p-5">
          <SectionTitle eyebrow="Frequent" title="常去" />
          <div className="mt-4 space-y-3">
            {frequentRestaurants.map((restaurant) => (
              <button
                key={restaurant.id}
                type="button"
                onClick={() => onLocateRestaurant(restaurant.id, "常去")}
                className="flex w-full items-center justify-between rounded-[20px] border border-[#efe2cc] bg-[#fbf7ef] px-4 py-3 text-left transition hover:border-[#ccb892]"
              >
                <div>
                  <div className="font-semibold text-[#2f3a41]">{restaurant.name}</div>
                  <div className="mt-1 text-sm text-[#70634f]">{restaurant.quickReason}</div>
                </div>
                <span className="rounded-full bg-[#eff7f4] px-3 py-1 text-xs font-semibold text-[#355d65]">常去</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] border border-[#eadcc4] bg-white/96 p-5">
          <SectionTitle eyebrow="Wishlist" title="想去" />
          <div className="mt-4 space-y-3">
            {wishRestaurants.length > 0 ? (
              wishRestaurants.map((restaurant) => (
                <button
                  key={restaurant.id}
                  type="button"
                  onClick={() => onLocateRestaurant(restaurant.id, "想去")}
                  className="flex w-full items-center justify-between rounded-[20px] border border-[#efe2cc] bg-[#fbf7ef] px-4 py-3 text-left transition hover:border-[#ccb892]"
                >
                  <div>
                    <div className="font-semibold text-[#2f3a41]">{restaurant.name}</div>
                    <div className="mt-1 text-sm text-[#70634f]">{restaurant.cuisine} · ¥{restaurant.averagePrice}</div>
                  </div>
                  <span className="rounded-full bg-[#fff0ec] px-3 py-1 text-xs font-semibold text-[#c86b57]">想去</span>
                </button>
              ))
            ) : (
              <div className="rounded-[22px] border border-dashed border-[#d8c7a9] bg-[#faf6ee] p-4 text-sm text-[#7c6d57]">暂无想去</div>
            )}
          </div>
        </div>
      </div>
    </PanelFrame>
  );
}

function RestaurantDrawer({
  restaurant,
  isFavorite,
  lists,
  onClose,
  onToggleFavorite,
  onAddToList
}: {
  restaurant: Restaurant;
  isFavorite: boolean;
  lists: SavedList[];
  onClose: () => void;
  onToggleFavorite: () => void;
  onAddToList: (listId: string, restaurantId: string) => void;
}) {
  const dinnerBusy = getBusyMeta(restaurant.busyLevelByTime.dinner);

  return (
    <motion.aside
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 36 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="fixed inset-x-3 bottom-3 top-[5.5rem] z-50 overflow-hidden rounded-[32px] border border-white/70 bg-[rgba(249,243,231,0.96)] shadow-[0_30px_80px_rgba(41,35,27,0.24)] backdrop-blur-xl md:left-auto md:right-4 md:w-[430px]"
    >
      <div className="flex h-full flex-col">
        <div className="border-b border-[#e5d7bf] px-5 py-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#9c7f4e]">餐厅详情层</div>
              <h2 className="mt-1 font-display text-[2rem] tracking-[-0.05em] text-[#26343b]">{restaurant.name}</h2>
              <div className="mt-1 text-sm text-[#6a5f4c]">
                {restaurant.cuisine} · {restaurant.campus} · {restaurant.areaHint}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleFavorite}
                className={cx(
                  "inline-flex h-11 w-11 items-center justify-center rounded-full border transition",
                  isFavorite ? "border-[#e7b4a9] bg-[#fff0ec] text-[#c86b57]" : "border-[#e0d2b8] bg-white text-[#6d604b]"
                )}
                aria-label={isFavorite ? "取消收藏" : "加入收藏"}
              >
                <HeartIcon filled={isFavorite} />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#e0d2b8] bg-white text-[#6d604b]"
                aria-label="关闭详情"
              >
                <CloseIcon />
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <div className="overflow-hidden rounded-[28px] border border-[#eadcc4]">
            <div className="h-[210px] w-full" style={{ backgroundImage: restaurant.image }} />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-[#4d4332]">
            <div className="rounded-[22px] bg-white px-4 py-3">
              <div className="text-[0.68rem] uppercase tracking-[0.18em] text-[#9a8360]">人均价格</div>
              <div className="mt-1 font-semibold">¥{restaurant.averagePrice}</div>
            </div>
            <div className="rounded-[22px] bg-white px-4 py-3">
              <div className="text-[0.68rem] uppercase tracking-[0.18em] text-[#9a8360]">步行时间</div>
              <div className="mt-1 font-semibold">{restaurant.walkingTime} 分钟</div>
            </div>
            <div className="rounded-[22px] bg-white px-4 py-3">
              <div className="text-[0.68rem] uppercase tracking-[0.18em] text-[#9a8360]">营业状态</div>
              <div className="mt-1 font-semibold">{restaurant.isOpen ? "营业中" : "暂未营业"}</div>
            </div>
            <div className="rounded-[22px] bg-white px-4 py-3">
              <div className="text-[0.68rem] uppercase tracking-[0.18em] text-[#9a8360]">当前繁忙</div>
              <div className="mt-1 font-semibold" style={{ color: dinnerBusy.color }}>
                {dinnerBusy.label}
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-[28px] border border-[#e3d6bf] bg-white/96 p-4">
            <div className="text-sm font-semibold text-[#3e3324]">一句话推荐理由</div>
            <p className="mt-3 text-sm leading-7 text-[#5f5341]">{restaurant.aiReason}</p>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-[24px] bg-white px-4 py-4">
              <div className="text-[0.68rem] uppercase tracking-[0.18em] text-[#9a8360]">营业时间</div>
              <div className="mt-2 text-sm font-semibold text-[#423728]">{restaurant.openingHours}</div>
            </div>
            <div className="rounded-[24px] bg-white px-4 py-4">
              <div className="text-[0.68rem] uppercase tracking-[0.18em] text-[#9a8360]">出餐速度</div>
              <div className="mt-2 text-sm font-semibold text-[#423728]">{restaurant.serviceSpeed}</div>
            </div>
            <div className="rounded-[24px] bg-white px-4 py-4">
              <div className="text-[0.68rem] uppercase tracking-[0.18em] text-[#9a8360]">是否适合坐久</div>
              <div className="mt-2 text-sm font-semibold text-[#423728]">{restaurant.stayFriendly}</div>
            </div>
            <div className="rounded-[24px] bg-white px-4 py-4">
              <div className="text-[0.68rem] uppercase tracking-[0.18em] text-[#9a8360]">环境氛围</div>
              <div className="mt-2 text-sm font-semibold text-[#423728]">{restaurant.vibeLevel}</div>
            </div>
          </div>

          <div className="mt-5 rounded-[28px] border border-[#e3d6bf] bg-white/96 p-4">
            <div className="text-sm font-semibold text-[#3e3324]">学生化标签</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {restaurant.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-[#f6ecd7] px-3 py-1 text-xs font-semibold text-[#67583c]">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 rounded-[28px] border border-[#e3d6bf] bg-white/96 p-4">
            <div className="text-sm font-semibold text-[#3e3324]">多人决策支持</div>
            <p className="mt-2 text-sm leading-7 text-[#5f5341]">
              这家对
              <span className="font-semibold text-[#304d56]"> {groupSizeCopy(restaurant.suitableGroupSize)} </span>
              更舒服。适合场景包括 {restaurant.recommendedFor.join("、")}。
            </p>
          </div>

          <div className="mt-5 rounded-[28px] border border-[#e3d6bf] bg-white/96 p-4">
            <div className="text-sm font-semibold text-[#3e3324]">推荐菜</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {restaurant.signatureDishes.map((dish) => (
                <span key={dish} className="rounded-full bg-[#eff7f4] px-3 py-1 text-xs font-semibold text-[#36545d]">
                  {dish}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 rounded-[28px] border border-[#e3d6bf] bg-white/96 p-4">
            <div className="text-sm font-semibold text-[#3e3324]">学生短评 / 学生笔记</div>
            <div className="mt-3 space-y-3">
              {restaurant.studentNotes.map((note) => (
                <div key={note} className="rounded-[20px] bg-[#fbf7ef] px-4 py-3 text-sm leading-6 text-[#655946]">
                  {note}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 rounded-[28px] border border-[#e3d6bf] bg-white/96 p-4">
            <div className="text-sm font-semibold text-[#3e3324]">加入清单</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {lists.map((list) => {
                const alreadyInList = list.restaurantIds.includes(restaurant.id);

                return (
                  <button
                    key={list.id}
                    type="button"
                    onClick={() => onAddToList(list.id, restaurant.id)}
                    className={cx(
                      "rounded-full px-3 py-2 text-sm font-semibold transition",
                      alreadyInList
                        ? "bg-[#eff7f4] text-[#355d65]"
                        : "border border-[#e0d2b8] bg-white text-[#4f4331] hover:border-[#c6b28f]"
                    )}
                  >
                    {alreadyInList ? `已在 ${list.name}` : `加入 ${list.name}`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="border-t border-[#e5d7bf] px-5 py-4">
          <SurfaceButton onClick={onClose} className="w-full justify-center">
            <CompassIcon />
            返回地图
          </SurfaceButton>
        </div>
      </div>
    </motion.aside>
  );
}

function AIBuddy() {
  return (
    <div className="relative h-16 w-16 shrink-0">
      <div className="absolute inset-x-4 bottom-1 h-2.5 rounded-full bg-[#d08b3f]/25 blur-md" />
      <div className="absolute left-1/2 top-0 h-4 w-1.5 -translate-x-1/2 rounded-full bg-[#5b4d41]" />
      <div className="absolute left-1/2 top-0 h-4 w-4 -translate-x-1/2 rounded-full border-[2px] border-[#5b4d41] bg-[#fff8ef]" />

      <div
        className="absolute left-1/2 top-3 h-9 w-11 -translate-x-1/2 bg-[#5b4d41]"
        style={{ clipPath: "polygon(50% 0%, 100% 78%, 86% 100%, 14% 100%, 0% 78%)" }}
      />
      <div
        className="absolute left-1/2 top-[14px] h-8 w-10 -translate-x-1/2 bg-[#fffaf3]"
        style={{ clipPath: "polygon(50% 0%, 100% 78%, 86% 100%, 14% 100%, 0% 78%)" }}
      />

      <div className="absolute left-[21px] top-[25px] h-2.5 w-2.5 rounded-full bg-[#3d7db2]" />
      <div className="absolute right-[21px] top-[25px] h-2.5 w-2.5 rounded-full bg-[#3d7db2]" />
      <div className="absolute left-1/2 top-[33px] h-1 w-3 -translate-x-1/2 rounded-full bg-[#5b4d41]" />
      <div className="absolute left-1/2 top-[37px] h-2.5 w-4 -translate-x-1/2 rounded-t-[5px] bg-[#1d2630]" />

      <div className="absolute left-1/2 top-[42px] h-5 w-6 -translate-x-1/2 rounded-[10px] border-[2px] border-[#5b4d41] bg-[#f7f2e8]" />
      <div className="absolute left-[19px] top-[44px] h-3 w-1.5 rounded-full bg-[#5b4d41]" />
      <div className="absolute right-[19px] top-[44px] h-3 w-1.5 rounded-full bg-[#5b4d41]" />
      <div className="absolute left-[25px] top-[57px] h-3 w-1.5 rounded-full bg-[#5b4d41]" />
      <div className="absolute right-[25px] top-[57px] h-3 w-1.5 rounded-full bg-[#5b4d41]" />
    </div>
  );
}

function MapQuickBar({
  currentTimeLabel,
  locationStatus,
  onlyOpen,
  onOpenLazyPick,
  onRequestLocation,
  onToggleOnlyOpen
}: {
  currentTimeLabel: string;
  locationStatus: "idle" | "loading" | "granted" | "denied";
  onlyOpen: boolean;
  onOpenLazyPick: () => void;
  onRequestLocation: () => void;
  onToggleOnlyOpen: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#e7d9c1] px-5 py-4">
      <div>
        <h2 className="text-[1.8rem] font-black tracking-[-0.05em] text-[#2a353c]">大学城地图</h2>
        <div className="mt-1 text-base font-semibold tracking-[0.02em] text-[#655744]">campus map</div>
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <span className="rounded-[14px] border border-[#d8c7a6] bg-[#fff8eb] px-4 py-2 text-sm font-semibold text-[#524331]">
          实时时间 {currentTimeLabel}
        </span>
        <button
          type="button"
          onClick={onRequestLocation}
          className="inline-flex items-center gap-2 rounded-[14px] border border-[#d8c7a6] bg-white px-4 py-2 text-sm font-semibold text-[#524331] transition hover:border-[#bda37a]"
        >
          <CompassIcon />
          {locationStatus === "granted" ? "已授权位置" : locationStatus === "loading" ? "定位中" : "授权位置"}
        </button>
        <button
          type="button"
          onClick={onToggleOnlyOpen}
          className={cx(
            "rounded-[14px] border px-4 py-2 text-sm font-semibold transition",
            onlyOpen
              ? "border-[#355d65] bg-[#edf5f3] text-[#355d65]"
              : "border-[#d8c7a6] bg-white text-[#524331] hover:border-[#bda37a]"
          )}
        >
          仅看营业中
        </button>
        <button
          type="button"
          onClick={onOpenLazyPick}
          className="rounded-[14px] border border-[#d8c7a6] bg-[#fff8eb] px-4 py-2 text-left text-sm font-semibold text-[#524331] transition hover:border-[#bda37a]"
        >
          <div>懒得选</div>
          <div className="mt-1 text-[0.68rem] font-semibold text-[#8a6a46]">点击解锁下一餐</div>
        </button>
      </div>
    </div>
  );
}

function LazyPickPopup({
  recommendation,
  isFavorite,
  onReroll,
  onToggleFavorite,
  onOpenRestaurant,
  onBack,
  onClose
}: {
  recommendation: ReturnType<typeof buildLazyPickRecommendation>;
  isFavorite: boolean;
  onReroll: () => void;
  onToggleFavorite: () => void;
  onOpenRestaurant: (restaurantId: string) => void;
  onBack: () => void;
  onClose: () => void;
}) {
  const timeSlot = getTimeSlotFromDate();
  const busyMeta = getBusyMeta(recommendation.restaurant.busyLevelByTime[timeSlot]);

  return (
    <PanelFrame
      title="懒得选"
      titleAddon="基于大数据分析推荐"
      subtitle="这顿我先替你锁定一家"
      onBack={onBack}
      onClose={onClose}
      size="medium"
      showBackButton={false}
    >
      <div className="space-y-4">
        <div className="overflow-hidden rounded-[28px] border border-[#e7dac1] bg-white shadow-[0_20px_44px_rgba(109,89,58,0.08)]">
          <div className="h-[170px] w-full" style={{ background: recommendation.restaurant.image }} />
          <div className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex rounded-full bg-[#fff0dd] px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#9c6a2c]">
                  就去这家
                </div>
                <h3 className="mt-3 text-[1.9rem] font-black tracking-[-0.05em] text-[#253138]">
                  {recommendation.restaurant.name}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#665b48]">{recommendation.restaurant.quickReason}</p>
              </div>

              <button
                type="button"
                onClick={onToggleFavorite}
                className={cx(
                  "inline-flex h-10 w-10 items-center justify-center rounded-full border transition",
                  isFavorite ? "border-[#d37e67] bg-[#fff0ea] text-[#b95e4c]" : "border-[#dcc9a7] bg-white text-[#7b6d57]"
                )}
              >
                <HeartIcon filled={isFavorite} />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-[18px] bg-[#faf2e3] px-3 py-3 text-sm font-semibold text-[#403424]">
                {recommendation.restaurant.cuisine} · ¥{recommendation.restaurant.averagePrice}
              </div>
              <div className="rounded-[18px] bg-[#faf2e3] px-3 py-3 text-sm font-semibold text-[#403424]">
                步行 {recommendation.restaurant.walkingTime} 分钟
              </div>
              <div className="rounded-[18px] bg-[#faf2e3] px-3 py-3 text-sm font-semibold" style={{ color: busyMeta.color }}>
                当前 {busyMeta.label}
              </div>
            </div>

            <div className="mt-4">
              <div className="text-sm font-bold text-[#403424]">推荐原因</div>
              <div className="mt-3 grid gap-2">
                {recommendation.reasons.slice(0, 4).map((reason) => (
                  <div key={reason} className="rounded-[16px] bg-[#faf6ee] px-3 py-3 text-sm font-semibold text-[#5f5341]">
                    {reason}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onReroll}
            className="rounded-full border border-[#355d65] bg-[#355d65] px-4 py-2 text-sm font-bold text-white"
          >
            重新帮我选一家
          </button>
          <button
            type="button"
            onClick={() => onOpenRestaurant(recommendation.restaurant.id)}
            className="rounded-full border border-[#dcc9a7] bg-white px-4 py-2 text-sm font-bold text-[#5a4b37]"
          >
            查看详情
          </button>
        </div>
      </div>
    </PanelFrame>
  );
}

function TopNavigation({
  onOpenSearch,
  onOpenAi,
  onOpenCollections
}: {
  onOpenSearch: () => void;
  onOpenAi: () => void;
  onOpenCollections: () => void;
}) {
  return (
    <div className="relative z-10 mx-auto max-w-[1540px] px-5 pt-4 md:px-6 md:pt-5">
      <header className="px-1 py-1">
        <div className="grid gap-2 lg:grid-cols-[178px_250px_minmax(0,1fr)_190px]">
          <div className="rounded-[14px] bg-[#fff7ea] px-3 py-2">
            <div className="text-[0.8rem] font-semibold tracking-[0.01em] text-[#4b3119]">Find Your Next Meal!</div>
            <h1 className="mt-1 text-[1.8rem] font-black leading-none tracking-[-0.08em] text-[#1d160f]">饭点啦</h1>
            <div className="mt-1 text-[0.8rem] font-semibold text-[#614527]">不再纠结吃什么！</div>
          </div>

          <div className="flex items-center gap-2 rounded-[14px] bg-[#fff7ea] px-2.5 py-2">
            <AIBuddy />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="w-full rounded-[10px] border-2 border-[#4f3a22] bg-white px-3 py-1.5 text-left text-[0.84rem] font-bold text-[#2e2012] shadow-[0_4px_12px_rgba(90,61,28,0.05)]">
                ⬇️小饭猜你想吃
              </div>
              <button
                type="button"
                onClick={onOpenAi}
                className="w-full rounded-[10px] border-2 border-[#4f3a22] bg-[#fff9f0] px-3 py-1.5 text-left text-[0.84rem] font-bold text-[#2e2012] shadow-[0_4px_12px_rgba(90,61,28,0.05)]"
              >
                小饭AI助手
              </button>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-2">
            <button
              type="button"
              onClick={onOpenSearch}
              className="rounded-[10px] border border-[#d2a569] bg-white px-3 py-2 text-[0.82rem] font-bold text-[#2e2012] shadow-[0_4px_12px_rgba(90,61,28,0.05)]"
            >
              搜索入口
            </button>
            <button
              type="button"
              onClick={onOpenCollections}
              className="rounded-[10px] border border-[#d2a569] bg-white px-3 py-2 text-[0.82rem] font-bold text-[#2e2012] shadow-[0_4px_12px_rgba(90,61,28,0.05)]"
            >
              我的收藏
            </button>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            <button
              type="button"
              className="rounded-[10px] border border-[#d2a569] bg-white px-3 py-2 text-[0.82rem] font-bold text-[#2e2012] shadow-[0_4px_12px_rgba(90,61,28,0.05)]"
            >
              商家入驻
            </button>
            <button
              type="button"
              className="rounded-[10px] border border-[#d2a569] bg-white px-3 py-2 text-[0.82rem] font-bold text-[#2e2012] shadow-[0_4px_12px_rgba(90,61,28,0.05)]"
            >
              联系我们
            </button>
          </div>
        </div>
      </header>
    </div>
  );
}

export function CampusFoodMapApp({ initialFocusRestaurantId = null }: { initialFocusRestaurantId?: string | null }) {
  const [overlay, setOverlay] = useState<OverlayView>("none");
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(["cloud-coffee-lab", "night-owl-canteen", "water-tower-pizza"]);
  const [lists, setLists] = useState<SavedList[]>(defaultLists);
  const [recentIds, setRecentIds] = useState<string[]>(["window-rice-soup", "grad-cafe", "late-breeze-skewers"]);
  const [activeListId, setActiveListId] = useState<string>(defaultLists[0]?.id ?? "");
  const [newListName, setNewListName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [aiPrompt, setAiPrompt] = useState("我一个人下课后想快速解决晚饭");
  const [aiResult, setAiResult] = useState<AiRecommendation | null>(null);
  const [filters, setFilters] = useState<FilterState>(defaultFilterState);
  const [locationStatus, setLocationStatus] = useState<"idle" | "loading" | "granted" | "denied">("idle");
  const [userMapPosition, setUserMapPosition] = useState<{ x: number; y: number } | null>(null);
  const [mapQuickFilter, setMapQuickFilter] = useState<QuickMapFilter>("all");
  const [now, setNow] = useState(() => new Date());
  const [showCuisineFilters, setShowCuisineFilters] = useState(false);
  const [lazyPickSeed, setLazyPickSeed] = useState(0);
  const [resultState, setResultState] = useState<ResultState>({
    source: "default",
    title: "今日校园热选",
    subtitle: "",
    ids: defaultResultIds
  });

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const selectedRestaurant = restaurants.find((restaurant) => restaurant.id === selectedRestaurantId) ?? null;
  function projectUserPosition(latitude: number, longitude: number) {
    const x = 18 + ((Math.abs(longitude) * 1000) % 64);
    const y = 16 + ((Math.abs(latitude) * 1000) % 56);
    return { x, y };
  }

  function getComparableDistanceKm(restaurant: Restaurant) {
    if (!userMapPosition) {
      return restaurant.walkingTime * 0.08;
    }

    const dx = (restaurant.coordinates.x - userMapPosition.x) * 0.09;
    const dy = (restaurant.coordinates.y - userMapPosition.y) * 0.09;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function getIsOpenNow(restaurant: Restaurant) {
    return isRestaurantOpenAt(restaurant, now);
  }

  function requestLocation() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationStatus("denied");
      return;
    }

    setLocationStatus("loading");

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setUserMapPosition(projectUserPosition(coords.latitude, coords.longitude));
        setLocationStatus("granted");
      },
      () => {
        setLocationStatus("denied");
      },
      {
        enableHighAccuracy: true,
        timeout: 8000
      }
    );
  }

  const searchResults = restaurants.filter((restaurant) => restaurantMatchesSearch(restaurant, searchQuery));

  const filteredRestaurants = restaurants
    .map((restaurant) => ({
      restaurant,
      score: scoreRestaurantForFilters(restaurant, filters)
    }))
    .filter((entry) => Number.isFinite(entry.score))
    .sort((left, right) => right.score - left.score)
    .map((entry) => entry.restaurant);

  const nearbyRestaurantIds = [...restaurants]
    .sort((left, right) => getComparableDistanceKm(left) - getComparableDistanceKm(right))
    .slice(0, 10)
    .map((restaurant) => restaurant.id);

  const sourcedRestaurants =
    resultState.source === "search" || resultState.source === "ai" || resultState.source === "list"
      ? (resultState.ids
          .map((id) => restaurants.find((restaurant) => restaurant.id === id))
          .filter(Boolean) as Restaurant[])
      : filteredRestaurants;

  const mapRestaurants = sourcedRestaurants.filter((restaurant) => {
    if (mapQuickFilter === "open") {
      return getIsOpenNow(restaurant);
    }

    if (mapQuickFilter === "nearby") {
      return nearbyRestaurantIds.includes(restaurant.id);
    }

    return true;
  });

  const visibleHighlightedIds = mapRestaurants.slice(0, 12).map((restaurant) => restaurant.id);
  const lazyPickRecommendation = buildLazyPickRecommendation({
    campus: "A大学",
    budgetMode: "适中",
    mood: "轻松吃点",
    now,
    rerollSeed: lazyPickSeed
  });

  function openRestaurant(restaurantId: string) {
    setSelectedRestaurantId(restaurantId);
    setRecentIds((current) => [restaurantId, ...current.filter((id) => id !== restaurantId)].slice(0, 8));
  }

  function toggleFavorite(restaurantId: string) {
    setFavorites((current) =>
      current.includes(restaurantId) ? current.filter((id) => id !== restaurantId) : [restaurantId, ...current]
    );
  }

  function addRestaurantToList(listId: string, restaurantId: string) {
    setLists((current) =>
      current.map((list) =>
        list.id === listId && !list.restaurantIds.includes(restaurantId)
          ? { ...list, restaurantIds: [restaurantId, ...list.restaurantIds] }
          : list
      )
    );
  }

  function resetToDefaultResults() {
    setResultState({
      source: "default",
      title: "首页推荐",
      subtitle: "",
      ids: defaultResultIds
    });
  }

  function focusCampus(campusId: CampusId) {
    setFilters((current) => ({
      ...current,
      campuses: current.campuses.includes(campusId) ? current.campuses.filter((item) => item !== campusId) : [campusId]
    }));
    setResultState({
      source: "default",
      title: "首页推荐",
      subtitle: "",
      ids: defaultResultIds
    });
  }

  function applySearchResults() {
    if (searchResults.length === 0) {
      return;
    }

    setResultState({
      source: "search",
      title: searchQuery.trim() || "搜索结果",
      subtitle: `${searchResults.length} 家`,
      ids: searchResults.map((restaurant) => restaurant.id)
    });
    setOverlay("none");
  }

  function analyzePrompt() {
    const prompt = aiPrompt.trim();

    if (!prompt) {
      return;
    }

    const nextResult = analyzeDiningIntent(prompt);
    setAiResult(nextResult);
    setResultState({
      source: "ai",
      title: `${assistantName} 推荐`,
      subtitle: `${timeSlots.find((slot) => slot.id === nextResult.intent.timeSlot)?.label} · ${nextResult.intent.groupSize}人 · ¥${nextResult.intent.budgetMax}`,
      ids: nextResult.recommendations.map((entry) => entry.restaurant.id)
    });
  }

  function applyFilterResults() {
    setResultState({
      source: "filter",
      title: "筛选推荐结果",
      subtitle: `${filteredRestaurants.length} 家`,
      ids: filteredRestaurants.map((restaurant) => restaurant.id)
    });
    setOverlay("none");
  }

  function resetFilters() {
    setFilters(defaultFilterState);
    resetToDefaultResults();
  }

  function createList() {
    const trimmed = newListName.trim();

    if (!trimmed) {
      return;
    }

    const nextList = {
      id: `list-${Date.now()}`,
      name: trimmed,
      restaurantIds: []
    };

    setLists((current) => [nextList, ...current]);
    setActiveListId(nextList.id);
    setNewListName("");
  }

  function locateRestaurantFromCollection(restaurantId: string, sourceLabel: string) {
    setResultState({
      source: "list",
      title: sourceLabel,
      subtitle: "1 家",
      ids: [restaurantId]
    });
    setOverlay("none");
    openRestaurant(restaurantId);
  }

  useEffect(() => {
    if (!initialFocusRestaurantId) {
      return;
    }

    const matchedRestaurant = restaurants.find((restaurant) => restaurant.id === initialFocusRestaurantId);

    if (!matchedRestaurant) {
      return;
    }

    setSelectedRestaurantId(matchedRestaurant.id);
    setResultState({
      source: "list",
      title: "地图定位结果",
      subtitle: "1 家",
      ids: [matchedRestaurant.id]
    });
  }, [initialFocusRestaurantId]);

  function updateFilters(updater: (current: FilterState) => FilterState) {
    setFilters((current) => updater(current));
    setResultState({
      source: "default",
      title: "首页推荐",
      subtitle: "",
      ids: defaultResultIds
    });
  }

  function toggleCampus(campusId: CampusId) {
    updateFilters((current) => ({
      ...current,
      campuses: current.campuses.includes(campusId)
        ? current.campuses.filter((item) => item !== campusId)
        : [...current.campuses, campusId]
    }));
  }

  function toggleCuisine(cuisine: string) {
    updateFilters((current) => ({
      ...current,
      cuisines: current.cuisines.includes(cuisine)
        ? current.cuisines.filter((item) => item !== cuisine)
        : [...current.cuisines, cuisine]
    }));
  }

  function toggleStudentTag(tag: string) {
    updateFilters((current) => ({
      ...current,
      tags: current.tags.includes(tag) ? current.tags.filter((item) => item !== tag) : [...current.tags, tag]
    }));
  }

  const selectedTags = [
    ...filters.campuses.map((campus) => ({
      id: `campus-${campus}`,
      label: campus,
      onRemove: () => toggleCampus(campus)
    })),
    ...filters.cuisines.map((cuisine) => ({
      id: `cuisine-${cuisine}`,
      label: cuisine,
      onRemove: () => toggleCuisine(cuisine)
    })),
    ...(filters.budget !== defaultFilterState.budget
      ? [
          {
            id: "budget",
            label: `预算 ≤ ¥${filters.budget >= 80 ? "80+" : filters.budget}`,
            onRemove: () => updateFilters((current) => ({ ...current, budget: defaultFilterState.budget }))
          }
        ]
      : []),
    ...(filters.groupSize !== defaultFilterState.groupSize
      ? [
          {
            id: "groupSize",
            label: `${filters.groupSize >= 8 ? "8+" : filters.groupSize}人`,
            onRemove: () => updateFilters((current) => ({ ...current, groupSize: defaultFilterState.groupSize }))
          }
        ]
      : []),
    ...(filters.pace !== defaultFilterState.pace
      ? [
          {
            id: "pace",
            label: getPaceCopy(filters.pace),
            onRemove: () => updateFilters((current) => ({ ...current, pace: defaultFilterState.pace }))
          }
        ]
      : []),
    ...(filters.vibe !== defaultFilterState.vibe
      ? [
          {
            id: "vibe",
            label: getVibeCopy(filters.vibe),
            onRemove: () => updateFilters((current) => ({ ...current, vibe: defaultFilterState.vibe }))
          }
        ]
      : []),
    ...filters.tags.map((tag) => ({
      id: `tag-${tag}`,
      label: tag,
      onRemove: () => toggleStudentTag(tag)
    })),
    ...(mapQuickFilter === "open"
      ? [
          {
            id: "open-only",
            label: "仅看营业中",
            onRemove: () => setMapQuickFilter("all")
          }
        ]
      : []),
    ...(resultState.source === "search" && searchQuery.trim()
      ? [
          {
            id: "search-query",
            label: `搜索：${searchQuery.trim()}`,
            onRemove: resetToDefaultResults
          }
        ]
      : []),
    ...(resultState.source === "ai"
      ? [
          {
            id: "ai-result",
            label: assistantName,
            onRemove: resetToDefaultResults
          }
        ]
      : []),
    ...(resultState.source === "list"
      ? [
          {
            id: "list-result",
            label: resultState.title,
            onRemove: resetToDefaultResults
          }
        ]
      : [])
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f6eddc] text-[#1f2c34]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.7),transparent_28%),radial-gradient(circle_at_80%_10%,rgba(197,228,221,0.52),transparent_22%),linear-gradient(180deg,#f5efe1_0%,#efe7d7_45%,#e9dfcb_100%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_1px_1px,rgba(108,92,60,0.1)_1px,transparent_0)] [background-size:20px_20px]" />

      <TopNavigation
        onOpenSearch={() => setOverlay("search")}
        onOpenAi={() => setOverlay("ai")}
        onOpenCollections={() => setOverlay("collections")}
      />

      <main className="relative z-10 mx-auto max-w-[1540px] px-5 py-5 md:px-6 md:py-6">
        <div className="grid gap-5 xl:grid-cols-[300px_minmax(0,1fr)_360px]">
          <aside className="flex h-[calc(100vh-218px)] min-h-[620px] flex-col overflow-hidden rounded-[30px] border border-[#e4d4bb] bg-[rgba(255,251,243,0.94)] p-5 shadow-[0_24px_56px_rgba(106,88,58,0.1)]">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-[1.8rem] font-black tracking-[-0.05em] text-[#2a2f31]">筛选条件</h2>
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-[14px] border border-[#dcc9a7] bg-white px-3 py-2 text-sm font-semibold text-[#5a4b37] transition hover:border-[#bda37a]"
              >
                重置
              </button>
            </div>

            <div className="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
              <section className="rounded-[22px] border border-[#e4d5bf] bg-white p-4">
                <div className="text-[1.2rem] font-black tracking-[-0.04em] text-[#2d2c2b]">校区</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {campusZones.map((campus) => (
                    <button
                      key={campus.id}
                      type="button"
                      onClick={() => toggleCampus(campus.id)}
                      className={cx(
                        "rounded-[12px] border px-3 py-2 text-sm font-semibold transition",
                        filters.campuses.includes(campus.id)
                          ? "border-[#355d65] bg-[#edf5f3] text-[#355d65]"
                          : "border-[#dcc9a7] bg-[#fffaf0] text-[#5b4a36] hover:border-[#bda37a]"
                      )}
                    >
                      {campus.label}
                    </button>
                  ))}
                </div>
              </section>

              <section className="rounded-[22px] border border-[#e4d5bf] bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-[1.2rem] font-black tracking-[-0.04em] text-[#2d2c2b]">菜系</div>
                  <button
                    type="button"
                    onClick={() => setShowCuisineFilters((current) => !current)}
                    className="rounded-full border border-[#dcc9a7] bg-[#faf6ee] px-3 py-1.5 text-xs font-semibold text-[#5a4b37]"
                  >
                    {showCuisineFilters ? "收起" : "展开"}
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(showCuisineFilters ? cuisines.slice(0, 12) : cuisines.slice(0, 6)).map((cuisine) => (
                    <button
                      key={cuisine}
                      type="button"
                      onClick={() => toggleCuisine(cuisine)}
                      className={cx(
                        "rounded-[12px] border px-3 py-2 text-sm font-semibold transition",
                        filters.cuisines.includes(cuisine)
                          ? "border-[#355d65] bg-[#edf5f3] text-[#355d65]"
                          : "border-[#dcc9a7] bg-[#fffaf0] text-[#5b4a36] hover:border-[#bda37a]"
                      )}
                    >
                      {cuisine}
                    </button>
                  ))}
                </div>
              </section>

              <RangeField
                label="预算（元）"
                value={filters.budget}
                min={0}
                max={80}
                leftLabel="0元"
                rightLabel="80元+"
                valueLabel={filters.budget >= 80 ? "80元+" : `${filters.budget}元`}
                onChange={(budget) => updateFilters((current) => ({ ...current, budget }))}
              />

              <RangeField
                label="人数"
                value={filters.groupSize}
                min={1}
                max={8}
                leftLabel="1人"
                rightLabel="8人+"
                valueLabel={filters.groupSize >= 8 ? "8人+" : `${filters.groupSize}人`}
                onChange={(groupSize) => updateFilters((current) => ({ ...current, groupSize }))}
              />

              <RangeField
                label="用餐速度"
                value={filters.pace}
                min={0}
                max={100}
                leftLabel="快"
                rightLabel="慢"
                valueLabel={filters.pace <= 50 ? "偏快" : "偏慢"}
                onChange={(pace) => updateFilters((current) => ({ ...current, pace }))}
              />

              <RangeField
                label="氛围偏好"
                value={filters.vibe}
                min={0}
                max={100}
                leftLabel="安静"
                rightLabel="热闹"
                valueLabel={filters.vibe <= 50 ? "偏安静" : "偏热闹"}
                onChange={(vibe) => updateFilters((current) => ({ ...current, vibe }))}
              />
            </div>
          </aside>

          <section className="flex h-[calc(100vh-218px)] min-h-[620px] flex-col overflow-hidden rounded-[30px] border border-[#e4d4bb] bg-[rgba(255,251,243,0.96)] shadow-[0_24px_56px_rgba(106,88,58,0.1)]">
            <MapQuickBar
              currentTimeLabel={formatClock(now)}
              locationStatus={locationStatus}
              onlyOpen={mapQuickFilter === "open"}
              onOpenLazyPick={() => setOverlay("lazyPick")}
              onRequestLocation={requestLocation}
              onToggleOnlyOpen={() => setMapQuickFilter((current) => (current === "open" ? "all" : "open"))}
            />

            <div className="border-b border-[#ece0ca] px-5 py-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="text-base font-bold text-[#43382a]">当前已选标签：</div>
                {selectedTags.length > 0 ? (
                  selectedTags.map((tag) => (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={tag.onRemove}
                      className="inline-flex items-center gap-2 rounded-full border border-[#d9c7a5] bg-[#fff8ea] px-3 py-1.5 text-sm font-semibold text-[#544433] transition hover:border-[#bda37a]"
                    >
                      {tag.label}
                      <CloseIcon />
                    </button>
                  ))
                ) : (
                  <span className="rounded-full border border-dashed border-[#d9c7a5] px-3 py-1.5 text-sm text-[#88775e]">
                    暂无
                  </span>
                )}
              </div>
            </div>

            <div className="min-h-0 flex-1 px-5 pb-5 pt-4">
              <div className="relative h-full overflow-hidden rounded-[28px]">
                <IllustratedMap
                  campuses={campusZones}
                  restaurants={mapRestaurants}
                  selectedRestaurantId={selectedRestaurantId}
                  highlightedRestaurantIds={visibleHighlightedIds}
                  onSelectRestaurant={openRestaurant}
                  onSelectCampus={focusCampus}
                  userPosition={userMapPosition}
                  compact
                />
                <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-[rgba(255,248,234,0.94)] px-4 py-2 text-center text-sm font-semibold text-[#7b6b56] shadow-[0_10px_24px_rgba(109,89,58,0.08)]">
                  点击餐厅图片查看餐厅详情
                </div>
              </div>
            </div>
          </section>

          <HomeMealBuddyPanel preferredRestaurantId={selectedRestaurantId} />
        </div>
      </main>

      <AnimatePresence>
        {overlay !== "none" ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-[rgba(37,47,44,0.22)] px-3 py-3 backdrop-blur-sm md:px-6 md:py-6"
          >
            <div className="flex h-full items-start justify-center overflow-y-auto">
              {overlay === "search" ? (
                <SearchPanel
                  query={searchQuery}
                  results={searchResults}
                  favorites={favorites}
                  onChangeQuery={setSearchQuery}
                  onApply={applySearchResults}
                  onOpenRestaurant={openRestaurant}
                  onToggleFavorite={toggleFavorite}
                  onBack={() => setOverlay("none")}
                  onClose={() => setOverlay("none")}
                />
              ) : null}

              {overlay === "ai" ? (
                <AiPanel
                  prompt={aiPrompt}
                  result={aiResult}
                  favorites={favorites}
                  onChangePrompt={setAiPrompt}
                  onAnalyze={analyzePrompt}
                  onApply={() => setOverlay("none")}
                  onOpenRestaurant={openRestaurant}
                  onToggleFavorite={toggleFavorite}
                  onBack={() => setOverlay("none")}
                  onClose={() => setOverlay("none")}
                />
              ) : null}

              {overlay === "filter" ? (
                <FilterPanel
                  filters={filters}
                  summary={summarizeFilters(filters)}
                  results={filteredRestaurants}
                  miniMapHighlightIds={filteredRestaurants.slice(0, 8).map((restaurant) => restaurant.id)}
                  favorites={favorites}
                  onChangeFilters={setFilters}
                  onResetFilters={resetFilters}
                  onApply={applyFilterResults}
                  onOpenRestaurant={openRestaurant}
                  onToggleFavorite={toggleFavorite}
                  onBack={() => setOverlay("none")}
                  onClose={() => setOverlay("none")}
                />
              ) : null}

              {overlay === "collections" ? (
                <CollectionsPanel
                  lists={lists}
                  favorites={favorites}
                  recentIds={recentIds}
                  activeListId={activeListId}
                  newListName={newListName}
                  onChangeActiveList={setActiveListId}
                  onChangeNewListName={setNewListName}
                  onCreateList={createList}
                  onLocateRestaurant={locateRestaurantFromCollection}
                  onBack={() => setOverlay("none")}
                  onClose={() => setOverlay("none")}
                />
              ) : null}

              {overlay === "lazyPick" ? (
                <LazyPickPopup
                  recommendation={lazyPickRecommendation}
                  isFavorite={favorites.includes(lazyPickRecommendation.restaurant.id)}
                  onReroll={() => setLazyPickSeed((current) => current + 1)}
                  onToggleFavorite={() => toggleFavorite(lazyPickRecommendation.restaurant.id)}
                  onOpenRestaurant={(restaurantId) => {
                    openRestaurant(restaurantId);
                    setOverlay("none");
                  }}
                  onBack={() => setOverlay("none")}
                  onClose={() => setOverlay("none")}
                />
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {selectedRestaurant ? (
          <RestaurantDrawer
            restaurant={selectedRestaurant}
            isFavorite={favorites.includes(selectedRestaurant.id)}
            lists={lists}
            onClose={() => setSelectedRestaurantId(null)}
            onToggleFavorite={() => toggleFavorite(selectedRestaurant.id)}
            onAddToList={addRestaurantToList}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
