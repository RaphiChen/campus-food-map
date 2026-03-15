"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  getBusyMeta,
  getCurrentTimeSlot,
} from "@/lib/campusFoodMapData";
import { buildLazyPickRecommendation } from "@/lib/campusFoodMapSocial";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function LazyPickPage() {
  const [now, setNow] = useState(() => new Date());
  const [rerollSeed, setRerollSeed] = useState(0);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const recommendation = useMemo(
    () =>
      buildLazyPickRecommendation({
        campus: "A大学",
        budgetMode: "适中",
        mood: "轻松吃点",
        now,
        rerollSeed
      }),
    [now, rerollSeed]
  );

  const currentTimeSlot = getCurrentTimeSlot(now);
  const busyMeta = getBusyMeta(recommendation.restaurant.busyLevelByTime[currentTimeSlot]);
  const isFavorite = favorites.includes(recommendation.restaurant.id);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f6eddc] text-[#1f2c34]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.7),transparent_28%),radial-gradient(circle_at_80%_10%,rgba(197,228,221,0.52),transparent_22%),linear-gradient(180deg,#f5efe1_0%,#efe7d7_45%,#e9dfcb_100%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_1px_1px,rgba(108,92,60,0.1)_1px,transparent_0)] [background-size:20px_20px]" />

      <main className="relative z-10 mx-auto max-w-[1540px] px-5 py-6 md:px-6">
        <header className="rounded-[30px] border border-[#e4d4bb] bg-[rgba(255,251,243,0.96)] p-6 shadow-[0_24px_56px_rgba(106,88,58,0.1)]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <Link
                href="/"
                className="inline-flex h-11 items-center rounded-full border border-[#d9c7a6] bg-white px-5 text-sm font-semibold text-[#4c3f2e] shadow-[0_10px_24px_rgba(106,88,58,0.08)]"
              >
                返回首页
              </Link>

              <div>
                <div className="text-[0.78rem] font-semibold uppercase tracking-[0.24em] text-[#9c7f4e]">Quick Decide</div>
                <h1 className="mt-2 text-[2.5rem] font-black tracking-[-0.06em] text-[#243239]">懒得选</h1>
                <p className="mt-2 text-base font-medium text-[#655946]">不想纠结？我直接帮你定一家。</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setRerollSeed((current) => current + 1)}
              className="rounded-full border border-[#d4b180] bg-[#fff6e4] px-5 py-3 text-sm font-bold text-[#724b1f] shadow-[0_10px_24px_rgba(145,97,33,0.12)]"
            >
              重新帮我选一家
            </button>
          </div>
        </header>

        <div className="mt-5">
          <section className="rounded-[30px] border border-[#e4d4bb] bg-[rgba(255,251,243,0.96)] p-6 shadow-[0_24px_56px_rgba(106,88,58,0.1)]">
            <div className="overflow-hidden rounded-[30px] border border-[#e7dac1] bg-white shadow-[0_24px_50px_rgba(109,89,58,0.08)]">
              <div
                className="h-[210px] w-full"
                style={{
                  background: recommendation.restaurant.image
                }}
              />

              <div className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="inline-flex rounded-full bg-[#fff0dd] px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-[#9c6a2c]">
                      直接去这家
                    </div>
                    <h2 className="mt-3 text-[2.2rem] font-black tracking-[-0.06em] text-[#253138]">
                      {recommendation.restaurant.name}
                    </h2>
                    <p className="mt-2 text-base font-medium text-[#665b48]">
                      {recommendation.headline} {recommendation.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setFavorites((current) =>
                        current.includes(recommendation.restaurant.id)
                          ? current.filter((id) => id !== recommendation.restaurant.id)
                          : [recommendation.restaurant.id, ...current]
                      )
                    }
                    className={cx(
                      "rounded-full border px-4 py-2 text-sm font-bold transition",
                      isFavorite
                        ? "border-[#d88672] bg-[#fff0ea] text-[#b06052]"
                        : "border-[#dcc9a7] bg-white text-[#5a4b37]"
                    )}
                  >
                    {isFavorite ? "已收藏" : "收藏"}
                  </button>
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-5">
                  <div className="rounded-[22px] bg-[#faf2e3] px-4 py-3">
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9a8360]">菜系</div>
                    <div className="mt-2 font-semibold text-[#413524]">{recommendation.restaurant.cuisine}</div>
                  </div>
                  <div className="rounded-[22px] bg-[#faf2e3] px-4 py-3">
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9a8360]">人均</div>
                    <div className="mt-2 font-semibold text-[#413524]">¥{recommendation.restaurant.averagePrice}</div>
                  </div>
                  <div className="rounded-[22px] bg-[#faf2e3] px-4 py-3">
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9a8360]">步行</div>
                    <div className="mt-2 font-semibold text-[#413524]">{recommendation.restaurant.walkingTime} 分钟</div>
                  </div>
                  <div className="rounded-[22px] bg-[#faf2e3] px-4 py-3">
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9a8360]">繁忙</div>
                    <div className="mt-2 font-semibold" style={{ color: busyMeta.color }}>
                      {busyMeta.label}
                    </div>
                  </div>
                  <div className="rounded-[22px] bg-[#faf2e3] px-4 py-3">
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9a8360]">状态</div>
                    <div className="mt-2 font-semibold text-[#355d65]">营业中</div>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="text-base font-bold text-[#403424]">为什么推荐它</div>
                    <div className="text-sm font-semibold text-[#9c7f4e]">基于AI大数据实时分析</div>
                  </div>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    {recommendation.reasons.map((reason) => (
                      <div key={reason} className="rounded-[24px] border border-[#e7dac1] bg-[#f9f5ee] px-4 py-4 text-sm leading-6 text-[#5f5341]">
                        {reason}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href={`/?focus=${recommendation.restaurant.id}`}
                    className="rounded-full border border-[#355d65] bg-[#355d65] px-5 py-3 text-sm font-bold text-white"
                  >
                    去地图中查看位置
                  </Link>
                  <Link
                    href={`/?focus=${recommendation.restaurant.id}`}
                    className="rounded-full border border-[#dcc9a7] bg-white px-5 py-3 text-sm font-bold text-[#5a4b37]"
                  >
                    查看餐厅详情
                  </Link>
                  <button
                    type="button"
                    onClick={() => setRerollSeed((current) => current + 1)}
                    className="rounded-full border border-[#dcc9a7] bg-white px-5 py-3 text-sm font-bold text-[#5a4b37]"
                  >
                    重新帮我选一家
                  </button>
                  <Link
                    href={`/meal-buddy?restaurant=${recommendation.restaurant.id}`}
                    className="rounded-full border border-[#d88672] bg-[#fff0ea] px-5 py-3 text-sm font-bold text-[#b06052]"
                  >
                    发起找个饭搭子一起去
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
