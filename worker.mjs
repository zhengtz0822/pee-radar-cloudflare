import { DurableObject } from "cloudflare:workers";

const COOKIE_NAME = "loo_id";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
let ADMIN_KEY = "";
let durableCtx = null;
let durableStorage = null;
let runtimeEnv = null;

const STALLS = [
  { no: 1, code: '01', name: '猫猫间', theme: 'sakura', icon: 'cat', accent: '#ff8fa8' },
  { no: 2, code: '02', name: '鸭鸭间', theme: 'mint', icon: 'duck', accent: '#7fd8bb' },
  { no: 3, code: '03', name: '兔兔间', theme: 'lavender', icon: 'bunny', accent: '#b9a4ff' },
  { no: 4, code: '04', name: '蛙蛙间', theme: 'sky', icon: 'frog', accent: '#8bc9ff' },
  { no: 5, code: '05', name: '熊熊间', theme: 'butter', icon: 'bear', accent: '#ffd36e' }
];

const STYLES = {
  quick: {
    label: '小号冲刺', short: '冲刺', minutes: 3, icon: 'bolt', tone: 'mint',
    classTitle: '冲刺刺客', quote: '速战速决，绝不恋战'
  },
  normal: {
    label: '大号工程', short: '工程', minutes: 8, icon: 'gear', tone: 'pink',
    classTitle: '工程战士', quote: '正在施工，闲人勿扰'
  },
  think: {
    label: '带薪沉思', short: '沉思', minutes: 15, icon: 'cloud', tone: 'lavender',
    classTitle: '沉思法师', quote: '思考人生，勿 cue'
  },
  stealth: {
    label: '战术隐蔽', short: '隐蔽', minutes: 20, icon: 'ghost', tone: 'blue',
    classTitle: '隐蔽游侠', quote: '假装不在工位'
  }
};

const AVATAR_OPTIONS = {
  hair: ['ink', 'chestnut', 'honey', 'sakura', 'mint', 'sky', 'lavender', 'silver'],
  skin: ['porcelain', 'peach', 'honey', 'cocoa'],
  outfit: ['pink', 'mint', 'butter', 'lavender', 'sky', 'coral', 'cream', 'ink'],
  hairStyle: ['short', 'bob', 'twin', 'bun', 'long', 'spiky'],
  fit: ['hoodie', 'sailor', 'overalls'],
  accessory: ['none', 'cat', 'bow', 'glasses', 'headphones', 'halo']
};

const LEVELS = [
  { level: 1, xp: 0, title: '蹲位萌新' },
  { level: 2, xp: 60, title: '带薪学徒' },
  { level: 3, xp: 160, title: '摸鱼骑士' },
  { level: 4, xp: 320, title: '坑位游侠' },
  { level: 5, xp: 560, title: '厕所领主' },
  { level: 6, xp: 900, title: '带薪传说' },
  { level: 7, xp: 1350, title: '蹲界天花板' },
  { level: 8, xp: 1950, title: '马桶鉴赏家' },
  { level: 9, xp: 2700, title: '时间管理大师' },
  { level: 10, xp: 3600, title: '带薪之神' }
];

const CLASS_TITLES = {
  quick: '冲刺刺客',
  normal: '工程战士',
  think: '沉思法师',
  stealth: '隐蔽游侠'
};

const XP_BASE = { quick: 8, normal: 12, think: 16, stealth: 20 };
const ACHIEVEMENT_XP = 20;
const SMOKE_DURATION_MS = 12 * 1000;
const SMOKE_XP = 3;
const SMOKE_PENALTY = 20;
const FLUSH_PENALTY = 15;
const FLUSH_BONUS = 5;
const PATROL_DURATION_MS = 9 * 1000;
const PATROL_MIN_GAP_MS = 28 * 1000;
const PATROL_MAX_GAP_MS = 48 * 1000;
const INSPECTORS = ['巡查员王阿姨', '行政老李', '保安队长']; 

const DAILY_QUESTS = [
  { id: 'daily_report', label: '完成 1 次如厕', icon: 'door', xp: 15, target: 1, metric: 'completed' },
  { id: 'daily_time', label: '累计蹲守 8 分钟', icon: 'clock', xp: 20, target: 8 * 60, metric: 'seconds' },
  { id: 'daily_social', label: '递纸或敲门 1 次', icon: 'paper', xp: 15, target: 1, metric: 'social' }
];

const ACHIEVEMENTS = [
  { id: 'first_run', name: '初次出征', desc: '完成第一次如厕报备', icon: 'toilet', xp: 20, test: (u) => u.completed >= 1 },
  { id: 'speed_demon', name: '闪电如厕', desc: '90 秒内解决战斗', icon: 'bolt', xp: 20, test: (u) => u.bestSessionSeconds > 0 && u.bestSessionSeconds <= 90 },
  { id: 'iron_bladder', name: '铁膀胱', desc: '单次蹲满 20 分钟', icon: 'clock', xp: 20, test: (u) => u.bestSessionSeconds >= 20 * 60 },
  { id: 'explorer', name: '五坑全图鉴', desc: '使用过全部 5 个坑位', icon: 'door', xp: 20, test: (u) => (u.stallsUsed || []).length >= 5 },
  { id: 'triple', name: '带薪三连', desc: '一天完成 3 次报备', icon: 'sparkle', xp: 20, test: (u) => u.maxDailyCompleted >= 3 },
  { id: 'paper_fairy', name: '纸短情长', desc: '累计递纸 5 次', icon: 'paper', xp: 20, test: (u) => u.paperSent >= 5 },
  { id: 'knocker', name: '查岗达人', desc: '累计敲门 10 次', icon: 'knock', xp: 20, test: (u) => u.knocksSent >= 10 },
  { id: 'popular', name: '厕所社交家', desc: '收到 10 次纸或敲门', icon: 'heart', xp: 20, test: (u) => (u.paperReceived + u.knocksReceived) >= 10 },
  { id: 'night_owl', name: '夜班幽灵', desc: '在 22:00-06:00 报备一次', icon: 'ghost', xp: 20, test: (u) => u.nightSessions >= 1 },
  { id: 'streak_3', name: '三连蹲', desc: '连续 3 天报备', icon: 'flame', xp: 20, test: (u) => u.streak >= 3 },
  { id: 'veteran', name: '老厕友', desc: '累计完成 10 次', icon: 'crown', xp: 20, test: (u) => u.completed >= 10 },
  { id: 'level_5', name: '坑位领主', desc: '达到 Lv.5', icon: 'trophy', xp: 20, test: (u) => levelInfo(u.xp).level >= 5 },
  { id: 'comeback', name: '王者归来', desc: '单次超过 30 分钟还活着回来', icon: 'flag', xp: 20, test: (u) => u.bestSessionSeconds >= 30 * 60 },
  { id: 'quest_master', name: '任务达人', desc: '累计领取 10 个每日任务', icon: 'check', xp: 20, test: (u) => u.questsClaimedTotal >= 10 },
  { id: 'smoke_caught', name: '顶风作案', desc: '被巡查员抓到抽烟一次', icon: 'smoke', xp: 20, test: (u) => u.smokeCaught >= 1 },
  { id: 'flush_king', name: '冲水标兵', desc: '累计冲水 10 次', icon: 'flush', xp: 20, test: (u) => u.flushes >= 10 }
];

