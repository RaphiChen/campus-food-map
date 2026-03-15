"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CampusId, restaurants, timeSlots } from "@/lib/campusFoodMapData";
import {
  BuddyMealRequest,
  BuddyStatus,
  MealBuddyFilters,
  MealBuddyProfile,
  VisibilityMode,
  buddyQuickMessages,
  defaultBuddyFilters,
  defaultBuddyRequest,
  getMealBuddyMatches,
  mealBuddyProfiles
} from "@/lib/campusFoodMapSocial";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

type InviteMealSlot = "breakfast" | "lunch" | "dinner" | "lateNight";
type InviteStatus = "pending" | "accepted" | "declined";

interface MealInviteDraft {
  timeSlot: InviteMealSlot;
  restaurantId: string;
  note: string;
}

interface MealInvite {
  id: string;
  buddyId: string;
  timeSlot: InviteMealSlot;
  restaurantId: string | null;
  note: string;
  status: InviteStatus;
}

const inviteTimeSlots = timeSlots.filter((slot) =>
  ["breakfast", "lunch", "dinner", "lateNight"].includes(slot.id)
) as Array<{ id: InviteMealSlot; label: string; window: string }>;

function AvatarBadge({ profile }: { profile: MealBuddyProfile }) {
  return (
    <div className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-[linear-gradient(135deg,#ffd59c_0%,#eea76c_100%)] text-xl font-black text-[#5b3d1c] shadow-[0_12px_24px_rgba(145,97,33,0.18)]">
      {profile.avatar}
    </div>
  );
}

function timeSlotLabel(id: string) {
  return timeSlots.find((slot) => slot.id === id)?.label ?? id;
}

function formatBudget(range: [number, number]) {
  return `¥${range[0]}-${range[1]}`;
}

function getRestaurantName(restaurantId: string | null) {
  if (!restaurantId) {
    return "未指定餐厅";
  }

  return restaurants.find((restaurant) => restaurant.id === restaurantId)?.name ?? "未指定餐厅";
}

function InviteComposer({
  buddy,
  draft,
  preferredRestaurantId,
  onChange,
  onSend,
  onCancel
}: {
  buddy: MealBuddyProfile;
  draft: MealInviteDraft;
  preferredRestaurantId?: string | null;
  onChange: (nextDraft: MealInviteDraft) => void;
  onSend: () => void;
  onCancel: () => void;
}) {
  const restaurantOptions = restaurants.filter((restaurant) => restaurant.campus === buddy.campus).slice(0, 10);

  return (
    <div className="mt-4 rounded-[24px] border border-[#e6d6bb] bg-[#faf6ee] p-4">
      <div className="text-sm font-bold text-[#403424]">发起一起吃</div>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <label className="space-y-2 text-sm font-semibold text-[#4f4331]">
          吃哪一顿
          <select
            value={draft.timeSlot}
            onChange={(event) => onChange({ ...draft, timeSlot: event.target.value as InviteMealSlot })}
            className="w-full rounded-[16px] border border-[#dcc9a7] bg-white px-4 py-3 text-sm font-medium text-[#544433]"
          >
            {inviteTimeSlots.map((slot) => (
              <option key={slot.id} value={slot.id}>
                {slot.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2 text-sm font-semibold text-[#4f4331] md:col-span-2">
          想吃的餐厅
          <select
            value={draft.restaurantId}
            onChange={(event) => onChange({ ...draft, restaurantId: event.target.value })}
            className="w-full rounded-[16px] border border-[#dcc9a7] bg-white px-4 py-3 text-sm font-medium text-[#544433]"
          >
            <option value="">暂时不指定</option>
            {preferredRestaurantId ? (
              <option value={preferredRestaurantId}>{getRestaurantName(preferredRestaurantId)}（当前带入）</option>
            ) : null}
            {restaurantOptions
              .filter((restaurant) => restaurant.id !== preferredRestaurantId)
              .map((restaurant) => (
                <option key={restaurant.id} value={restaurant.id}>
                  {restaurant.name}
                </option>
              ))}
          </select>
        </label>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {buddyQuickMessages.map((message) => (
          <button
            key={message}
            type="button"
            onClick={() => onChange({ ...draft, note: message })}
            className="rounded-full border border-[#dcc9a7] bg-white px-3 py-2 text-xs font-semibold text-[#5a4b37]"
          >
            {message}
          </button>
        ))}
      </div>

      <label className="mt-3 block space-y-2 text-sm font-semibold text-[#4f4331]">
        留一句话
        <input
          value={draft.note}
          onChange={(event) => onChange({ ...draft, note: event.target.value })}
          placeholder={`例如：${buddy.nickname}，这顿一起解决掉？`}
          className="w-full rounded-[16px] border border-[#dcc9a7] bg-white px-4 py-3 text-sm font-medium text-[#544433] placeholder:text-[#9f9279]"
        />
      </label>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onSend}
          className="rounded-full border border-[#355d65] bg-[#355d65] px-4 py-2 text-sm font-bold text-white"
        >
          发起邀请
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-[#dcc9a7] bg-white px-4 py-2 text-sm font-bold text-[#5a4b37]"
        >
          取消
        </button>
      </div>
    </div>
  );
}

export function MealBuddyPage({ preferredRestaurantId = null }: { preferredRestaurantId?: string | null }) {
  const preferredRestaurant = restaurants.find((restaurant) => restaurant.id === preferredRestaurantId) ?? null;
  const [activeTab, setActiveTab] = useState<"mine" | "discover">(preferredRestaurant ? "discover" : "mine");
  const [visibilityMode, setVisibilityMode] = useState<VisibilityMode>("同校可见");
  const [selfStatus, setSelfStatus] = useState<BuddyStatus>("可约");
  const [boundBuddyIds, setBoundBuddyIds] = useState<string[]>(
    mealBuddyProfiles.filter((profile) => profile.isBound).map((profile) => profile.id)
  );
  const [inviteComposerBuddyId, setInviteComposerBuddyId] = useState<string | null>(null);
  const [inviteDraft, setInviteDraft] = useState<MealInviteDraft>({
    timeSlot: "dinner",
    restaurantId: preferredRestaurantId ?? "",
    note: ""
  });
  const [outgoingInvites, setOutgoingInvites] = useState<MealInvite[]>([]);
  const [inboxInvites, setInboxInvites] = useState<MealInvite[]>([
    {
      id: "inbox-anan-dinner",
      buddyId: "buddy-anan",
      timeSlot: "dinner",
      restaurantId: "window-rice-soup",
      note: "今晚下课后一起去吃点热乎的？",
      status: "pending"
    },
    {
      id: "inbox-yueyue-lunch",
      buddyId: "buddy-yueyue",
      timeSlot: "lunch",
      restaurantId: null,
      note: "中午我在 B大学 这边，可不可以一起吃个快饭？",
      status: "pending"
    }
  ]);
  const [filters, setFilters] = useState<MealBuddyFilters>(defaultBuddyFilters);
  const [request, setRequest] = useState<BuddyMealRequest>(() =>
    preferredRestaurant
      ? {
          timeSlot: "dinner",
          campus: preferredRestaurant.campus,
          budgetRange: [Math.max(15, preferredRestaurant.averagePrice - 8), preferredRestaurant.averagePrice + 10],
          wantedCuisine: preferredRestaurant.cuisine,
          scene: `一起去 ${preferredRestaurant.name}`,
          note: ""
        }
      : defaultBuddyRequest
  );
  const [requestPublished, setRequestPublished] = useState(Boolean(preferredRestaurant));

  const boundBuddies = mealBuddyProfiles.filter((profile) => boundBuddyIds.includes(profile.id));
  const discoverMatches = useMemo(
    () => getMealBuddyMatches(filters, requestPublished ? request : null, boundBuddyIds),
    [boundBuddyIds, filters, request, requestPublished]
  );

  const outgoingInviteMap = useMemo(
    () => new Map(outgoingInvites.map((invite) => [invite.buddyId, invite])),
    [outgoingInvites]
  );

  function openInviteComposer(buddyId: string) {
    setInviteComposerBuddyId(buddyId);
    setInviteDraft({
      timeSlot: "dinner",
      restaurantId: preferredRestaurantId ?? "",
      note: ""
    });
  }

  function sendInvite(buddyId: string) {
    setOutgoingInvites((current) => [
      ...current.filter((invite) => invite.buddyId !== buddyId),
      {
        id: `outgoing-${buddyId}`,
        buddyId,
        timeSlot: inviteDraft.timeSlot,
        restaurantId: inviteDraft.restaurantId || null,
        note: inviteDraft.note || "今晚一起吃吗？",
        status: "pending"
      }
    ]);
    setInviteComposerBuddyId(null);
  }

  function retractInvite(buddyId: string) {
    setOutgoingInvites((current) => current.filter((invite) => invite.buddyId !== buddyId));

    if (inviteComposerBuddyId === buddyId) {
      setInviteComposerBuddyId(null);
    }
  }

  function addBuddy(buddyId: string) {
    setBoundBuddyIds((current) => (current.includes(buddyId) ? current : [buddyId, ...current]));
    setActiveTab("mine");
  }

  function removeBuddy(buddyId: string) {
    setBoundBuddyIds((current) => current.filter((id) => id !== buddyId));
    retractInvite(buddyId);
  }

  function updateInboxInvite(inviteId: string, status: InviteStatus) {
    setInboxInvites((current) =>
      current.map((invite) => (invite.id === inviteId ? { ...invite, status } : invite))
    );
  }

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
                <div className="text-[0.78rem] font-semibold uppercase tracking-[0.24em] text-[#9c7f4e]">Meal Buddy</div>
                <h1 className="mt-2 text-[2.5rem] font-black tracking-[-0.06em] text-[#243239]">寻找饭搭子</h1>
                <p className="mt-2 text-base font-medium text-[#655946]">一起解决吃什么，也一起解决和谁吃。</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {(["仅熟人可见", "同校可见", "可公开匹配"] as VisibilityMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setVisibilityMode(mode)}
                  className={cx(
                    "rounded-full border px-4 py-2 text-sm font-semibold transition",
                    visibilityMode === mode
                      ? "border-[#355d65] bg-[#edf5f3] text-[#355d65]"
                      : "border-[#dcc9a7] bg-white text-[#5a4b37]"
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setActiveTab("mine")}
              className={cx(
                "rounded-full px-5 py-3 text-sm font-bold transition",
                activeTab === "mine" ? "bg-[#355d65] text-white" : "border border-[#dcc9a7] bg-white text-[#5a4b37]"
              )}
            >
              我的饭搭子
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("discover")}
              className={cx(
                "rounded-full px-5 py-3 text-sm font-bold transition",
                activeTab === "discover" ? "bg-[#355d65] text-white" : "border border-[#dcc9a7] bg-white text-[#5a4b37]"
              )}
            >
              找饭搭子
            </button>
          </div>
        </header>

        <div className="mt-5 space-y-5">
          <section className="space-y-5">
            {activeTab === "mine" ? (
              <>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-[24px] border border-[#e4d4bb] bg-[rgba(255,251,243,0.96)] p-5 shadow-[0_18px_40px_rgba(106,88,58,0.08)]">
                    <div className="text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-[#9c7f4e]">已绑定</div>
                    <div className="mt-2 text-[2rem] font-black text-[#243239]">{boundBuddies.length}</div>
                  </div>
                  <div className="rounded-[24px] border border-[#e4d4bb] bg-[rgba(255,251,243,0.96)] p-5 shadow-[0_18px_40px_rgba(106,88,58,0.08)]">
                    <div className="text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-[#9c7f4e]">当前可约</div>
                    <div className="mt-2 text-[2rem] font-black text-[#243239]">
                      {boundBuddies.filter((buddy) => buddy.status === "可约").length}
                    </div>
                  </div>
                  <div className="rounded-[24px] border border-[#e4d4bb] bg-[rgba(255,251,243,0.96)] p-5 shadow-[0_18px_40px_rgba(106,88,58,0.08)]">
                    <div className="text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-[#9c7f4e]">你当前状态</div>
                    <div className="mt-2 text-lg font-bold text-[#243239]">{selfStatus}</div>
                  </div>
                </div>

                <div className="rounded-[28px] border border-[#e4d4bb] bg-[rgba(255,251,243,0.96)] p-5 shadow-[0_18px_40px_rgba(106,88,58,0.08)]">
                  <div className="text-sm font-bold text-[#403424]">更新我的状态</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(["可约", "忙碌"] as BuddyStatus[]).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setSelfStatus(status)}
                        className={cx(
                          "rounded-full border px-4 py-2 text-sm font-semibold transition",
                          selfStatus === status
                            ? "border-[#355d65] bg-[#edf5f3] text-[#355d65]"
                            : "border-[#dcc9a7] bg-white text-[#5a4b37]"
                        )}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-[28px] border border-[#e4d4bb] bg-[rgba(255,251,243,0.96)] p-5 shadow-[0_18px_40px_rgba(106,88,58,0.08)]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-[0.78rem] font-semibold uppercase tracking-[0.24em] text-[#9c7f4e]">Inbox</div>
                      <div className="mt-1 text-[1.35rem] font-black tracking-[-0.04em] text-[#243239]">收件箱</div>
                    </div>
                    <div className="rounded-full bg-[#faf2e3] px-3 py-1 text-sm font-semibold text-[#6d604b]">
                      {inboxInvites.filter((invite) => invite.status === "pending").length} 条待处理
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    {inboxInvites.map((invite) => {
                      const buddy = mealBuddyProfiles.find((profile) => profile.id === invite.buddyId);

                      if (!buddy) {
                        return null;
                      }

                      return (
                        <div key={invite.id} className="rounded-[22px] border border-[#eadcc4] bg-[#faf6ee] p-4">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="text-sm font-bold text-[#403424]">
                                {buddy.nickname} 邀你一起吃 {timeSlotLabel(invite.timeSlot)}
                              </div>
                              <div className="mt-1 text-sm text-[#665946]">
                                {getRestaurantName(invite.restaurantId)} · {invite.note}
                              </div>
                            </div>
                            <span
                              className={cx(
                                "rounded-full px-3 py-1 text-xs font-semibold",
                                invite.status === "pending"
                                  ? "bg-[#edf5f3] text-[#355d65]"
                                  : invite.status === "accepted"
                                    ? "bg-[#fff0e5] text-[#aa6231]"
                                    : "bg-[#f5eceb] text-[#a66151]"
                              )}
                            >
                              {invite.status === "pending"
                                ? "待处理"
                                : invite.status === "accepted"
                                  ? "已接受"
                                  : "暂时不了"}
                            </span>
                          </div>

                          {invite.status === "pending" ? (
                            <div className="mt-3 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => updateInboxInvite(invite.id, "accepted")}
                                className="rounded-full border border-[#355d65] bg-[#355d65] px-4 py-2 text-sm font-bold text-white"
                              >
                                接受
                              </button>
                              <button
                                type="button"
                                onClick={() => updateInboxInvite(invite.id, "declined")}
                                className="rounded-full border border-[#dcc9a7] bg-white px-4 py-2 text-sm font-bold text-[#5a4b37]"
                              >
                                暂时不了
                              </button>
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  {boundBuddies.map((buddy) => {
                    const outgoingInvite = outgoingInviteMap.get(buddy.id);

                    return (
                      <article
                        key={buddy.id}
                        className="rounded-[28px] border border-[#e4d4bb] bg-[rgba(255,251,243,0.96)] p-5 shadow-[0_18px_40px_rgba(106,88,58,0.08)]"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="flex items-start gap-4">
                            <AvatarBadge profile={buddy} />
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-[1.5rem] font-black tracking-[-0.04em] text-[#243239]">{buddy.nickname}</h2>
                                <span className="rounded-full bg-[#faf2e3] px-3 py-1 text-xs font-semibold text-[#7b6d57]">
                                  {buddy.status}
                                </span>
                              </div>
                              <div className="mt-2 flex flex-wrap gap-2">
                                <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[#544433]">
                                  {buddy.campus}
                                </span>
                                <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[#544433]">
                                  {buddy.availableTimeSlots.map((slot) => timeSlotLabel(slot)).join(" / ")}
                                </span>
                                <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[#544433]">
                                  {formatBudget(buddy.budgetRange)}
                                </span>
                                <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[#544433]">
                                  {buddy.socialPreference}
                                </span>
                              </div>
                              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#655946]">{buddy.compatibilityReason}</p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {outgoingInvite ? (
                              <button
                                type="button"
                                onClick={() => retractInvite(buddy.id)}
                                className="rounded-full border border-[#d88672] bg-[#fff0ea] px-4 py-2 text-sm font-bold text-[#b06052]"
                              >
                                撤回邀请
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => openInviteComposer(buddy.id)}
                                className="rounded-full border border-[#355d65] bg-[#355d65] px-4 py-2 text-sm font-bold text-white"
                              >
                                一起吃
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => removeBuddy(buddy.id)}
                              className="rounded-full border border-[#e4c4bc] bg-[#fff4f0] px-4 py-2 text-sm font-bold text-[#af6656]"
                            >
                              解除绑定
                            </button>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {buddy.buddyTags.map((tag) => (
                            <span key={tag} className="rounded-full bg-[#faf2e3] px-3 py-1 text-xs font-semibold text-[#6d604b]">
                              {tag}
                            </span>
                          ))}
                        </div>

                        {inviteComposerBuddyId === buddy.id ? (
                          <InviteComposer
                            buddy={buddy}
                            draft={inviteDraft}
                            preferredRestaurantId={preferredRestaurantId}
                            onChange={setInviteDraft}
                            onSend={() => sendInvite(buddy.id)}
                            onCancel={() => setInviteComposerBuddyId(null)}
                          />
                        ) : null}

                        {outgoingInvite ? (
                          <div className="mt-4 rounded-[22px] bg-[#edf5f3] px-4 py-3 text-sm font-semibold text-[#355d65]">
                            已邀请 {buddy.nickname}：{timeSlotLabel(outgoingInvite.timeSlot)} · {getRestaurantName(outgoingInvite.restaurantId)} ·
                            {outgoingInvite.note}
                          </div>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <div className="rounded-[28px] border border-[#e4d4bb] bg-[rgba(255,251,243,0.96)] p-5 shadow-[0_18px_40px_rgba(106,88,58,0.08)]">
                  <div className="text-[0.78rem] font-semibold uppercase tracking-[0.24em] text-[#9c7f4e]">轻量约饭需求</div>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    <label className="space-y-2 text-sm font-semibold text-[#4f4331]">
                      时间
                      <select
                        value={request.timeSlot}
                        onChange={(event) =>
                          setRequest((current) => ({ ...current, timeSlot: event.target.value as BuddyMealRequest["timeSlot"] }))
                        }
                        className="w-full rounded-[16px] border border-[#dcc9a7] bg-white px-4 py-3 text-sm font-medium text-[#544433]"
                      >
                        {timeSlots.map((slot) => (
                          <option key={slot.id} value={slot.id}>
                            {slot.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-2 text-sm font-semibold text-[#4f4331]">
                      校区
                      <select
                        value={request.campus}
                        onChange={(event) => setRequest((current) => ({ ...current, campus: event.target.value as CampusId }))}
                        className="w-full rounded-[16px] border border-[#dcc9a7] bg-white px-4 py-3 text-sm font-medium text-[#544433]"
                      >
                        {(["A大学", "B大学", "C大学", "D大学", "E大学"] as CampusId[]).map((campus) => (
                          <option key={campus} value={campus}>
                            {campus}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-2 text-sm font-semibold text-[#4f4331]">
                      预算
                      <input
                        value={`${request.budgetRange[0]}-${request.budgetRange[1]}`}
                        onChange={(event) => {
                          const [min, max] = event.target.value.split("-").map((value) => Number(value.trim()));

                          if (Number.isFinite(min) && Number.isFinite(max)) {
                            setRequest((current) => ({ ...current, budgetRange: [min, max] }));
                          }
                        }}
                        className="w-full rounded-[16px] border border-[#dcc9a7] bg-white px-4 py-3 text-sm font-medium text-[#544433]"
                      />
                    </label>

                    <label className="space-y-2 text-sm font-semibold text-[#4f4331]">
                      想吃类型
                      <input
                        value={request.wantedCuisine}
                        onChange={(event) => setRequest((current) => ({ ...current, wantedCuisine: event.target.value }))}
                        className="w-full rounded-[16px] border border-[#dcc9a7] bg-white px-4 py-3 text-sm font-medium text-[#544433]"
                      />
                    </label>

                    <label className="space-y-2 text-sm font-semibold text-[#4f4331] md:col-span-2">
                      场景
                      <input
                        value={request.scene}
                        onChange={(event) => setRequest((current) => ({ ...current, scene: event.target.value }))}
                        className="w-full rounded-[16px] border border-[#dcc9a7] bg-white px-4 py-3 text-sm font-medium text-[#544433]"
                      />
                    </label>

                    <label className="space-y-2 text-sm font-semibold text-[#4f4331] md:col-span-2">
                      备注
                      <textarea
                        value={request.note}
                        onChange={(event) => setRequest((current) => ({ ...current, note: event.target.value }))}
                        rows={3}
                        className="w-full rounded-[16px] border border-[#dcc9a7] bg-white px-4 py-3 text-sm font-medium text-[#544433]"
                        placeholder="例如：今晚 6:30，A大学附近，想吃热乎的。"
                      />
                    </label>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setRequestPublished(true)}
                      className="rounded-full border border-[#355d65] bg-[#355d65] px-5 py-3 text-sm font-bold text-white"
                    >
                      发布约饭需求
                    </button>

                    {preferredRestaurant ? (
                      <div className="rounded-full border border-[#e2c89d] bg-[#fff6e4] px-4 py-3 text-sm font-semibold text-[#7b5520]">
                        已带入目标餐厅：{preferredRestaurant.name}
                      </div>
                    ) : null}
                  </div>

                  {requestPublished ? (
                    <div className="mt-4 rounded-[24px] bg-[#faf2e3] px-4 py-4 text-sm leading-6 text-[#5f5341]">
                      你的约饭需求：{timeSlotLabel(request.timeSlot)} · {request.campus} · 预算 {formatBudget(request.budgetRange)} ·
                      {request.wantedCuisine} · {request.scene}
                      {request.note ? ` · ${request.note}` : ""}
                    </div>
                  ) : null}
                </div>

                <div className="rounded-[28px] border border-[#e4d4bb] bg-[rgba(255,251,243,0.96)] p-5 shadow-[0_18px_40px_rgba(106,88,58,0.08)]">
                  <div className="grid gap-3 md:grid-cols-5">
                    <select
                      value={filters.campus}
                      onChange={(event) =>
                        setFilters((current) => ({ ...current, campus: event.target.value as MealBuddyFilters["campus"] }))
                      }
                      className="rounded-[16px] border border-[#dcc9a7] bg-white px-4 py-3 text-sm font-semibold text-[#544433]"
                    >
                      <option value="全部">全部校区</option>
                      {(["A大学", "B大学", "C大学", "D大学", "E大学"] as CampusId[]).map((campus) => (
                        <option key={campus} value={campus}>
                          {campus}
                        </option>
                      ))}
                    </select>

                    <select
                      value={filters.timeSlot}
                      onChange={(event) =>
                        setFilters((current) => ({ ...current, timeSlot: event.target.value as MealBuddyFilters["timeSlot"] }))
                      }
                      className="rounded-[16px] border border-[#dcc9a7] bg-white px-4 py-3 text-sm font-semibold text-[#544433]"
                    >
                      <option value="全部">全部时间</option>
                      {timeSlots.map((slot) => (
                        <option key={slot.id} value={slot.id}>
                          {slot.label}
                        </option>
                      ))}
                    </select>

                    <select
                      value={filters.budget}
                      onChange={(event) =>
                        setFilters((current) => ({ ...current, budget: event.target.value as MealBuddyFilters["budget"] }))
                      }
                      className="rounded-[16px] border border-[#dcc9a7] bg-white px-4 py-3 text-sm font-semibold text-[#544433]"
                    >
                      <option value="全部">全部预算</option>
                      <option value="20以下">20 以下</option>
                      <option value="20-40">20-40</option>
                      <option value="40+">40+</option>
                    </select>

                    <input
                      value={filters.scene}
                      onChange={(event) => setFilters((current) => ({ ...current, scene: event.target.value }))}
                      placeholder="场景"
                      className="rounded-[16px] border border-[#dcc9a7] bg-white px-4 py-3 text-sm font-semibold text-[#544433] placeholder:text-[#9f9279]"
                    />

                    <select
                      value={filters.socialPreference}
                      onChange={(event) =>
                        setFilters((current) => ({
                          ...current,
                          socialPreference: event.target.value as MealBuddyFilters["socialPreference"]
                        }))
                      }
                      className="rounded-[16px] border border-[#dcc9a7] bg-white px-4 py-3 text-sm font-semibold text-[#544433]"
                    >
                      <option value="全部">全部社交强度</option>
                      <option value="只吃饭">只吃饭</option>
                      <option value="愿意聊聊">愿意聊聊</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  {discoverMatches.map((match) => {
                    const outgoingInvite = outgoingInviteMap.get(match.buddy.id);

                    return (
                      <article
                        key={match.buddy.id}
                        className="rounded-[28px] border border-[#e4d4bb] bg-[rgba(255,251,243,0.96)] p-5 shadow-[0_18px_40px_rgba(106,88,58,0.08)]"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="flex items-start gap-4">
                            <AvatarBadge profile={match.buddy} />
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-[1.45rem] font-black tracking-[-0.04em] text-[#243239]">
                                  {match.buddy.nickname}
                                </h2>
                                <span className="rounded-full bg-[#edf5f3] px-3 py-1 text-xs font-semibold text-[#355d65]">
                                  匹配度 {Math.min(99, Math.max(71, Math.round(match.score)))}%
                                </span>
                              </div>
                              <div className="mt-2 flex flex-wrap gap-2">
                                <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[#544433]">
                                  {match.buddy.campus}
                                </span>
                                <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[#544433]">
                                  {match.buddy.availableTimeSlots.map((slot) => timeSlotLabel(slot)).join(" / ")}
                                </span>
                                <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[#544433]">
                                  {formatBudget(match.buddy.budgetRange)}
                                </span>
                                <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[#544433]">
                                  {match.buddy.socialPreference}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {outgoingInvite ? (
                              <button
                                type="button"
                                onClick={() => retractInvite(match.buddy.id)}
                                className="rounded-full border border-[#d88672] bg-[#fff0ea] px-4 py-2 text-sm font-bold text-[#b06052]"
                              >
                                撤回邀请
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => openInviteComposer(match.buddy.id)}
                                className="rounded-full border border-[#355d65] bg-[#355d65] px-4 py-2 text-sm font-bold text-white"
                              >
                                发送约饭邀请
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => addBuddy(match.buddy.id)}
                              className="rounded-full border border-[#dcc9a7] bg-white px-4 py-2 text-sm font-bold text-[#5a4b37]"
                            >
                              加为饭搭子
                            </button>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {match.buddy.buddyTags.map((tag) => (
                            <span key={tag} className="rounded-full bg-[#faf2e3] px-3 py-1 text-xs font-semibold text-[#6d604b]">
                              {tag}
                            </span>
                          ))}
                        </div>

                        <div className="mt-4 grid gap-3 md:grid-cols-3">
                          {match.reasons.map((reason) => (
                            <div key={reason} className="rounded-[20px] bg-[#faf6ee] px-4 py-3 text-sm font-semibold text-[#5f5341]">
                              {reason}
                            </div>
                          ))}
                        </div>

                        {inviteComposerBuddyId === match.buddy.id ? (
                          <InviteComposer
                            buddy={match.buddy}
                            draft={inviteDraft}
                            preferredRestaurantId={preferredRestaurantId}
                            onChange={setInviteDraft}
                            onSend={() => sendInvite(match.buddy.id)}
                            onCancel={() => setInviteComposerBuddyId(null)}
                          />
                        ) : null}

                        {outgoingInvite ? (
                          <div className="mt-4 rounded-[22px] bg-[#edf5f3] px-4 py-3 text-sm font-semibold text-[#355d65]">
                            已发送邀请：{timeSlotLabel(outgoingInvite.timeSlot)} · {getRestaurantName(outgoingInvite.restaurantId)} ·
                            {outgoingInvite.note}
                          </div>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
