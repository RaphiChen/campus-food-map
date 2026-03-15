import {
  CampusId,
  Restaurant,
  TimeSlot,
  getBusyMeta,
  getCurrentTimeSlot,
  getPaceCopy,
  getVibeCopy,
  isRestaurantOpenAt,
  restaurants,
  timeSlots
} from "@/lib/campusFoodMapData";

export type LazyBudgetMode = "省一点" | "适中" | "今天吃好点";
export type LazyMood = "快速解决" | "轻松吃点" | "想和人一起";
export type SocialPreference = "只吃饭" | "愿意聊聊";
export type BuddyStatus = "可约" | "忙碌" | "仅熟人";
export type VisibilityMode = "仅熟人可见" | "同校可见" | "可公开匹配";

export interface LazyPickContext {
  campus: CampusId;
  budgetMode: LazyBudgetMode;
  mood: LazyMood;
  now: Date;
  rerollSeed?: number;
}

export interface LazyPickResult {
  restaurant: Restaurant;
  score: number;
  summaryChips: string[];
  reasons: string[];
  headline: string;
  subtitle: string;
}

export interface MealBuddyProfile {
  id: string;
  nickname: string;
  avatar: string;
  campus: CampusId;
  availableTimeSlots: TimeSlot[];
  budgetRange: [number, number];
  foodPreferences: string[];
  pacePreference: number;
  vibePreference: number;
  socialPreference: SocialPreference;
  buddyTags: string[];
  status: BuddyStatus;
  visibility: VisibilityMode;
  isBound: boolean;
  compatibilityReason: string;
  preferredScenes: string[];
}

export interface MealBuddyFilters {
  campus: CampusId | "全部";
  timeSlot: TimeSlot | "全部";
  budget: "全部" | "20以下" | "20-40" | "40+";
  scene: string;
  preference: string;
  socialPreference: SocialPreference | "全部";
}

export interface BuddyMealRequest {
  timeSlot: TimeSlot;
  campus: CampusId;
  budgetRange: [number, number];
  wantedCuisine: string;
  scene: string;
  note: string;
}

export interface BuddyMatch {
  buddy: MealBuddyProfile;
  score: number;
  reasons: string[];
}

export interface SharedRestaurantPick {
  restaurant: Restaurant;
  score: number;
  reasons: string[];
  sharedChips: string[];
}

export const currentStudentProfile: MealBuddyProfile = {
  id: "current-user",
  nickname: "你",
  avatar: "饭",
  campus: "A大学",
  availableTimeSlots: ["lunch", "afternoonTea", "dinner"],
  budgetRange: [20, 40],
  foodPreferences: ["咖啡轻食", "日式简餐", "家常江浙", "甜品糖水"],
  pacePreference: 42,
  vibePreference: 36,
  socialPreference: "愿意聊聊",
  buddyTags: ["下午茶型", "快吃型"],
  status: "可约",
  visibility: "同校可见",
  isBound: true,
  compatibilityReason: "默认当前用户画像",
  preferredScenes: ["一个人下课后", "图书馆附近", "轻松聊天"]
};