const MAX_ACTIVE_MS = 60 * 60 * 1000;
const MAX_QUEUE_MS = 25 * 60 * 1000;
const MAX_BODY = 32 * 1024;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
};

const clients = new Set();
const reactionRate = new Map();
let patrol = {
  active: false,
  inspector: '',
  startedAt: 0,
  endsAt: 0,
  nextAt: Date.now() + 15 * 1000
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

let state = null;
let persistChain = Promise.resolve();
let revision = 0;

function nowMs() {
  return Date.now();
}

function newId(prefix = '') {
  return `${prefix}${crypto.randomUUID().replace(/-/g, '').slice(0, 14)}`;
}

async function hashToken(token) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(token)));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function initialState() {
  return {
    version: 1,
    revision: 1,
    users: {},
    sessions: {},
    history: [],
    feed: [],
    createdAt: nowMs()
  };
}

function normalizeName(value) {
  if (typeof value !== 'string') return '';
  const clean = value
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return Array.from(clean).slice(0, 10).join('');
}

function pickOption(value, list, fallback) {
  return list.includes(value) ? value : fallback;
}

function sanitizeAvatar(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    hairStyle: pickOption(src.hairStyle, AVATAR_OPTIONS.hairStyle, 'bob'),
    hair: pickOption(src.hair, AVATAR_OPTIONS.hair, 'chestnut'),
    skin: pickOption(src.skin, AVATAR_OPTIONS.skin, 'peach'),
    outfit: pickOption(src.outfit, AVATAR_OPTIONS.outfit, 'mint'),
    fit: pickOption(src.fit, AVATAR_OPTIONS.fit, 'hoodie'),
    accessory: pickOption(src.accessory, AVATAR_OPTIONS.accessory, 'none')
  };
}

function dayKey(timestamp = nowMs()) {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function levelInfo(xpValue) {
  const xp = Math.max(0, Number(xpValue) || 0);
  let index = 0;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (xp >= LEVELS[i].xp) index = i;
  }
  const current = LEVELS[index];
  const next = LEVELS[index + 1] || null;
  const span = next ? next.xp - current.xp : 1;
  const progress = next ? Math.max(0, Math.min(100, ((xp - current.xp) / span) * 100)) : 100;
  return {
    level: current.level,
    title: current.title,
    currentXp: current.xp,
    nextXp: next ? next.xp : null,
    progress,
    isMax: !next,
    xp
  };
}

function defaultGame() {
  return {
    xp: 0,
    streak: 0,
    lastCompletedDay: null,
    completed: 0,
    bestSessionSeconds: 0,
    paperSent: 0,
    knocksSent: 0,
    paperReceived: 0,
    knocksReceived: 0,
    stallsUsed: [],
    nightSessions: 0,
    maxDailyCompleted: 0,
    questsClaimedTotal: 0,
    smokeCaught: 0,
    smokePuffs: 0,
    flushes: 0,
    noFlushes: 0,
    achievements: [],
    daily: {},
    styleCounts: { quick: 0, normal: 0, think: 0, stealth: 0 },
    lastStyle: null
  };
}

function ensureUserGame(user) {
  if (!user) return null;
  const defaults = defaultGame();
  for (const [key, value] of Object.entries(defaults)) {
    if (user[key] === undefined || user[key] === null) {
      user[key] = Array.isArray(value) ? [...value] : value && typeof value === 'object' ? { ...value } : value;
    }
  }
  if (!Array.isArray(user.stallsUsed)) user.stallsUsed = [];
  if (!Array.isArray(user.achievements)) user.achievements = [];
  if (!user.daily || typeof user.daily !== 'object') user.daily = {};
  if (!user.styleCounts || typeof user.styleCounts !== 'object') {
    user.styleCounts = { quick: 0, normal: 0, think: 0, stealth: 0 };
  }
  for (const key of Object.keys(STYLES)) {
    if (typeof user.styleCounts[key] !== 'number') user.styleCounts[key] = 0;
  }
  user.xp = Math.max(0, Number(user.xp) || 0);
  return user;
}

function dailyTemplate() {
  return {
    reports: 0,
    completed: 0,
    seconds: 0,
    onTime: 0,
    fast: 0,
    styles: [],
    stalls: [],
    paperSent: 0,
    knocksSent: 0,
    xp: 0,
    questsClaimed: []
  };
}

function ensureDaily(user, timestamp = nowMs()) {
  ensureUserGame(user);
  const key = dayKey(timestamp);
  if (!user.daily[key]) user.daily[key] = dailyTemplate();
  const daily = user.daily[key];
  const template = dailyTemplate();
  for (const [field, fallback] of Object.entries(template)) {
    if (daily[field] === undefined || daily[field] === null) {
      daily[field] = Array.isArray(fallback) ? [...fallback] : fallback;
    }
  }
  if (!Array.isArray(daily.styles)) daily.styles = [];
  if (!Array.isArray(daily.stalls)) daily.stalls = [];
  if (!Array.isArray(daily.questsClaimed)) daily.questsClaimed = [];
  const keys = Object.keys(user.daily).sort();
  while (keys.length > 30) {
    const oldest = keys.shift();
    if (oldest !== key) delete user.daily[oldest];
  }
  return user.daily[key];
}

function todayDaily(user) {
  return ensureDaily(user);
}

function classTitle(user) {
  const counts = user.styleCounts || {};
  let bestStyle = '';
  let bestCount = 0;
  for (const style of Object.keys(STYLES)) {
    const count = Number(counts[style]) || 0;
    if (count > bestCount) {
      bestCount = count;
      bestStyle = style;
    }
  }
  if (!bestStyle && user.lastStyle) bestStyle = user.lastStyle;
  return bestStyle ? CLASS_TITLES[bestStyle] : '未定职';
}

function questProgress(user) {
  const daily = todayDaily(user);
  const social = (daily.paperSent || 0) + (daily.knocksSent || 0);
  return DAILY_QUESTS.map((quest) => {
    let progress = 0;
    if (quest.metric === 'completed') progress = daily.completed || 0;
    else if (quest.metric === 'seconds') progress = daily.seconds || 0;
    else if (quest.metric === 'social') progress = social;
    progress = Math.min(progress, quest.target);
    const claimed = (daily.questsClaimed || []).includes(quest.id);
    return {
      ...quest,
      progress,
      claimed,
      claimable: !claimed && progress >= quest.target
    };
  });
}

function publicGame(user) {
  if (!user) return null;
  ensureUserGame(user);
  const info = levelInfo(user.xp);
  const daily = todayDaily(user);
  return {
    xp: user.xp,
    level: info.level,
    levelTitle: info.title,
    currentXp: info.currentXp,
    nextXp: info.nextXp,
    progress: Math.round(info.progress * 10) / 10,
    isMax: info.isMax,
    streak: user.streak || 0,
    completed: user.completed || 0,
    classTitle: classTitle(user),
    achievements: [...(user.achievements || [])],
    achievementCount: (user.achievements || []).length,
    questsClaimedTotal: user.questsClaimedTotal || 0,
    smokeCaught: user.smokeCaught || 0,
    smokePuffs: user.smokePuffs || 0,
    flushes: user.flushes || 0,
    noFlushes: user.noFlushes || 0,
    today: {
      xp: daily.xp || 0,
      completed: daily.completed || 0,
      seconds: daily.seconds || 0,
      reports: daily.reports || 0
    },
    quests: questProgress(user)
  };
}

