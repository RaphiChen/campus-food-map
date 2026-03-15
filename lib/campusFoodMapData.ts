export type CampusId = "A大学" | "B大学" | "C大学" | "D大学" | "E大学";
export type TimeSlot = "breakfast" | "lunch" | "afternoonTea" | "dinner" | "lateNight";
export type PaceType = "快吃" | "可坐久";
export type VibeLevel = "安静" | "一般" | "热闹";

export interface CampusZone {
  id: CampusId;
  label: string;
  zoneName: string;
  description: string;
  nearby: string;
  color: string;
  textColor: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Restaurant {
  id: string;
  name: string;
  campus: CampusId;
  zone: string;
  cuisine: string;
  priceRange: string;
  averagePrice: number;
  walkingTime: number;
  distanceLevel: number;
  suitableGroupSize: [number, number];
  paceType: PaceType;
  paceScore: number;
  vibeLevel: VibeLevel;
  vibeScore: number;
  busyLevelByTime: Record<TimeSlot, number>;
  isOpen: boolean;
  isPopularWithStudents: boolean;
  isLateNightFriendly: boolean;
  tags: string[];
  recommendedFor: string[];
  signatureDishes: string[];
  aiReason: string;
  studentNotes: string[];
  image: string;
  coordinates: {
    x: number;
    y: number;
  };
  openingHours: string;
  serviceSpeed: string;
  stayFriendly: string;
  areaHint: string;
  quickReason: string;
  markerTone: string;
}

export interface FilterState {
  campuses: CampusId[];
  cuisines: string[];
  onlyOpen: boolean;
  studentsOnly: boolean;
  lateNightFriendly: boolean;
  budget: number;
  groupSize: number;
  distance: number;
  pace: number;
  vibe: number;
  timeSlot: TimeSlot;
  tags: string[];
}

export interface DiningIntent {
  summary: string;
  target: string;
  scene: string;
  budgetMax: number;
  groupSize: number;
  timeSlot: TimeSlot;
  preferredPace: number;
  preferredVibe: number;
  wantsWarmFood: boolean;
  prefersLateNight: boolean;
  extractedTags: string[];
}

export interface AiRecommendation {
  intent: DiningIntent;
  recommendations: Array<{
    restaurant: Restaurant;
    score: number;
    reason: string;
  }>;
}

export const assistantName = "小饭AI助手";

export const timeSlots: Array<{
  id: TimeSlot;
  label: string;
  window: string;
}> = [
  { id: "breakfast", label: "早餐", window: "07:00-10:00" },
  { id: "lunch", label: "午餐", window: "11:30-13:30" },
  { id: "afternoonTea", label: "下午茶", window: "14:00-17:00" },
  { id: "dinner", label: "晚餐", window: "17:30-20:30" },
  { id: "lateNight", label: "夜宵", window: "21:00-00:30" }
];

const extraRestaurants: Restaurant[] = [
  {
    id: "lake-riceball",
    name: "树荫饭团店",
    campus: "A大学",
    zone: "镜湖侧街",
    cuisine: "日式简餐",
    priceRange: "¥14-24",
    averagePrice: 19,
    walkingTime: 6,
    distanceLevel: 1,
    suitableGroupSize: [1, 3],
    paceType: "快吃",
    paceScore: 20,
    vibeLevel: "安静",
    vibeScore: 26,
    busyLevelByTime: { breakfast: 4, lunch: 4, afternoonTea: 1, dinner: 2, lateNight: 1 },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["下课快吃友好", "适合一个人", "性价比高", "早餐友好"],
    recommendedFor: ["一个人", "早课前", "赶课快吃"],
    signatureDishes: ["照烧鸡排饭团", "味噌蛋汤", "紫菜豆腐卷"],
    aiReason: "早课和下课之间都能快速解决，几乎不需要等。",
    studentNotes: ["早上 8 点前最忙", "饭团比汤更适合边走边吃"],
    image: "linear-gradient(135deg, #F4D9A8 0%, #C07A58 100%)",
    coordinates: { x: 16, y: 28 },
    openingHours: "07:00-18:30",
    serviceSpeed: "3-4 分钟",
    stayFriendly: "更适合带走",
    areaHint: "A大学镜湖宿舍和教一之间",
    quickReason: "赶时间时比食堂更省事。",
    markerTone: "#BA704A"
  },
  {
    id: "mirror-sweet",
    name: "镜湖糖水铺",
    campus: "A大学",
    zone: "镜湖桥边",
    cuisine: "甜品糖水",
    priceRange: "¥16-28",
    averagePrice: 22,
    walkingTime: 9,
    distanceLevel: 2,
    suitableGroupSize: [1, 4],
    paceType: "可坐久",
    paceScore: 62,
    vibeLevel: "一般",
    vibeScore: 44,
    busyLevelByTime: { breakfast: 1, lunch: 2, afternoonTea: 5, dinner: 3, lateNight: 2 },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["下午茶友好", "适合聊天", "拍照好看", "一个人也不突兀"],
    recommendedFor: ["下午茶", "朋友聊天", "饭后甜口"],
    signatureDishes: ["杨枝甘露", "双皮奶", "椰香芋圆"],
    aiReason: "想找点轻松的甜口和聊天空间，这家最容易上手。",
    studentNotes: ["下午 3 点后排队明显", "糖水甜度可以调"],
    image: "linear-gradient(135deg, #F7E0C8 0%, #D8928C 100%)",
    coordinates: { x: 23, y: 29 },
    openingHours: "11:00-21:30",
    serviceSpeed: "6-8 分钟",
    stayFriendly: "适合坐 40 分钟左右",
    areaHint: "A大学镜湖桥旁",
    quickReason: "下午想歇一下时很顺手。",
    markerTone: "#C57E74"
  },
  {
    id: "night-burger",
    name: "夜读汉堡局",
    campus: "A大学",
    zone: "北门夜角",
    cuisine: "汉堡炸鸡",
    priceRange: "¥22-36",
    averagePrice: 29,
    walkingTime: 10,
    distanceLevel: 2,
    suitableGroupSize: [1, 4],
    paceType: "快吃",
    paceScore: 34,
    vibeLevel: "热闹",
    vibeScore: 69,
    busyLevelByTime: { breakfast: 1, lunch: 2, afternoonTea: 2, dinner: 4, lateNight: 4 },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: true,
    tags: ["夜宵常去", "打完球适合来", "肉量稳", "出餐快"],
    recommendedFor: ["夜宵", "运动后", "朋友一起"],
    signatureDishes: ["双层牛肉堡", "黑椒鸡腿堡", "薯角"],
    aiReason: "晚上想吃点扎实的，这家比食堂收得晚。",
    studentNotes: ["薯角比薯条更值得点", "深夜外带单很多"],
    image: "linear-gradient(135deg, #E8BA77 0%, #B24E40 100%)",
    coordinates: { x: 30, y: 30 },
    openingHours: "16:30-23:30",
    serviceSpeed: "7-9 分钟",
    stayFriendly: "适合快吃",
    areaHint: "A大学北门巷口",
    quickReason: "晚课后想吃肉时很直接。",
    markerTone: "#B4593F"
  },
  {
    id: "court-malatang",
    name: "球场炖锅站",
    campus: "B大学",
    zone: "球场环路",
    cuisine: "麻辣烫",
    priceRange: "¥18-32",
    averagePrice: 25,
    walkingTime: 8,
    distanceLevel: 2,
    suitableGroupSize: [1, 4],
    paceType: "快吃",
    paceScore: 32,
    vibeLevel: "热闹",
    vibeScore: 66,
    busyLevelByTime: { breakfast: 1, lunch: 4, afternoonTea: 1, dinner: 5, lateNight: 2 },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["热乎", "打完球适合来", "出餐快", "性价比高"],
    recommendedFor: ["运动后", "一个人快吃", "晚饭"],
    signatureDishes: ["番茄肥牛锅", "骨汤蔬菜锅", "麻酱宽粉"],
    aiReason: "又快又热，运动后和天冷时都很稳。",
    studentNotes: ["番茄汤底最受欢迎", "晚高峰最好先拿号"],
    image: "linear-gradient(135deg, #E6B170 0%, #C04E3E 100%)",
    coordinates: { x: 71, y: 27 },
    openingHours: "10:30-21:30",
    serviceSpeed: "6-7 分钟",
    stayFriendly: "适合快吃",
    areaHint: "B大学球场外圈",
    quickReason: "想吃热乎的又不想久等时很好用。",
    markerTone: "#B25946"
  },
  {
    id: "banyan-dessert",
    name: "榕树下甜品柜",
    campus: "B大学",
    zone: "宿舍后街",
    cuisine: "甜品冰品",
    priceRange: "¥14-26",
    averagePrice: 19,
    walkingTime: 11,
    distanceLevel: 3,
    suitableGroupSize: [1, 4],
    paceType: "可坐久",
    paceScore: 56,
    vibeLevel: "一般",
    vibeScore: 38,
    busyLevelByTime: { breakfast: 1, lunch: 1, afternoonTea: 5, dinner: 2, lateNight: 1 },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["下午茶友好", "适合聊天", "拍照好看", "性价比高"],
    recommendedFor: ["下午茶", "宿舍散步", "轻松聊天"],
    signatureDishes: ["芒果雪花冰", "豆乳盒子", "冻柠茶"],
    aiReason: "想吃甜口放空一下，这家比连锁店更有学生气。",
    studentNotes: ["晚饭后去会更安静", "冰品分量很足"],
    image: "linear-gradient(135deg, #F5DFCA 0%, #C88573 100%)",
    coordinates: { x: 78, y: 29 },
    openingHours: "12:00-21:00",
    serviceSpeed: "5-6 分钟",
    stayFriendly: "适合坐一会儿",
    areaHint: "B大学宿舍后街",
    quickReason: "想吃甜品时基本不用绕远。",
    markerTone: "#BC776D"
  },
  {
    id: "south-sushi",
    name: "南门寿司卷",
    campus: "B大学",
    zone: "南门外摆区",
    cuisine: "寿司轻食",
    priceRange: "¥20-34",
    averagePrice: 27,
    walkingTime: 12,
    distanceLevel: 3,
    suitableGroupSize: [1, 3],
    paceType: "快吃",
    paceScore: 28,
    vibeLevel: "一般",
    vibeScore: 40,
    busyLevelByTime: { breakfast: 1, lunch: 4, afternoonTea: 2, dinner: 3, lateNight: 1 },
    isOpen: true,
    isPopularWithStudents: false,
    isLateNightFriendly: false,
    tags: ["一个人友好", "轻负担", "下课快吃友好", "适合聊天"],
    recommendedFor: ["一个人", "轻食晚饭", "午餐"],
    signatureDishes: ["炙烧三文鱼卷", "牛油果虾卷", "味噌汤"],
    aiReason: "想吃轻一点、又不想坐太久的时候很合适。",
    studentNotes: ["午餐套餐更划算", "饭团卷比散寿司出餐快"],
    image: "linear-gradient(135deg, #D7E4C8 0%, #A26C56 100%)",
    coordinates: { x: 84, y: 27 },
    openingHours: "10:30-20:00",
    serviceSpeed: "5-7 分钟",
    stayFriendly: "适合快吃",
    areaHint: "B大学南门口",
    quickReason: "想吃清爽一点时可以来。",
    markerTone: "#8D644D"
  },
  {
    id: "tower-dumpling",
    name: "水塔饺子馆",
    campus: "C大学",
    zone: "水塔西街",
    cuisine: "饺子面食",
    priceRange: "¥18-30",
    averagePrice: 23,
    walkingTime: 5,
    distanceLevel: 1,
    suitableGroupSize: [1, 4],
    paceType: "快吃",
    paceScore: 24,
    vibeLevel: "一般",
    vibeScore: 42,
    busyLevelByTime: { breakfast: 2, lunch: 5, afternoonTea: 1, dinner: 4, lateNight: 1 },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["热乎", "性价比高", "适合一个人", "下课快吃友好"],
    recommendedFor: ["一个人", "下课快吃", "想吃面食"],
    signatureDishes: ["韭菜鸡蛋饺", "酸菜猪肉饺", "小米粥"],
    aiReason: "价格稳、出餐快，是 C 校区最省脑子的热乎选项之一。",
    studentNotes: ["午饭时翻台快", "煎饺更受欢迎"],
    image: "linear-gradient(135deg, #F0D7B5 0%, #C36A4F 100%)",
    coordinates: { x: 44, y: 45 },
    openingHours: "08:00-20:30",
    serviceSpeed: "4-6 分钟",
    stayFriendly: "适合快吃",
    areaHint: "C大学水塔西侧",
    quickReason: "热乎、便宜、离教学楼近。",
    markerTone: "#B85E46"
  },
  {
    id: "square-taco",
    name: "广场塔可站",
    campus: "C大学",
    zone: "中央广场外沿",
    cuisine: "墨西哥轻食",
    priceRange: "¥24-38",
    averagePrice: 31,
    walkingTime: 10,
    distanceLevel: 3,
    suitableGroupSize: [2, 5],
    paceType: "快吃",
    paceScore: 38,
    vibeLevel: "热闹",
    vibeScore: 64,
    busyLevelByTime: { breakfast: 1, lunch: 4, afternoonTea: 2, dinner: 4, lateNight: 1 },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["朋友拼单友好", "口味新鲜", "适合聊天", "轻负担"],
    recommendedFor: ["朋友一起", "换口味", "午餐"],
    signatureDishes: ["牛肉塔可", "鸡肉卷", "青柠玉米片"],
    aiReason: "想换换口味又不想吃太重，这家是高频备选。",
    studentNotes: ["两个人拼套餐更划算", "辣度偏轻"],
    image: "linear-gradient(135deg, #F0C87A 0%, #A95F55 100%)",
    coordinates: { x: 52, y: 45 },
    openingHours: "11:00-20:30",
    serviceSpeed: "6-8 分钟",
    stayFriendly: "适合坐 30-40 分钟",
    areaHint: "C大学中央广场东侧",
    quickReason: "吃腻常规中餐时很好用。",
    markerTone: "#B4664D"
  },
  {
    id: "corridor-curry",
    name: "连廊咖喱屋",
    campus: "C大学",
    zone: "连廊转角",
    cuisine: "日式咖喱",
    priceRange: "¥22-36",
    averagePrice: 28,
    walkingTime: 9,
    distanceLevel: 2,
    suitableGroupSize: [1, 4],
    paceType: "可坐久",
    paceScore: 52,
    vibeLevel: "安静",
    vibeScore: 28,
    busyLevelByTime: { breakfast: 1, lunch: 4, afternoonTea: 1, dinner: 4, lateNight: 1 },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["热乎", "适合一个人", "可以安静坐一会儿", "出餐稳"],
    recommendedFor: ["一个人晚饭", "想吃热乎的", "聊天"],
    signatureDishes: ["炸鸡咖喱饭", "土豆牛肉咖喱", "溏心蛋"],
    aiReason: "想吃温和又顶饱的，这家很少出错。",
    studentNotes: ["饭点人多但出餐稳定", "鸡排咖喱更受欢迎"],
    image: "linear-gradient(135deg, #EBC98F 0%, #B56B54 100%)",
    coordinates: { x: 59, y: 48 },
    openingHours: "10:30-20:30",
    serviceSpeed: "7-9 分钟",
    stayFriendly: "适合坐 40 分钟",
    areaHint: "C大学连廊南口",
    quickReason: "热乎又不重口，独自吃饭也很稳。",
    markerTone: "#A86448"
  },
  {
    id: "river-hotpot-cup",
    name: "河埠头火锅杯",
    campus: "D大学",
    zone: "河湾夜摊区",
    cuisine: "小火锅",
    priceRange: "¥26-42",
    averagePrice: 34,
    walkingTime: 14,
    distanceLevel: 4,
    suitableGroupSize: [2, 5],
    paceType: "可坐久",
    paceScore: 66,
    vibeLevel: "热闹",
    vibeScore: 70,
    busyLevelByTime: { breakfast: 1, lunch: 2, afternoonTea: 1, dinner: 4, lateNight: 4 },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: true,
    tags: ["夜宵常去", "热乎", "多人友好", "适合聊天"],
    recommendedFor: ["夜宵", "朋友小聚", "天气冷时"],
    signatureDishes: ["番茄牛肉锅", "菌菇锅", "手打虾滑"],
    aiReason: "夜里想吃热乎又想慢慢坐，这家更像聚会点。",
    studentNotes: ["9 点后最热闹", "双人锅最划算"],
    image: "linear-gradient(135deg, #E2B07E 0%, #7A4C4B 100%)",
    coordinates: { x: 19, y: 70 },
    openingHours: "17:00-00:30",
    serviceSpeed: "10-12 分钟",
    stayFriendly: "适合慢慢吃",
    areaHint: "D大学河湾夜摊口",
    quickReason: "冷天和夜宵都很对路。",
    markerTone: "#8E594A"
  },
  {
    id: "oldstreet-sugar",
    name: "老街糖油铺",
    campus: "D大学",
    zone: "牌坊后街",
    cuisine: "甜品糖水",
    priceRange: "¥12-24",
    averagePrice: 18,
    walkingTime: 12,
    distanceLevel: 3,
    suitableGroupSize: [1, 4],
    paceType: "可坐久",
    paceScore: 60,
    vibeLevel: "安静",
    vibeScore: 24,
    busyLevelByTime: { breakfast: 1, lunch: 1, afternoonTea: 4, dinner: 2, lateNight: 1 },
    isOpen: true,
    isPopularWithStudents: false,
    isLateNightFriendly: false,
    tags: ["下午茶友好", "安静", "适合聊天", "老街氛围"],
    recommendedFor: ["下午茶", "两个人聊天", "饭后甜口"],
    signatureDishes: ["桂花糯米藕", "红豆双皮奶", "糖油粑粑"],
    aiReason: "如果想找个不吵的角落坐会儿，这家更像隐藏选项。",
    studentNotes: ["工作日人不多", "店里偏安静"],
    image: "linear-gradient(135deg, #F1DDC4 0%, #A66F59 100%)",
    coordinates: { x: 27, y: 72 },
    openingHours: "12:00-21:00",
    serviceSpeed: "7 分钟左右",
    stayFriendly: "适合坐一小时",
    areaHint: "D大学老街牌坊后",
    quickReason: "想找安静甜品店时这家很稳。",
    markerTone: "#9D6A5A"
  },
  {
    id: "station-bao",
    name: "车站包子铺",
    campus: "D大学",
    zone: "河湾车站口",
    cuisine: "包点早餐",
    priceRange: "¥8-18",
    averagePrice: 13,
    walkingTime: 6,
    distanceLevel: 1,
    suitableGroupSize: [1, 2],
    paceType: "快吃",
    paceScore: 14,
    vibeLevel: "一般",
    vibeScore: 34,
    busyLevelByTime: { breakfast: 5, lunch: 2, afternoonTea: 1, dinner: 1, lateNight: 1 },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["早餐友好", "性价比高", "出餐快", "一个人友好"],
    recommendedFor: ["早课前", "一个人", "便宜解决"],
    signatureDishes: ["鲜肉包", "梅干菜包", "豆浆"],
    aiReason: "早上图快图便宜时，这家是非常直给的答案。",
    studentNotes: ["7:30 左右最忙", "豆浆常常先卖完"],
    image: "linear-gradient(135deg, #F3E2B5 0%, #B3794B 100%)",
    coordinates: { x: 35, y: 69 },
    openingHours: "06:30-13:30",
    serviceSpeed: "2-3 分钟",
    stayFriendly: "适合带走",
    areaHint: "D大学河湾车站旁",
    quickReason: "早课赶路时比便利店更靠谱。",
    markerTone: "#A97145"
  },
  {
    id: "design-salad",
    name: "设计楼沙拉碗",
    campus: "E大学",
    zone: "设计楼底层",
    cuisine: "沙拉轻食",
    priceRange: "¥24-38",
    averagePrice: 30,
    walkingTime: 6,
    distanceLevel: 1,
    suitableGroupSize: [1, 3],
    paceType: "快吃",
    paceScore: 36,
    vibeLevel: "安静",
    vibeScore: 20,
    busyLevelByTime: { breakfast: 1, lunch: 4, afternoonTea: 2, dinner: 2, lateNight: 1 },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["轻负担", "适合一个人", "安静", "出餐快"],
    recommendedFor: ["一个人午餐", "想吃轻一点", "赶作业间隙"],
    signatureDishes: ["鸡胸肉谷物碗", "烟熏三文鱼沙拉", "无糖酸奶杯"],
    aiReason: "想吃得轻一点又不想太久，这家很顺手。",
    studentNotes: ["酱料要另外选", "午餐打包单很多"],
    image: "linear-gradient(135deg, #DDE7C7 0%, #7C9878 100%)",
    coordinates: { x: 67, y: 72 },
    openingHours: "10:00-20:00",
    serviceSpeed: "5-6 分钟",
    stayFriendly: "适合快吃",
    areaHint: "E大学设计楼一层",
    quickReason: "轻负担需求时很好用。",
    markerTone: "#6F8C6E"
  },
  {
    id: "slope-pasta",
    name: "坡道意面社",
    campus: "E大学",
    zone: "杉林坡道中段",
    cuisine: "意面西餐",
    priceRange: "¥32-48",
    averagePrice: 39,
    walkingTime: 9,
    distanceLevel: 2,
    suitableGroupSize: [2, 5],
    paceType: "可坐久",
    paceScore: 72,
    vibeLevel: "一般",
    vibeScore: 48,
    busyLevelByTime: { breakfast: 1, lunch: 2, afternoonTea: 2, dinner: 4, lateNight: 1 },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["适合聊天", "聚餐不容易踩雷", "拍照好看", "坐久舒服"],
    recommendedFor: ["朋友晚饭", "小聚", "聊天"],
    signatureDishes: ["奶油蘑菇意面", "番茄海鲜意面", "烤南瓜"],
    aiReason: "两三个人慢慢吃、顺便聊会儿时，这家比较稳。",
    studentNotes: ["晚上 7 点后最忙", "意面出餐比焗饭快"],
    image: "linear-gradient(135deg, #EED4B5 0%, #B47762 100%)",
    coordinates: { x: 74, y: 73 },
    openingHours: "11:00-21:30",
    serviceSpeed: "10-12 分钟",
    stayFriendly: "适合慢慢吃",
    areaHint: "E大学杉林坡道中段",
    quickReason: "想吃得稍微正式一点时可以来。",
    markerTone: "#A56E5E"
  },
  {
    id: "forest-korean",
    name: "杉林韩食屋",
    campus: "E大学",
    zone: "杉林转角",
    cuisine: "韩式小馆",
    priceRange: "¥28-42",
    averagePrice: 34,
    walkingTime: 10,
    distanceLevel: 3,
    suitableGroupSize: [2, 5],
    paceType: "可坐久",
    paceScore: 64,
    vibeLevel: "热闹",
    vibeScore: 62,
    busyLevelByTime: { breakfast: 1, lunch: 3, afternoonTea: 1, dinner: 5, lateNight: 2 },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["聚餐不容易踩雷", "热乎", "适合聊天", "打完球适合来"],
    recommendedFor: ["朋友聚餐", "运动后", "晚饭"],
    signatureDishes: ["部队锅", "芝士鸡排", "石锅拌饭"],
    aiReason: "人多一点、想吃热乎又想聊聊天时很适合。",
    studentNotes: ["部队锅两人点最合适", "晚上高峰排队明显"],
    image: "linear-gradient(135deg, #E9C086 0%, #8D5A5C 100%)",
    coordinates: { x: 82, y: 70 },
    openingHours: "11:00-22:00",
    serviceSpeed: "9-12 分钟",
    stayFriendly: "适合坐久",
    areaHint: "E大学杉林转角广场",
    quickReason: "想聚餐又不想太正式时很好用。",
    markerTone: "#86565D"
  }
];

export const campusZones: CampusZone[] = [
  {
    id: "A大学",
    label: "A大学",
    zoneName: "镜湖校区",
    description: "新生和文科院系集中，步行动线最密集。",
    nearby: "镜湖广场",
    color: "#F6D5A5",
    textColor: "#7A4A1E",
    x: 11,
    y: 12,
    width: 22,
    height: 20
  },
  {
    id: "B大学",
    label: "B大学",
    zoneName: "榕树校区",
    description: "体育场和宿舍群相连，夜生活更活跃。",
    nearby: "榕荫球场",
    color: "#D7E9B1",
    textColor: "#36522B",
    x: 67,
    y: 11,
    width: 20,
    height: 21
  },
  {
    id: "C大学",
    label: "C大学",
    zoneName: "水塔校区",
    description: "校际换乘中心，聚餐和会面最方便。",
    nearby: "中央水塔",
    color: "#F7C8B4",
    textColor: "#6E3526",
    x: 39,
    y: 31,
    width: 24,
    height: 22
  },
  {
    id: "D大学",
    label: "D大学",
    zoneName: "河湾校区",
    description: "老牌生活区，夜宵和家常菜更集中。",
    nearby: "河湾车站",
    color: "#BEE0F6",
    textColor: "#244E6A",
    x: 15,
    y: 57,
    width: 23,
    height: 21
  },
  {
    id: "E大学",
    label: "E大学",
    zoneName: "杉林校区",
    description: "研究生和设计学院扎堆，咖啡与轻食多。",
    nearby: "杉林坡道",
    color: "#E8D6F7",
    textColor: "#4B3D68",
    x: 63,
    y: 58,
    width: 22,
    height: 20
  }
];

const baseRestaurants: Restaurant[] = [
  {
    id: "lakeside-noodle",
    name: "湖畔粉面社",
    campus: "A大学",
    zone: "镜湖食集",
    cuisine: "粉面",
    priceRange: "¥12-22",
    averagePrice: 18,
    walkingTime: 5,
    distanceLevel: 1,
    suitableGroupSize: [1, 3],
    paceType: "快吃",
    paceScore: 18,
    vibeLevel: "一般",
    vibeScore: 40,
    busyLevelByTime: {
      breakfast: 3,
      lunch: 5,
      afternoonTea: 1,
      dinner: 4,
      lateNight: 2
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["下课快吃友好", "性价比高", "出餐快", "适合一个人"],
    recommendedFor: ["一个人", "下课晚饭", "赶课快吃"],
    signatureDishes: ["酸汤肥牛米线", "脆哨拌粉", "冰豆浆"],
    aiReason: "预算低、离教学楼近，五分钟就能解决一顿热乎的。",
    studentNotes: ["午餐高峰翻台快，但排队一般不超过十分钟", "一个人坐吧台不会尴尬"],
    image: "linear-gradient(135deg, #F8D69A 0%, #F3A76A 100%)",
    coordinates: { x: 24, y: 19 },
    openingHours: "08:00-21:00",
    serviceSpeed: "5-8 分钟出餐",
    stayFriendly: "更适合快吃，不建议久坐",
    areaHint: "靠近 A大学人文楼和镜湖广场",
    quickReason: "下课后绕个弯就能吃上热乎的。",
    markerTone: "#E08F52"
  },
  {
    id: "cloud-coffee-lab",
    name: "云朵咖啡研究所",
    campus: "A大学",
    zone: "镜湖东街",
    cuisine: "咖啡轻食",
    priceRange: "¥26-38",
    averagePrice: 32,
    walkingTime: 6,
    distanceLevel: 2,
    suitableGroupSize: [1, 4],
    paceType: "可坐久",
    paceScore: 84,
    vibeLevel: "安静",
    vibeScore: 18,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 2,
      afternoonTea: 4,
      dinner: 2,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["适合和教授见面", "可以安静坐一会儿", "适合聊天", "下午茶友好"],
    recommendedFor: ["教授会面", "下午茶", "适合聊天"],
    signatureDishes: ["桂花冷萃", "贝果三明治", "柚子气泡美式"],
    aiReason: "环境稳、音乐轻，适合聊事情又不显得太正式。",
    studentNotes: ["靠窗位置下午光线很好", "咖啡不是最强项，但环境真的稳"],
    image: "linear-gradient(135deg, #F8E7C9 0%, #CFA7A1 100%)",
    coordinates: { x: 17, y: 18 },
    openingHours: "09:00-20:30",
    serviceSpeed: "饮品 6 分钟左右",
    stayFriendly: "可坐 1-2 小时，插座位置较多",
    areaHint: "A大学图书馆南侧",
    quickReason: "想找体面一点的下午茶，这里最稳。",
    markerTone: "#B57A73"
  },
  {
    id: "bridge-roast",
    name: "桥头烧腊档",
    campus: "A大学",
    zone: "镜湖北门",
    cuisine: "粤式快餐",
    priceRange: "¥18-30",
    averagePrice: 24,
    walkingTime: 8,
    distanceLevel: 2,
    suitableGroupSize: [1, 4],
    paceType: "快吃",
    paceScore: 28,
    vibeLevel: "热闹",
    vibeScore: 68,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 5,
      afternoonTea: 1,
      dinner: 4,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["下课快吃友好", "肉量稳", "打饭式省脑子", "出餐快"],
    recommendedFor: ["赶课快吃", "朋友拼桌", "一人快餐"],
    signatureDishes: ["双拼烧鸭饭", "叉烧滑蛋饭", "例汤"],
    aiReason: "选择直接，肉量稳定，适合不想纠结的时候。",
    studentNotes: ["12 点前后会排队", "加钱双拼最划算"],
    image: "linear-gradient(135deg, #E8B678 0%, #D86C4E 100%)",
    coordinates: { x: 30, y: 24 },
    openingHours: "10:30-20:30",
    serviceSpeed: "3-5 分钟出餐",
    stayFriendly: "就餐节奏快，适合快速解决",
    areaHint: "A大学北门公交站旁",
    quickReason: "不想选太久时，这家几乎不会踩雷。",
    markerTone: "#C46342"
  },
  {
    id: "stadium-beef",
    name: "篮板边牛肉馆",
    campus: "B大学",
    zone: "榕荫球场",
    cuisine: "牛肉饭锅",
    priceRange: "¥28-45",
    averagePrice: 35,
    walkingTime: 9,
    distanceLevel: 3,
    suitableGroupSize: [2, 5],
    paceType: "快吃",
    paceScore: 35,
    vibeLevel: "热闹",
    vibeScore: 74,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 4,
      afternoonTea: 1,
      dinner: 5,
      lateNight: 3
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["打完球适合来", "肉量顶", "多人分着点舒服", "热乎"],
    recommendedFor: ["打完球", "朋友聚餐", "重口补给"],
    signatureDishes: ["厚切牛肋条锅", "双拼牛肉饭", "辣白菜汤"],
    aiReason: "运动后想吃扎实一点，这家分量和热量都到位。",
    studentNotes: ["晚上球赛结束后一波人会涌进来", "点锅比单盖饭更满足"],
    image: "linear-gradient(135deg, #C86C52 0%, #F3BF7B 100%)",
    coordinates: { x: 84, y: 20 },
    openingHours: "11:00-22:00",
    serviceSpeed: "8-12 分钟出餐",
    stayFriendly: "适合吃饱就走，聊天可待 40 分钟左右",
    areaHint: "B大学体育馆西门外",
    quickReason: "打完球就近补给，几乎是固定路线。",
    markerTone: "#AF563B"
  },
  {
    id: "late-breeze-skewers",
    name: "晚风串局",
    campus: "B大学",
    zone: "榕树夜街",
    cuisine: "烧烤夜宵",
    priceRange: "¥35-60",
    averagePrice: 42,
    walkingTime: 12,
    distanceLevel: 4,
    suitableGroupSize: [3, 6],
    paceType: "可坐久",
    paceScore: 70,
    vibeLevel: "热闹",
    vibeScore: 92,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 1,
      afternoonTea: 1,
      dinner: 3,
      lateNight: 5
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: true,
    tags: ["夜宵常去", "适合聊天", "多人不尴尬", "聚餐不容易踩雷"],
    recommendedFor: ["夜宵", "聚餐", "比赛结束后续摊"],
    signatureDishes: ["蒜香肥牛串", "烤菠萝", "冰镇乌梅汁"],
    aiReason: "适合一群人慢慢坐，聊到宿舍门禁前再回去。",
    studentNotes: ["周末 10 点后比较吵", "多人去一定先占外摆桌"],
    image: "linear-gradient(135deg, #514A7A 0%, #D66B58 100%)",
    coordinates: { x: 77, y: 18 },
    openingHours: "17:30-01:00",
    serviceSpeed: "首轮 12 分钟左右",
    stayFriendly: "很适合坐久聊天",
    areaHint: "B大学南门夜市入口",
    quickReason: "想要有氛围的夜宵，这家比店名还稳。",
    markerTone: "#8F596F"
  },
  {
    id: "banyan-tea-house",
    name: "林荫茶舍",
    campus: "B大学",
    zone: "榕树书街",
    cuisine: "茶饮简餐",
    priceRange: "¥28-42",
    averagePrice: 36,
    walkingTime: 10,
    distanceLevel: 3,
    suitableGroupSize: [2, 4],
    paceType: "可坐久",
    paceScore: 79,
    vibeLevel: "安静",
    vibeScore: 24,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 2,
      afternoonTea: 4,
      dinner: 2,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: false,
    isLateNightFriendly: false,
    tags: ["适合和教授见面", "安静", "下午茶友好", "环境稳"],
    recommendedFor: ["教授会面", "聊天", "看资料"],
    signatureDishes: ["桂花乌龙拿铁", "鸡肉可颂", "伯爵红茶卷"],
    aiReason: "比咖啡店更安静，适合带着材料坐下来聊。",
    studentNotes: ["工作日下午人不算多", "想正式一点可以坐里面包厢位"],
    image: "linear-gradient(135deg, #D6E0C4 0%, #A5825A 100%)",
    coordinates: { x: 70, y: 18 },
    openingHours: "10:00-20:00",
    serviceSpeed: "饮品和轻食 8 分钟",
    stayFriendly: "适合待 1-2 小时",
    areaHint: "B大学书店后街",
    quickReason: "见老师又不想太商务，这里刚好。",
    markerTone: "#7C6C4A"
  },
  {
    id: "water-tower-pizza",
    name: "水塔披萨仓",
    campus: "C大学",
    zone: "中央广场",
    cuisine: "披萨西餐",
    priceRange: "¥42-68",
    averagePrice: 48,
    walkingTime: 14,
    distanceLevel: 4,
    suitableGroupSize: [3, 6],
    paceType: "可坐久",
    paceScore: 72,
    vibeLevel: "一般",
    vibeScore: 55,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 3,
      afternoonTea: 2,
      dinner: 5,
      lateNight: 2
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["聚餐不容易踩雷", "适合聊天", "多人分食友好", "拍照好看"],
    recommendedFor: ["朋友聚餐", "社团小庆祝", "带家长"],
    signatureDishes: ["烟熏培根披萨", "蘑菇白酱意面", "柠檬苏打"],
    aiReason: "多人去好点菜，口味安全，社交场合不容易翻车。",
    studentNotes: ["晚餐排队靠前台叫号", "4 人点两张披萨最稳"],
    image: "linear-gradient(135deg, #F1D7AB 0%, #C66154 100%)",
    coordinates: { x: 58, y: 36 },
    openingHours: "11:00-21:30",
    serviceSpeed: "12-15 分钟",
    stayFriendly: "适合慢慢吃，聊天氛围轻松",
    areaHint: "C大学水塔南广场",
    quickReason: "聚餐不想踩雷时，这家最像保险选项。",
    markerTone: "#C76957"
  },
  {
    id: "window-rice-soup",
    name: "窗边汤饭屋",
    campus: "C大学",
    zone: "连廊小街",
    cuisine: "韩式汤饭",
    priceRange: "¥20-32",
    averagePrice: 26,
    walkingTime: 6,
    distanceLevel: 2,
    suitableGroupSize: [1, 3],
    paceType: "快吃",
    paceScore: 32,
    vibeLevel: "安静",
    vibeScore: 30,
    busyLevelByTime: {
      breakfast: 2,
      lunch: 4,
      afternoonTea: 1,
      dinner: 4,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["热乎", "适合一个人", "下雨天友好", "下课快吃友好"],
    recommendedFor: ["一个人", "下课晚饭", "想吃热乎的"],
    signatureDishes: ["牛骨汤饭", "辣白菜豆腐锅", "海苔饭团"],
    aiReason: "想吃热乎的又不想花太久，这家很对路。",
    studentNotes: ["靠窗位适合一个人坐着发呆", "冬天来的人明显更多"],
    image: "linear-gradient(135deg, #F0D39C 0%, #D4705F 100%)",
    coordinates: { x: 43, y: 36 },
    openingHours: "09:30-20:30",
    serviceSpeed: "6-9 分钟",
    stayFriendly: "吃完可以再坐 20 分钟左右",
    areaHint: "C大学教学连廊旁",
    quickReason: "一个人、预算一般、想吃热乎的时很好用。",
    markerTone: "#B06353"
  },
  {
    id: "court-rice-grill",
    name: "操场后门烤肉饭",
    campus: "C大学",
    zone: "后门小吃带",
    cuisine: "烤肉饭",
    priceRange: "¥22-34",
    averagePrice: 28,
    walkingTime: 7,
    distanceLevel: 2,
    suitableGroupSize: [1, 4],
    paceType: "快吃",
    paceScore: 26,
    vibeLevel: "热闹",
    vibeScore: 70,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 4,
      afternoonTea: 1,
      dinner: 5,
      lateNight: 2
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["打完球适合来", "肉香稳定", "出餐快", "下课快吃友好"],
    recommendedFor: ["运动后", "朋友拼桌", "晚饭快吃"],
    signatureDishes: ["炭烤五花饭", "照烧鸡腿饭", "海盐柠檬茶"],
    aiReason: "球场动线顺手，出餐快，适合运动后一波人冲过去。",
    studentNotes: ["酱汁偏甜，喜欢重口的可以加辣", "晚饭时段常常坐满"],
    image: "linear-gradient(135deg, #E8BE7D 0%, #BC5D48 100%)",
    coordinates: { x: 50, y: 35 },
    openingHours: "10:30-21:30",
    serviceSpeed: "4-6 分钟",
    stayFriendly: "更适合吃完就走",
    areaHint: "C大学操场后门",
    quickReason: "运动完想吃肉，这家是顺手解法。",
    markerTone: "#B75B44"
  },
  {
    id: "river-pho",
    name: "河湾越南粉",
    campus: "D大学",
    zone: "河岸慢街",
    cuisine: "越南粉",
    priceRange: "¥24-36",
    averagePrice: 29,
    walkingTime: 11,
    distanceLevel: 3,
    suitableGroupSize: [1, 4],
    paceType: "可坐久",
    paceScore: 58,
    vibeLevel: "安静",
    vibeScore: 34,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 3,
      afternoonTea: 2,
      dinner: 3,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: false,
    isLateNightFriendly: false,
    tags: ["适合聊天", "空气感好", "一个人不挤", "想换口味时可去"],
    recommendedFor: ["聊天", "一个人慢慢吃", "轻负担晚饭"],
    signatureDishes: ["牛肉河粉", "香茅鸡米纸卷", "青柠苏打"],
    aiReason: "口味清爽，不会太油腻，适合想坐下来慢一点。",
    studentNotes: ["靠河边那排位置很舒服", "周中晚上比周末安静不少"],
    image: "linear-gradient(135deg, #C6E6D4 0%, #87B7A0 100%)",
    coordinates: { x: 19, y: 61 },
    openingHours: "11:00-20:30",
    serviceSpeed: "8 分钟左右",
    stayFriendly: "适合坐 1 小时左右",
    areaHint: "D大学河湾步道边",
    quickReason: "想换换口味又不想太闹，可以来这里。",
    markerTone: "#60937D"
  },
  {
    id: "night-owl-canteen",
    name: "南门夜猫食堂",
    campus: "D大学",
    zone: "南门生活区",
    cuisine: "砂锅炒饭",
    priceRange: "¥16-28",
    averagePrice: 22,
    walkingTime: 9,
    distanceLevel: 2,
    suitableGroupSize: [1, 4],
    paceType: "快吃",
    paceScore: 24,
    vibeLevel: "热闹",
    vibeScore: 76,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 2,
      afternoonTea: 1,
      dinner: 4,
      lateNight: 5
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: true,
    tags: ["夜宵常去", "性价比高", "热乎", "出餐快"],
    recommendedFor: ["夜宵", "宿舍加餐", "一个人快吃"],
    signatureDishes: ["腊味砂锅饭", "香锅炒面", "紫菜蛋花汤"],
    aiReason: "夜里还想吃点热乎的，这家价格和营业时间都很学生。",
    studentNotes: ["11 点后人会突然变多", "炒饭偏油但很顶饱"],
    image: "linear-gradient(135deg, #193F59 0%, #E49A62 100%)",
    coordinates: { x: 34, y: 62 },
    openingHours: "17:00-01:30",
    serviceSpeed: "5-7 分钟",
    stayFriendly: "适合快吃，深夜翻台很快",
    areaHint: "D大学南门宿舍区口",
    quickReason: "夜宵预算低又想吃热乎的，直接来。",
    markerTone: "#9F6B48"
  },
  {
    id: "osmanthus-bistro",
    name: "桂花院小馆",
    campus: "D大学",
    zone: "老街庭院",
    cuisine: "家常江浙",
    priceRange: "¥32-48",
    averagePrice: 38,
    walkingTime: 13,
    distanceLevel: 4,
    suitableGroupSize: [2, 5],
    paceType: "可坐久",
    paceScore: 73,
    vibeLevel: "安静",
    vibeScore: 28,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 3,
      afternoonTea: 1,
      dinner: 4,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: false,
    isLateNightFriendly: false,
    tags: ["适合和教授见面", "带家长不尴尬", "环境稳", "可以慢慢聊"],
    recommendedFor: ["教授会面", "见家长", "小聚"],
    signatureDishes: ["桂花糖藕", "杭椒牛柳", "清蒸豆腐"],
    aiReason: "整体安静有分寸，适合稍微正式一点的饭局。",
    studentNotes: ["包厢要提前订", "点家常热菜更稳，不必点太多"],
    image: "linear-gradient(135deg, #EFE2C0 0%, #9D704A 100%)",
    coordinates: { x: 27, y: 60 },
    openingHours: "11:00-21:00",
    serviceSpeed: "10-15 分钟",
    stayFriendly: "适合坐久，适合谈事情",
    areaHint: "D大学老街牌坊里",
    quickReason: "需要体面又不想太贵时，这家很合适。",
    markerTone: "#8D613E"
  },
  {
    id: "grad-cafe",
    name: "研究生公社 Cafe",
    campus: "E大学",
    zone: "杉林书坡",
    cuisine: "咖啡早午餐",
    priceRange: "¥28-40",
    averagePrice: 33,
    walkingTime: 4,
    distanceLevel: 1,
    suitableGroupSize: [1, 4],
    paceType: "可坐久",
    paceScore: 88,
    vibeLevel: "安静",
    vibeScore: 16,
    busyLevelByTime: {
      breakfast: 2,
      lunch: 3,
      afternoonTea: 4,
      dinner: 2,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["适合和教授见面", "可以安静坐一会儿", "适合赶作业", "下午茶友好"],
    recommendedFor: ["教授会面", "一个人坐会儿", "下午茶"],
    signatureDishes: ["燕麦拿铁", "火腿芝士可颂", "法式吐司"],
    aiReason: "近、安静、体面，适合带电脑或带材料坐一会儿。",
    studentNotes: ["下午三点后较忙", "二楼长桌很适合两个人聊事情"],
    image: "linear-gradient(135deg, #F6E3B4 0%, #8B7EA6 100%)",
    coordinates: { x: 67, y: 62 },
    openingHours: "08:30-21:00",
    serviceSpeed: "饮品 5 分钟，轻食 10 分钟",
    stayFriendly: "很适合久坐",
    areaHint: "E大学研究生公寓楼下",
    quickReason: "想安静坐一会儿时，这家最像据点。",
    markerTone: "#7A6D93"
  },
  {
    id: "relax-plate",
    name: "松弛饭堂·木盘餐",
    campus: "E大学",
    zone: "杉林中庭",
    cuisine: "创意简餐",
    priceRange: "¥26-38",
    averagePrice: 31,
    walkingTime: 7,
    distanceLevel: 2,
    suitableGroupSize: [1, 4],
    paceType: "可坐久",
    paceScore: 68,
    vibeLevel: "一般",
    vibeScore: 46,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 4,
      afternoonTea: 2,
      dinner: 3,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["适合聊天", "拍照好看", "一个人也不突兀", "坐久舒服"],
    recommendedFor: ["一个人放空", "朋友轻松聊天", "慢节奏用餐"],
    signatureDishes: ["木盘鸡腿藜麦饭", "南瓜浓汤", "柚香沙拉"],
    aiReason: "节奏松、座位舒服，适合想慢一点吃的时候。",
    studentNotes: ["中午学生不少，但翻台不快", "木盘餐偏清爽，重口慎点"],
    image: "linear-gradient(135deg, #F0DCC4 0%, #8DB09B 100%)",
    coordinates: { x: 74, y: 61 },
    openingHours: "10:30-20:30",
    serviceSpeed: "8-10 分钟",
    stayFriendly: "适合坐 1 小时以上",
    areaHint: "E大学设计楼和中庭之间",
    quickReason: "不赶时间时，这里很适合慢慢吃。",
    markerTone: "#78967C"
  },
  {
    id: "neon-noodle-lab",
    name: "霓虹拌面实验室",
    campus: "E大学",
    zone: "杉林坡道",
    cuisine: "拌面小吃",
    priceRange: "¥15-24",
    averagePrice: 19,
    walkingTime: 5,
    distanceLevel: 1,
    suitableGroupSize: [1, 3],
    paceType: "快吃",
    paceScore: 14,
    vibeLevel: "一般",
    vibeScore: 52,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 4,
      afternoonTea: 2,
      dinner: 4,
      lateNight: 3
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: true,
    tags: ["性价比高", "下课快吃友好", "夜宵友好", "适合一个人"],
    recommendedFor: ["下课晚饭", "夜宵", "一个人快吃"],
    signatureDishes: ["油泼拌面", "椒麻鸡丝面", "冰粉"],
    aiReason: "便宜、近、出餐快，是很多人懒得想时的默认项。",
    studentNotes: ["加份溏心蛋刚好", "晚上 9 点后比饭点更从容"],
    image: "linear-gradient(135deg, #F5C96A 0%, #C15A66 100%)",
    coordinates: { x: 81, y: 63 },
    openingHours: "11:00-23:30",
    serviceSpeed: "4 分钟左右",
    stayFriendly: "更适合快吃，不建议久坐",
    areaHint: "E大学杉林坡道拐角",
    quickReason: "一个人赶时间又想省钱时特别顺手。",
    markerTone: "#B25958"
  },
  {
    id: "morning-roll-stop",
    name: "晨光饭团站",
    campus: "A大学",
    zone: "镜湖西巷",
    cuisine: "早餐轻食",
    priceRange: "¥10-18",
    averagePrice: 14,
    walkingTime: 4,
    distanceLevel: 1,
    suitableGroupSize: [1, 2],
    paceType: "快吃",
    paceScore: 12,
    vibeLevel: "一般",
    vibeScore: 34,
    busyLevelByTime: {
      breakfast: 5,
      lunch: 2,
      afternoonTea: 1,
      dinner: 1,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["下课快吃友好", "性价比高", "出餐快", "适合一个人"],
    recommendedFor: ["早八", "赶课快吃", "一个人"],
    signatureDishes: ["溏心蛋饭团", "豆乳燕麦杯", "热美式"],
    aiReason: "早上不想排队，这家四分钟就能拿走。",
    studentNotes: ["7 点半后开始排队", "饭团热压后更香"],
    image: "linear-gradient(135deg, #F7D98A 0%, #B86A53 100%)",
    coordinates: { x: 18, y: 18 },
    openingHours: "07:00-14:00",
    serviceSpeed: "2-4 分钟",
    stayFriendly: "更适合带走",
    areaHint: "A大学镜湖西巷口",
    quickReason: "早八前最省时间的一站。",
    markerTone: "#C1784F"
  },
  {
    id: "slope-braised-rice",
    name: "半坡焖饭小屋",
    campus: "A大学",
    zone: "镜湖后街",
    cuisine: "焖饭",
    priceRange: "¥18-28",
    averagePrice: 23,
    walkingTime: 9,
    distanceLevel: 2,
    suitableGroupSize: [1, 4],
    paceType: "快吃",
    paceScore: 30,
    vibeLevel: "一般",
    vibeScore: 44,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 4,
      afternoonTea: 1,
      dinner: 4,
      lateNight: 2
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["热乎", "下课快吃友好", "适合一个人", "性价比高"],
    recommendedFor: ["下课晚饭", "一个人", "想吃热乎的"],
    signatureDishes: ["土豆牛肉焖饭", "香菇鸡腿焖饭", "海带汤"],
    aiReason: "热乎、饱腹、价格稳，很多人会在晚课前来一份。",
    studentNotes: ["焖饭上桌慢一点，但很稳", "加卤蛋很值"],
    image: "linear-gradient(135deg, #E5C36F 0%, #A65A44 100%)",
    coordinates: { x: 30, y: 28 },
    openingHours: "10:30-21:00",
    serviceSpeed: "8-10 分钟",
    stayFriendly: "适合吃完就走",
    areaHint: "A大学镜湖后街",
    quickReason: "想吃热乎米饭时很少失手。",
    markerTone: "#A86046"
  },
  {
    id: "old-book-dessert",
    name: "旧书街甜汤铺",
    campus: "A大学",
    zone: "旧书街",
    cuisine: "糖水甜品",
    priceRange: "¥14-24",
    averagePrice: 19,
    walkingTime: 7,
    distanceLevel: 2,
    suitableGroupSize: [1, 3],
    paceType: "可坐久",
    paceScore: 64,
    vibeLevel: "安静",
    vibeScore: 22,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 2,
      afternoonTea: 4,
      dinner: 3,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["下午茶友好", "适合一个人", "可以安静坐一会儿", "适合聊天"],
    recommendedFor: ["下午茶", "一个人坐会儿", "聊天"],
    signatureDishes: ["杨枝甘露", "双皮奶", "芋圆烧仙草"],
    aiReason: "想吃点甜的缓一缓时，这家氛围刚好。",
    studentNotes: ["工作日下午更安静", "双皮奶是常点项"],
    image: "linear-gradient(135deg, #F7E0BE 0%, #C98F75 100%)",
    coordinates: { x: 12, y: 22 },
    openingHours: "11:30-21:30",
    serviceSpeed: "5-7 分钟",
    stayFriendly: "适合坐 40 分钟左右",
    areaHint: "A大学旧书街口",
    quickReason: "下午想歇一下时很顺手。",
    markerTone: "#B07E64"
  },
  {
    id: "taco-court",
    name: "球场边塔可屋",
    campus: "B大学",
    zone: "球场东口",
    cuisine: "墨西哥小吃",
    priceRange: "¥26-39",
    averagePrice: 31,
    walkingTime: 8,
    distanceLevel: 2,
    suitableGroupSize: [2, 4],
    paceType: "快吃",
    paceScore: 34,
    vibeLevel: "热闹",
    vibeScore: 78,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 3,
      afternoonTea: 2,
      dinner: 5,
      lateNight: 2
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["打完球适合来", "适合聊天", "出餐快", "多人也方便"],
    recommendedFor: ["打完球", "朋友一起", "重口快吃"],
    signatureDishes: ["牛肉塔可", "鸡肉卷", "玉米片拼盘"],
    aiReason: "运动后想吃点有味道的，这家节奏和分量都在线。",
    studentNotes: ["套餐比单点划算", "晚饭高峰外带多"],
    image: "linear-gradient(135deg, #F2C36D 0%, #A84F48 100%)",
    coordinates: { x: 84, y: 16 },
    openingHours: "11:00-21:30",
    serviceSpeed: "5-6 分钟",
    stayFriendly: "适合快吃和外带",
    areaHint: "B大学球场东口",
    quickReason: "打完球想换口味时很好用。",
    markerTone: "#B55A46"
  },
  {
    id: "banyan-pan-fry",
    name: "榕下生煎社",
    campus: "B大学",
    zone: "榕树北巷",
    cuisine: "生煎锅贴",
    priceRange: "¥15-24",
    averagePrice: 18,
    walkingTime: 6,
    distanceLevel: 1,
    suitableGroupSize: [1, 3],
    paceType: "快吃",
    paceScore: 18,
    vibeLevel: "一般",
    vibeScore: 42,
    busyLevelByTime: {
      breakfast: 4,
      lunch: 4,
      afternoonTea: 1,
      dinner: 3,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["下课快吃友好", "性价比高", "出餐快", "适合一个人"],
    recommendedFor: ["赶课", "一个人", "省钱快吃"],
    signatureDishes: ["鲜肉生煎", "虾仁锅贴", "豆浆"],
    aiReason: "离宿舍和教室都不远，省钱又快。",
    studentNotes: ["早餐时段最忙", "锅贴比生煎更脆"],
    image: "linear-gradient(135deg, #F3D29D 0%, #C56E4E 100%)",
    coordinates: { x: 69, y: 28 },
    openingHours: "07:30-19:30",
    serviceSpeed: "3-5 分钟",
    stayFriendly: "适合带走或快吃",
    areaHint: "B大学榕树北巷",
    quickReason: "预算有限时几乎不用犹豫。",
    markerTone: "#B96749"
  },
  {
    id: "dorm-wrap-cart",
    name: "宿舍口卷饼车",
    campus: "B大学",
    zone: "宿舍南口",
    cuisine: "卷饼小吃",
    priceRange: "¥13-22",
    averagePrice: 17,
    walkingTime: 5,
    distanceLevel: 1,
    suitableGroupSize: [1, 2],
    paceType: "快吃",
    paceScore: 12,
    vibeLevel: "热闹",
    vibeScore: 60,
    busyLevelByTime: {
      breakfast: 2,
      lunch: 3,
      afternoonTea: 1,
      dinner: 4,
      lateNight: 3
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: true,
    tags: ["性价比高", "下课快吃友好", "夜宵友好", "适合一个人"],
    recommendedFor: ["夜里加餐", "下课晚饭", "一个人"],
    signatureDishes: ["鸡柳卷饼", "双蛋土豆卷", "酸梅汤"],
    aiReason: "晚课后饿得快时，顺手买一份最省事。",
    studentNotes: ["晚饭后半小时人最多", "加辣更过瘾"],
    image: "linear-gradient(135deg, #F0C77C 0%, #915E58 100%)",
    coordinates: { x: 74, y: 14 },
    openingHours: "11:00-23:00",
    serviceSpeed: "2-4 分钟",
    stayFriendly: "适合边走边吃或带走",
    areaHint: "B大学宿舍南口",
    quickReason: "晚课后想立刻垫肚子时最顺手。",
    markerTone: "#9A645A"
  },
  {
    id: "tower-curry-house",
    name: "塔下咖喱厨房",
    campus: "C大学",
    zone: "水塔西街",
    cuisine: "日式咖喱",
    priceRange: "¥24-36",
    averagePrice: 29,
    walkingTime: 8,
    distanceLevel: 2,
    suitableGroupSize: [1, 4],
    paceType: "快吃",
    paceScore: 36,
    vibeLevel: "一般",
    vibeScore: 45,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 4,
      afternoonTea: 1,
      dinner: 4,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["热乎", "适合一个人", "下课快吃友好", "出餐快"],
    recommendedFor: ["一个人", "下课晚饭", "想吃热乎的"],
    signatureDishes: ["炸鸡咖喱饭", "温泉蛋咖喱", "冰乌龙茶"],
    aiReason: "热乎又不算重，适合多数晚饭场景。",
    studentNotes: ["中午翻台很快", "加温泉蛋是固定点法"],
    image: "linear-gradient(135deg, #E2B663 0%, #A9553F 100%)",
    coordinates: { x: 41, y: 39 },
    openingHours: "10:30-21:00",
    serviceSpeed: "6-8 分钟",
    stayFriendly: "适合吃完就走",
    areaHint: "C大学水塔西街",
    quickReason: "想吃热乎米饭时比较稳。",
    markerTone: "#A95C3F"
  },
  {
    id: "link-salad-bowl",
    name: "连桥沙拉碗",
    campus: "C大学",
    zone: "空中连桥",
    cuisine: "轻食沙拉",
    priceRange: "¥24-38",
    averagePrice: 30,
    walkingTime: 5,
    distanceLevel: 1,
    suitableGroupSize: [1, 3],
    paceType: "快吃",
    paceScore: 26,
    vibeLevel: "安静",
    vibeScore: 24,
    busyLevelByTime: {
      breakfast: 2,
      lunch: 4,
      afternoonTea: 2,
      dinner: 2,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: false,
    isLateNightFriendly: false,
    tags: ["适合一个人", "清爽", "可以安静坐一会儿", "出餐快"],
    recommendedFor: ["一个人", "轻负担午餐", "赶论文时"],
    signatureDishes: ["鸡胸藜麦碗", "烟熏三文鱼沙拉", "酸奶杯"],
    aiReason: "想吃清爽一点，这家会比重口店更舒服。",
    studentNotes: ["中午较忙，晚上很松", "自选酱料很关键"],
    image: "linear-gradient(135deg, #DAE9C8 0%, #88A97E 100%)",
    coordinates: { x: 53, y: 50 },
    openingHours: "09:00-20:00",
    serviceSpeed: "4-6 分钟",
    stayFriendly: "适合坐 30 分钟左右",
    areaHint: "C大学空中连桥口",
    quickReason: "想吃清爽时比大多数店更合适。",
    markerTone: "#7D9B73"
  },
  {
    id: "tower-ice-room",
    name: "水塔冰室",
    campus: "C大学",
    zone: "广场东边",
    cuisine: "港式茶餐厅",
    priceRange: "¥26-42",
    averagePrice: 33,
    walkingTime: 10,
    distanceLevel: 3,
    suitableGroupSize: [2, 5],
    paceType: "可坐久",
    paceScore: 62,
    vibeLevel: "一般",
    vibeScore: 50,
    busyLevelByTime: {
      breakfast: 3,
      lunch: 4,
      afternoonTea: 4,
      dinner: 3,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["适合聊天", "下午茶友好", "聚餐不容易踩雷", "可以坐久"],
    recommendedFor: ["下午茶", "朋友聊天", "小聚"],
    signatureDishes: ["漏奶华", "黯然销魂饭", "冻柠茶"],
    aiReason: "想要氛围和选择都更均衡时，这家很好兜底。",
    studentNotes: ["下午茶最忙", "漏奶华适合分着吃"],
    image: "linear-gradient(135deg, #F4D4A4 0%, #B86F59 100%)",
    coordinates: { x: 60, y: 46 },
    openingHours: "09:30-21:00",
    serviceSpeed: "8-12 分钟",
    stayFriendly: "适合坐久",
    areaHint: "C大学广场东边",
    quickReason: "朋友一起想稳一点时很适合。",
    markerTone: "#B76E57"
  },
  {
    id: "wharf-dumpling-house",
    name: "河埠头饺子馆",
    campus: "D大学",
    zone: "河埠头",
    cuisine: "水饺面食",
    priceRange: "¥16-27",
    averagePrice: 21,
    walkingTime: 6,
    distanceLevel: 1,
    suitableGroupSize: [1, 4],
    paceType: "快吃",
    paceScore: 22,
    vibeLevel: "一般",
    vibeScore: 40,
    busyLevelByTime: {
      breakfast: 2,
      lunch: 4,
      afternoonTea: 1,
      dinner: 4,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["热乎", "性价比高", "下课快吃友好", "适合一个人"],
    recommendedFor: ["下课晚饭", "一个人", "想吃热乎的"],
    signatureDishes: ["韭菜鲜肉水饺", "酸汤水饺", "麻酱拌面"],
    aiReason: "热乎又顶饱，预算也友好。",
    studentNotes: ["酸汤水饺人气最高", "中午会拼桌"],
    image: "linear-gradient(135deg, #F3D7A5 0%, #A76552 100%)",
    coordinates: { x: 28, y: 58 },
    openingHours: "10:00-20:30",
    serviceSpeed: "5-7 分钟",
    stayFriendly: "适合快吃",
    areaHint: "D大学河埠头口",
    quickReason: "想吃热乎面食时很直接。",
    markerTone: "#A46752"
  },
  {
    id: "night-study-congee",
    name: "夜读粥铺",
    campus: "D大学",
    zone: "图书馆后巷",
    cuisine: "粥铺夜宵",
    priceRange: "¥14-24",
    averagePrice: 18,
    walkingTime: 8,
    distanceLevel: 2,
    suitableGroupSize: [1, 3],
    paceType: "快吃",
    paceScore: 20,
    vibeLevel: "安静",
    vibeScore: 20,
    busyLevelByTime: {
      breakfast: 2,
      lunch: 2,
      afternoonTea: 1,
      dinner: 3,
      lateNight: 5
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: true,
    tags: ["夜宵常去", "适合一个人", "可以安静坐一会儿", "热乎"],
    recommendedFor: ["夜宵", "一个人", "熬夜补给"],
    signatureDishes: ["皮蛋瘦肉粥", "鸡丝粥", "酥脆油条"],
    aiReason: "夜里想吃点暖胃的，这家会比重口店舒服。",
    studentNotes: ["复习周夜里特别多人", "油条现炸时最好吃"],
    image: "linear-gradient(135deg, #E6D6AF 0%, #75889A 100%)",
    coordinates: { x: 16, y: 74 },
    openingHours: "17:30-00:30",
    serviceSpeed: "4-6 分钟",
    stayFriendly: "适合坐 30 分钟左右",
    areaHint: "D大学图书馆后巷",
    quickReason: "夜里想吃暖一点时很对路。",
    markerTone: "#6D7F8F"
  },
  {
    id: "station-fried-chicken",
    name: "车站边炸鸡篮",
    campus: "D大学",
    zone: "河湾车站",
    cuisine: "韩式炸鸡",
    priceRange: "¥28-46",
    averagePrice: 34,
    walkingTime: 12,
    distanceLevel: 3,
    suitableGroupSize: [2, 5],
    paceType: "可坐久",
    paceScore: 66,
    vibeLevel: "热闹",
    vibeScore: 82,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 2,
      afternoonTea: 1,
      dinner: 4,
      lateNight: 4
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: true,
    tags: ["聚餐不容易踩雷", "夜宵常去", "适合聊天", "打完球适合来"],
    recommendedFor: ["聚餐", "夜宵", "朋友一起"],
    signatureDishes: ["蜂蜜黄油炸鸡", "辣酱炸鸡", "年糕条"],
    aiReason: "多人分着吃最舒服，聊天氛围也够。",
    studentNotes: ["晚饭后人会快速变多", "双拼是最稳选法"],
    image: "linear-gradient(135deg, #E9C16E 0%, #8E4D5E 100%)",
    coordinates: { x: 35, y: 65 },
    openingHours: "16:30-00:00",
    serviceSpeed: "10-12 分钟",
    stayFriendly: "适合坐久聊天",
    areaHint: "D大学河湾车站边",
    quickReason: "想多人分食时很稳。",
    markerTone: "#8E5864"
  },
  {
    id: "fir-bagel-house",
    name: "杉林贝果屋",
    campus: "E大学",
    zone: "书坡北段",
    cuisine: "烘焙贝果",
    priceRange: "¥16-28",
    averagePrice: 21,
    walkingTime: 5,
    distanceLevel: 1,
    suitableGroupSize: [1, 3],
    paceType: "快吃",
    paceScore: 22,
    vibeLevel: "安静",
    vibeScore: 18,
    busyLevelByTime: {
      breakfast: 5,
      lunch: 3,
      afternoonTea: 3,
      dinner: 1,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["早餐友好", "适合一个人", "可以安静坐一会儿", "出餐快"],
    recommendedFor: ["早饭", "一个人", "图书馆前垫肚子"],
    signatureDishes: ["烟熏鸡胸贝果", "蓝莓奶油奶酪贝果", "热拿铁"],
    aiReason: "早上和下午都很顺手，适合轻量解决一餐。",
    studentNotes: ["早上 9 点前最忙", "贝果加热后更好吃"],
    image: "linear-gradient(135deg, #F1DFB5 0%, #8E9B76 100%)",
    coordinates: { x: 64, y: 72 },
    openingHours: "08:00-18:30",
    serviceSpeed: "3-5 分钟",
    stayFriendly: "适合短暂停留",
    areaHint: "E大学书坡北段",
    quickReason: "早上或下午都很顺手。",
    markerTone: "#8B946A"
  },
  {
    id: "design-sushi-roll",
    name: "设计楼寿司卷",
    campus: "E大学",
    zone: "设计楼前",
    cuisine: "寿司便当",
    priceRange: "¥24-38",
    averagePrice: 29,
    walkingTime: 6,
    distanceLevel: 1,
    suitableGroupSize: [1, 3],
    paceType: "快吃",
    paceScore: 28,
    vibeLevel: "一般",
    vibeScore: 34,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 5,
      afternoonTea: 1,
      dinner: 3,
      lateNight: 1
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["适合一个人", "下课快吃友好", "清爽", "出餐快"],
    recommendedFor: ["一个人", "轻负担午餐", "赶作业"],
    signatureDishes: ["火炙三文鱼卷", "牛油果蟹柳卷", "味噌汤"],
    aiReason: "想吃清爽、又不想占用太多时间，这家很合适。",
    studentNotes: ["午餐很忙，晚一点去更舒适", "卷类比丼饭更快"],
    image: "linear-gradient(135deg, #F0D8BE 0%, #7D93A8 100%)",
    coordinates: { x: 72, y: 60 },
    openingHours: "10:30-20:00",
    serviceSpeed: "5-7 分钟",
    stayFriendly: "适合短时用餐",
    areaHint: "E大学设计楼前",
    quickReason: "赶作业时想吃清爽一点会很顺手。",
    markerTone: "#73879A"
  },
  {
    id: "slope-soup-curry",
    name: "坡道汤咖专门店",
    campus: "E大学",
    zone: "杉林南坡",
    cuisine: "汤咖哩",
    priceRange: "¥32-48",
    averagePrice: 37,
    walkingTime: 11,
    distanceLevel: 3,
    suitableGroupSize: [2, 4],
    paceType: "可坐久",
    paceScore: 58,
    vibeLevel: "一般",
    vibeScore: 48,
    busyLevelByTime: {
      breakfast: 1,
      lunch: 3,
      afternoonTea: 1,
      dinner: 5,
      lateNight: 2
    },
    isOpen: true,
    isPopularWithStudents: true,
    isLateNightFriendly: false,
    tags: ["热乎", "适合聊天", "打完球适合来", "可以坐久"],
    recommendedFor: ["朋友一起", "想吃热乎的", "慢节奏晚饭"],
    signatureDishes: ["鸡腿蔬菜汤咖", "厚切猪排汤咖", "梅子气泡水"],
    aiReason: "想吃热乎又不想太快结束，这家很舒服。",
    studentNotes: ["晚餐高峰等位会稍久", "鸡腿汤咖最稳"],
    image: "linear-gradient(135deg, #E5C071 0%, #7D655C 100%)",
    coordinates: { x: 82, y: 75 },
    openingHours: "11:00-21:30",
    serviceSpeed: "10-12 分钟",
    stayFriendly: "适合坐久",
    areaHint: "E大学杉林南坡",
    quickReason: "慢一点吃热食时非常适合。",
    markerTone: "#7D6759"
  }
];

export const restaurants = [...baseRestaurants, ...extraRestaurants];

export const samplePrompts = [
  "我想和教授约一个下午茶",
  "今天预算不高，但想吃点热乎的",
  "我一个人下课后想快速解决晚饭",
  "晚上想找个适合聊天又别太吵的地方"
];

export const defaultLists = [
  { id: "rush-list", name: "赶课吃饭清单", restaurantIds: ["lakeside-noodle", "bridge-roast", "neon-noodle-lab"] },
  { id: "group-list", name: "聚餐备选清单", restaurantIds: ["water-tower-pizza", "late-breeze-skewers", "stadium-beef"] },
  { id: "professor-list", name: "和老师见面清单", restaurantIds: ["cloud-coffee-lab", "banyan-tea-house", "osmanthus-bistro"] },
  { id: "late-night-list", name: "夜宵清单", restaurantIds: ["night-owl-canteen", "late-breeze-skewers", "neon-noodle-lab"] }
];

export const defaultResultIds = [
  "lakeside-noodle",
  "cloud-coffee-lab",
  "window-rice-soup",
  "grad-cafe",
  "late-breeze-skewers"
];

export const defaultFilterState: FilterState = {
  campuses: [],
  cuisines: [],
  onlyOpen: false,
  studentsOnly: false,
  lateNightFriendly: false,
  budget: 45,
  groupSize: 2,
  distance: 2,
  pace: 45,
  vibe: 40,
  timeSlot: "dinner",
  tags: []
};

export const filterTags = [
  "下课快吃友好",
  "适合一个人",
  "打完球适合来",
  "适合和教授见面",
  "聚餐不容易踩雷",
  "夜宵常去",
  "性价比高",
  "可以安静坐一会儿",
  "适合聊天",
  "热乎"
];

export const cuisines = Array.from(new Set(restaurants.map((restaurant) => restaurant.cuisine))).sort();

export function getBusyMeta(level: number) {
  if (level >= 5) {
    return { label: "高峰", color: "#D06A48" };
  }

  if (level >= 4) {
    return { label: "偏忙", color: "#E2A14A" };
  }

  if (level >= 2) {
    return { label: "适中", color: "#84A97C" };
  }

  return { label: "轻松", color: "#72B5B0" };
}

export function getDistanceCopy(level: number) {
  if (level <= 1) {
    return "只想很近";
  }

  if (level === 2) {
    return "步行 10 分钟内";
  }

  if (level === 3) {
    return "稍微走走也行";
  }

  if (level === 4) {
    return "远一点也可以";
  }

  return "跨校区也能去";
}

export function getPaceCopy(value: number) {
  if (value <= 25) {
    return "快速吃完";
  }

  if (value <= 55) {
    return "节奏适中";
  }

  return "可以慢慢坐";
}

export function getVibeCopy(value: number) {
  if (value <= 25) {
    return "偏安静";
  }

  if (value <= 55) {
    return "有点氛围";
  }

  return "更热闹";
}

export function groupSizeCopy([min, max]: [number, number]) {
  if (max >= 6) {
    return `${min}-${max}+ 人都能坐`;
  }

  return `${min}-${max} 人更舒服`;
}

export function restaurantMatchesSearch(restaurant: Restaurant, query: string) {
  if (!query.trim()) {
    return true;
  }

  const haystack = [
    restaurant.name,
    restaurant.cuisine,
    restaurant.campus,
    restaurant.zone,
    restaurant.areaHint,
    ...restaurant.tags,
    ...restaurant.recommendedFor,
    ...restaurant.signatureDishes
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(query.trim().toLowerCase());
}

function countOverlaps(left: string[], right: string[]) {
  const rightSet = new Set(right);
  return left.filter((item) => rightSet.has(item)).length;
}

function mapGroupTextToNumber(prompt: string) {
  const digitMatch = prompt.match(/([1-9])\s*人/);

  if (digitMatch) {
    return Number(digitMatch[1]);
  }

  if (prompt.includes("一个人") || prompt.includes("自己")) {
    return 1;
  }

  if (prompt.includes("两个人") || prompt.includes("俩人") || prompt.includes("和朋友")) {
    return 2;
  }

  if (prompt.includes("三个人")) {
    return 3;
  }

  if (prompt.includes("四个人") || prompt.includes("聚餐")) {
    return 4;
  }

  if (prompt.includes("一群")) {
    return 5;
  }

  return 2;
}

function getTimeSlotFromPrompt(prompt: string): TimeSlot {
  if (prompt.includes("早餐") || prompt.includes("早八") || prompt.includes("早上")) {
    return "breakfast";
  }

  if (prompt.includes("午饭") || prompt.includes("午餐") || prompt.includes("中午")) {
    return "lunch";
  }

  if (prompt.includes("下午茶") || prompt.includes("喝咖啡")) {
    return "afternoonTea";
  }

  if (prompt.includes("夜宵") || prompt.includes("宵夜") || prompt.includes("深夜")) {
    return "lateNight";
  }

  return "dinner";
}

function getBudgetFromPrompt(prompt: string) {
  const amountMatch = prompt.match(/(\d+)\s*(?:元|块|rmb)/i);

  if (amountMatch) {
    return Number(amountMatch[1]);
  }

  if (prompt.includes("预算不高") || prompt.includes("便宜") || prompt.includes("省钱") || prompt.includes("不贵")) {
    return 28;
  }

  if (prompt.includes("贵一点也行") || prompt.includes("正式一点")) {
    return 55;
  }

  return 40;
}

function buildSummary(intent: Omit<DiningIntent, "summary">) {
  const parts = [
    intent.target,
    `${intent.groupSize} 人`,
    timeSlots.find((slot) => slot.id === intent.timeSlot)?.label,
    `预算约 ¥${intent.budgetMax}`,
    getPaceCopy(intent.preferredPace),
    getVibeCopy(intent.preferredVibe)
  ];

  if (intent.scene) {
    parts.splice(1, 0, intent.scene);
  }

  if (intent.wantsWarmFood) {
    parts.push("想吃热乎的");
  }

  return parts.join(" · ");
}

export function analyzeDiningIntent(prompt: string): AiRecommendation {
  const normalized = prompt.trim();
  const target = normalized.includes("教授") || normalized.includes("老师") || normalized.includes("导师")
    ? "和老师见面"
    : normalized.includes("家长")
      ? "带家长"
      : normalized.includes("对象")
        ? "和对象"
        : normalized.includes("一个人") || normalized.includes("自己")
          ? "一个人吃"
          : normalized.includes("朋友") || normalized.includes("同学") || normalized.includes("室友")
            ? "和朋友一起"
            : "学生日常";

  const scene = normalized.includes("打完球") || normalized.includes("运动")
    ? "运动后补给"
    : normalized.includes("下午茶")
      ? "下午茶"
      : normalized.includes("夜宵") || normalized.includes("宵夜")
        ? "深夜加餐"
        : normalized.includes("下课")
          ? "下课后解决一顿"
          : normalized.includes("聊天")
            ? "想坐下来聊会儿"
            : "";

  const groupSize = mapGroupTextToNumber(normalized);
  const budgetMax = getBudgetFromPrompt(normalized);
  const timeSlot = getTimeSlotFromPrompt(normalized);
  const wantsWarmFood = normalized.includes("热乎") || normalized.includes("热的") || normalized.includes("暖和");
  const prefersLateNight = timeSlot === "lateNight";
  const preferredPace = normalized.includes("快") || normalized.includes("赶时间") || normalized.includes("课间")
    ? 15
    : normalized.includes("坐一会儿") || normalized.includes("慢慢") || normalized.includes("聊天")
      ? 78
      : 50;
  const preferredVibe = normalized.includes("别太吵") || normalized.includes("安静")
    ? 15
    : normalized.includes("热闹") || normalized.includes("聚会")
      ? 88
      : 42;

  const extractedTags = [
    target === "和老师见面" ? "适合和教授见面" : "",
    target === "一个人吃" ? "适合一个人" : "",
    scene === "运动后补给" ? "打完球适合来" : "",
    prefersLateNight ? "夜宵常去" : "",
    wantsWarmFood ? "热乎" : "",
    preferredPace <= 20 ? "下课快吃友好" : "",
    preferredVibe <= 20 ? "可以安静坐一会儿" : "",
    preferredVibe >= 80 ? "适合聊天" : ""
  ].filter(Boolean);

  const intentWithoutSummary = {
    target,
    scene,
    budgetMax,
    groupSize,
    timeSlot,
    preferredPace,
    preferredVibe,
    wantsWarmFood,
    prefersLateNight,
    extractedTags
  };

  const intent: DiningIntent = {
    ...intentWithoutSummary,
    summary: buildSummary(intentWithoutSummary)
  };

  const scored = restaurants
    .map((restaurant) => {
      let score = 55;

      score += Math.max(-22, 18 - Math.max(0, restaurant.averagePrice - budgetMax) * 1.4);
      score += Math.max(-18, 14 - Math.abs(restaurant.paceScore - preferredPace) * 0.18);
      score += Math.max(-18, 14 - Math.abs(restaurant.vibeScore - preferredVibe) * 0.2);
      score += Math.max(-20, 16 - Math.abs(restaurant.distanceLevel - Math.min(4, Math.ceil(groupSize / 2))) * 3);

      if (groupSize >= restaurant.suitableGroupSize[0] && groupSize <= restaurant.suitableGroupSize[1]) {
        score += 14;
      } else if (groupSize < restaurant.suitableGroupSize[0]) {
        score -= 8;
      } else {
        score -= 12;
      }

      if (restaurant.isLateNightFriendly && prefersLateNight) {
        score += 18;
      }

      if (!restaurant.isLateNightFriendly && prefersLateNight) {
        score -= 14;
      }

      if (restaurant.busyLevelByTime[timeSlot] <= 3 && preferredVibe <= 25) {
        score += 10;
      }

      if (restaurant.busyLevelByTime[timeSlot] >= 4 && preferredPace <= 20) {
        score -= 10;
      }

      if (wantsWarmFood && ["粉面", "韩式汤饭", "牛肉饭锅", "砂锅炒饭", "家常江浙", "越南粉"].includes(restaurant.cuisine)) {
        score += 12;
      }

      score += countOverlaps(extractedTags, restaurant.tags) * 7;
      score += countOverlaps(extractedTags, restaurant.recommendedFor) * 4;

      if ((target === "和老师见面" || target === "带家长") && restaurant.tags.includes("适合和教授见面")) {
        score += 18;
      }

      if (target === "一个人吃" && restaurant.tags.includes("适合一个人")) {
        score += 12;
      }

      if (scene === "运动后补给" && restaurant.tags.includes("打完球适合来")) {
        score += 18;
      }

      if (scene === "下午茶" && restaurant.recommendedFor.includes("下午茶")) {
        score += 16;
      }

      if (restaurant.isPopularWithStudents) {
        score += 4;
      }

      return {
        restaurant,
        score,
        reason: buildRecommendationReason(restaurant, intent)
      };
    })
    .sort((left, right) => right.score - left.score)
    .slice(0, 4);

  return {
    intent,
    recommendations: scored
  };
}

export function buildRecommendationReason(restaurant: Restaurant, intent: DiningIntent) {
  const reasons: string[] = [];

  if (restaurant.averagePrice <= intent.budgetMax) {
    reasons.push(`人均 ¥${restaurant.averagePrice} 在预算内`);
  }

  if (intent.groupSize >= restaurant.suitableGroupSize[0] && intent.groupSize <= restaurant.suitableGroupSize[1]) {
    reasons.push(`${groupSizeCopy(restaurant.suitableGroupSize)}`);
  }

  if (intent.preferredPace <= 25 && restaurant.paceType === "快吃") {
    reasons.push("出餐和用餐节奏都偏快");
  }

  if (intent.preferredPace >= 65 && restaurant.paceType === "可坐久") {
    reasons.push("适合坐下来慢慢聊");
  }

  if (intent.preferredVibe <= 25 && restaurant.vibeLevel === "安静") {
    reasons.push("环境不吵，比较稳");
  }

  if (intent.preferredVibe >= 70 && restaurant.vibeLevel === "热闹") {
    reasons.push("氛围更活跃，不会太闷");
  }

  if (intent.wantsWarmFood && restaurant.tags.includes("热乎")) {
    reasons.push("热食体验更对这次需求");
  }

  if (intent.prefersLateNight && restaurant.isLateNightFriendly) {
    reasons.push("夜里还能稳稳吃上");
  }

  if (restaurant.tags.includes("适合和教授见面") && intent.target === "和老师见面") {
    reasons.push("正式度刚好，不会太随意");
  }

  if (restaurant.tags.includes("打完球适合来") && intent.scene === "运动后补给") {
    reasons.push("运动后补给感很强");
  }

  if (reasons.length === 0) {
    reasons.push(restaurant.quickReason);
  }

  return reasons.slice(0, 3).join("，");
}

export function scoreRestaurantForFilters(restaurant: Restaurant, filters: FilterState) {
  if (filters.campuses.length > 0 && !filters.campuses.includes(restaurant.campus)) {
    return Number.NEGATIVE_INFINITY;
  }

  if (filters.cuisines.length > 0 && !filters.cuisines.includes(restaurant.cuisine)) {
    return Number.NEGATIVE_INFINITY;
  }

  if (filters.onlyOpen && !restaurant.isOpen) {
    return Number.NEGATIVE_INFINITY;
  }

  if (filters.studentsOnly && !restaurant.isPopularWithStudents) {
    return Number.NEGATIVE_INFINITY;
  }

  if (filters.lateNightFriendly && !restaurant.isLateNightFriendly) {
    return Number.NEGATIVE_INFINITY;
  }

  let score = 50;

  score += Math.max(-24, 18 - Math.max(0, restaurant.averagePrice - filters.budget) * 1.2);
  score += Math.max(-20, 18 - Math.abs(restaurant.distanceLevel - filters.distance) * 5);
  score += Math.max(-20, 16 - Math.abs(restaurant.paceScore - filters.pace) * 0.2);
  score += Math.max(-20, 16 - Math.abs(restaurant.vibeScore - filters.vibe) * 0.2);

  if (filters.groupSize >= restaurant.suitableGroupSize[0] && filters.groupSize <= restaurant.suitableGroupSize[1]) {
    score += 15;
  } else {
    score -= 12;
  }

  score += Math.max(-8, 10 - restaurant.busyLevelByTime[filters.timeSlot] * 2.2);
  score += countOverlaps(filters.tags, restaurant.tags) * 8;

  if (restaurant.isPopularWithStudents) {
    score += 4;
  }

  if (restaurant.isLateNightFriendly && filters.timeSlot === "lateNight") {
    score += 8;
  }

  return score;
}

export function summarizeFilters(filters: FilterState) {
  const summary: string[] = [];

  if (filters.campuses.length > 0) {
    summary.push(filters.campuses.join(" / "));
  }

  if (filters.cuisines.length > 0) {
    summary.push(filters.cuisines.join(" / "));
  }

  summary.push(`预算 ≤ ¥${filters.budget >= 80 ? "80+" : filters.budget}`);
  summary.push(`${filters.groupSize >= 6 ? "6+" : filters.groupSize} 人`);
  summary.push(getDistanceCopy(filters.distance));
  summary.push(getPaceCopy(filters.pace));
  summary.push(getVibeCopy(filters.vibe));
  summary.push(timeSlots.find((slot) => slot.id === filters.timeSlot)?.label ?? "晚餐");

  if (filters.onlyOpen) {
    summary.push("只看营业中");
  }

  if (filters.studentsOnly) {
    summary.push("学生常去");
  }

  if (filters.lateNightFriendly) {
    summary.push("夜宵友好");
  }

  if (filters.tags.length > 0) {
    summary.push(...filters.tags.slice(0, 2));
  }

  return summary;
}

export function averageBusyLevel(restaurantsToMeasure: Restaurant[], timeSlot: TimeSlot) {
  if (restaurantsToMeasure.length === 0) {
    return 0;
  }

  const total = restaurantsToMeasure.reduce((sum, restaurant) => sum + restaurant.busyLevelByTime[timeSlot], 0);
  return total / restaurantsToMeasure.length;
}

export function getCurrentTimeSlot(date = new Date()): TimeSlot {
  const hour = date.getHours();

  if (hour < 10) {
    return "breakfast";
  }

  if (hour < 14) {
    return "lunch";
  }

  if (hour < 17) {
    return "afternoonTea";
  }

  if (hour < 21) {
    return "dinner";
  }

  return "lateNight";
}

export const getTimeSlotFromDate = getCurrentTimeSlot;

function parseHourValue(raw: string) {
  const [hourPart = "0", minutePart = "0"] = raw.split(":");
  return Number(hourPart) * 60 + Number(minutePart);
}

export function isRestaurantOpenAt(restaurant: Restaurant, date = new Date()) {
  if (!restaurant.isOpen) {
    return false;
  }

  const [startRaw, endRaw] = restaurant.openingHours.split("-");

  if (!startRaw || !endRaw) {
    return restaurant.isOpen;
  }

  const nowValue = date.getHours() * 60 + date.getMinutes();
  const startValue = parseHourValue(startRaw);
  const endValue = parseHourValue(endRaw);

  if (endValue < startValue) {
    return nowValue >= startValue || nowValue <= endValue;
  }

  return nowValue >= startValue && nowValue <= endValue;
}

export function estimateWaitMinutes(restaurant: Restaurant, timeSlot: TimeSlot) {
  const busyLevel = restaurant.busyLevelByTime[timeSlot];
  const paceFactor = restaurant.paceType === "可坐久" ? 5 : 2;
  return 4 + busyLevel * 3 + paceFactor;
}