export const mealBuddyProfiles: MealBuddyProfile[] = [
  {
    id: "buddy-anan",
    nickname: "安安",
    avatar: "安",
    campus: "A大学",
    availableTimeSlots: ["lunch", "dinner"],
    budgetRange: [18, 35],
    foodPreferences: ["家常江浙", "麻辣烫", "日式简餐"],
    pacePreference: 30,
    vibePreference: 28,
    socialPreference: "只吃饭",
    buddyTags: ["快吃型", "图书馆饭搭子"],
    status: "可约",
    visibility: "同校可见",
    isBound: true,
    compatibilityReason: "你们预算和节奏都接近，适合工作日快速吃一顿。",
    preferredScenes: ["下课快吃", "图书馆中场补给"]
  },
  {
    id: "buddy-yueyue",
    nickname: "月月",
    avatar: "月",
    campus: "B大学",
    availableTimeSlots: ["afternoonTea", "dinner"],
    budgetRange: [25, 45],
    foodPreferences: ["咖啡轻食", "甜品糖水", "意面西餐"],
    pacePreference: 58,
    vibePreference: 44,
    socialPreference: "愿意聊聊",
    buddyTags: ["下午茶搭子", "探店型"],
    status: "可约",
    visibility: "可公开匹配",
    isBound: true,
    compatibilityReason: "适合一起下午茶和轻松聊天，探店口味也比较接近。",
    preferredScenes: ["下午茶", "周末探店"]
  },
  {
    id: "buddy-haohao",
    nickname: "浩浩",
    avatar: "浩",
    campus: "C大学",
    availableTimeSlots: ["dinner", "lateNight"],
    budgetRange: [25, 50],
    foodPreferences: ["汉堡炸鸡", "麻辣烫", "小火锅"],
    pacePreference: 36,
    vibePreference: 68,
    socialPreference: "愿意聊聊",
    buddyTags: ["夜宵党", "打球后补给"],
    status: "忙碌",
    visibility: "同校可见",
    isBound: true,
    compatibilityReason: "适合运动后一起吃顿大的，但时间更偏晚上。",
    preferredScenes: ["打完球", "夜宵补给"]
  },
  {
    id: "buddy-lin",
    nickname: "林子",
    avatar: "林",
    campus: "A大学",
    availableTimeSlots: ["lunch", "dinner"],
    budgetRange: [20, 38],
    foodPreferences: ["日式简餐", "寿司便当", "咖啡轻食"],
    pacePreference: 34,
    vibePreference: 35,
    socialPreference: "只吃饭",
    buddyTags: ["快吃型", "一个人也能搭"],
    status: "可约",
    visibility: "可公开匹配",
    isBound: false,
    compatibilityReason: "你们都偏向安静快吃，不需要太多社交负担。",
    preferredScenes: ["下课晚饭", "午间快吃"]
  },
  {
    id: "buddy-qiqi",
    nickname: "七七",
    avatar: "七",
    campus: "B大学",
    availableTimeSlots: ["afternoonTea", "dinner"],
    budgetRange: [22, 42],
    foodPreferences: ["甜品糖水", "咖啡轻食", "意面西餐"],
    pacePreference: 60,
    vibePreference: 46,
    socialPreference: "愿意聊聊",
    buddyTags: ["下午茶搭子", "聊天型"],
    status: "可约",
    visibility: "可公开匹配",
    isBound: false,
    compatibilityReason: "预算接近，也都偏好轻松坐一会儿。",
    preferredScenes: ["下午茶", "图书馆后放松"]
  },
  {
    id: "buddy-momo",
    nickname: "Momo",
    avatar: "M",
    campus: "D大学",
    availableTimeSlots: ["dinner"],
    budgetRange: [18, 32],
    foodPreferences: ["麻辣烫", "家常江浙", "卷饼小吃"],
    pacePreference: 26,
    vibePreference: 32,
    socialPreference: "只吃饭",
    buddyTags: ["省钱型", "快吃型"],
    status: "可约",
    visibility: "同校可见",
    isBound: false,
    compatibilityReason: "如果你想就近快速解决晚饭，他会是比较稳的饭搭子。",
    preferredScenes: ["工作日晚饭", "预算卡得紧"]
  },
  {
    id: "buddy-chen",
    nickname: "晨晨",
    avatar: "晨",
    campus: "E大学",
    availableTimeSlots: ["dinner", "lateNight"],
    budgetRange: [28, 52],
    foodPreferences: ["小火锅", "韩餐", "汉堡炸鸡"],
    pacePreference: 48,
    vibePreference: 72,
    socialPreference: "愿意聊聊",
    buddyTags: ["夜宵党", "打球后补给", "热闹型"],
    status: "可约",
    visibility: "可公开匹配",
    isBound: false,
    compatibilityReason: "晚上的共同时间更多，适合找热闹一点的地方一起吃。",
    preferredScenes: ["夜宵", "社团活动后"]
  },
  {
    id: "buddy-xiaobei",
    nickname: "小北",
    avatar: "北",
    campus: "C大学",
    availableTimeSlots: ["lunch", "afternoonTea"],
    budgetRange: [20, 36],
    foodPreferences: ["咖啡轻食", "甜品糖水", "日式简餐"],
    pacePreference: 52,
    vibePreference: 42,
    socialPreference: "愿意聊聊",
    buddyTags: ["探店型", "下午茶搭子", "图书馆饭搭子"],
    status: "可约",
    visibility: "可公开匹配",
    isBound: false,
    compatibilityReason: "你们的轻食和下午茶偏好很接近，适合边吃边聊。",
    preferredScenes: ["下午茶", "中午轻吃"]
  },
  {
    id: "buddy-yoyo",
    nickname: "Yoyo",
    avatar: "Y",
    campus: "A大学",
    availableTimeSlots: ["dinner", "lateNight"],
    budgetRange: [15, 28],
    foodPreferences: ["卷饼小吃", "汉堡炸鸡", "麻辣烫"],
    pacePreference: 24,
    vibePreference: 54,
    socialPreference: "愿意聊聊",
    buddyTags: ["夜宵党", "快吃型"],
    status: "可约",
    visibility: "可公开匹配",
    isBound: false,
    compatibilityReason: "校区近、预算相似，特别适合下课后说走就走。",
    preferredScenes: ["晚课后", "夜里加餐"]
  },
  {
    id: "buddy-susu",
    nickname: "酥酥",
    avatar: "酥",
    campus: "B大学",
    availableTimeSlots: ["dinner"],
    budgetRange: [30, 48],
    foodPreferences: ["意面西餐", "寿司轻食", "咖啡轻食"],
    pacePreference: 62,
    vibePreference: 38,
    socialPreference: "愿意聊聊",
    buddyTags: ["聊天型", "探店型"],
    status: "仅熟人",
    visibility: "仅熟人可见",
    isBound: false,
    compatibilityReason: "更适合熟人约饭，不参与公开匹配。",
    preferredScenes: ["周末探店", "晚饭慢慢吃"]
  }
];