function publicUser(user) {
  if (!user) return null;
  ensureUserGame(user);
  const info = levelInfo(user.xp);
  return {
    id: user.id,
    name: user.name,
    avatar: user.avatar,
    createdAt: user.createdAt,
    reports: user.reports || 0,
    xp: user.xp,
    level: info.level,
    levelTitle: info.title,
    streak: user.streak || 0,
    completed: user.completed || 0,
    classTitle: classTitle(user)
  };
}

function leaderboardEntry(user) {
  const info = levelInfo(user.xp);
  const daily = todayDaily(user);
  return {
    id: user.id,
    name: user.name,
    avatar: user.avatar,
    level: info.level,
    levelTitle: info.title,
    xp: user.xp,
    streak: user.streak || 0,
    completed: user.completed || 0,
    classTitle: classTitle(user),
    todayXp: daily.xp || 0,
    todaySeconds: daily.seconds || 0,
    todayCompleted: daily.completed || 0
  };
}

function buildLeaderboards(viewer = null) {
  const allUsers = Object.values(state.users).map(ensureUserGame);
  const all = allUsers
    .slice()
    .sort((a, b) => (b.xp || 0) - (a.xp || 0) || (a.createdAt || 0) - (b.createdAt || 0))
    .slice(0, 8)
    .map((user, index) => ({ rank: index + 1, ...leaderboardEntry(user), isMe: viewer?.id === user.id }));
  const todayUsers = allUsers
    .map((user) => ({ user, daily: todayDaily(user) }))
    .filter(({ daily }) => (daily.xp || 0) > 0 || (daily.completed || 0) > 0 || (daily.reports || 0) > 0)
    .sort((a, b) => (b.daily.xp || 0) - (a.daily.xp || 0) || (b.daily.seconds || 0) - (a.daily.seconds || 0))
    .slice(0, 8)
    .map(({ user }, index) => ({ rank: index + 1, ...leaderboardEntry(user), isMe: viewer?.id === user.id }));
  let myRank = null;
  if (viewer) {
    const sorted = allUsers.slice().sort((a, b) => (b.xp || 0) - (a.xp || 0));
    myRank = sorted.findIndex((user) => user.id === viewer.id) + 1 || null;
  }
  return { all, today: todayUsers, myRank, totalPlayers: allUsers.length };
}

function gradeFor(durationSeconds, expectedSeconds, reason = 'finish') {
  if (reason === 'timeout') {
    return { grade: 'C', label: '蹲到超时', tone: 'danger' };
  }
  const ratio = durationSeconds / Math.max(1, expectedSeconds);
  if (ratio <= 0.75) return { grade: 'S', label: '闪电凯旋', tone: 'butter' };
  if (ratio <= 1) return { grade: 'A', label: '准点带薪', tone: 'mint' };
  if (ratio <= 1.5) return { grade: 'B', label: '略微超时', tone: 'sky' };
  return { grade: 'C', label: '蹲到忘我', tone: 'coral' };
}

function parseCookies(req) {
  const raw = req.headers.cookie || '';
  const out = {};
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(part.slice(idx + 1).trim());
    } catch {
      out[key] = part.slice(idx + 1).trim();
    }
  }
  return out;
}

function tokenFromRequest(req) {
  const cookies = parseCookies(req);
  if (cookies[COOKIE_NAME]) return cookies[COOKIE_NAME];
  const header = req.headers['x-loo-token'];
  return typeof header === 'string' ? header : '';
}

async function userFromRequest(req) {
  const token = tokenFromRequest(req);
  if (!token) return null;
  const hashed = await hashToken(token);
  return Object.values(state.users).find((user) => user.tokenHash === hashed) || null;
}

function sessionForUser(userId) {
  return Object.values(state.sessions).find((session) => session.userId === userId) || null;
}

function styleInfo(styleKey) {
  return STYLES[styleKey] || STYLES.normal;
}

function sessionCard(session) {
  if (!session) return null;
  const style = styleInfo(session.style);
  const user = state.users[session.userId];
  const info = user ? levelInfo(user.xp) : { level: 1, title: '蹲位萌新' };
  return {
    id: session.id,
    userId: session.userId,
    name: session.name,
    avatar: session.avatar,
    style: session.style,
    styleLabel: style.label,
    styleShort: style.short,
    styleIcon: style.icon,
    styleTone: style.tone,
    classTitle: style.classTitle || CLASS_TITLES[session.style] || '未定职',
    minutes: style.minutes,
    quote: style.quote,
    level: info.level,
    levelTitle: info.title,
    status: session.status,
    stall: session.stall,
    startedAt: session.startedAt,
    queuedAt: session.queuedAt || null,
    expectedSeconds: style.minutes * 60,
    paper: session.paper || 0,
    knocks: session.knocks || 0,
    smoking: Boolean(session.smokingUntil && session.smokingUntil > nowMs()),
    smokingUntil: session.smokingUntil || 0,
    smokePuffs: session.smokePuffs || 0,
    smokingCaught: Boolean(session.smokingCaught),
    smokeXp: session.smokeXp || 0
  };
}

function sortedActiveSessions() {
  return Object.values(state.sessions)
    .filter((session) => session.status === 'active')
    .sort((a, b) => a.startedAt - b.startedAt);
}

function sortedQueue() {
  return Object.values(state.sessions)
    .filter((session) => session.status === 'queued')
    .sort((a, b) => a.queuedAt - b.queuedAt);
}

