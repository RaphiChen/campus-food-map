"use client";

import { useMemo, useState } from "react";
import { CampusId, restaurants, timeSlots } from "@/lib/campusFoodMapData";
import {
  BuddyMealRequest,
  BuddyStatus,
  MealBuddyFilters,
  MealBuddyProfile,
  VisibilityMode,
  buddyQuickMessages,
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

const compactBuddyFilters: MealBuddyFilters = {
  campus: "全部",
  timeSlot: "全部",
  budget: "全部",
  scene: "",
  preference: "",
  socialPreference: "全部"
};

function AvatarBadge({ profile }: { profile: MealBuddyProfile }) {
  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-[linear-gradient(135deg,#ffd59c_0%,#eea76c_100%)] text-lg font-black text-[#5b3d1c] shadow-[0_12px_24px_rgba(145,97,33,0.18)]">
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

function CompactInviteComposer({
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
  const restaurantOptions = restaurants.filter((restaurant) => restaurant.campus === buddy.campus).slice(0, 8);

  return (
    <div className="mt-3 rounded-[22px] border border-[#e6d6bb] bg-[#faf6ee] p-3">
      <div className="grid gap-2">
        <select
          value={draft.timeSlot}
          onChange={(event) => onChange({ ...draft, timeSlot: event.target.value as InviteMealSlot })}
          className="w-full rounded-[14px] border border-[#dcc9a7] bg-white px-3 py-2 text-sm font-medium text-[#544433]"
        >
          {inviteTimeSlots.map((slot) => (
            <option key={slot.id} value={slot.id}>
              {slot.label}
            </option>
          ))}
        </select>

        <select
          value={draft.restaurantId}
          onChange={(event) => onChange({ ...draft, restaurantId: event.target.value })}
          className="w-full rounded-[14px] border border-[#dcc9a7] bg-white px-3 py-2 text-sm font-medium text-[#544433]"
        >
          <option value="">附上想吃的餐厅（可选）</option>
          {preferredRestaurantId ? <option value={preferredRestaurantId}>{getRestaurantName(preferredRestaurantId)}</option> : null}
          {restaurantOptions
            .filter((restaurant) => restaurant.id !== preferredRestaurantId)
            .map((restaurant) => (
              <option key={restaurant.id} value={restaurant.id}>
                {restaurant.name}
              </option>
            ))}
        </select>

        <div className="flex flex-wrap gap-2">
          {buddyQuickMessages.slice(0, 2).map((message) => (
            <button
              key={message}
              type="button"
              onClick={() => onChange({ ...draft, note: message })}
              className="rounded-full border border-[#dcc9a7] bg-white px-3 py-1.5 text-xs font-semibold text-[#5a4b37]"
            >
              {message}
            </button>
          ))}
        </div>

        <input
          value={draft.note}
          onChange={(event) => onChange({ ...draft, note: event.target.value })}
          placeholder={`${buddy.nickname}，一起吃吗？`}
          className="w-full rounded-[14px] border border-[#dcc9a7] bg-white px-3 py-2 text-sm font-medium text-[#544433] placeholder:text-[#9f9279]"
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onSend}
            className="rounded-full border border-[#355d65] bg-[#355d65] px-3 py-2 text-sm font-bold text-white"
          >
            发起邀请
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-[#dcc9a7] bg-white px-3 py-2 text-sm font-bold text-[#5a4b37]"
          >
            取消
          </button>
        </div>
      </div>
    </div>
  );
}

export function HomeMealBuddyPanel({ preferredRestaurantId = null }: { preferredRestaurantId?: string | null }) {
  const preferredRestaurant = restaurants.find((restaurant) => restaurant.id === preferredRestaurantId) ?? null;
  const [activeTab, setActiveTab] = useState<"mine" | "discover">("mine");
  const [toolView, setToolView] = useState<"none" | "info" | "inbox">("none");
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
      id: "home-inbox-anan",
      buddyId: "buddy-anan",
      timeSlot: "dinner",
      restaurantId: "window-rice-soup",
      note: "今晚一起吃点热乎的？",
      status: "pending"
    },
    {
      id: "home-inbox-haohao",
      buddyId: "buddy-haohao",
      timeSlot: "lateNight",
      restaurantId: null,
      note: "球后要不要补一顿？",
      status: "pending"
    }
  ]);
  const [requestPublished, setRequestPublished] = useState(Boolean(preferredRestaurant));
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

  const boundBuddies = mealBuddyProfiles.filter((profile) => boundBuddyIds.includes(profile.id));
  const discoverMatches = useMemo(
    () => getMealBuddyMatches(compactBuddyFilters, requestPublished ? request : null, boundBuddyIds).slice(0, 5),
    [boundBuddyIds, request, requestPublished]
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
        id: `home-outgoing-${buddyId}`,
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

  function removeBuddy(buddyId: string) {
    setBoundBuddyIds((current) => current.filter((id) => id !== buddyId));
    retractInvite(buddyId);
  }

  function addBuddy(buddyId: string) {
    setBoundBuddyIds((current) => (current.includes(buddyId) ? current : [buddyId, ...current]));
    setActiveTab("mine");
  }

  function updateInboxInvite(inviteId: string, status: InviteStatus) {
    setInboxInvites((current) =>
      current.map((invite) => (invite.id === inviteId ? { ...invite, status } : invite))
    );
  }

  return (
    <section className="flex h-[calc(100vh-218px)] min-h-[620px] flex-col overflow-hidden rounded-[30px] border border-[#e4d4bb] bg-[rgba(255,251,243,0.96)] shadow-[0_24px_56px_rgba(106,88,58,0.1)]">
      <div className="border-b border-[#e7d9c1] px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[1.8rem] font-black tracking-[-0.05em] text-[#2a353c]">寻找饭搭子</h2>
            <div className="mt-1 text-sm font-semibold text-[#7b6b56]">一起解决吃什么，也一起解决和谁吃</div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setToolView((current) => (current === "info" ? "none" : "info"))}
              className={cx(
                "rounded-[14px] border px-3 py-2 text-sm font-semibold transition",
                toolView === "info"
                  ? "border-[#355d65] bg-[#edf5f3] text-[#355d65]"
                  : "border-[#d8c7a6] bg-white text-[#524331]"
              )}
            >
              我的信息
            </button>
            <button
              type="button"
              onClick={() => setToolView((current) => (current === "inbox" ? "none" : "inbox"))}
              className={cx(
                "rounded-[14px] border px-3 py-2 text-sm font-semibold transition",
                toolView === "inbox"
                  ? "border-[#355d65] bg-[#edf5f3] text-[#355d65]"
                  : "border-[#d8c7a6] bg-white text-[#524331]"
              )}
            >
              收件箱
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("mine")}
            className={cx(
              "rounded-full px-4 py-2 text-sm font-bold transition",
              activeTab === "mine" ? "bg-[#355d65] text-white" : "border border-[#dcc9a7] bg-white text-[#5a4b37]"
            )}
          >
            我的饭搭子
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("discover")}
            className={cx(
              "rounded-full px-4 py-2 text-sm font-bold transition",
              activeTab === "discover" ? "bg-[#355d65] text-white" : "border border-[#dcc9a7] bg-white text-[#5a4b37]"
            )}
          >
            找饭搭子
          </button>
        </div>
      </div>

      {toolView === "info" ? (
        <div className="border-b border-[#eee1cb] bg-[#faf6ee] px-5 py-4">
          <div className="text-sm font-bold text-[#403424]">我的信息</div>
          <div className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#9c7f4e]">状态</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {(["可约", "忙碌"] as BuddyStatus[]).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setSelfStatus(status)}
                className={cx(
                  "rounded-full border px-3 py-1.5 text-sm font-semibold transition",
                  selfStatus === status
                    ? "border-[#355d65] bg-[#edf5f3] text-[#355d65]"
                    : "border-[#dcc9a7] bg-white text-[#5a4b37]"
                )}
              >
                {status}
              </button>
            ))}
          </div>
          <div className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#9c7f4e]">可见范围</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {(["仅熟人可见", "同校可见", "可公开匹配"] as VisibilityMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setVisibilityMode(mode)}
                className={cx(
                  "rounded-full border px-3 py-1.5 text-sm font-semibold transition",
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
      ) : null}

      {toolView === "inbox" ? (
        <div className="border-b border-[#eee1cb] bg-[#faf6ee] px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-bold text-[#403424]">收件箱</div>
            <div className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#6d604b]">
              {inboxInvites.filter((invite) => invite.status === "pending").length} 条待处理
            </div>
          </div>
          <div className="mt-3 space-y-2">
            {inboxInvites.slice(0, 3).map((invite) => {
              const buddy = mealBuddyProfiles.find((profile) => profile.id === invite.buddyId);

              if (!buddy) {
                return null;
              }

              return (
                <div key={invite.id} className="rounded-[18px] border border-[#eadcc4] bg-white p-3">
                  <div className="text-sm font-bold text-[#403424]">
                    {buddy.nickname} 邀你吃 {timeSlotLabel(invite.timeSlot)}
                  </div>
                  <div className="mt-1 text-sm text-[#665946]">
                    {getRestaurantName(invite.restaurantId)} · {invite.note}
                  </div>
                  {invite.status === "pending" ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => updateInboxInvite(invite.id, "accepted")}
                        className="rounded-full border border-[#355d65] bg-[#355d65] px-3 py-1.5 text-xs font-bold text-white"
                      >
                        接受
                      </button>
                      <button
                        type="button"
                        onClick={() => updateInboxInvite(invite.id, "declined")}
                        className="rounded-full border border-[#dcc9a7] bg-white px-3 py-1.5 text-xs font-bold text-[#5a4b37]"
                      >
                        暂时不了
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 text-xs font-semibold text-[#7b6b56]">
                      {invite.status === "accepted" ? "已接受" : "暂时不了"}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
        {activeTab === "mine" ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-[20px] bg-[#faf2e3] px-4 py-3">
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9c7f4e]">已绑定</div>
                <div className="mt-1 text-xl font-black text-[#243239]">{boundBuddies.length}</div>
              </div>
              <div className="rounded-[20px] bg-[#faf2e3] px-4 py-3">
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9c7f4e]">当前可约</div>
                <div className="mt-1 text-xl font-black text-[#243239]">
                  {boundBuddies.filter((buddy) => buddy.status === "可约").length}
                </div>
              </div>
              <div className="rounded-[20px] bg-[#faf2e3] px-4 py-3">
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9c7f4e]">我的状态</div>
                <div className="mt-1 text-lg font-black text-[#243239]">{selfStatus}</div>
              </div>
            </div>

            {boundBuddies.map((buddy) => {
              const outgoingInvite = outgoingInviteMap.get(buddy.id);

              return (
                <article key={buddy.id} className="rounded-[24px] border border-[#e4d4bb] bg-white p-4">
                  <div className="flex items-start gap-3">
                    <AvatarBadge profile={buddy} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-black tracking-[-0.04em] text-[#243239]">{buddy.nickname}</h3>
                        <span className="rounded-full bg-[#faf2e3] px-2 py-1 text-xs font-semibold text-[#7b6d57]">
                          {buddy.status}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold text-[#5f5341]">
                        <span className="rounded-full bg-[#faf6ee] px-2 py-1">{buddy.campus}</span>
                        <span className="rounded-full bg-[#faf6ee] px-2 py-1">{formatBudget(buddy.budgetRange)}</span>
                        <span className="rounded-full bg-[#faf6ee] px-2 py-1">{buddy.socialPreference}</span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-[#655946]">{buddy.compatibilityReason}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {outgoingInvite ? (
                      <button
                        type="button"
                        onClick={() => retractInvite(buddy.id)}
                        className="rounded-full border border-[#d88672] bg-[#fff0ea] px-3 py-2 text-sm font-bold text-[#b06052]"
                      >
                        撤回邀请
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openInviteComposer(buddy.id)}
                        className="rounded-full border border-[#355d65] bg-[#355d65] px-3 py-2 text-sm font-bold text-white"
                      >
                        一起吃
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeBuddy(buddy.id)}
                      className="rounded-full border border-[#dcc9a7] bg-white px-3 py-2 text-sm font-bold text-[#5a4b37]"
                    >
                      解除绑定
                    </button>
                  </div>

                  {inviteComposerBuddyId === buddy.id ? (
                    <CompactInviteComposer
                      buddy={buddy}
                      draft={inviteDraft}
                      preferredRestaurantId={preferredRestaurantId}
                      onChange={setInviteDraft}
                      onSend={() => sendInvite(buddy.id)}
                      onCancel={() => setInviteComposerBuddyId(null)}
                    />
                  ) : null}

                  {outgoingInvite ? (
                    <div className="mt-3 rounded-[18px] bg-[#edf5f3] px-3 py-3 text-sm font-semibold text-[#355d65]">
                      已邀请：{timeSlotLabel(outgoingInvite.timeSlot)} · {getRestaurantName(outgoingInvite.restaurantId)}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-[24px] border border-[#e4d4bb] bg-white p-4">
              <div className="text-sm font-bold text-[#403424]">轻量约饭需求</div>
              <div className="mt-3 grid gap-2">
                <select
                  value={request.timeSlot}
                  onChange={(event) => setRequest((current) => ({ ...current, timeSlot: event.target.value as BuddyMealRequest["timeSlot"] }))}
                  className="rounded-[14px] border border-[#dcc9a7] bg-[#faf6ee] px-3 py-2 text-sm font-medium text-[#544433]"
                >
                  {timeSlots.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {slot.label}
                    </option>
                  ))}
                </select>
                <select
                  value={request.campus}
                  onChange={(event) => setRequest((current) => ({ ...current, campus: event.target.value as CampusId }))}
                  className="rounded-[14px] border border-[#dcc9a7] bg-[#faf6ee] px-3 py-2 text-sm font-medium text-[#544433]"
                >
                  {(["A大学", "B大学", "C大学", "D大学", "E大学"] as CampusId[]).map((campus) => (
                    <option key={campus} value={campus}>
                      {campus}
                    </option>
                  ))}
                </select>
                <input
                  value={request.scene}
                  onChange={(event) => setRequest((current) => ({ ...current, scene: event.target.value }))}
                  placeholder="场景"
                  className="rounded-[14px] border border-[#dcc9a7] bg-[#faf6ee] px-3 py-2 text-sm font-medium text-[#544433] placeholder:text-[#9f9279]"
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setRequestPublished(true)}
                  className="rounded-full border border-[#355d65] bg-[#355d65] px-3 py-2 text-sm font-bold text-white"
                >
                  {requestPublished ? "更新约饭信息" : "发布约饭需求"}
                </button>
                <button
                  type="button"
                  onClick={() => setRequestPublished(false)}
                  className="rounded-full border border-[#dcc9a7] bg-white px-3 py-2 text-sm font-bold text-[#5a4b37]"
                >
                  暂不发布
                </button>
              </div>
              {requestPublished ? (
                <div className="mt-3 rounded-[18px] bg-[#faf2e3] px-3 py-3 text-sm font-semibold text-[#5f5341]">
                  已发布：{timeSlotLabel(request.timeSlot)} · {request.campus} · {request.scene}
                </div>
              ) : null}
            </div>

            {discoverMatches.map((match) => {
              const outgoingInvite = outgoingInviteMap.get(match.buddy.id);

              return (
                <article key={match.buddy.id} className="rounded-[24px] border border-[#e4d4bb] bg-white p-4">
                  <div className="flex items-start gap-3">
                    <AvatarBadge profile={match.buddy} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-black tracking-[-0.04em] text-[#243239]">{match.buddy.nickname}</h3>
                        <span className="rounded-full bg-[#edf5f3] px-2 py-1 text-xs font-semibold text-[#355d65]">
                          匹配 {Math.min(99, Math.max(71, Math.round(match.score)))}%
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold text-[#5f5341]">
                        <span className="rounded-full bg-[#faf6ee] px-2 py-1">{match.buddy.campus}</span>
                        <span className="rounded-full bg-[#faf6ee] px-2 py-1">{formatBudget(match.buddy.budgetRange)}</span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-[#655946]">{match.reasons[0]}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {outgoingInvite ? (
                      <button
                        type="button"
                        onClick={() => retractInvite(match.buddy.id)}
                        className="rounded-full border border-[#d88672] bg-[#fff0ea] px-3 py-2 text-sm font-bold text-[#b06052]"
                      >
                        撤回邀请
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openInviteComposer(match.buddy.id)}
                        className="rounded-full border border-[#355d65] bg-[#355d65] px-3 py-2 text-sm font-bold text-white"
                      >
                        发送约饭邀请
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => addBuddy(match.buddy.id)}
                      className="rounded-full border border-[#dcc9a7] bg-white px-3 py-2 text-sm font-bold text-[#5a4b37]"
                    >
                      加为饭搭子
                    </button>
                  </div>

                  {inviteComposerBuddyId === match.buddy.id ? (
                    <CompactInviteComposer
                      buddy={match.buddy}
                      draft={inviteDraft}
                      preferredRestaurantId={preferredRestaurantId}
                      onChange={setInviteDraft}
                      onSend={() => sendInvite(match.buddy.id)}
                      onCancel={() => setInviteComposerBuddyId(null)}
                    />
                  ) : null}

                  {outgoingInvite ? (
                    <div className="mt-3 rounded-[18px] bg-[#edf5f3] px-3 py-3 text-sm font-semibold text-[#355d65]">
                      已发送：{timeSlotLabel(outgoingInvite.timeSlot)} · {getRestaurantName(outgoingInvite.restaurantId)}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