export const buddyQuickMessages = ["今晚一起吃吗？", "这家看起来不错，要不要去？", "我在附近，想找人一起吃"];

export const defaultBuddyFilters: MealBuddyFilters = {
  campus: "全部",
  timeSlot: "全部",
  budget: "全部",
  scene: "",
  preference: "",
  socialPreference: "全部"
};

export const defaultBuddyRequest: BuddyMealRequest = {
  timeSlot: "dinner",
  campus: "A大学",
  budgetRange: [25, 40],
  wantedCuisine: "热乎的",
  scene: "下课后一起吃",
  note: ""
};

function overlapCount(left: string[], right: string[]) {
  return left.filter((item) => right.includes(item)).length;
}

function hasTimeMatch(timeSlotsToCheck: TimeSlot[], target: TimeSlot) {
  return timeSlotsToCheck.includes(target);
}

function budgetModeValue(mode: LazyBudgetMode) {
  if (mode === "省一点") {
    return 24;
  }

  if (mode === "今天吃好点") {
    return 42;
  }

  return 32;
}

function scoreLazyCandidate(restaurant: Restaurant, context: LazyPickContext) {
  const currentSlot = getCurrentTimeSlot(context.now);
  const targetBudget = budgetModeValue(context.budgetMode);
  const open = isRestaurantOpenAt(restaurant, context.now);

  if (!open) {
    return { score: Number.NEGATIVE_INFINITY, reasons: [] as string[] };
  }

  let score = 58;
  const reasons: string[] = [];

  if (restaurant.campus === context.campus) {
    score += 22;
    reasons.push(`${context.campus}附近就能吃到，不用再折返。`);
  }

  score += Math.max(0, 14 - restaurant.walkingTime);

  if (restaurant.walkingTime <= 8) {
    reasons.push(`步行只要 ${restaurant.walkingTime} 分钟，现在出发也不折腾。`);
  }

  const busyLevel = restaurant.busyLevelByTime[currentSlot];
  score += Math.max(-8, 14 - busyLevel * 2.5);

  if (busyLevel <= 2) {
    reasons.push("当前不太挤，比附近高峰店更适合现在立刻去。");
  } else if (busyLevel <= 3) {
    reasons.push("现在人流适中，不太容易被排队拖住。");
  }

  score += Math.max(-16, 18 - Math.abs(restaurant.averagePrice - targetBudget) * 0.8);

  if (Math.abs(restaurant.averagePrice - targetBudget) <= 8) {
    reasons.push(`人均 ¥${restaurant.averagePrice}，和你现在的预算带比较贴。`);
  }

  if (restaurant.isPopularWithStudents) {
    score += 8;
  }

  if (context.mood === "快速解决") {
    score += Math.max(-8, 16 - restaurant.paceScore * 0.18);

    if (restaurant.tags.some((tag) => tag.includes("快")) || restaurant.tags.includes("出餐快")) {
      reasons.push("出餐节奏稳，适合今天不想思考、只想赶紧吃。");
    }
  }

  if (context.mood === "轻松吃点") {
    score += Math.max(-6, 12 - Math.abs(restaurant.vibeScore - 42) * 0.18);

    if (restaurant.vibeScore >= 30 && restaurant.vibeScore <= 55) {
      reasons.push("氛围比较轻松，不会太吵，也不会太正式。");
    }
  }

  if (context.mood === "想和人一起") {
    if (restaurant.suitableGroupSize[1] >= 3 || restaurant.tags.includes("适合聊天")) {
      score += 10;
      reasons.push("这家对两个人一起去也很友好，不会显得局促。");
    }
  }

  if (currentSlot === "afternoonTea" && /咖啡|甜品/.test(restaurant.cuisine)) {
    score += 10;
    reasons.push("现在是下午茶时段，这类店更顺时间。");
  }

  if (currentSlot === "lateNight" && restaurant.isLateNightFriendly) {
    score += 12;
    reasons.push("夜里还能稳稳吃到，省得白跑一趟。");
  }

  if ((currentSlot === "lunch" || currentSlot === "dinner") && restaurant.paceType === "快吃") {
    score += 8;
  }

  if (restaurant.tags.includes("适合一个人")) {
    score += 6;
  }

  return {
    score,
    reasons: reasons.slice(0, 5)
  };
}