function startOfToday(now = nowMs()) {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function computeStats(now = nowMs()) {
  const dayStart = startOfToday(now);
  const completedToday = state.history.filter((item) => item.endedAt >= dayStart);
  const activeToday = sortedActiveSessions().filter((item) => item.startedAt >= dayStart);
  let totalSeconds = 0;
  let reports = completedToday.length + activeToday.length + sortedQueue().length;
  const byUser = new Map();

  for (const item of completedToday) {
    const duration = Math.max(0, Math.min(item.durationSeconds || 0, 90 * 60));
    totalSeconds += duration;
    const current = byUser.get(item.userId) || { name: item.name, seconds: 0, reports: 0 };
    current.name = item.name;
    current.seconds += duration;
    current.reports += 1;
    byUser.set(item.userId, current);
  }
  for (const item of activeToday) {
    const duration = Math.max(0, Math.min(Math.floor((now - item.startedAt) / 1000), 90 * 60));
    totalSeconds += duration;
    const current = byUser.get(item.userId) || { name: item.name, seconds: 0, reports: 0 };
    current.name = item.name;
    current.seconds += duration;
    current.reports += 1;
    byUser.set(item.userId, current);
  }

  let king = null;
  for (const item of byUser.values()) {
    if (!king || item.seconds > king.seconds) king = item;
  }

  return {
    todayReports: reports,
    todayMinutes: Math.floor(totalSeconds / 60),
    todaySeconds: totalSeconds,
    currentSitting: sortedActiveSessions().length,
    queued: sortedQueue().length,
    capacity: STALLS.length,
    king: king ? { name: king.name, minutes: Math.floor(king.seconds / 60), seconds: king.seconds } : null
  };
}

function publicState(viewer) {
  const active = sortedActiveSessions();
  const queue = sortedQueue();
  const byStall = new Map(active.map((session) => [session.stall, session]));
  const mySession = viewer ? sessionForUser(viewer.id) : null;

  return {
    serverTime: nowMs(),
    revision: state.revision,
    capacity: STALLS.length,
    online: clients.size,
    stalls: STALLS.map((stall) => ({
      ...stall,
      session: sessionCard(byStall.get(stall.no))
    })),
    queue: queue.map((session, index) => ({
      position: index + 1,
      ...sessionCard(session)
    })),
    feed: state.feed.slice(0, 24),
    stats: computeStats(),
    patrol: {
      active: patrol.active,
      inspector: patrol.inspector,
      startedAt: patrol.startedAt,
      endsAt: patrol.endsAt,
      nextAt: patrol.nextAt
    },
    leaderboards: buildLeaderboards(viewer),
    me: viewer
      ? {
          ...publicUser(viewer),
          game: publicGame(viewer),
          session: sessionCard(mySession)
        }
      : null
  };
}

function cookieHeader(token, secure = false) {
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${COOKIE_MAX_AGE}${secure ? '; Secure' : ''}`;
}

function clearCookieHeader() {
  return `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`;
}

function addFeed(entry) {
  state.feed.unshift({
    id: newId('e_'),
    at: nowMs(),
    ...entry
  });
  if (state.feed.length > 80) state.feed.length = 80;
}

function freeStallNumbers() {
  const occupied = new Set(
    Object.values(state.sessions)
      .filter((session) => session.status === 'active')
      .map((session) => session.stall)
  );
  return STALLS.map((stall) => stall.no).filter((no) => !occupied.has(no));
}

function stallByNo(no) {
  return STALLS.find((stall) => stall.no === Number(no)) || null;
}

function makeFx(kind, extra = {}) {
  return { id: newId('fx_'), kind, at: nowMs(), ...extra };
}

function catchSmoker(session, inspectorName, now = nowMs(), force = false) {
  if (!session) return null;
  if (!force && (!session.smokingUntil || session.smokingUntil <= now)) return null;
  if (session.smokingCaught) return null;
  session.smokingCaught = true;
  session.smokingUntil = 0;
  session.smokeXp = 0;
  session.caughtAt = now;
  const stallCode = String(session.stall).padStart(2, '0');
  addFeed({
    type: 'smokeCaught',
    icon: 'warning',
    tone: 'danger',
    userId: session.userId,
    name: session.name,
    stall: session.stall,
    text: `${inspectorName} 在 ${stallCode} 号坑位抓到 ${session.name} 抽烟！本次结算 -${SMOKE_PENALTY} XP，记一次通报批评`
  });
  return makeFx('smokeCaught', {
    sessionId: session.id,
    userId: session.userId,
    name: session.name,
    avatar: session.avatar,
    stall: session.stall,
    inspector: inspectorName,
    penalty: SMOKE_PENALTY
  });
}

function catchSmokers(inspectorName, now = nowMs()) {
  const fxList = [];
  for (const session of Object.values(state.sessions)) {
    if (session.status !== 'active') continue;
    const fx = catchSmoker(session, inspectorName, now);
    if (fx) fxList.push(fx);
  }
  return fxList;
}

function broadcastStateOnly() {
  for (const client of clients) sendState(client);
}

async function patrolTick(now = nowMs()) {
  let fxList = [];
  let changed = false;
  if (patrol.active && now >= patrol.endsAt) {
    const inspector = patrol.inspector;
    patrol.active = false;
    patrol.nextAt = now + PATROL_MIN_GAP_MS + Math.floor(Math.random() * (PATROL_MAX_GAP_MS - PATROL_MIN_GAP_MS));
    fxList.push(makeFx('patrolEnd', { inspector }));
    changed = true;
  } else if (!patrol.active && now >= patrol.nextAt) {
    patrol.active = true;
    patrol.inspector = INSPECTORS[Math.floor(Math.random() * INSPECTORS.length)];
    patrol.startedAt = now;
    patrol.endsAt = now + PATROL_DURATION_MS;
    fxList.push(makeFx('patrolStart', {
      inspector: patrol.inspector,
      startedAt: patrol.startedAt,
      endsAt: patrol.endsAt
    }));
    fxList.push(...catchSmokers(patrol.inspector, now));
    changed = true;
  }
  for (const session of Object.values(state.sessions)) {
    if (session.smokingUntil && session.smokingUntil <= now) {
      session.smokingUntil = 0;
      changed = true;
    }
  }
  if (changed) {
    await saveAndBroadcast();
    broadcastFx(fxList);
  }
  return changed;
}

function promoteNext(freeStall, now) {
  const next = sortedQueue()[0];
  if (!next || !freeStall) return null;
  next.status = 'active';
  next.stall = freeStall;
  next.startedAt = now;
  next.promotedAt = now;
  const waitedSeconds = Math.max(0, Math.floor((now - next.queuedAt) / 1000));
  addFeed({
    type: 'promote',
    icon: 'sparkle',
    tone: styleInfo(next.style).tone,
    userId: next.userId,
    name: next.name,
    stall: freeStall,
    text: `${next.name} 从候补席出发，终于蹲上了 ${String(freeStall).padStart(2, '0')} 号坑位（等了 ${formatDurationShort(waitedSeconds)}）`
  });
  return makeFx('promote', {
    userId: next.userId,
    name: next.name,
    avatar: next.avatar,
    stall: freeStall,
    style: next.style,
    sessionId: next.id,
    level: levelInfo(state.users[next.userId]?.xp).level,
    waitedSeconds
  });
}

/**
 * 结束/取消一个 session；不负责写盘和广播。
 * @returns {{fx: object|null, finished: object|null}}
 */
function releaseSession(session, reason = 'finish', options = {}) {
  const now = nowMs();
  if (!session) return { fx: null, finished: null, settlement: null };
  const style = styleInfo(session.style);
  const flushed = options.flushed !== false;
  delete state.sessions[session.id];

  if (session.status === 'queued') {
    addFeed({
      type: 'cancel',
      icon: 'door',
      tone: 'muted',
      userId: session.userId,
      name: session.name,
      text:
        reason === 'timeout'
          ? `${session.name} 在候补席等到花儿都谢了，被系统请回去干活`
          : `${session.name} 放弃排队，回工位继续摸鱼`
    });
    return {
      fx: makeFx('cancel', {
        userId: session.userId,
        name: session.name,
        avatar: session.avatar,
        sessionId: session.id
      }),
      finished: null,
      settlement: null
    };
  }

  const durationSeconds = Math.max(
    0,
    Math.min(Math.floor((now - session.startedAt) / 1000), 90 * 60)
  );
  const user = state.users[session.userId];
  if (user) user.totalSeconds = (user.totalSeconds || 0) + durationSeconds;
  const settlement = settleSession(user, session, durationSeconds, reason, { flushed });

  const item = {
    sessionId: session.id,
    userId: session.userId,
    name: session.name,
    avatar: session.avatar,
    style: session.style,
    stall: session.stall,
    startedAt: session.startedAt,
    endedAt: now,
    durationSeconds,
    reason,
    flushed,
    smokeCaught: Boolean(session.smokingCaught),
    grade: settlement?.grade?.grade || 'C',
    xpEarned: settlement?.xpEarned || 0,
    penaltyXp: settlement?.penaltyXp || 0,
    levelAfter: settlement?.levelAfter || 1,
    achievements: settlement?.achievements?.map((item) => item.id) || []
  };
  state.history.unshift(item);
  if (state.history.length > 240) state.history.length = 240;

  const stallCode = String(session.stall).padStart(2, '0');
  if (!flushed) {
    addFeed({
      type: 'noflush',
      icon: 'warning',
      tone: 'danger',
      userId: session.userId,
      name: session.name,
      stall: session.stall,
      text: `${session.name} 在 ${stallCode} 号坑位没冲水就跑了！全组通报批评，本次结算 -${FLUSH_PENALTY} XP`
    });
  }
  addFeed({
    type: 'leave',
    icon: 'flag',
    tone: style.tone,
    userId: session.userId,
    name: session.name,
    stall: session.stall,
    durationSeconds,
    text:
      reason === 'timeout'
        ? `${session.name} 在 ${stallCode} 号坑位蹲到超时，被系统温柔地请了出来 · ${settlement?.grade?.grade || 'C'}`
        : `${session.name} 从 ${stallCode} 号坑位回来了 · 本次带薪 ${formatDurationShort(durationSeconds)} · ${settlement?.grade?.grade || 'A'} 评价 +${settlement?.xpEarned || 0} XP`
  });

  const fxList = [
    makeFx('leave', {
      userId: session.userId,
      name: session.name,
      avatar: session.avatar,
      stall: session.stall,
      style: session.style,
      sessionId: session.id,
      level: settlement?.levelAfter || levelInfo(user?.xp).level,
      durationSeconds
    })
  ];
  const promoteFx = promoteNext(session.stall, now);
  if (promoteFx) fxList.push(promoteFx);

  return { fx: fxList, finished: item, settlement };
}

function formatDurationShort(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  if (mins <= 0) return `${secs} 秒`;
  return secs ? `${mins} 分 ${secs} 秒` : `${mins} 分钟`;
}

function addLevelFeed(user, beforeLevel, afterLevel) {
  if (!user || afterLevel <= beforeLevel) return;
  const info = levelInfo(user.xp);
  addFeed({
    type: 'level',
    icon: 'trophy',
    tone: 'butter',
    userId: user.id,
    name: user.name,
    text: `${user.name} 升到了 Lv.${afterLevel} · ${info.title}${afterLevel > beforeLevel + 1 ? '（连升！）' : ''}`
  });
}

function unlockAchievements(user) {
  if (!user) return { unlocked: [], totalXp: 0 };
  ensureUserGame(user);
  const unlocked = [];
  let totalXp = 0;
  // 两轮：第一轮成就奖励的经验可能刚好把等级推到 Lv.5，触发等级成就。
  for (let pass = 0; pass < 2; pass += 1) {
    for (const achievement of ACHIEVEMENTS) {
      if (user.achievements.includes(achievement.id)) continue;
      let passed = false;
      try {
        passed = achievement.test(user);
      } catch {
        passed = false;
      }
      if (!passed) continue;
      user.achievements.push(achievement.id);
      user.xp += achievement.xp;
      totalXp += achievement.xp;
      unlocked.push({ id: achievement.id, name: achievement.name, desc: achievement.desc, icon: achievement.icon, xp: achievement.xp });
      addFeed({
        type: 'achievement',
        icon: 'trophy',
        tone: 'butter',
        userId: user.id,
        name: user.name,
        text: `${user.name} 解锁成就「${achievement.name}」 +${achievement.xp} XP`
      });
    }
  }
  return { unlocked, totalXp };
}

function settleSession(user, session, durationSeconds, reason = 'finish', options = {}) {
  if (!user) return null;
  ensureUserGame(user);
  const now = nowMs();
  const daily = ensureDaily(user, now);
  const today = dayKey(now);
  const yesterday = dayKey(now - 24 * 60 * 60 * 1000);
  const style = styleInfo(session.style);
  const expectedSeconds = style.minutes * 60;
  const flushed = options.flushed !== false;
  const smokeCaught = Boolean(session.smokingCaught);
  let grade = gradeFor(durationSeconds, expectedSeconds, reason);
  if (reason !== 'timeout' && (smokeCaught || !flushed)) {
    grade = {
      grade: 'C',
      label: smokeCaught && !flushed ? '双料通报' : smokeCaught ? '人赃并获' : '厕所公敌',
      tone: 'danger'
    };
  }
  const levelBefore = levelInfo(user.xp).level;
  const firstOfDay = (daily.completed || 0) === 0;

  daily.completed = (daily.completed || 0) + 1;
  daily.seconds = (daily.seconds || 0) + durationSeconds;
  if (grade.grade === 'S' || grade.grade === 'A') daily.onTime = (daily.onTime || 0) + 1;
  if (durationSeconds <= 90) daily.fast = (daily.fast || 0) + 1;
  if (!daily.styles.includes(session.style)) daily.styles.push(session.style);
  if (session.stall && !daily.stalls.includes(session.stall)) daily.stalls.push(session.stall);

  user.completed = (user.completed || 0) + 1;
  user.bestSessionSeconds = Math.max(user.bestSessionSeconds || 0, durationSeconds);
  if (session.stall && !user.stallsUsed.includes(session.stall)) user.stallsUsed.push(session.stall);
  const hour = new Date(session.startedAt).getHours();
  if (hour >= 22 || hour < 6) user.nightSessions = (user.nightSessions || 0) + 1;
  user.maxDailyCompleted = Math.max(user.maxDailyCompleted || 0, daily.completed);
  if (!session.styleCounted) {
    user.styleCounts[session.style] = (user.styleCounts[session.style] || 0) + 1;
    user.lastStyle = session.style;
    session.styleCounted = true;
  }

  if (user.lastCompletedDay !== today) {
    user.streak = user.lastCompletedDay === yesterday ? (user.streak || 0) + 1 : 1;
    user.lastCompletedDay = today;
  }

  const baseXp = XP_BASE[session.style] || 10;
  const gradeBonus = grade.grade === 'S' ? 10 : grade.grade === 'A' ? 6 : grade.grade === 'B' ? 2 : 0;
  const firstBonus = firstOfDay ? 8 : 0;
  const streakBonus = Math.min(user.streak || 1, 7) * 2;
  const smokeXp = smokeCaught ? 0 : (session.smokeXp || 0);
  const flushBonus = flushed ? FLUSH_BONUS : 0;
  const smokePenalty = smokeCaught ? SMOKE_PENALTY : 0;
  const flushPenalty = flushed ? 0 : FLUSH_PENALTY;
  let bonusXp = gradeBonus + firstBonus + streakBonus + smokeXp + flushBonus;
  let sessionXp = baseXp + bonusXp - smokePenalty - flushPenalty;
  if (reason === 'timeout') {
    sessionXp = Math.max(0, Math.floor((baseXp + bonusXp) / 2) - smokePenalty - flushPenalty);
    bonusXp = Math.max(0, sessionXp - baseXp);
  }
  sessionXp = Math.max(0, sessionXp);
  if (flushed) user.flushes = (user.flushes || 0) + 1;
  else user.noFlushes = (user.noFlushes || 0) + 1;
  if (smokeCaught) user.smokeCaught = (user.smokeCaught || 0) + 1;

  user.xp += sessionXp;
  daily.xp = (daily.xp || 0) + sessionXp;
  const achievementResult = unlockAchievements(user);
  daily.xp = (daily.xp || 0) + achievementResult.totalXp;
  const levelAfter = levelInfo(user.xp).level;
  addLevelFeed(user, levelBefore, levelAfter);

  return {
    xpEarned: sessionXp + achievementResult.totalXp,
    baseXp,
    bonusXp,
    achievementXp: achievementResult.totalXp,
    smokeXp,
    flushBonus,
    smokePenalty,
    flushPenalty,
    penaltyXp: smokePenalty + flushPenalty,
    flushed,
    smokeCaught,
    achievements: achievementResult.unlocked,
    grade,
    firstOfDay,
    streak: user.streak || 0,
    durationSeconds,
    levelBefore,
    levelAfter,
    levelUp: levelAfter > levelBefore,
    levelTitle: levelInfo(user.xp).title,
    quests: questProgress(user)
  };
}

function claimDailyQuest(user, questId) {
  ensureUserGame(user);
  const daily = ensureDaily(user);
  const quest = questProgress(user).find((item) => item.id === questId);
  if (!quest) throw new HttpError(404, '没有这个每日任务');
  if (quest.claimed) throw new HttpError(409, '这个任务奖励已经领过了');
  if (quest.progress < quest.target) throw new HttpError(400, '任务还没完成，再蹲一会儿');
  const levelBefore = levelInfo(user.xp).level;
  daily.questsClaimed.push(quest.id);
  user.questsClaimedTotal = (user.questsClaimedTotal || 0) + 1;
  user.xp += quest.xp;
  daily.xp = (daily.xp || 0) + quest.xp;
  const achievementResult = unlockAchievements(user);
  daily.xp = (daily.xp || 0) + achievementResult.totalXp;
  const levelAfter = levelInfo(user.xp).level;
  addLevelFeed(user, levelBefore, levelAfter);
  addFeed({
    type: 'quest',
    icon: 'check',
    tone: 'mint',
    userId: user.id,
    name: user.name,
    text: `${user.name} 领取了今日任务「${quest.label}」 +${quest.xp} XP`
  });
  return {
    xpEarned: quest.xp + achievementResult.totalXp,
    quest,
    achievements: achievementResult.unlocked,
    levelBefore,
    levelAfter,
    levelUp: levelAfter > levelBefore,
    levelTitle: levelInfo(user.xp).title
  };
}

function bumpRevision() {
  state.revision = (state.revision || 0) + 1;
  revision = state.revision;
}

async function persist() {
  if (!durableStorage) throw new Error('Durable Object storage is not ready');
  state.patrol = patrol;
  await durableStorage.put('state', state);
  await scheduleAlarm();
}

async function saveAndBroadcast() {
  bumpRevision();
  await persist();
  for (const client of clients) {
    sendState(client);
  }
}

function sendSse(res, payload) {
  if (res.writableEnded) return;
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

function sendState(client) {
  const viewer = client.userId ? state.users[client.userId] : null;
  sendSse(client.res, { type: 'state', state: publicState(viewer) });
}

function broadcastFx(fxOrList) {
  if (!fxOrList) return;
  const list = Array.isArray(fxOrList) ? fxOrList : [fxOrList];
  for (const fx of list) {
    for (const client of clients) {
      sendSse(client.res, { type: 'fx', fx });
    }
  }
}

async function readJson(req) {
  if (req.__body !== undefined) return req.__body;
  return {};
}

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': new TextEncoder().encode(body).byteLength,
    ...extraHeaders
  });
  res.end(body);
}

function touchUser(user) {
  if (user) user.lastSeen = nowMs();
}

async function ensureUser(req) {
  const user = await userFromRequest(req);
  if (!user) throw new HttpError(401, '先捏个分身，再报备');
  touchUser(user);
  return user;
}

function requireAdmin(req) {
  if (!ADMIN_KEY) throw new HttpError(404, '未开放管理接口');
  if (req.headers['x-admin-key'] !== ADMIN_KEY) throw new HttpError(403, '管理暗号不对');
}

async function handleApi(req, res, url) {
  const pathname = url.pathname;
  const method = req.method || 'GET';

  if (pathname === '/api/health' && method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      service: 'pee-radar',
      revision: state.revision,
      uptime: 0,
      sessions: Object.keys(state.sessions).length
    });
  }

  if (pathname === '/api/state' && method === 'GET') {
    const user = await userFromRequest(req);
    touchUser(user);
    return sendJson(res, 200, publicState(user));
  }

  if (pathname === '/api/register' && method === 'POST') {
    const existing = await userFromRequest(req);
    if (existing) throw new HttpError(409, '这个浏览器已经有分身了，去修改一下吧');
    const body = await readJson(req);
    const name = normalizeName(body.name);
    if (!name) throw new HttpError(400, '昵称不能为空');
    if ([...name].length > 10) throw new HttpError(400, '昵称最多 10 个字');
    const duplicate = Object.values(state.users).find(
      (user) => user.name.toLowerCase() === name.toLowerCase()
    );
    if (duplicate) throw new HttpError(409, '这个昵称已经被占用啦，换一个吧');
    const avatar = sanitizeAvatar(body.avatar);
    const token = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
    const user = {
      id: newId('u_'),
      name,
      avatar,
      tokenHash: await hashToken(token),
      createdAt: nowMs(),
      lastSeen: nowMs(),
      reports: 0,
      totalSeconds: 0,
      ...defaultGame()
    };
    ensureUserGame(user);
    state.users[user.id] = user;
    addFeed({
      type: 'join',
      icon: 'sparkle',
      tone: 'butter',
      userId: user.id,
      name: user.name,
      text: `${user.name} 捏好纸片人，进入厕斗场`
    });
    await saveAndBroadcast();
    return sendJson(
      res,
      201,
      { ok: true, me: { ...publicUser(user), game: publicGame(user), session: null } },
      { 'Set-Cookie': cookieHeader(token, Boolean(req.secure)) }
    );
  }

  if (pathname === '/api/me' && method === 'GET') {
    const user = await ensureUser(req);
    ensureUserGame(user);
    return sendJson(res, 200, {
      me: { ...publicUser(user), game: publicGame(user), session: sessionCard(sessionForUser(user.id)) }
    });
  }

  if (pathname === '/api/me' && method === 'PATCH') {
    const user = await ensureUser(req);
    const body = await readJson(req);
    const name = normalizeName(body.name);
    if (!name) throw new HttpError(400, '昵称不能为空');
    const duplicate = Object.values(state.users).find(
      (item) => item.id !== user.id && item.name.toLowerCase() === name.toLowerCase()
    );
    if (duplicate) throw new HttpError(409, '这个昵称已经被占用啦，换一个吧');
    user.name = name;
    user.avatar = sanitizeAvatar(body.avatar);
    const session = sessionForUser(user.id);
    if (session) {
      session.name = name;
      session.avatar = user.avatar;
    }
    addFeed({
      type: 'makeover',
      icon: 'sparkle',
      tone: 'lavender',
      userId: user.id,
      name: user.name,
      text: `${user.name} 换了个新造型`
    });
    await saveAndBroadcast();
    return sendJson(res, 200, {
      ok: true,
      me: {
        ...publicUser(user),
        game: publicGame(user),
        session: sessionCard(sessionForUser(user.id))
      }
    });
  }

  if (pathname === '/api/report' && method === 'POST') {
    const user = await ensureUser(req);
    if (sessionForUser(user.id)) throw new HttpError(409, '你已经报备过了，先回来再说');
    const body = await readJson(req);
    const styleKey = Object.hasOwn(STYLES, body.style) ? body.style : 'normal';
    const style = styleInfo(styleKey);
    const now = nowMs();
    const free = freeStallNumbers();
    const session = {
      id: newId('s_'),
      userId: user.id,
      name: user.name,
      avatar: user.avatar,
      style: styleKey,
      status: free.length ? 'active' : 'queued',
      stall: free.length ? free[0] : null,
      startedAt: free.length ? now : 0,
      queuedAt: now,
      paper: 0,
      knocks: 0,
      smokingUntil: 0,
      smokePuffs: 0,
      smokeXp: 0,
      smokingCaught: false
    };
    state.sessions[session.id] = session;
    ensureUserGame(user);
    const daily = ensureDaily(user);
    daily.reports = (daily.reports || 0) + 1;
    user.reports = (user.reports || 0) + 1;
    user.styleCounts[styleKey] = (user.styleCounts[styleKey] || 0) + 1;
    user.lastStyle = styleKey;
    session.styleCounted = true;
    touchUser(user);

    let fx;
    if (session.status === 'active') {
      const stall = stallByNo(session.stall);
      addFeed({
        type: 'enter',
        icon: style.icon,
        tone: style.tone,
        userId: user.id,
        name: user.name,
        stall: session.stall,
        text: `${user.name} 占领了 ${stall.code} 号坑位 · ${style.label}`
      });
      fx = makeFx('enter', {
        userId: user.id,
        name: user.name,
        avatar: user.avatar,
        stall: session.stall,
        style: styleKey,
        sessionId: session.id,
        level: levelInfo(user.xp).level
      });
    } else {
      addFeed({
        type: 'queue',
        icon: 'users',
        tone: 'muted',
        userId: user.id,
        name: user.name,
        text: `${user.name} 来晚一步，坑位全满，加入候补席`
      });
      fx = makeFx('queue', {
        userId: user.id,
        name: user.name,
        avatar: user.avatar,
        style: styleKey,
        sessionId: session.id,
        level: levelInfo(user.xp).level
      });
    }

    await saveAndBroadcast();
    broadcastFx(fx);
    return sendJson(res, 201, {
      ok: true,
      fx,
      state: publicState(user)
    });
  }

  if (pathname === '/api/finish' && method === 'POST') {
    const user = await ensureUser(req);
    const session = sessionForUser(user.id);
    if (!session) throw new HttpError(404, '你还没报备呢');
    const body = await readJson(req);
    const flushed = body.flushed !== false;
    const result = releaseSession(session, 'finish', { flushed });
    await saveAndBroadcast();
    if (result.fx) broadcastFx(result.fx);
    return sendJson(res, 200, {
      ok: true,
      finished: result.finished,
      settlement: result.settlement,
      fx: result.fx,
      state: publicState(user)
    });
  }

  if (pathname === '/api/smoke' && method === 'POST') {
    const user = await ensureUser(req);
    const session = sessionForUser(user.id);
    if (!session || session.status !== 'active') throw new HttpError(404, '你还没占上坑位呢');
    if (session.smokingCaught) throw new HttpError(409, '你已经被巡查员抓过包了，老实点');
    const now = nowMs();
    let fx = null;
    if (patrol.active) {
      fx = catchSmoker(session, patrol.inspector, now, true);
    } else if (session.smokingUntil > now) {
      throw new HttpError(429, '上一口还没吐完，缓一缓');
    } else {
      session.smokingUntil = now + SMOKE_DURATION_MS;
      session.smokePuffs = (session.smokePuffs || 0) + 1;
      session.smokeXp = (session.smokeXp || 0) + SMOKE_XP;
      ensureUserGame(user);
      user.smokePuffs = (user.smokePuffs || 0) + 1;
      touchUser(user);
    }
    await saveAndBroadcast();
    if (fx) broadcastFx(fx);
    return sendJson(res, 200, {
      ok: true,
      caught: Boolean(fx),
      patrol: { active: patrol.active, inspector: patrol.inspector },
      fx,
      state: publicState(user)
    });
  }

  if (pathname === '/api/quests/claim' && method === 'POST') {
    const user = await ensureUser(req);
    const body = await readJson(req);
    const reward = claimDailyQuest(user, String(body.questId || ''));
    await saveAndBroadcast();
    return sendJson(res, 200, {
      ok: true,
      reward,
      state: publicState(user)
    });
  }

  const reactMatch = pathname.match(/^\/api\/sessions\/([a-zA-Z0-9_]+)\/react$/);
  if (reactMatch && method === 'POST') {
    const user = await ensureUser(req);
    const body = await readJson(req);
    const kind = body.kind === 'knock' ? 'knock' : body.kind === 'paper' ? 'paper' : '';
    if (!kind) throw new HttpError(400, '只能递纸或者敲门');
    const session = state.sessions[reactMatch[1]];
    if (!session || session.status !== 'active') throw new HttpError(404, '这个坑位已经没人了');
    if (session.userId === user.id) throw new HttpError(400, '自己给自己递纸？大可不必');
    const key = `${session.id}:${user.id}:${kind}`;
    const last = reactionRate.get(key) || 0;
    if (nowMs() - last < 3500) throw new HttpError(429, '慢点，门要被敲坏了');
    reactionRate.set(key, nowMs());
    if (reactionRate.size > 600) {
      for (const [itemKey, at] of reactionRate) {
        if (nowMs() - at > 10 * 60 * 1000) reactionRate.delete(itemKey);
      }
    }

    if (kind === 'paper') session.paper = (session.paper || 0) + 1;
    else session.knocks = (session.knocks || 0) + 1;

    ensureUserGame(user);
    const senderDaily = ensureDaily(user);
    if (kind === 'paper') {
      user.paperSent = (user.paperSent || 0) + 1;
      senderDaily.paperSent = (senderDaily.paperSent || 0) + 1;
    } else {
      user.knocksSent = (user.knocksSent || 0) + 1;
      senderDaily.knocksSent = (senderDaily.knocksSent || 0) + 1;
    }
    const targetUser = state.users[session.userId];
    if (targetUser) {
      ensureUserGame(targetUser);
      if (kind === 'paper') targetUser.paperReceived = (targetUser.paperReceived || 0) + 1;
      else targetUser.knocksReceived = (targetUser.knocksReceived || 0) + 1;
    }

    const stall = stallByNo(session.stall);
    addFeed({
      type: kind,
      icon: kind,
      tone: kind === 'paper' ? 'butter' : 'pink',
      userId: user.id,
      name: user.name,
      targetUserId: session.userId,
      targetName: session.name,
      stall: session.stall,
      text:
        kind === 'paper'
          ? `${user.name} 给 ${stall.code} 号坑位的 ${session.name} 递了一格纸`
          : `${user.name} 敲了敲 ${stall.code} 号坑位的门：还活着吗？`
    });

    const fx = makeFx(kind, {
      sessionId: session.id,
      stall: session.stall,
      byName: user.name,
      targetUserId: session.userId,
      targetName: session.name,
      count: kind === 'paper' ? session.paper : session.knocks
    });
    await saveAndBroadcast();
    broadcastFx(fx);
    return sendJson(res, 200, {
      ok: true,
      fx,
      paper: session.paper,
      knocks: session.knocks
    });
  }

  if (pathname === '/api/admin/reset' && method === 'POST') {
    requireAdmin(req);
    const body = await readJson(req);
    if (body.scope === 'all') {
      state = initialState();
      bumpRevision();
      await persist();
      for (const client of clients) sendState(client);
      return sendJson(res, 200, { ok: true, scope: 'all' });
    }
    state.sessions = {};
    state.history = [];
    state.feed = [];
    bumpRevision();
    await persist();
    for (const client of clients) sendState(client);
    return sendJson(res, 200, { ok: true, scope: 'sessions' });
  }

  throw new HttpError(404, '这条小路没有厕所');
}

async function sweepStale() {
  const now = nowMs();
  let changed = false;
  let fxList = [];
  for (const session of Object.values(state.sessions)) {
    if (session.status === 'active' && now - session.startedAt > MAX_ACTIVE_MS) {
      const result = releaseSession(session, 'timeout', { flushed: true });
      if (result.fx) fxList = fxList.concat(result.fx);
      changed = true;
    } else if (session.status === 'queued' && now - session.queuedAt > MAX_QUEUE_MS) {
      const result = releaseSession(session, 'timeout', { flushed: true });
      if (result.fx) fxList.push(result.fx);
      changed = true;
    }
  }
  if (changed) {
    await saveAndBroadcast();
    broadcastFx(fxList);
  }
  return changed;
}



async function scheduleAlarm() {
  if (!durableStorage) return;
  const now = Date.now();
  let next = patrol.active ? patrol.endsAt : patrol.nextAt;
  if (!next || !Number.isFinite(next)) next = now + 60 * 1000;
  for (const session of Object.values(state.sessions)) {
    if (session.status === 'active') {
      next = Math.min(next, session.startedAt + MAX_ACTIVE_MS);
      if (session.smokingUntil) next = Math.min(next, session.smokingUntil);
    } else if (session.status === 'queued') {
      next = Math.min(next, session.queuedAt + MAX_QUEUE_MS);
    }
  }
  await durableStorage.setAlarm(Math.max(now + 750, next));
}

async function loadState(storage) {
  const stored = await storage.get('state');
  state = stored && typeof stored === 'object'
    ? { ...initialState(), ...stored }
    : initialState();
  state.users = state.users && typeof state.users === 'object' ? state.users : {};
  state.sessions = state.sessions && typeof state.sessions === 'object' ? state.sessions : {};
  state.history = Array.isArray(state.history) ? state.history : [];
  state.feed = Array.isArray(state.feed) ? state.feed : [];
  revision = state.revision || 1;
  patrol = {
    active: Boolean(stored?.patrol?.active),
    inspector: stored?.patrol?.inspector || '',
    startedAt: stored?.patrol?.startedAt || 0,
    endsAt: stored?.patrol?.endsAt || 0,
    nextAt: stored?.patrol?.nextAt || Date.now() + 15 * 1000
  };
  for (const user of Object.values(state.users)) {
    ensureUserGame(user);
    const userHistory = state.history.filter((item) => item.userId === user.id);
    if (!user.completed && userHistory.length) {
      user.completed = userHistory.length;
      user.bestSessionSeconds = Math.max(
        user.bestSessionSeconds || 0,
        ...userHistory.map((item) => item.durationSeconds || 0)
      );
      user.stallsUsed = [...new Set(userHistory.map((item) => item.stall).filter(Boolean))];
    }
  }
  await scheduleAlarm();
}

function makeFakeReq(request, body) {
  const headers = {};
  for (const [key, value] of request.headers) headers[key.toLowerCase()] = value;
  return {
    method: request.method,
    url: request.url,
    headers,
    secure: new URL(request.url).protocol === 'https:',
    __body: body
  };
}

function makeFakeRes() {
  let status = 200;
  let body = '';
  let headers = {};
  let ended = false;
  return {
    writeHead(nextStatus, nextHeaders = {}) {
      status = nextStatus;
      headers = { ...headers, ...nextHeaders };
    },
    end(chunk) {
      if (chunk !== undefined) body = String(chunk);
      ended = true;
    },
    get result() {
      return { status, body, headers, ended };
    }
  };
}

async function handleSse(request) {
  const headers = {};
  for (const [key, value] of request.headers) headers[key.toLowerCase()] = value;
  const user = await userFromRequest({ headers });
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  let heartbeat = null;
  let closed = false;
  const client = { res: null, userId: user?.id || null };
  const cleanup = () => {
    if (closed) return;
    closed = true;
    if (heartbeat) clearInterval(heartbeat);
    clients.delete(client);
    try { writer.close(); } catch { /* already closed */ }
  };
  client.res = {
    writableEnded: false,
    write(chunk) {
      if (closed || this.writableEnded) return;
      writer.write(chunk).catch(cleanup);
    },
    end() {
      this.writableEnded = true;
      cleanup();
    }
  };
  clients.add(client);
  writer.closed.catch(cleanup);
  client.res.write('retry: 2500\n\n');
  sendState(client);
  heartbeat = setInterval(() => {
    client.res.write(': ping\n\n');
  }, 15000);
  return new Response(readable, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no'
    }
  });
}

async function handleWorkerRequest(request) {
  const url = new URL(request.url);
  if (url.pathname === '/api/events') return handleSse(request);
  const method = request.method || 'GET';
  let body = {};
  if (method === 'POST' || method === 'PATCH') {
    const text = await request.text();
    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        return Response.json({ ok: false, error: '请求格式不太对' }, { status: 400 });
      }
    }
  }
  const req = makeFakeReq(request, body);
  const res = makeFakeRes();
  try {
    await handleApi(req, res, url);
  } catch (error) {
    if (!res.result.ended) {
      const status = error instanceof HttpError ? error.status : 500;
      if (status >= 500) console.error('[api]', error);
      sendJson(res, status, {
        ok: false,
        error: status >= 500 ? '厕所服务器塞住了，稍后再试' : error.message
      });
    }
  }
  const result = res.result;
  const responseHeaders = new Headers();
  for (const [key, value] of Object.entries(result.headers)) {
    if (value !== undefined) responseHeaders.set(key, Array.isArray(value) ? value.join(', ') : String(value));
  }
  return new Response(result.body || null, { status: result.status, headers: responseHeaders });
}

export class LooRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    durableCtx = ctx;
    durableStorage = ctx.storage;
    runtimeEnv = env;
    ADMIN_KEY = env.ADMIN_KEY || '';
    this.ready = ctx.blockConcurrencyWhile(async () => {
      await loadState(ctx.storage);
    });
  }

  async fetch(request) {
    await this.ready;
    return handleWorkerRequest(request);
  }

  async alarm() {
    await this.ready;
    await patrolTick(Date.now());
    await sweepStale();
    await scheduleAlarm();
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    let response;
    if (url.pathname.startsWith('/api/')) {
      response = await env.LOO_ROOM.getByName('main').fetch(request);
    } else {
      response = await env.ASSETS.fetch(request);
    }
    const headers = new Headers(response.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    headers.set('X-Content-Type-Options', 'nosniff');
    return new Response(response.body, { status: response.status, headers });
  }
};