export function buildLazyPickRecommendation(context: LazyPickContext): LazyPickResult {
  const candidates = restaurants
    .map((restaurant) => ({
      restaurant,
      ...scoreLazyCandidate(restaurant, context)
    }))
    .filter((entry) => Number.isFinite(entry.score))
    .sort((left, right) => right.score - left.score);

  const fallbackCandidates =
    candidates.length > 0
      ? candidates
      : restaurants
          .map((restaurant) => ({
            restaurant,
            score: 36 - restaurant.walkingTime - Math.abs(restaurant.averagePrice - budgetModeValue(context.budgetMode)) * 0.4,
            reasons: [
              "现在可选店不多，我优先给你留了一家距离和预算都还算稳的。",
              `${restaurant.campus}附近步行 ${restaurant.walkingTime} 分钟，至少不用再继续犹豫。`,
              `人均 ¥${restaurant.averagePrice}，不会一下子超出常规学生预算。`
            ]
          }))
          .sort((left, right) => right.score - left.score);

  const index = context.rerollSeed
    ? Math.min(context.rerollSeed % Math.min(4, fallbackCandidates.length), fallbackCandidates.length - 1)
    : 0;
  const winner = fallbackCandidates[index] ?? fallbackCandidates[0];
  const currentSlot = getCurrentTimeSlot(context.now);
  const slotLabel = timeSlots.find((slot) => slot.id === currentSlot)?.label ?? "现在";
  const busy = getBusyMeta(winner.restaurant.busyLevelByTime[currentSlot]);

  return {
    restaurant: winner.restaurant,
    score: winner.score,
    reasons:
      winner.reasons.length > 0
        ? winner.reasons
        : ["它在当前时间、距离和预算上都更稳，属于现在直接去也不容易出错的一家。"],
    summaryChips: [
      `当前时间 ${context.now.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false })}`,
      `${context.campus}附近`,
      context.budgetMode,
      context.mood,
      `${slotLabel}时段`,
      `当前${busy.label}`
    ],
    headline: winner.score >= 92 ? "不想想了？这家最稳" : "今天这顿别纠结了，就它了",
    subtitle: `我已经替你挑好了，现在去 ${winner.restaurant.name} 比较值。`
  };
}

function budgetBucketOverlaps(range: [number, number], bucket: MealBuddyFilters["budget"]) {
  if (bucket === "全部") {
    return true;
  }

  if (bucket === "20以下") {
    return range[0] <= 20;
  }

  if (bucket === "20-40") {
    return range[0] <= 40 && range[1] >= 20;
  }

  return range[1] >= 40;
}

export function getMealBuddyMatches(
  filters: MealBuddyFilters,
  request: BuddyMealRequest | null,
  boundBuddyIds: string[]
): BuddyMatch[] {
  return mealBuddyProfiles
    .filter((buddy) => !boundBuddyIds.includes(buddy.id))
    .filter((buddy) => buddy.status !== "仅熟人")
    .map((buddy) => {
      let score = 52;
      const reasons: string[] = [];
      const targetTimeSlot = request?.timeSlot ?? (filters.timeSlot === "全部" ? getCurrentTimeSlot() : filters.timeSlot);
      const targetCampus = request?.campus ?? (filters.campus === "全部" ? currentStudentProfile.campus : filters.campus);

      if (buddy.campus === targetCampus) {
        score += 14;
        reasons.push(`都在 ${targetCampus} 附近，更容易约成。`);
      }

      if (hasTimeMatch(buddy.availableTimeSlots, targetTimeSlot)) {
        score += 16;
        reasons.push(`${timeSlots.find((slot) => slot.id === targetTimeSlot)?.label ?? "这个时段"}都能约。`);
      }

      if (request) {
        const budgetOverlap =
          request.budgetRange[0] <= buddy.budgetRange[1] && request.budgetRange[1] >= buddy.budgetRange[0];

        if (budgetOverlap) {
          score += 12;
          reasons.push("预算区间比较接近。");
        }

        if (
          request.scene &&
          (buddy.preferredScenes.join(" ").includes(request.scene) || buddy.buddyTags.join(" ").includes(request.scene))
        ) {
          score += 10;
          reasons.push("和你这次约饭场景比较对得上。");
        }

        if (request.wantedCuisine && buddy.foodPreferences.join(" ").includes(request.wantedCuisine)) {
          score += 8;
          reasons.push("想吃的类型也比较接近。");
        }
      }

      if (filters.socialPreference !== "全部" && buddy.socialPreference === filters.socialPreference) {
        score += 8;
      }

      if (!budgetBucketOverlaps(buddy.budgetRange, filters.budget)) {
        score -= 20;
      }

      if (filters.preference && !buddy.foodPreferences.join(" ").includes(filters.preference)) {
        score -= 8;
      }

      if (filters.scene && !buddy.preferredScenes.join(" ").includes(filters.scene) && !buddy.buddyTags.join(" ").includes(filters.scene)) {
        score -= 8;
      }

      score += Math.max(-8, 12 - Math.abs(buddy.pacePreference - currentStudentProfile.pacePreference) * 0.15);
      score += Math.max(-8, 12 - Math.abs(buddy.vibePreference - currentStudentProfile.vibePreference) * 0.15);
      score += overlapCount(buddy.foodPreferences, currentStudentProfile.foodPreferences) * 4;

      return {
        buddy,
        score,
        reasons: reasons.slice(0, 3)
      };
    })
    .filter((entry) => entry.score > 40)
    .sort((left, right) => right.score - left.score);
}

export function getSharedRestaurantRecommendations(
  buddy: MealBuddyProfile,
  request: BuddyMealRequest | null,
  preferredRestaurantId?: string | null
): SharedRestaurantPick[] {
  const targetCampus = request?.campus ?? (buddy.campus === currentStudentProfile.campus ? buddy.campus : currentStudentProfile.campus);
  const targetTimeSlot = request?.timeSlot ?? getCurrentTimeSlot();
  const targetBudget = request
    ? Math.round((request.budgetRange[0] + request.budgetRange[1]) / 2)
    : Math.round((Math.min(currentStudentProfile.budgetRange[1], buddy.budgetRange[1]) + Math.max(currentStudentProfile.budgetRange[0], buddy.budgetRange[0])) / 2);
  const joinedPreferences = Array.from(new Set([...currentStudentProfile.foodPreferences, ...buddy.foodPreferences]));

  return restaurants
    .map((restaurant) => {
      let score = 48;
      const reasons: string[] = [];
      const sharedChips = [
        `${targetCampus}附近`,
        `${timeSlots.find((slot) => slot.id === targetTimeSlot)?.label ?? "当前时段"}`,
        `预算约 ¥${targetBudget}`,
        getPaceCopy(Math.round((currentStudentProfile.pacePreference + buddy.pacePreference) / 2)),
        getVibeCopy(Math.round((currentStudentProfile.vibePreference + buddy.vibePreference) / 2))
      ];

      if (!isRestaurantOpenAt(restaurant)) {
        score -= 80;
      }

      if (restaurant.campus === targetCampus) {
        score += 18;
        reasons.push(`对你们来说都算 ${targetCampus} 就近。`);
      }

      if (restaurant.busyLevelByTime[targetTimeSlot] <= 3) {
        score += 10;
        reasons.push("当前不算太挤，更适合约饭。");
      }

      score += Math.max(-16, 16 - Math.abs(restaurant.averagePrice - targetBudget) * 0.7);

      if (Math.abs(restaurant.averagePrice - targetBudget) <= 8) {
        reasons.push(`人均 ¥${restaurant.averagePrice}，落在你们共同预算带里。`);
      }

      if (joinedPreferences.includes(restaurant.cuisine)) {
        score += 12;
        reasons.push("菜系刚好踩中你们共同偏好。");
      }

      score += overlapCount(restaurant.tags, [...currentStudentProfile.buddyTags, ...buddy.buddyTags]) * 5;
      score += Math.max(-8, 10 - Math.abs(restaurant.paceScore - (currentStudentProfile.pacePreference + buddy.pacePreference) / 2) * 0.16);
      score += Math.max(-8, 10 - Math.abs(restaurant.vibeScore - (currentStudentProfile.vibePreference + buddy.vibePreference) / 2) * 0.16);

      if (preferredRestaurantId && restaurant.id === preferredRestaurantId) {
        score += 18;
        reasons.push("这家就是你现在想去的目标店，适合直接发起一起吃。");
      }

      if (request?.wantedCuisine && restaurant.cuisine.includes(request.wantedCuisine)) {
        score += 8;
      }

      return {
        restaurant,
        score,
        reasons: reasons.slice(0, 3),
        sharedChips
      };
    })
    .sort((left, right) => right.score - left.score)
    .slice(0, 3);
}
