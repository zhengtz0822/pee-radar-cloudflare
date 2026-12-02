/* 坑位雷达 · 前端 */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const STYLE_META = {
  quick: { label: '小号冲刺', short: '冲刺', minutes: 3, icon: 'bolt', tone: 'mint', xp: 8, classTitle: '冲刺刺客', quote: '速战速决，绝不恋战' },
  normal: { label: '大号工程', short: '工程', minutes: 8, icon: 'gear', tone: 'pink', xp: 12, classTitle: '工程战士', quote: '正在施工，闲人勿扰' },
  think: { label: '带薪沉思', short: '沉思', minutes: 15, icon: 'cloud', tone: 'lavender', xp: 16, classTitle: '沉思法师', quote: '思考人生，勿 cue' },
  stealth: { label: '战术隐蔽', short: '隐蔽', minutes: 20, icon: 'ghost', tone: 'blue', xp: 20, classTitle: '隐蔽游侠', quote: '假装不在工位' }
};

const ACHIEVEMENTS = [
  { id: 'first_run', name: '初次出征', desc: '完成第一次如厕报备', icon: 'toilet', xp: 20 },
  { id: 'speed_demon', name: '闪电如厕', desc: '90 秒内解决战斗', icon: 'bolt', xp: 20 },
  { id: 'iron_bladder', name: '铁膀胱', desc: '单次蹲满 20 分钟', icon: 'clock', xp: 20 },
  { id: 'explorer', name: '五坑全图鉴', desc: '使用过全部 5 个坑位', icon: 'door', xp: 20 },
  { id: 'triple', name: '带薪三连', desc: '一天完成 3 次报备', icon: 'sparkle', xp: 20 },
  { id: 'paper_fairy', name: '纸短情长', desc: '累计递纸 5 次', icon: 'paper', xp: 20 },
  { id: 'knocker', name: '查岗达人', desc: '累计敲门 10 次', icon: 'knock', xp: 20 },
  { id: 'popular', name: '厕所社交家', desc: '收到 10 次纸或敲门', icon: 'heart', xp: 20 },
  { id: 'night_owl', name: '夜班幽灵', desc: '在 22:00-06:00 报备一次', icon: 'ghost', xp: 20 },
  { id: 'streak_3', name: '三连蹲', desc: '连续 3 天报备', icon: 'flame', xp: 20 },
  { id: 'veteran', name: '老厕友', desc: '累计完成 10 次', icon: 'crown', xp: 20 },
  { id: 'level_5', name: '坑位领主', desc: '达到 Lv.5', icon: 'trophy', xp: 20 },
  { id: 'comeback', name: '王者归来', desc: '单次超过 30 分钟还活着回来', icon: 'flag', xp: 20 },
  { id: 'quest_master', name: '任务达人', desc: '累计领取 10 个每日任务', icon: 'check', xp: 20 },
  { id: 'smoke_caught', name: '顶风作案', desc: '被巡查员抓到抽烟一次', icon: 'smoke', xp: 20 },
  { id: 'flush_king', name: '冲水标兵', desc: '累计冲水 10 次', icon: 'flush', xp: 20 }
];

const HAIR_STYLES = {
  short: '短发', bob: '波波头', twin: '双马尾', bun: '小丸子', long: '长直发', spiky: '炸毛'
};
const ACCESSORY_NAMES = {
  none: '不戴', cat: '猫耳', bow: '蝴蝶结', glasses: '眼镜', headphones: '耳机', halo: '小光环'
};
const FIT_NAMES = { hoodie: '卫衣', sailor: '水手服', overalls: '背带裤' };

const HAIR_COLORS = {
  ink: { base: '#2d283d', light: '#544a6c', deep: '#171320', name: '墨黑' },
  chestnut: { base: '#8e503f', light: '#be735c', deep: '#5f3328', name: '栗棕' },
  honey: { base: '#e6aa4f', light: '#ffd17f', deep: '#a66f27', name: '蜂蜜' },
  sakura: { base: '#f58ba5', light: '#ffc2d1', deep: '#bd5b79', name: '樱粉' },
  mint: { base: '#69cfb0', light: '#a8efd9', deep: '#3e9b81', name: '薄荷' },
  sky: { base: '#66b7ee', light: '#aadfff', deep: '#397bb4', name: '天蓝' },
  lavender: { base: '#a58bf0', light: '#d4c5ff', deep: '#7057b8', name: '薰衣草' },
  silver: { base: '#cbd3e6', light: '#f4f7ff', deep: '#8e98b6', name: '月光银' }
};

const SKIN_COLORS = {
  porcelain: { base: '#ffe4d2', shade: '#f0c1ad', blush: '#ff9caa', name: '瓷白' },
  peach: { base: '#ffd2b4', shade: '#efb08d', blush: '#ff8f9d', name: '蜜桃' },
  honey: { base: '#e9b786', shade: '#cf9868', blush: '#e17b8b', name: '小麦' },
  cocoa: { base: '#ac704f', shade: '#8d573b', blush: '#c65d70', name: '可可' }
};

const OUTFIT_COLORS = {
  pink: { base: '#fa9cb5', shade: '#d97090', light: '#ffd1dc', name: '草莓粉' },
  mint: { base: '#8be0c4', shade: '#57b59b', light: '#c8f7e8', name: '薄荷绿' },
  butter: { base: '#ffd578', shade: '#d9a641', light: '#ffedb8', name: '奶油黄' },
  lavender: { base: '#b7a2f8', shade: '#846bd1', light: '#e1d8ff', name: '香芋紫' },
  sky: { base: '#8ec9ff', shade: '#5b9ad8', light: '#d1eaff', name: '天空蓝' },
  coral: { base: '#ff9478', shade: '#d46b52', light: '#ffd0c4', name: '珊瑚橘' },
  cream: { base: '#f8eed7', shade: '#d8c6a5', light: '#fffaf0', name: '米白' },
  ink: { base: '#4b3f61', shade: '#302941', light: '#8d80a8', name: '夜行黑' }
};

const ANIMAL_SVG = {
  cat: `<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><path d="M5 9 6 4l4 3h4l4-3 1 5v8H5z" fill="currentColor"/><rect x="9" y="11" width="2" height="3" fill="#fff4df"/><rect x="13" y="11" width="2" height="3" fill="#fff4df"/><rect x="11" y="15" width="2" height="1" fill="#fff4df"/><rect x="2" y="13" width="3" height="1" fill="currentColor"/><rect x="19" y="13" width="3" height="1" fill="currentColor"/><rect x="10" y="17" width="4" height="1" fill="var(--stall-accent)"/></svg>`,
  duck: `<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><path d="M6 8h3V6h6v2h3v7h-2v3H8v-2H6z" fill="currentColor"/><path d="M15 11h6v3h-6z" fill="var(--stall-accent)"/><rect x="9" y="9" width="2" height="2" fill="#fff4df"/><rect x="14" y="9" width="2" height="2" fill="#fff4df"/><rect x="4" y="16" width="2" height="4" fill="var(--stall-accent)"/><rect x="8" y="16" width="2" height="4" fill="var(--stall-accent)"/></svg>`,
  bunny: `<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><rect x="7" y="2" width="3" height="10" fill="currentColor"/><rect x="14" y="2" width="3" height="10" fill="currentColor"/><rect x="8" y="4" width="1" height="6" fill="#fff4df"/><rect x="15" y="4" width="1" height="6" fill="#fff4df"/><path d="M6 10h12v8h-2v3H8v-3H6z" fill="currentColor"/><rect x="9" y="12" width="2" height="2" fill="#fff4df"/><rect x="14" y="12" width="2" height="2" fill="#fff4df"/><rect x="11" y="16" width="2" height="1" fill="#fff4df"/></svg>`,
  frog: `<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><rect x="5" y="5" width="6" height="6" fill="currentColor"/><rect x="13" y="5" width="6" height="6" fill="currentColor"/><path d="M4 11h16v7h-3v3H7v-3H4z" fill="currentColor"/><rect x="7" y="7" width="2" height="2" fill="#fff4df"/><rect x="15" y="7" width="2" height="2" fill="#fff4df"/><rect x="8" y="15" width="8" height="1" fill="#fff4df"/><rect x="5" y="14" width="2" height="1" fill="var(--stall-accent)"/><rect x="17" y="14" width="2" height="1" fill="var(--stall-accent)"/></svg>`,
  bear: `<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><rect x="4" y="4" width="5" height="5" fill="currentColor"/><rect x="15" y="4" width="5" height="5" fill="currentColor"/><path d="M5 8h14v10h-3v3H8v-3H5z" fill="currentColor"/><rect x="9" y="11" width="2" height="2" fill="#fff4df"/><rect x="14" y="11" width="2" height="2" fill="#fff4df"/><rect x="9" y="15" width="6" height="3" fill="#fff4df"/><rect x="11" y="16" width="2" height="1" fill="currentColor"/></svg>`
};

const ALLOWED_ICONS = new Set([
  'toilet', 'paper', 'door', 'knock', 'clock', 'users', 'sound-on', 'sound-off', 'share', 'edit',
  'close', 'chevron-down', 'chevron-right', 'sparkle', 'bolt', 'gear', 'cloud', 'ghost', 'crown',
  'heart', 'flag', 'shuffle', 'arrow-left', 'check', 'wifi', 'flame', 'trophy', 'scroll',
  'smoke', 'flush', 'warning'
]);

const state = {
  data: null,
  me: null,
  clockOffset: 0,
  selectedStyle: localStorage.getItem('loo_style') || 'normal',
  soundOn: localStorage.getItem('loo_sound') === 'on',
  busy: false,
  creator: { mode: 'create', pendingStyle: null, draft: null },
  detailStall: null,
  detailFeedback: null,
  seenFx: new Set(),
  seenFeed: new Set(),
  feedInitialized: false,
  seenDetailFeed: new Set(),
  sse: null,
  sseConnected: false,
  demoAvatar: null,
  lastOnline: 0,
  levelSnapshot: 1,
  resultOpen: false,
  settling: false,
  flush: { active: false, taps: 0, deadline: 0, timer: null, busy: false },
  lastPatrolKey: ''
};

if (!Object.hasOwn(STYLE_META, state.selectedStyle)) state.selectedStyle = 'normal';
state.demoAvatar = randomAvatar();

const els = {};

function cacheEls() {
  const ids = [
    'onlineText', 'shareBtn', 'soundBtn', 'soundIcon', 'userBtn', 'userPillAvatar', 'userName',
    'occNum', 'scene', 'sceneInner', 'stallRow', 'queueBench', 'queueSeats', 'walkers',
    'emptyNote', 'sceneClock', 'sceneHost', 'actionCard', 'actionBody', 'editProfileBtn',
    'feedList', 'feedEmpty', 'statReports', 'statMinutes', 'statKing', 'statStreak', 'queueCard', 'queueList',
    'queueCount', 'footerHost', 'toastRegion', 'confettiLayer', 'liveAnnouncer',
    'onboardDialog', 'onboardForm', 'onboardTitle', 'closeOnboardBtn', 'randomizeBtn',
    'previewCanvas', 'previewName', 'nameInput', 'hairOptions', 'hairColorOptions',
    'skinOptions', 'fitOptions', 'outfitColorOptions', 'accessoryOptions', 'onboardError',
    'watchBtn', 'onboardSubmit', 'stallDialog', 'closeStallBtn', 'stallDetailBody', 'stageTitle',
    'userLevel', 'questCard', 'questList', 'questFootNote', 'achievementBtn', 'rankBtn',
    'resultDialog', 'resultBody', 'closeResultBtn', 'achievementDialog', 'achievementBody',
    'achievementSub', 'closeAchievementBtn', 'rankDialog', 'rankBody', 'closeRankBtn',
    'levelUpLayer', 'levelUpNumber', 'levelUpTitle', 'flushDialog', 'flushBtn', 'flushTaps',
    'flushTimer', 'flushStatus', 'flushMeterFill', 'skipFlushBtn', 'closeFlushBtn',
    'patrolLayer', 'patrolBannerText', 'inspector', 'inspectorTag', 'inspectorCanvas'
  ];
  for (const id of ids) els[id] = document.getElementById(id);
}

/* ------------------------------------------------------------------ */
/* 工具                                                                */
/* ------------------------------------------------------------------ */

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomAvatar() {
  return {
    hairStyle: randomFrom(Object.keys(HAIR_STYLES)),
    hair: randomFrom(Object.keys(HAIR_COLORS)),
    skin: randomFrom(Object.keys(SKIN_COLORS)),
    outfit: randomFrom(Object.keys(OUTFIT_COLORS)),
    fit: randomFrom(Object.keys(FIT_NAMES)),
    accessory: randomFrom(Object.keys(ACCESSORY_NAMES))
  };
}

function normalizeAvatarClient(avatar) {
  return {
    hairStyle: Object.hasOwn(HAIR_STYLES, avatar?.hairStyle) ? avatar.hairStyle : 'bob',
    hair: Object.hasOwn(HAIR_COLORS, avatar?.hair) ? avatar.hair : 'chestnut',
    skin: Object.hasOwn(SKIN_COLORS, avatar?.skin) ? avatar.skin : 'peach',
    outfit: Object.hasOwn(OUTFIT_COLORS, avatar?.outfit) ? avatar.outfit : 'mint',
    fit: Object.hasOwn(FIT_NAMES, avatar?.fit) ? avatar.fit : 'hoodie',
    accessory: Object.hasOwn(ACCESSORY_NAMES, avatar?.accessory) ? avatar.accessory : 'none'
  };
}

function safeIcon(name, fallback = 'toilet') {
  return ALLOWED_ICONS.has(name) ? name : fallback;
}

function serverNow() {
  return Date.now() + state.clockOffset;
}

function formatTimer(seconds, includeHours = false) {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (includeHours || hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatWait(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  if (total < 60) return `${total} 秒`;
  const mins = Math.floor(total / 60);
  if (mins < 60) return `${mins} 分钟`;
  return `${Math.floor(mins / 60)} 小时 ${mins % 60} 分`;
}

function questValueText(quest) {
  if (quest.metric === 'seconds') {
    return `${Math.min(quest.target, Math.floor(quest.progress / 60))} / ${Math.floor(quest.target / 60)} 分钟`;
  }
  return `${Math.min(quest.progress, quest.target)} / ${quest.target}`;
}

function relativeTime(timestamp) {
  const diff = Math.max(0, Math.floor((serverNow() - timestamp) / 1000));
  if (diff < 10) return '刚刚';
  if (diff < 60) return `${diff} 秒前`;
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
  return new Date(timestamp).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
}

function timeText(timestamp) {
  return new Date(timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok) {
    const error = new Error(payload?.error || `请求失败（${response.status}）`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

async function refreshState({ quiet = false } = {}) {
  try {
    const next = await api('/api/state');
    applyState(next);
    return next;
  } catch (error) {
    if (!quiet) {
      setConnection(false);
      toast(error.message || '连不上厕所服务器', 'error');
    }
    return null;
  }
}

function applyState(next) {
  if (!next) return;
  if (state.data && next.revision < state.data.revision) return;
  state.data = next;
  state.me = next.me;
  state.clockOffset = next.serverTime - Date.now();
  if (state.me?.session) {
    state.selectedStyle = state.me.session.style || state.selectedStyle;
  }
  if (state.detailStall != null) {
    renderStallDetail();
  }
  renderAll();
}

/* ------------------------------------------------------------------ */
/* Canvas 像素小人                                                    */
/* ------------------------------------------------------------------ */

function drawCharacter(canvas, avatar, frame = 0, scale = 8) {
  if (!canvas || !canvas.getContext) return;
  const cfg = normalizeAvatarClient(avatar);
  const skin = SKIN_COLORS[cfg.skin];
  const hair = HAIR_COLORS[cfg.hair];
  const outfit = OUTFIT_COLORS[cfg.outfit];
  const ink = '#2b2038';
  const white = '#fff6e7';
  const cols = 16;
  const rows = 24;

  canvas.width = cols * scale;
  canvas.height = rows * scale;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  const p = (x, y, w, h, color) => {
    if (w <= 0 || h <= 0) return;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x * scale), Math.round(y * scale), Math.round(w * scale), Math.round(h * scale));
  };

  // 地面阴影
  ctx.globalAlpha = 0.16;
  p(4, 23, 8, 1, '#1a1024');
  ctx.globalAlpha = 1;

  // 背后的头发
  if (cfg.hairStyle === 'long') {
    p(2, 4, 12, 13, ink);
    p(3, 5, 10, 12, hair.deep);
    p(2, 9, 2, 6, hair.base);
    p(12, 9, 2, 6, hair.base);
  } else if (cfg.hairStyle === 'bob') {
    p(2, 4, 12, 8, ink);
    p(3, 5, 10, 7, hair.deep);
  } else if (cfg.hairStyle === 'twin') {
    p(1, 7, 3, 6, ink);
    p(12, 7, 3, 6, ink);
    p(1, 8, 2, 4, hair.base);
    p(13, 8, 2, 4, hair.base);
    p(2, 7, 1, 1, '#ff8fa8');
    p(13, 7, 1, 1, '#ff8fa8');
  } else if (cfg.hairStyle === 'bun') {
    p(10, 0, 4, 4, ink);
    p(10, 1, 3, 2, hair.base);
    p(10, 0, 1, 1, hair.light);
    p(9, 2, 1, 1, '#ff8fa8');
  }

  // 腿与鞋：两帧交替
  const leftX = frame ? 3 : 4;
  const rightX = frame ? 10 : 9;
  const shoeColor = '#5d4777';
  p(leftX - 1, 17, 4, 6, ink);
  p(leftX, 18, 2, 2, outfit.shade);
  p(leftX, 20, 2, 2, white);
  p(leftX - 1, 22, 3, 2, ink);
  p(leftX, 22, 2, 1, shoeColor);
  p(leftX, 23, 2, 1, '#d9cdea');
  p(rightX - 1, 17, 4, 6, ink);
  p(rightX, 18, 2, 2, outfit.shade);
  p(rightX, 20, 2, 2, white);
  p(rightX - 1, 22, 3, 2, ink);
  p(rightX, 22, 2, 1, shoeColor);
  p(rightX, 23, 2, 1, '#d9cdea');

  // 手臂
  const leftArmY = frame ? 13 : 12;
  const rightArmY = frame ? 11 : 12;
  p(2, leftArmY, 3, 5, ink);
  p(3, leftArmY, 1, 4, outfit.base);
  p(3, leftArmY + 4, 1, 1, skin.base);
  p(11, rightArmY, 3, 5, ink);
  p(12, rightArmY, 1, 4, outfit.base);
  p(12, rightArmY + 4, 1, 1, skin.base);

  // 躯干轮廓
  p(3, 10, 10, 1, ink);
  p(3, 11, 1, 6, ink);
  p(12, 11, 1, 6, ink);
  p(4, 17, 8, 1, ink);
  p(4, 11, 8, 6, outfit.base);

  // 上衣款式
  if (cfg.fit === 'hoodie') {
    p(3, 10, 10, 2, outfit.shade);
    p(4, 11, 8, 1, outfit.base);
    p(6, 14, 4, 2, outfit.shade);
    p(5, 12, 1, 2, outfit.light);
    p(10, 12, 1, 2, outfit.light);
    p(5, 16, 6, 1, outfit.shade);
  } else if (cfg.fit === 'sailor') {
    p(4, 11, 8, 2, outfit.light);
    p(5, 13, 6, 1, outfit.light);
    p(7, 12, 2, 1, '#ff8fa8');
    p(6, 13, 1, 1, '#ff8fa8');
    p(9, 13, 1, 1, '#ff8fa8');
    p(4, 16, 8, 1, outfit.shade);
  } else {
    p(4, 11, 8, 5, outfit.base);
    p(5, 11, 2, 3, outfit.shade);
    p(9, 11, 2, 3, outfit.shade);
    p(5, 13, 6, 3, outfit.shade);
    p(6, 14, 1, 1, outfit.light);
    p(9, 14, 1, 1, outfit.light);
    p(4, 16, 8, 1, outfit.shade);
  }

  // 领口 / 脖子
  p(6, 10, 4, 1, ink);
  p(7, 10, 2, 2, skin.shade);
  p(6, 11, 4, 1, outfit.light);

  // 头
  p(2, 5, 12, 6, ink);
  p(3, 5, 10, 4, skin.base);
  p(4, 9, 8, 1, skin.base);
  p(5, 10, 6, 1, skin.shade);
  p(2, 7, 2, 2, skin.base);
  p(12, 7, 2, 2, skin.base);
  p(2, 7, 1, 2, ink);
  p(13, 7, 1, 2, ink);

  // 头发主体
  p(3, 1, 10, 1, ink);
  p(2, 2, 12, 1, ink);
  p(2, 3, 1, 4, ink);
  p(13, 3, 1, 4, ink);
  p(3, 2, 10, 2, hair.base);
  p(3, 4, 10, 2, hair.base);
  p(4, 2, 5, 1, hair.light);
  p(3, 5, 3, 1, hair.base);
  p(10, 5, 3, 1, hair.base);
  p(6, 5, 1, 1, hair.base);
  p(9, 5, 1, 1, hair.base);
  p(4, 4, 1, 1, hair.light);

  if (cfg.hairStyle === 'spiky') {
    p(3, 0, 2, 2, ink);
    p(6, 0, 2, 2, ink);
    p(9, 0, 2, 2, ink);
    p(12, 1, 1, 2, ink);
    p(3, 1, 1, 1, hair.base);
    p(6, 1, 1, 1, hair.base);
    p(9, 1, 1, 1, hair.base);
    p(12, 2, 1, 1, hair.base);
  } else if (cfg.hairStyle === 'bob') {
    p(2, 5, 2, 5, hair.base);
    p(12, 5, 2, 5, hair.base);
    p(2, 9, 2, 2, hair.deep);
    p(12, 9, 2, 2, hair.deep);
    p(3, 8, 1, 2, hair.light);
  } else if (cfg.hairStyle === 'twin') {
    p(1, 8, 2, 4, hair.base);
    p(13, 8, 2, 4, hair.base);
  } else if (cfg.hairStyle === 'long') {
    p(2, 6, 2, 8, hair.base);
    p(12, 6, 2, 8, hair.base);
    p(2, 12, 2, 2, hair.deep);
    p(12, 12, 2, 2, hair.deep);
    p(3, 8, 1, 3, hair.light);
  } else if (cfg.hairStyle === 'bun') {
    p(9, 1, 2, 1, hair.light);
  } else {
    p(2, 5, 1, 2, hair.base);
    p(13, 5, 1, 2, hair.base);
  }

  // 五官
  p(5, 7, 2, 2, ink);
  p(9, 7, 2, 2, ink);
  p(6, 7, 1, 1, white);
  p(10, 7, 1, 1, white);
  p(5, 8, 1, 1, '#5d6f9e');
  p(9, 8, 1, 1, '#5d6f9e');
  p(5, 6, 2, 1, hair.deep);
  p(9, 6, 2, 1, hair.deep);
  p(4, 8, 1, 1, skin.blush);
  p(11, 8, 1, 1, skin.blush);
  p(7, 9, 1, 1, '#b45d67');
  p(8, 9, 1, 1, '#dfa0a4');

  // 配饰
  if (cfg.accessory === 'cat') {
    p(3, 0, 1, 1, ink);
    p(4, 0, 2, 1, ink);
    p(3, 1, 3, 2, ink);
    p(4, 1, 2, 1, hair.base);
    p(4, 2, 1, 1, '#ff9caf');
    p(10, 0, 2, 1, ink);
    p(12, 0, 1, 1, ink);
    p(10, 1, 3, 2, ink);
    p(11, 1, 2, 1, hair.base);
    p(12, 2, 1, 1, '#ff9caf');
  } else if (cfg.accessory === 'bow') {
    p(10, 2, 3, 3, ink);
    p(10, 3, 3, 1, '#ff8fa8');
    p(9, 3, 1, 1, '#ff8fa8');
    p(13, 3, 1, 1, '#ff8fa8');
    p(11, 3, 1, 1, '#ffd1dc');
  } else if (cfg.accessory === 'glasses') {
    p(4, 6, 4, 1, ink);
    p(8, 6, 4, 1, ink);
    p(4, 9, 4, 1, ink);
    p(8, 9, 4, 1, ink);
    p(4, 6, 1, 4, ink);
    p(7, 6, 1, 4, ink);
    p(8, 6, 1, 4, ink);
    p(11, 6, 1, 4, ink);
    p(5, 7, 2, 2, 'rgba(255,255,255,.22)');
    p(9, 7, 2, 2, 'rgba(255,255,255,.22)');
  } else if (cfg.accessory === 'headphones') {
    p(2, 3, 1, 8, ink);
    p(13, 3, 1, 8, ink);
    p(3, 1, 10, 1, ink);
    p(2, 6, 2, 3, ink);
    p(12, 6, 2, 3, ink);
    p(2, 7, 1, 1, '#8ec9ff');
    p(13, 7, 1, 1, '#8ec9ff');
  } else if (cfg.accessory === 'halo') {
    p(6, 0, 4, 1, '#ffd36e');
    p(5, 1, 1, 1, '#ffd36e');
    p(10, 1, 1, 1, '#ffd36e');
    p(6, 1, 1, 1, '#fff4df');
  }
}

function drawInspector(canvas, frame = 0, scale = 6) {
  if (!canvas) return;
  canvas.width = 16 * scale;
  canvas.height = 24 * scale;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const p = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x * scale), Math.round(y * scale), Math.round(w * scale), Math.round(h * scale));
  };
  const ink = '#251b31';
  const skin = '#e7b183';
  const uniform = '#466b66';
  const uniformLight = '#6e9990';
  const cap = '#2f3d52';
  const boot = '#2b273a';
  const step = frame ? 1 : 0;

  ctx.globalAlpha = 0.16;
  p(4, 23, 9, 1, '#1a1024');
  ctx.globalAlpha = 1;
  // legs
  p(4 + step, 17, 3, 6, ink);
  p(5 + step, 18, 1, 4, '#3b4a4a');
  p(5 + step, 22, 2, 2, boot);
  p(9 - step, 17, 3, 6, ink);
  p(10 - step, 18, 1, 4, '#3b4a4a');
  p(10 - step, 22, 2, 2, boot);
  // body
  p(3, 10, 10, 8, ink);
  p(4, 11, 8, 6, uniform);
  p(4, 11, 8, 2, uniformLight);
  p(7, 13, 2, 3, '#d7c08b');
  p(5, 13, 1, 1, '#ffd36e');
  p(10, 13, 1, 1, '#ffd36e');
  p(4, 16, 8, 1, ink);
  // arms
  p(2, 12, 3, 4, ink);
  p(3, 13, 1, 3, uniform);
  p(11, 12, 3, 4, ink);
  p(12, 13, 1, 3, uniform);
  p(11, 15, 2, 1, skin);
  // head
  p(3, 5, 10, 6, ink);
  p(4, 5, 8, 5, skin);
  p(4, 10, 8, 1, '#ca946c');
  p(5, 8, 2, 2, ink);
  p(9, 8, 2, 2, ink);
  p(6, 8, 1, 1, '#fff4df');
  p(10, 8, 1, 1, '#fff4df');
  p(7, 9, 2, 1, '#9c5f5b');
  // cap
  p(3, 3, 10, 1, ink);
  p(3, 4, 10, 2, cap);
  p(4, 4, 6, 1, '#53627a');
  p(2, 5, 12, 1, ink);
  p(2, 5, 12, 1, cap);
  p(2, 6, 4, 1, '#1f2938');
  // flashlight
  p(13, 12, 2, 2, '#2b273a');
  p(14, 12, 1, 1, '#ffd36e');
  // walkie talkie
  p(2, 12, 1, 2, '#202030');
  p(2, 11, 1, 1, '#8ec9ff');
}

function drawBust(canvas, avatar, scale = 3) {
  if (!canvas) return;
  const sourceScale = 6;
  const full = document.createElement('canvas');
  drawCharacter(full, avatar, 0, sourceScale);
  const cropRows = 13;
  canvas.width = 16 * scale;
  canvas.height = cropRows * scale;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(
    full,
    0, 0, 16 * sourceScale, cropRows * sourceScale,
    0, 0, canvas.width, canvas.height
  );
}

/* ------------------------------------------------------------------ */
/* 渲染：顶栏、舞台、动作卡、播报、统计                                 */
/* ------------------------------------------------------------------ */

function renderAll() {
  renderHeader();
  renderStage();
  renderPatrol();
  renderAction();
  renderQuests();
  renderFeed();
  renderStats();
  renderQueue();
  renderFooter();
  tick();
}

function renderHeader() {
  if (!state.data) return;
  els.onlineText.textContent = String(state.data.online ?? 0);
  const me = state.me;
  if (me) {
    els.userName.textContent = me.name;
    els.userPillAvatar.innerHTML = '';
    const canvas = document.createElement('canvas');
    canvas.className = 'pill-canvas';
    drawBust(canvas, me.avatar, 3);
    els.userPillAvatar.append(canvas);
    const level = me.game?.level || 1;
    els.userLevel.hidden = false;
    els.userLevel.textContent = `Lv.${level}`;
    els.userBtn.setAttribute('aria-label', `我的分身：${me.name}，Lv.${level}，点击修改`);
    els.userBtn.classList.add('has-user');
    state.levelSnapshot = level;
  } else {
    els.userName.textContent = '还没捏';
    els.userPillAvatar.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-users"/></svg>';
    els.userBtn.setAttribute('aria-label', '创建我的分身');
    els.userBtn.classList.remove('has-user');
    els.userLevel.hidden = true;
  }
  els.editProfileBtn.hidden = !me;
  els.soundBtn.setAttribute('aria-pressed', state.soundOn ? 'true' : 'false');
  els.soundBtn.setAttribute('aria-label', state.soundOn ? '关闭音效' : '打开音效');
  els.soundIcon.setAttribute('href', state.soundOn ? '#i-sound-on' : '#i-sound-off');
}

function activeCount() {
  return state.data?.stalls?.filter((stall) => stall.session).length || 0;
}

function renderStage() {
  if (!state.data) return;
  const stalls = state.data.stalls;
  const occupied = stalls.filter((stall) => stall.session).length;
  const queue = state.data.queue || [];
  els.occNum.textContent = String(occupied);
  els.stageTitle.textContent = '厕斗场 · 03F';

  const summary = stalls.map((stall) => {
    if (!stall.session) return `${stall.code}号${stall.name}空位`;
    return `${stall.code}号${stall.name}，Lv.${stall.session.level} ${stall.session.name}正在使用`;
  }).join('；');
  els.sceneInner.setAttribute(
    'aria-label',
    `卫生间坑位实时图。${summary}。${queue.length ? `候补席有${queue.length}人。` : ''}点击已占用的坑位可以递纸或敲门。`
  );

  els.stallRow.innerHTML = stalls.map((stall) => {
    const session = stall.session;
    const busy = Boolean(session);
    const aria = busy
      ? `${stall.code}号 ${stall.name}，${session.name}正在使用，${session.styleLabel}`
      : `${stall.code}号 ${stall.name}，空位`;
    return `
      <button class="stall theme-${stall.theme} ${busy ? 'is-busy' : 'is-empty'} ${busy && session.smoking ? 'is-smoking' : ''} ${busy && session.smokingCaught ? 'is-caught' : ''}"
              type="button" data-stall="${stall.no}" aria-label="${escapeHtml(aria)}"
              title="${escapeHtml(aria)}">
        <span class="stall-plate">
          <span class="stall-no">${stall.code}</span>
          ${busy ? `<span class="plate-avatar"><canvas width="48" height="39"></canvas></span>` : ''}
          <span class="stall-identity">
            <span class="stall-name">${busy ? escapeHtml(session.name) : '空位'}</span>
            ${busy ? `<span class="stall-level">Lv.${session.level || 1} · ${escapeHtml(session.classTitle || '未定职')}</span>` : ''}
          </span>
          ${busy ? '<span class="stall-live-dot" aria-hidden="true"></span>' : ''}
        </span>
        <span class="stall-door">
          <span class="door-vent" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="door-icon">${ANIMAL_SVG[stall.icon] || ANIMAL_SVG.cat}</span>
          <span class="door-handle" aria-hidden="true"></span>
          <span class="door-screen">
            ${busy
              ? `<b data-timer-start="${session.startedAt}" data-timer-expected="${session.expectedSeconds}">--:--</b><i>${escapeHtml(session.styleShort)}</i>`
              : '<b class="screen-open">空位</b><i>OPEN</i>'}
          </span>
          <span class="door-lock ${busy ? 'is-locked' : ''}" aria-hidden="true"></span>
          ${busy && session.smoking ? '<span class="door-smoke" aria-hidden="true"><i></i><i></i><i></i></span>' : ''}
          ${busy && session.smokingCaught ? '<span class="caught-stamp" aria-hidden="true">抓包</span>' : ''}
        </span>
      </button>`;
  }).join('');

  // 画门牌上的头像
  const busyStalls = stalls.filter((stall) => stall.session);
  $$('.stall.is-busy', els.stallRow).forEach((button, index) => {
    const stall = busyStalls[index];
    const canvas = $('.plate-avatar canvas', button);
    if (stall?.session && canvas) drawBust(canvas, stall.session.avatar, 3);
  });

  els.emptyNote.hidden = occupied > 0 || queue.length > 0;
  els.queueBench.hidden = queue.length === 0;
  if (queue.length) {
    els.queueSeats.innerHTML = queue.slice(0, 3).map((item) => `
      <span class="bench-person" title="${escapeHtml(item.name)} 在候补">
        <canvas width="40" height="33"></canvas>
      </span>`).join('') + (queue.length > 3 ? `<span class="bench-more">+${queue.length - 3}</span>` : '');
    $$('.bench-person canvas', els.queueSeats).forEach((canvas, index) => {
      drawBust(canvas, queue[index].avatar, 2.5);
    });
  } else {
    els.queueSeats.innerHTML = '';
  }
  els.sceneHost.textContent = state.sseConnected ? '内网实时 · LIVE' : '重连中…';
}

function renderPatrol() {
  const data = state.data?.patrol;
  if (!data?.active) {
    els.patrolLayer.hidden = true;
    els.sceneInner.classList.remove('is-patrolling');
    state.lastPatrolKey = '';
    return;
  }
  const key = `${data.inspector}:${data.startedAt}`;
  els.patrolLayer.hidden = false;
  els.sceneInner.classList.add('is-patrolling');
  els.patrolBannerText.textContent = `${data.inspector} 正在巡查 · 别抽烟`;
  els.inspectorTag.textContent = data.inspector;
  if (key !== state.lastPatrolKey) {
    drawInspector(els.inspectorCanvas, 0, 6);
    els.inspector.style.animation = 'none';
    void els.inspector.offsetWidth;
    const duration = Math.max(1200, data.endsAt - data.startedAt);
    const elapsed = Math.max(0, serverNow() - data.startedAt);
    els.inspector.style.animation = `inspectorWalk ${duration}ms linear forwards`;
    els.inspector.style.animationDelay = `-${Math.min(elapsed, duration - 200)}ms`;
    state.lastPatrolKey = key;
  }
}

function renderAction() {
  if (!state.data) return;
  els.actionCard.classList.toggle('has-me', Boolean(state.me));
  const me = state.me;
  const session = me?.session || null;

  if (!me) {
    els.actionBody.innerHTML = `
      <div class="join-teaser">
        <div class="teaser-avatar">
          <canvas class="teaser-canvas" width="80" height="120"></canvas>
          <span class="teaser-badge">?</span>
        </div>
        <div class="teaser-copy">
          <span class="eyebrow dark">NEW PLAYER?</span>
          <h3>创建你的厕斗角色</h3>
          <p>起个名、捏个纸片人，加入这场带薪如厕 RPG。报备后小人会自己走到坑位。</p>
        </div>
      </div>
      <button class="primary-btn full-btn" id="joinBtn" type="button">
        <span>创建角色，进入厕斗场</span>
        <svg class="icon icon-16" aria-hidden="true"><use href="#i-chevron-right"/></svg>
      </button>
      <p class="action-note">Lv.1 起步 · 完成任务升到「带薪之神」</p>`;
    const canvas = $('.teaser-canvas', els.actionBody);
    if (canvas) drawCharacter(canvas, state.demoAvatar, 0, 5);
    return;
  }

  if (!session) {
    const free = state.data.stalls.filter((stall) => !stall.session).length;
    const style = STYLE_META[state.selectedStyle] || STYLE_META.normal;
    const game = me.game || {
      level: 1, levelTitle: '蹲位萌新', xp: 0, nextXp: 60, progress: 0,
      streak: 0, classTitle: '未定职', today: { xp: 0 }, achievements: []
    };
    const nextLabel = game.nextXp ? `${game.xp} / ${game.nextXp} XP` : 'MAX';
    els.actionBody.innerHTML = `
      <div class="me-strip">
        <div class="me-avatar">
          <canvas width="80" height="120"></canvas>
          <span class="at-desk-dot" aria-hidden="true"></span>
        </div>
        <div class="me-copy">
          <span class="me-status"><i class="status-square" aria-hidden="true"></i> 已就位 · 工位</span>
          <b>${escapeHtml(me.name)}</b>
          <small>${escapeHtml(game.classTitle)} · 今日 +${game.today?.xp || 0} XP</small>
        </div>
        <button class="mini-btn" id="editInlineBtn" type="button" aria-label="修改分身">
          <svg class="icon icon-14" aria-hidden="true"><use href="#i-edit"/></svg>
        </button>
      </div>
      <div class="player-hud">
        <span class="player-level">Lv.${game.level}</span>
        <div class="player-progress">
          <div class="player-progress-top"><b>${escapeHtml(game.levelTitle)}</b><span>${nextLabel}</span></div>
          <div class="player-xp-track"><i style="width:${game.progress || 0}%"></i></div>
        </div>
        <div class="player-streak" title="连续报备天数">
          <svg class="icon icon-16" aria-hidden="true"><use href="#i-flame"/></svg>
          <b>${game.streak || 0}</b><small>天</small>
        </div>
      </div>
      <div class="section-label"><span>选择一个职业流派</span><span class="section-rule" aria-hidden="true"></span></div>
      <div class="style-grid" role="radiogroup" aria-label="选择如厕类型">
        ${Object.entries(STYLE_META).map(([key, item]) => `
          <button class="style-option tone-${item.tone} ${key === state.selectedStyle ? 'is-selected' : ''}"
                  type="button" data-style="${key}" role="radio" aria-checked="${key === state.selectedStyle}">
            <span class="style-icon"><svg class="icon" aria-hidden="true"><use href="#i-${item.icon}"/></svg></span>
            <span class="style-copy"><b>${item.label}</b><small>${item.classTitle} · ${item.minutes} 分钟 · ${item.xp} XP</small></span>
            <span class="style-tick" aria-hidden="true"><svg class="icon icon-12"><use href="#i-check"/></svg></span>
          </button>`).join('')}
      </div>
      <p class="style-quote" id="styleQuote">“${style.quote}”</p>
      <button class="primary-btn full-btn report-btn" id="reportBtn" type="button">
        <svg class="icon icon-16" aria-hidden="true"><use href="#i-toilet"/></svg>
        <span>${free > 0 ? '报备，去厕所' : '坑位全满，排队报备'}</span>
        <span class="btn-badge">${free > 0 ? `${free} 空位` : '候补'}</span>
      </button>
      <p class="action-note">${free > 0 ? `完成可得基础 ${style.xp} XP + 时间评价奖励。` : '坑位全满，报备后进入候补席，轮到你时自动上场。'}</p>`;
    const canvas = $('.me-avatar canvas', els.actionBody);
    if (canvas) drawCharacter(canvas, me.avatar, 0, 5);
    return;
  }

  if (session.status === 'queued') {
    const queueItem = state.data.queue.find((item) => item.id === session.id);
    const position = queueItem?.position || 1;
    els.actionBody.innerHTML = `
      <div class="queued-state">
        <div class="state-badge tone-butter">候补席 · 第 ${position} 位</div>
        <div class="queued-illustration">
          <canvas width="80" height="120"></canvas>
          <div class="queued-zzz" aria-hidden="true"><i></i><i></i><i></i></div>
        </div>
        <h3>坑位全满，先排着</h3>
        <p>前面还有 ${Math.max(0, position - 1)} 个人。有人回来，小人就冲进去。</p>
        <div class="queue-timer" data-queue-since="${session.queuedAt}">已等 00:00</div>
        <button class="secondary-btn full-btn" id="cancelQueueBtn" type="button">不等了，回工位</button>
      </div>`;
    const canvas = $('.queued-illustration canvas', els.actionBody);
    if (canvas) drawCharacter(canvas, me.avatar, 0, 5);
    return;
  }

  const style = STYLE_META[session.style] || STYLE_META.normal;
  const elapsed = Math.max(0, Math.floor((serverNow() - session.startedAt) / 1000));
  const expected = session.expectedSeconds;
  const percent = clamp((elapsed / expected) * 100, 0, 100);
  const overdue = elapsed > expected;
  const game = me.game || { level: 1, levelTitle: '蹲位萌新', streak: 0 };
  const patrol = state.data.patrol || { active: false, inspector: '' };
  const smokeDisabled = session.smoking || session.smokingCaught;
  els.actionBody.innerHTML = `
    <div class="active-state tone-${style.tone} ${overdue ? 'is-overdue' : ''}">
      <div class="active-topline">
        <span class="state-badge">任务中 · ${String(session.stall).padStart(2, '0')} 号坑位</span>
        <span class="active-timer"><b data-timer-start="${session.startedAt}" data-timer-expected="${expected}">00:00</b><small>已蹲</small></span>
      </div>
      <div class="active-hero">
        <canvas width="80" height="120"></canvas>
        <div class="active-copy">
          <span class="eyebrow dark">LV.${game.level} · CURRENTLY IN STALL</span>
          <h3>${style.label}进行中</h3>
          <p>“${style.quote}”</p>
        </div>
      </div>
      <div class="progress-wrap" data-progress-start="${session.startedAt}" data-progress-expected="${expected}">
        <div class="progress-track"><span class="progress-fill" style="width:${percent}%"></span></div>
        <div class="progress-meta"><span class="progress-status">预计 ${style.minutes} 分钟</span><span>超时预警</span></div>
      </div>
      <div class="overdue-tip" ${overdue ? '' : 'hidden'}>已超过预计时间，同事们正在考虑捞你。</div>
      <div class="smoke-strip ${session.smoking ? 'is-smoking' : ''} ${session.smokingCaught ? 'is-caught' : ''}">
        <span class="smoke-strip-icon" aria-hidden="true"><svg class="icon"><use href="#i-smoke"/></svg></span>
        <div class="smoke-strip-copy">
          <b>${session.smokingCaught ? '被人赃并获' : session.smoking ? '抽烟中，别出声' : '烟瘾犯了？'}</b>
          <small>${session.smokingCaught
            ? '本次结算 -20 XP，已全组通报'
            : session.smoking
              ? `还剩 <span data-smoke-until="${session.smokingUntil}">--</span> 秒，巡查员可能随时出现`
              : patrol.active
                ? `${escapeHtml(patrol.inspector)} 正在走廊，顶风作案风险极高`
                : '偷抽一口 +3 XP；被抓到 -20 XP 并通报'}</small>
        </div>
        <button class="smoke-btn" id="smokeBtn" type="button" ${smokeDisabled ? 'disabled' : ''}>
          ${session.smokingCaught ? '已抓包' : session.smoking ? '吐烟中…' : patrol.active ? '顶风作案' : '偷抽一口'}
        </button>
      </div>
      <button class="primary-btn full-btn return-btn" id="returnBtn" type="button">
        <svg class="icon icon-16" aria-hidden="true"><use href="#i-check"/></svg>
        <span>我回来了</span>
      </button>
      <div class="reaction-summary">
        <span><svg class="icon icon-14" aria-hidden="true"><use href="#i-paper"/></svg> 收到纸 <b>${session.paper || 0}</b></span>
        <span><svg class="icon icon-14" aria-hidden="true"><use href="#i-knock"/></svg> 被敲门 <b>${session.knocks || 0}</b></span>
        <small>同事们的小心意</small>
      </div>
    </div>`;
  const canvas = $('.active-hero canvas', els.actionBody);
  if (canvas) drawCharacter(canvas, me.avatar, 0, 5);
}

function renderQuests() {
  if (!state.data) return;
  const me = state.me;
  if (!me) {
    els.questList.innerHTML = `
      <div class="quest-locked">
        <span class="quest-locked-icon"><svg class="icon"><use href="#i-scroll"/></svg></span>
        <div><b>任务板还没解锁</b><span>先创建一个厕斗角色，今日任务就会出现在这里。</span></div>
        <button class="secondary-btn" id="questJoinBtn" type="button">去创建</button>
      </div>`;
    els.questFootNote.textContent = '先捏分身开启';
    return;
  }
  const quests = me.game?.quests || [];
  const claimedCount = quests.filter((quest) => quest.claimed).length;
  els.questList.innerHTML = quests.map((quest) => {
    const percent = clamp((quest.progress / Math.max(1, quest.target)) * 100, 0, 100);
    const progressText = questValueText(quest);
    const button = quest.claimed
      ? '<span class="quest-claimed"><svg class="icon icon-12" aria-hidden="true"><use href="#i-check"/></svg> 已领取</span>'
      : `<button class="quest-claim" type="button" data-quest-id="${escapeHtml(quest.id)}" ${quest.claimable ? '' : 'disabled'}>
           ${quest.claimable ? `领取 +${quest.xp} XP` : '进行中'}
         </button>`;
    return `
      <div class="quest-item ${quest.claimed ? 'is-claimed' : ''} ${quest.claimable ? 'is-claimable' : ''}">
        <span class="quest-icon tone-${quest.claimed ? 'muted' : quest.xp >= 20 ? 'butter' : 'mint'}" aria-hidden="true">
          <svg class="icon"><use href="#i-${safeIcon(quest.icon, 'scroll')}"/></svg>
        </span>
        <div class="quest-main">
          <div class="quest-title"><b>${escapeHtml(quest.label)}</b><span>+${quest.xp} XP</span></div>
          <div class="quest-progress"><i style="width:${percent}%"></i></div>
          <small>${progressText}</small>
        </div>
        ${button}
      </div>`;
  }).join('');
  els.questFootNote.textContent = `今日已领 ${claimedCount}/${quests.length} · 每日 00:00 刷新`;
}

function renderFeed() {
  if (!state.data) return;
  const feed = state.data.feed || [];
  els.feedEmpty.hidden = feed.length > 0;
  els.feedList.hidden = feed.length === 0;
  const newestId = feed[0]?.id;
  const newIds = new Set();
  if (!state.feedInitialized) {
    for (const item of feed) state.seenFeed.add(item.id);
    state.feedInitialized = true;
  } else if (newestId && !state.seenFeed.has(newestId)) {
    for (const item of feed) {
      if (state.seenFeed.has(item.id)) break;
      newIds.add(item.id);
    }
  }
  for (const item of feed) state.seenFeed.add(item.id);
  if (state.seenFeed.size > 200) state.seenFeed = new Set(feed.map((item) => item.id));

  els.feedList.innerHTML = feed.slice(0, 16).map((item) => {
    const icon = safeIcon(item.icon, 'toilet');
    return `
      <li class="feed-item ${newIds.has(item.id) ? 'is-new' : ''}" data-feed-id="${escapeHtml(item.id)}">
        <span class="feed-icon tone-${escapeHtml(item.tone || 'muted')}" aria-hidden="true">
          <svg class="icon"><use href="#i-${icon}"/></svg>
        </span>
        <div class="feed-copy">
          <p>${escapeHtml(item.text)}</p>
          <time datetime="${new Date(item.at).toISOString()}" data-time="${item.at}">${relativeTime(item.at)}</time>
        </div>
      </li>`;
  }).join('');
}

function renderStats() {
  if (!state.data?.stats) return;
  const stats = state.data.stats;
  els.statReports.innerHTML = `${stats.todayReports}<small> 次</small>`;
  els.statMinutes.innerHTML = `${stats.todayMinutes}<small> 分钟</small>`;
  if (stats.king) {
    const suffix = stats.king.seconds < 60 ? ' 刚刚开蹲' : ` · ${stats.king.minutes} 分`;
    els.statKing.innerHTML = `${escapeHtml(stats.king.name)}<small>${suffix}</small>`;
  } else {
    els.statKing.textContent = '虚位以待';
  }
  const streak = state.me?.game?.streak || 0;
  els.statStreak.innerHTML = `${streak}<small> 天</small>`;
}

function renderQueue() {
  if (!state.data) return;
  const queue = state.data.queue || [];
  els.queueCard.hidden = queue.length === 0;
  els.queueCount.textContent = `${queue.length} 人`;
  if (!queue.length) {
    els.queueList.innerHTML = '';
    return;
  }
  els.queueList.innerHTML = queue.map((item) => `
    <div class="queue-item ${state.me?.id === item.userId ? 'is-me' : ''}">
      <span class="queue-pos">${String(item.position).padStart(2, '0')}</span>
      <span class="queue-bust"><canvas></canvas></span>
      <div class="queue-copy">
        <b>${escapeHtml(item.name)} <em>Lv.${item.level || 1}</em></b>
        <small>等了 <span data-queue-since="${item.queuedAt}">00:00</span></small>
      </div>
      <span class="queue-style">${escapeHtml(item.styleShort)}</span>
    </div>`).join('');
  $$('.queue-item canvas', els.queueList).forEach((canvas, index) => {
    drawBust(canvas, queue[index].avatar, 2.3);
  });
}

function renderFooter() {
  if (!state.data) return;
  els.footerHost.textContent = location.host || 'localhost';
  els.sceneHost.textContent = state.sseConnected ? '内网实时 · LIVE' : '重连中…';
}

/* ------------------------------------------------------------------ */
/* 计时与局部更新                                                      */
/* ------------------------------------------------------------------ */

function tick() {
  const now = serverNow();
  const clock = new Date(now);
  els.sceneClock.textContent = `${String(clock.getHours()).padStart(2, '0')}:${String(clock.getMinutes()).padStart(2, '0')}`;

  $$('[data-timer-start]').forEach((el) => {
    const started = Number(el.dataset.timerStart);
    const expected = Number(el.dataset.timerExpected) || 0;
    const elapsed = Math.max(0, Math.floor((now - started) / 1000));
    el.textContent = formatTimer(elapsed);
    const host = el.closest('.stall, .active-state, .stall-detail-card');
    if (host) {
      host.classList.toggle('is-overdue', expected > 0 && elapsed > expected);
      const tip = $('.overdue-tip', host);
      if (tip) tip.hidden = !(expected > 0 && elapsed > expected);
    }
  });

  $$('[data-queue-since]').forEach((el) => {
    const since = Number(el.dataset.queueSince);
    const waited = Math.max(0, Math.floor((now - since) / 1000));
    el.textContent = el.classList.contains('queue-timer') ? `已等 ${formatTimer(waited)}` : formatTimer(waited);
  });

  $$('[data-smoke-until]').forEach((el) => {
    const until = Number(el.dataset.smokeUntil);
    const left = Math.max(0, Math.ceil((until - now) / 1000));
    el.textContent = left > 0 ? String(left) : '0';
  });

  $$('[data-progress-start]').forEach((el) => {
    const started = Number(el.dataset.progressStart);
    const expected = Number(el.dataset.progressExpected) || 1;
    const percent = clamp(((now - started) / 1000 / expected) * 100, 0, 100);
    const fill = $('.progress-fill', el);
    if (fill) fill.style.width = `${percent}%`;
    const status = $('.progress-status', el);
    if (status) {
      const remaining = Math.max(0, Math.floor(expected - (now - started) / 1000));
      status.textContent = remaining > 0 ? `还剩 ${formatTimer(remaining)}` : '预计时间已到';
    }
  });

  if (now - (tick.lastFeedUpdate || 0) > 30000) {
    tick.lastFeedUpdate = now;
    $$('[data-time]').forEach((el) => {
      const at = Number(el.dataset.time);
      if (at) el.textContent = relativeTime(at);
    });
  }
}

/* ------------------------------------------------------------------ */
/* 交互：报备 / 回来 / 递纸 / 详情                                      */
/* ------------------------------------------------------------------ */

async function report(styleKey) {
  if (state.busy || state.settling) return;
  if (!state.me) {
    openCreator('create', styleKey);
    return;
  }
  state.busy = true;
  const button = $('#reportBtn');
  if (button) {
    button.disabled = true;
    button.classList.add('is-loading');
    const span = $('span', button);
    if (span) span.textContent = '正在冲向坑位…';
  }
  try {
    const response = await api('/api/report', {
      method: 'POST',
      body: JSON.stringify({ style: styleKey })
    });
    applyState(response.state);
    if (response.fx) playFx(response.fx);
    sound('report');
    burstConfetti();
    if (state.me?.session?.status === 'queued') {
      toast('坑位全满，你的小人已经坐在候补席了', 'info');
    } else {
      const no = state.me?.session?.stall;
      toast(`报备成功！小人正在冲向 ${String(no).padStart(2, '0')} 号坑位`, 'success');
    }
    announce(`报备成功，${state.me?.name || '你'}已经出发去厕所`);
  } catch (error) {
    handleActionError(error);
  } finally {
    state.busy = false;
    const current = $('#reportBtn');
    if (current) {
      current.disabled = false;
      current.classList.remove('is-loading');
    }
  }
}

async function smoke() {
  if (state.busy || state.settling) return;
  state.busy = true;
  const button = $('#smokeBtn');
  if (button) {
    button.disabled = true;
    button.textContent = '点火中…';
  }
  try {
    const response = await api('/api/smoke', { method: 'POST', body: '{}' });
    if (response.state) applyState(response.state);
    if (response.fx) {
      playFx(response.fx);
      sound('caught');
    } else {
      sound('smoke');
      toast('点上了。别呛到，也别被巡查员看见。', 'info');
    }
  } catch (error) {
    handleActionError(error);
  } finally {
    state.busy = false;
  }
}

async function finish(flushed = true) {
  if (state.busy || state.settling) return;
  state.busy = true;
  const button = $('#returnBtn') || $('#cancelQueueBtn');
  if (button) {
    button.disabled = true;
    button.classList.add('is-loading');
  }
  try {
    const response = await api('/api/finish', {
      method: 'POST',
      body: JSON.stringify({ flushed })
    });
    if (response.state) applyState(response.state);
    if (response.fx) playFx(response.fx);
    if (response.settlement) {
      sound(response.settlement.levelUp ? 'levelup' : 'finish');
      state.settling = true;
      toast(`本次如厕完成，${response.settlement.grade.grade} 评价。正在结算…`, 'success');
      announce(`本次如厕结算，${response.settlement.grade.grade} 评价，获得 ${response.settlement.xpEarned} 经验`);
      setTimeout(() => {
        state.settling = false;
        showResult(response.settlement, response.finished);
      }, 1250);
    } else {
      toast('已经取消排队，回工位继续摸鱼', 'info');
      sound('finish');
    }
  } catch (error) {
    handleActionError(error);
  } finally {
    state.busy = false;
  }
}

function openFlushDialog() {
  if (state.busy || state.settling) return;
  resetFlushChallenge();
  if (!els.flushDialog.open) els.flushDialog.showModal();
  requestAnimationFrame(() => els.flushBtn.focus());
}

function resetFlushChallenge() {
  clearInterval(state.flush.timer);
  state.flush = {
    active: true,
    taps: 0,
    deadline: serverNow() + 3000,
    timer: null,
    failed: false,
    busy: false
  };
  els.flushBtn.disabled = false;
  els.flushBtn.classList.remove('is-success', 'is-failed');
  els.flushTaps.textContent = '0 / 3';
  els.flushStatus.textContent = '水箱有点凉，快点按。';
  els.skipFlushBtn.textContent = '不冲了，直接溜（-15 XP）';
  els.flushMeterFill.style.width = '0%';
  updateFlushTimer();
  state.flush.timer = setInterval(flushTick, 100);
}

function updateFlushTimer() {
  const remaining = Math.max(0, state.flush.deadline - serverNow());
  els.flushTimer.textContent = `${(remaining / 1000).toFixed(1)} 秒`;
}

function flushTick() {
  if (!state.flush.active) return;
  updateFlushTimer();
  if (serverNow() >= state.flush.deadline && !state.flush.failed) {
    clearInterval(state.flush.timer);
    state.flush.failed = true;
    els.flushBtn.disabled = false;
    els.flushBtn.classList.add('is-failed');
    els.flushTaps.textContent = '再试一次';
    els.flushStatus.textContent = '水箱卡住了……再试一次？';
    sound('flushFail');
  }
}

function handleFlushTap() {
  if (!state.flush.active || state.flush.failed || state.flush.busy) return;
  state.flush.taps += 1;
  sound('flushTap');
  els.flushTaps.textContent = `${Math.min(3, state.flush.taps)} / 3`;
  els.flushMeterFill.style.width = `${Math.min(100, (state.flush.taps / 3) * 100)}%`;
  if (state.flush.taps >= 3) {
    state.flush.busy = true;
    clearInterval(state.flush.timer);
    els.flushBtn.disabled = true;
    els.flushBtn.classList.add('is-success');
    els.flushStatus.textContent = '哗——冲干净了！+5 XP';
    els.flushTimer.textContent = '完成';
    sound('flush');
    setTimeout(() => {
      if (els.flushDialog.open) els.flushDialog.close();
      finish(true);
    }, 650);
  }
}

function closeFlushDialog() {
  clearInterval(state.flush.timer);
  state.flush.active = false;
  if (els.flushDialog.open) els.flushDialog.close();
}

function skipFlush() {
  clearInterval(state.flush.timer);
  state.flush.active = false;
  if (els.flushDialog.open) els.flushDialog.close();
  toast('没冲水就跑了？全组都会知道的。', 'error');
  finish(false);
}

async function reactTo(sessionId, kind) {
  if (state.busy) return;
  state.busy = true;
  const buttons = $$('[data-react-kind]', els.stallDetailBody);
  buttons.forEach((button) => { button.disabled = true; });
  try {
    const response = await api(`/api/sessions/${encodeURIComponent(sessionId)}/react`, {
      method: 'POST',
      body: JSON.stringify({ kind })
    });
    if (response.fx) playFx(response.fx);
    sound(kind === 'paper' ? 'paper' : 'knock');
    const message = kind === 'paper' ? '纸已经递进去了，义薄云天' : '门敲过了，里面应该还活着';
    state.detailFeedback = { type: 'success', message };
    toast(message, 'success');
    await refreshState({ quiet: true });
    renderStallDetail();
  } catch (error) {
    state.detailFeedback = { type: 'error', message: error.message || '操作失败了，再试一次' };
    renderStallDetail();
    handleActionError(error);
    buttons.forEach((button) => { button.disabled = false; });
  } finally {
    state.busy = false;
  }
}

async function claimQuest(questId, button) {
  if (state.busy || state.settling) return;
  state.busy = true;
  if (button) {
    button.disabled = true;
    button.textContent = '领取中…';
  }
  try {
    const response = await api('/api/quests/claim', {
      method: 'POST',
      body: JSON.stringify({ questId })
    });
    if (response.state) applyState(response.state);
    const reward = response.reward;
    if (reward?.levelUp) {
      showLevelUp(reward.levelAfter, reward.levelTitle);
    } else {
      sound('quest');
    }
    burstConfetti(button);
    toast(`任务完成！+${reward?.xpEarned || 0} XP`, 'success');
    if (reward?.achievements?.length) {
      toast(`解锁成就「${reward.achievements[0].name}」`, 'success');
    }
    announce(`每日任务奖励已领取，获得 ${reward?.xpEarned || 0} 经验`);
  } catch (error) {
    handleActionError(error);
  } finally {
    state.busy = false;
  }
}

function handleActionError(error) {
  if (error.status === 401) {
    state.me = null;
    if (els.stallDialog.open) els.stallDialog.close();
    toast('分身的登录状态过期了，重新捏一个吧', 'error');
    refreshState({ quiet: true });
    openCreator('create');
    return;
  }
  toast(error.message || '操作失败了，再试一次', 'error');
  sound('error');
}

function openStallDetail(stallNo) {
  const stall = state.data?.stalls?.find((item) => item.no === Number(stallNo));
  if (!stall) return;
  if (!stall.session) {
    toast(`${stall.name}空着，快去占`, 'info');
    return;
  }
  state.detailStall = stall.no;
  state.detailFeedback = null;
  renderStallDetail();
  if (!els.stallDialog.open) els.stallDialog.showModal();
}

function renderStallDetail() {
  if (!state.data || state.detailStall == null) return;
  const stall = state.data.stalls.find((item) => item.no === state.detailStall);
  if (!stall?.session) {
    if (els.stallDialog.open) els.stallDialog.close();
    state.detailStall = null;
    return;
  }
  const session = stall.session;
  const isMe = state.me?.id === session.userId;
  const style = STYLE_META[session.style] || STYLE_META.normal;
  els.stallDetailBody.innerHTML = `
    <div class="detail-head">
      <span class="eyebrow">STALL ${stall.code} / ${stall.name.toUpperCase()}</span>
      <div class="detail-title-row">
        <h2 id="stallDialogTitle">${stall.code} 号 · ${stall.name}</h2>
        <span class="state-badge tone-${style.tone}">使用中</span>
      </div>
    </div>
    <div class="detail-hero tone-${style.tone}">
      <div class="detail-avatar"><canvas></canvas></div>
      <div class="detail-copy">
        <span class="me-status">${isMe ? '这就是你' : '正在努力'}</span>
        <h3>${escapeHtml(session.name)}</h3>
        <p>“${style.quote}”</p>
        <span class="detail-style"><svg class="icon icon-14" aria-hidden="true"><use href="#i-${style.icon}"/></svg> ${style.label}</span>
      </div>
    </div>
    <div class="detail-timer">
      <span>已蹲 <b data-timer-start="${session.startedAt}" data-timer-expected="${session.expectedSeconds}">00:00</b></span>
      <span>预计 ${style.minutes} 分钟</span>
    </div>
    <div class="detail-counts">
      <span><svg class="icon icon-14" aria-hidden="true"><use href="#i-paper"/></svg> 收到纸 <b>${session.paper || 0}</b></span>
      <span><svg class="icon icon-14" aria-hidden="true"><use href="#i-knock"/></svg> 被敲门 <b>${session.knocks || 0}</b></span>
    </div>
    ${state.detailFeedback ? `<p class="detail-feedback is-${state.detailFeedback.type}" role="status">${escapeHtml(state.detailFeedback.message)}</p>` : ''}
    ${!state.me ? `
      <p class="detail-note">先捏一个分身，才能给同事递纸或敲门。</p>
      <button class="secondary-btn full-btn" type="button" id="detailJoinBtn">去捏一个分身</button>
    ` : isMe ? `
      <p class="detail-note">这是你自己的坑位。别给自己递纸，真的。</p>
      <button class="secondary-btn full-btn" type="button" id="detailCloseBtn">回去继续蹲</button>
    ` : `
      <div class="detail-actions">
        <button class="detail-action paper-action" type="button" data-react-kind="paper">
          <svg class="icon icon-16" aria-hidden="true"><use href="#i-paper"/></svg>
          <span>递一格纸</span>
        </button>
        <button class="detail-action knock-action" type="button" data-react-kind="knock">
          <svg class="icon icon-16" aria-hidden="true"><use href="#i-knock"/></svg>
          <span>敲敲门</span>
        </button>
      </div>
      <p class="detail-note">轻一点，里面的人可能在思考人生。</p>
    `}`;
  const canvas = $('.detail-avatar canvas', els.stallDetailBody);
  if (canvas) drawCharacter(canvas, session.avatar, 0, 8);
  const closeButton = $('#detailCloseBtn');
  if (closeButton) closeButton.addEventListener('click', () => els.stallDialog.close(), { once: true });
  const joinButton = $('#detailJoinBtn');
  if (joinButton) {
    joinButton.addEventListener('click', () => {
      els.stallDialog.close();
      openCreator('create');
    }, { once: true });
  }
  tick();
}

/* ------------------------------------------------------------------ */
/* 游戏结算 / 成就 / 排行榜                                            */
/* ------------------------------------------------------------------ */

function showResult(settlement, finished) {
  if (!settlement) return;
  const me = state.me;
  const game = me?.game || { level: 1, levelTitle: '蹲位萌新', progress: 0, nextXp: 60, xp: 0, streak: 0 };
  const grade = settlement.grade || { grade: 'A', label: '准点带薪', tone: 'mint' };
  const stallCode = String(finished?.stall || me?.session?.stall || 1).padStart(2, '0');
  const achievements = settlement.achievements || [];
  const nextXp = game.nextXp ? `${game.xp} / ${game.nextXp} XP` : 'MAX';
  els.resultBody.innerHTML = `
    <div class="result-screen tone-${grade.tone}">
      <div class="result-kicker"><span class="pulse-square" aria-hidden="true"></span> SESSION CLEAR · ${stallCode} 号坑位</div>
      <div class="result-grade-wrap">
        <span class="result-grade">${grade.grade}</span>
        <span class="result-grade-label">${escapeHtml(grade.label)}</span>
      </div>
      <h2 id="resultTitle">本次结算</h2>
      <p class="result-sub">${escapeHtml(me?.name || '你')} 从 ${stallCode} 号坑位凯旋 · ${escapeHtml(grade.label)}</p>
      <div class="result-xp">
        <strong>+${settlement.xpEarned}</strong><span>XP</span>
        <small>基础 ${settlement.baseXp} · 评价 ${settlement.bonusXp}${settlement.achievementXp ? ` · 成就 ${settlement.achievementXp}` : ''}</small>
      </div>
      <div class="result-metrics">
        <span><b>${formatWait(settlement.durationSeconds)}</b><small>本次蹲守</small></span>
        <span><b>${settlement.streak}</b><small>天连击</small></span>
        <span><b>${settlement.firstOfDay ? '首蹲' : '续杯'}</b><small>今日状态</small></span>
      </div>
      <div class="result-modifiers">
        ${settlement.flushPenalty ? `<span class="is-penalty"><svg class="icon icon-14" aria-hidden="true"><use href="#i-warning"/></svg> 没冲水 -${settlement.flushPenalty} XP · 已全组广播</span>` : ''}
        ${settlement.flushBonus ? `<span class="is-bonus"><svg class="icon icon-14" aria-hidden="true"><use href="#i-flush"/></svg> 冲水 +${settlement.flushBonus} XP</span>` : ''}
        ${settlement.smokePenalty ? `<span class="is-penalty"><svg class="icon icon-14" aria-hidden="true"><use href="#i-smoke"/></svg> 抽烟被抓 -${settlement.smokePenalty} XP</span>` : ''}
        ${settlement.smokeXp ? `<span class="is-bonus"><svg class="icon icon-14" aria-hidden="true"><use href="#i-smoke"/></svg> 烟瘾满足 +${settlement.smokeXp} XP</span>` : ''}
      </div>
      ${settlement.levelUp ? `
        <div class="result-levelup">
          <span>LEVEL UP!</span>
          <b>Lv.${settlement.levelAfter}</b>
          <small>${escapeHtml(settlement.levelTitle || game.levelTitle)}</small>
        </div>` : ''}
      <div class="result-levelbar">
        <div><span>Lv.${game.level} · ${escapeHtml(game.levelTitle)}</span><small>${nextXp}</small></div>
        <div class="result-level-track"><i style="width:${game.progress || 0}%"></i></div>
      </div>
      ${achievements.length ? `
        <div class="result-achievements">
          <span class="result-section-label">NEW TROPHY</span>
          ${achievements.map((item) => `<span class="result-trophy"><svg class="icon icon-14" aria-hidden="true"><use href="#i-${safeIcon(item.icon, 'trophy')}"/></svg>${escapeHtml(item.name)}</span>`).join('')}
        </div>` : '<p class="result-note">准时回来，是下一次准时摸鱼的基础。</p>'}
      ${(settlement.quests || []).some((quest) => quest.claimable) ? '<p class="result-quest-note">今日任务有奖励可以领取，收下后去任务板看看。</p>' : ''}
      <button class="primary-btn full-btn result-accept" id="resultAcceptBtn" type="button">收下奖励，继续摸鱼</button>
    </div>`;
  const accept = $('#resultAcceptBtn', els.resultBody);
  if (accept) accept.addEventListener('click', () => els.resultDialog.close(), { once: true });
  if (!els.resultDialog.open) els.resultDialog.showModal();
  state.resultOpen = true;
  spawnResultConfetti();
}

function spawnResultConfetti() {
  if (REDUCED_MOTION) return;
  const host = $('.result-screen', els.resultBody);
  if (!host) return;
  const layer = document.createElement('span');
  layer.className = 'result-confetti';
  layer.setAttribute('aria-hidden', 'true');
  const colors = ['#ff8fa8', '#8ee0c4', '#ffd36e', '#b7a2f8', '#8ec9ff'];
  for (let i = 0; i < 22; i += 1) {
    const bit = document.createElement('i');
    bit.style.left = `${8 + Math.random() * 84}%`;
    bit.style.background = randomFrom(colors);
    bit.style.animationDelay = `${Math.random() * 350}ms`;
    bit.style.transform = `rotate(${Math.random() * 180}deg)`;
    layer.append(bit);
  }
  host.append(layer);
  setTimeout(() => layer.remove(), 2200);
}

function showLevelUp(level, title) {
  if (!els.levelUpLayer) return;
  els.levelUpNumber.textContent = `Lv.${level}`;
  els.levelUpTitle.textContent = title || '升级！';
  els.levelUpLayer.hidden = false;
  els.levelUpLayer.classList.remove('is-showing');
  void els.levelUpLayer.offsetWidth;
  els.levelUpLayer.classList.add('is-showing');
  sound('levelup');
  clearTimeout(state.levelUpTimer);
  state.levelUpTimer = setTimeout(() => {
    els.levelUpLayer.classList.remove('is-showing');
    els.levelUpLayer.hidden = true;
  }, 2400);
}

function showAchievements() {
  const me = state.me;
  if (!me) {
    toast('先创建角色，才能解锁成就', 'info');
    openCreator('create');
    return;
  }
  const unlocked = new Set(me.game?.achievements || []);
  els.achievementSub.textContent = `已解锁 ${unlocked.size} / ${ACHIEVEMENTS.length} · 每枚 +20 XP`;
  els.achievementBody.innerHTML = ACHIEVEMENTS.map((item) => {
    const isUnlocked = unlocked.has(item.id);
    return `
      <article class="achievement-card ${isUnlocked ? 'is-unlocked' : 'is-locked'}">
        <span class="achievement-icon tone-${isUnlocked ? 'butter' : 'muted'}" aria-hidden="true">
          <svg class="icon"><use href="#i-${safeIcon(item.icon, 'trophy')}"/></svg>
        </span>
        <div class="achievement-copy">
          <b>${item.name}</b>
          <p>${item.desc}</p>
          <small>+${item.xp} XP</small>
        </div>
        <span class="achievement-state">${isUnlocked ? '已解锁' : '未解锁'}</span>
      </article>`;
  }).join('');
  if (!els.achievementDialog.open) els.achievementDialog.showModal();
}

function rankBustMarkup() {
  return '<canvas class="rank-bust-canvas" width="40" height="33"></canvas>';
}

function showRank() {
  const boards = state.data?.leaderboards;
  if (!boards) {
    toast('排行榜还在加载，稍等半秒', 'info');
    return;
  }
  const renderList = (list, type) => {
    if (!list.length) {
      return `<div class="rank-empty">${type === 'today' ? '今天还没人上榜，去蹲一个头名。' : '还没有人积累经验，第一名虚位以待。'}</div>`;
    }
    return list.map((item) => `
      <div class="rank-row ${item.isMe ? 'is-me' : ''}">
        <span class="rank-number ${item.rank <= 3 ? `rank-${item.rank}` : ''}">${String(item.rank).padStart(2, '0')}</span>
        <span class="rank-bust">${rankBustMarkup()}</span>
        <div class="rank-copy">
          <b>${escapeHtml(item.name)} <em>Lv.${item.level}</em></b>
          <small>${escapeHtml(item.classTitle)} · ${escapeHtml(item.levelTitle)}</small>
        </div>
        <span class="rank-score">${type === 'today' ? `+${item.todayXp} XP` : `${item.xp} XP`}<small>${type === 'today' ? `${Math.floor(item.todaySeconds / 60)} 分钟` : `${item.streak} 天连击`}</small></span>
      </div>`).join('');
  };
  els.rankBody.innerHTML = `
    <div class="rank-my-line">${boards.myRank ? `你的总榜排名：<b>#${boards.myRank}</b> / ${boards.totalPlayers}` : '还没有排名，先去蹲一次。'}</div>
    <div class="rank-section" data-rank-section="all">
      <div class="rank-section-head"><h3>总榜</h3><span>按累计 XP</span></div>
      <div class="rank-list">${renderList(boards.all, 'all')}</div>
    </div>
    <div class="rank-section" data-rank-section="today">
      <div class="rank-section-head"><h3>今日榜</h3><span>按今日 XP</span></div>
      <div class="rank-list">${renderList(boards.today, 'today')}</div>
    </div>`;
  for (const section of $$('[data-rank-section]', els.rankBody)) {
    const type = section.dataset.rankSection;
    const list = type === 'today' ? boards.today : boards.all;
    $$('canvas.rank-bust-canvas', section).forEach((canvas, index) => {
      if (list[index]) drawBust(canvas, list[index].avatar, 2.5);
    });
  }
  if (!els.rankDialog.open) els.rankDialog.showModal();
}

/* ------------------------------------------------------------------ */
/* 创建器                                                              */
/* ------------------------------------------------------------------ */

function buildCreatorOptions() {
  els.hairOptions.innerHTML = Object.entries(HAIR_STYLES).map(([key, label]) => `
    <button class="hair-option" type="button" data-avatar-field="hairStyle" data-value="${key}" aria-label="${label}发型" aria-pressed="false">
      <canvas data-hair-thumb="${key}" width="32" height="26"></canvas>
      <span>${label}</span>
    </button>`).join('');

  els.hairColorOptions.innerHTML = Object.entries(HAIR_COLORS).map(([key, color]) => `
    <button class="swatch" type="button" data-avatar-field="hair" data-value="${key}" aria-label="${color.name}" title="${color.name}" aria-pressed="false" style="--swatch:${color.base};--swatch-deep:${color.deep}">
      <span aria-hidden="true"></span>
    </button>`).join('');

  els.skinOptions.innerHTML = Object.entries(SKIN_COLORS).map(([key, color]) => `
    <button class="swatch" type="button" data-avatar-field="skin" data-value="${key}" aria-label="${color.name}肤色" title="${color.name}" aria-pressed="false" style="--swatch:${color.base};--swatch-deep:${color.shade}">
      <span aria-hidden="true"></span>
    </button>`).join('');

  els.fitOptions.innerHTML = Object.entries(FIT_NAMES).map(([key, label]) => `
    <button class="chip" type="button" data-avatar-field="fit" data-value="${key}" aria-pressed="false">${label}</button>`).join('');

  els.outfitColorOptions.innerHTML = Object.entries(OUTFIT_COLORS).map(([key, color]) => `
    <button class="swatch" type="button" data-avatar-field="outfit" data-value="${key}" aria-label="${color.name}衣服" title="${color.name}" aria-pressed="false" style="--swatch:${color.base};--swatch-deep:${color.shade}">
      <span aria-hidden="true"></span>
    </button>`).join('');

  els.accessoryOptions.innerHTML = Object.entries(ACCESSORY_NAMES).map(([key, label]) => `
    <button class="chip" type="button" data-avatar-field="accessory" data-value="${key}" aria-pressed="false">${label}</button>`).join('');
}

function setCreatorMode(mode) {
  state.creator.mode = mode;
  const editing = mode === 'edit' && state.me;
  els.onboardTitle.textContent = editing ? '给角色换个造型' : '捏一个你，加入厕斗场';
  const submitSpan = $('span', els.onboardSubmit);
  if (submitSpan) submitSpan.textContent = editing ? '保存角色' : '就长这样，进入厕斗场';
  els.watchBtn.textContent = editing ? '取消' : '先围观一下';
  els.onboardError.textContent = '';
  els.nameInput.value = editing ? state.me.name : '';
  state.creator.draft = editing ? { ...state.me.avatar } : randomAvatar();
  syncCreator();
}

function openCreator(mode = 'create', pendingStyle = null) {
  if (mode === 'edit' && !state.me) mode = 'create';
  state.creator.pendingStyle = pendingStyle;
  setCreatorMode(mode);
  if (!els.onboardDialog.open) els.onboardDialog.showModal();
  requestAnimationFrame(() => {
    if (mode === 'create') els.nameInput.focus();
    else els.nameInput.focus();
  });
}

function closeCreator() {
  state.creator.pendingStyle = null;
  if (els.onboardDialog.open) els.onboardDialog.close();
}

function setCreatorError(message) {
  els.onboardError.textContent = message || '';
  if (message) els.onboardError.scrollIntoView({ block: 'nearest', behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
}

function syncCreator() {
  const draft = state.creator.draft;
  if (!draft) return;
  $$('[data-avatar-field]', els.onboardForm).forEach((button) => {
    const selected = draft[button.dataset.avatarField] === button.dataset.value;
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-pressed', selected ? 'true' : 'false');
  });
  $$('[data-hair-thumb]', els.onboardForm).forEach((canvas) => {
    drawBust(canvas, { ...draft, hairStyle: canvas.dataset.hairThumb }, 2);
  });
  state.creator.draft = draft;
  drawCharacter(els.previewCanvas, draft, 0, 12);
  const typedName = els.nameInput.value.trim();
  els.previewName.textContent = typedName || '未命名';
}

async function submitCreator(event) {
  event.preventDefault();
  const name = els.nameInput.value.trim();
  if (!name) {
    setCreatorError('先给自己起个名字吧，同事才知道是谁。');
    els.nameInput.focus();
    return;
  }
  if ([...name].length > 10) {
    setCreatorError('昵称最多 10 个字。');
    els.nameInput.focus();
    return;
  }
  setCreatorError('');
  const editing = state.creator.mode === 'edit';
  const pendingStyle = state.creator.pendingStyle;
  els.onboardSubmit.disabled = true;
  els.onboardSubmit.classList.add('is-loading');
  const submitSpan = $('span', els.onboardSubmit);
  const original = submitSpan?.textContent;
  if (submitSpan) submitSpan.textContent = editing ? '正在保存…' : '正在捏…';
  try {
    const response = await api(editing ? '/api/me' : '/api/register', {
      method: editing ? 'PATCH' : 'POST',
      body: JSON.stringify({ name, avatar: state.creator.draft })
    });
    if (editing) {
      closeCreator();
      await refreshState({ quiet: true });
      toast('新造型已保存，小人焕然一新', 'success');
      sound('paper');
    } else {
      closeCreator();
      await refreshState({ quiet: true });
      if (pendingStyle) {
        await report(pendingStyle);
      } else {
        sound('join');
        burstConfetti();
        toast(`欢迎 ${name}！分身已经就位`, 'success');
        announce(`${name} 加入了厕友群`);
      }
    }
  } catch (error) {
    setCreatorError(error.message || '保存失败，再试一次');
    sound('error');
    if (error.status === 409) els.nameInput.focus();
  } finally {
    els.onboardSubmit.disabled = false;
    els.onboardSubmit.classList.remove('is-loading');
    if (submitSpan) submitSpan.textContent = original || (editing ? '保存角色' : '就长这样，进入厕斗场');
  }
}

/* ------------------------------------------------------------------ */
/* 动效：报备小人走路 / 坑位门震 / 纸片 / 撒花 / toast                  */
/* ------------------------------------------------------------------ */

function getStallCenterX(stallNo) {
  const button = $(`.stall[data-stall="${stallNo}"]`, els.stallRow);
  if (!button) {
    return 21.5 + (Number(stallNo) - 1) * 14.2;
  }
  const sceneRect = els.sceneInner.getBoundingClientRect();
  const rect = button.getBoundingClientRect();
  return ((rect.left + rect.width / 2 - sceneRect.left) / sceneRect.width) * 100;
}

function makeWalker(avatar, name, level = 1) {
  const el = document.createElement('div');
  el.className = 'walker';
  el.innerHTML = `
    <span class="walker-tag"><em>Lv.${level}</em>${escapeHtml(name)}</span>
    <canvas width="64" height="96"></canvas>
    <span class="walker-shadow"></span>`;
  els.walkers.append(el);
  const canvas = $('canvas', el);
  drawCharacter(canvas, avatar, 0, 4);
  return el;
}

function animateWalker({ avatar, name, stall, mode, level = 1 }) {
  if (!els.sceneInner || !els.walkers) return;
  if (REDUCED_MOTION) {
    // 减少动效时只做一次短促的淡入淡出，仍然保留位置提示。
    const x = stall ? getStallCenterX(stall) : 9;
    const y = stall ? 65 : 90;
    const el = makeWalker(avatar, name, level);
    el.classList.add('is-static');
    placeWalker(el, x, y);
    setTimeout(() => el.classList.add('is-leaving'), 350);
    setTimeout(() => el.remove(), 900);
    return;
  }

  const sceneRect = els.sceneInner.getBoundingClientRect();
  if (!sceneRect.width || !sceneRect.height) return;
  const targetX = stall ? getStallCenterX(stall) : 9;
  const entrance = { x: 8.4, y: 93.5 };
  const aisleY = 78;
  const doorY = 65.5;
  const bench = { x: 77, y: 89 };
  let points;
  if (mode === 'leave') {
    points = [
      { x: targetX, y: doorY },
      { x: targetX, y: aisleY },
      { x: entrance.x, y: aisleY },
      { x: entrance.x, y: entrance.y }
    ];
  } else if (mode === 'promote') {
    points = [
      { x: bench.x, y: bench.y },
      { x: bench.x, y: aisleY },
      { x: targetX, y: aisleY },
      { x: targetX, y: doorY }
    ];
  } else {
    points = [
      { x: entrance.x, y: entrance.y },
      { x: entrance.x, y: aisleY },
      { x: targetX, y: aisleY },
      { x: targetX, y: doorY }
    ];
  }

  const el = makeWalker(avatar, name, level);
  const width = el.getBoundingClientRect().width || 50;
  const height = width * 1.5;
  const distance = points.slice(1).reduce((sum, point, index) => {
    const prev = points[index];
    return sum + Math.hypot((point.x - prev.x) * sceneRect.width / 100, (point.y - prev.y) * sceneRect.height / 100);
  }, 0);
  const duration = clamp((distance / Math.max(150, sceneRect.width * 0.3)) * 1000, 950, 2800);
  const start = performance.now();
  let lastFrame = 0;
  let frameToggleAt = 0;

  function frame(now) {
    const progress = clamp((now - start) / duration, 0, 1);
    const eased = progress < 0.08 ? progress / 0.08 * 0.08 : progress;
    const target = eased * distance;
    let walked = 0;
    let point = points[0];
    for (let i = 1; i < points.length; i += 1) {
      const prev = points[i - 1];
      const next = points[i];
      const segment = Math.hypot((next.x - prev.x) * sceneRect.width / 100, (next.y - prev.y) * sceneRect.height / 100);
      if (target <= walked + segment || i === points.length - 1) {
        const local = segment ? clamp((target - walked) / segment, 0, 1) : 1;
        point = { x: prev.x + (next.x - prev.x) * local, y: prev.y + (next.y - prev.y) * local };
        break;
      }
      walked += segment;
    }
    const footY = (point.y / 100) * sceneRect.height;
    const bob = Math.sin((now - start) / 100) * 1.5;
    const left = (point.x / 100) * sceneRect.width - width / 2;
    const top = footY - height + bob;
    el.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    if (now - frameToggleAt > 140) {
      frameToggleAt = now;
      lastFrame = 1 - lastFrame;
      drawCharacter($('canvas', el), avatar, lastFrame, 4);
    }
    if (progress < 1) {
      requestAnimationFrame(frame);
    } else {
      el.classList.add('is-arriving');
      const door = stall ? $(`.stall[data-stall="${stall}"]`, els.stallRow) : null;
      if (door && mode !== 'leave') {
        door.classList.add('is-just-arrived');
        setTimeout(() => door.classList.remove('is-just-arrived'), 650);
      }
      setTimeout(() => el.remove(), 320);
    }
  }
  requestAnimationFrame(frame);
}

function placeWalker(el, xPct, yPct) {
  const rect = els.sceneInner.getBoundingClientRect();
  const width = el.getBoundingClientRect().width || 50;
  const height = width * 1.5;
  const left = (xPct / 100) * rect.width - width / 2;
  const top = (yPct / 100) * rect.height - height;
  el.style.transform = `translate3d(${left}px, ${top}px, 0)`;
}

function playFx(fxOrList) {
  if (!fxOrList) return;
  const list = Array.isArray(fxOrList) ? fxOrList : [fxOrList];
  for (const fx of list) {
    if (!fx || !fx.id || state.seenFx.has(fx.id)) continue;
    state.seenFx.add(fx.id);
    if (state.seenFx.size > 240) {
      state.seenFx = new Set(Array.from(state.seenFx).slice(-120));
    }
    switch (fx.kind) {
      case 'enter':
        animateWalker({ avatar: fx.avatar, name: fx.name, stall: fx.stall, mode: 'enter', level: fx.level || 1 });
        break;
      case 'leave':
        animateWalker({ avatar: fx.avatar, name: fx.name, stall: fx.stall, mode: 'leave', level: fx.level || 1 });
        break;
      case 'promote':
        animateWalker({ avatar: fx.avatar, name: fx.name, stall: fx.stall, mode: 'promote', level: fx.level || 1 });
        if (fx.userId === state.me?.id) {
          toast('轮到你啦，快去坑位！', 'success');
          sound('join');
        }
        break;
      case 'paper':
      case 'knock':
        jiggleStall(fx.stall, fx.kind);
        if (fx.targetUserId === state.me?.id) {
          toast(fx.kind === 'paper' ? `${fx.byName} 给你递了一格纸` : `${fx.byName} 敲了敲门：还活着吗？`, 'info');
        }
        break;
      case 'patrolStart':
        toast(`${fx.inspector} 来走廊巡查了，抽烟的注意。`, 'info');
        sound('patrol');
        break;
      case 'patrolEnd':
        break;
      case 'smokeCaught': {
        const stall = $(`.stall[data-stall="${fx.stall}"]`, els.stallRow);
        if (stall) {
          stall.classList.add('is-caught');
          void stall.offsetWidth;
        }
        els.sceneInner.classList.add('is-caught-flash');
        setTimeout(() => els.sceneInner.classList.remove('is-caught-flash'), 900);
        sound('caught');
        toast(`${fx.inspector} 在 ${String(fx.stall).padStart(2, '0')} 号坑位抓到 ${fx.name} 抽烟！-20 XP`, 'error');
        break;
      }
      case 'queue':
        if (fx.userId === state.me?.id) toast('坑位全满，你在候补席排队', 'info');
        break;
      default:
        break;
    }
  }
}

function jiggleStall(stallNo, kind) {
  const stall = $(`.stall[data-stall="${stallNo}"]`, els.stallRow);
  if (!stall) return;
  stall.classList.remove('is-knocked', 'is-papered');
  void stall.offsetWidth;
  stall.classList.add(kind === 'paper' ? 'is-papered' : 'is-knocked');
  const fly = document.createElement('span');
  fly.className = `flying-item ${kind}`;
  fly.innerHTML = kind === 'paper'
    ? '<svg class="icon"><use href="#i-paper"/></svg>'
    : '<svg class="icon"><use href="#i-heart"/></svg>';
  stall.append(fly);
  setTimeout(() => fly.remove(), 1000);
  setTimeout(() => stall.classList.remove('is-knocked', 'is-papered'), 900);
}

function burstConfetti() {
  if (REDUCED_MOTION) return;
  const colors = ['#ff8fa8', '#8ee0c4', '#ffd36e', '#b7a2f8', '#8ec9ff', '#fff4df'];
  for (let i = 0; i < 26; i += 1) {
    const bit = document.createElement('i');
    bit.className = 'confetti-bit';
    const angle = (Math.PI * 2 * i) / 26 + Math.random() * 0.4;
    const distance = 90 + Math.random() * 220;
    bit.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
    bit.style.setProperty('--dy', `${Math.sin(angle) * distance - 80}px`);
    bit.style.setProperty('--rot', `${Math.random() * 540 - 270}deg`);
    bit.style.setProperty('--delay', `${Math.random() * 80}ms`);
    bit.style.background = randomFrom(colors);
    els.confettiLayer.append(bit);
    setTimeout(() => bit.remove(), 1300);
  }
}

function toast(message, type = 'info') {
  if (!message) return;
  const icons = { success: 'check', error: 'close', info: 'sparkle' };
  const item = document.createElement('div');
  item.className = `toast toast-${type}`;
  item.setAttribute('role', type === 'error' ? 'alert' : 'status');
  item.innerHTML = `<span class="toast-icon" aria-hidden="true"><svg class="icon"><use href="#i-${icons[type] || 'sparkle'}"/></svg></span><span class="toast-text"></span>`;
  $('.toast-text', item).textContent = message;
  els.toastRegion.append(item);
  while (els.toastRegion.children.length > 3) els.toastRegion.firstElementChild.remove();
  setTimeout(() => {
    item.classList.add('is-leaving');
    setTimeout(() => item.remove(), 260);
  }, 3400);
}

function announce(message) {
  if (!els.liveAnnouncer) return;
  els.liveAnnouncer.textContent = '';
  setTimeout(() => { els.liveAnnouncer.textContent = message; }, 30);
}

/* ------------------------------------------------------------------ */
/* 音效                                                                */
/* ------------------------------------------------------------------ */

let audioContext = null;

function ensureAudio() {
  if (!audioContext) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    audioContext = new AudioCtor();
  }
  if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
  return audioContext;
}

function tone(frequency, duration, type = 'square', volume = 0.035, when = 0) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + when + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(ctx.currentTime + when);
  oscillator.stop(ctx.currentTime + when + duration + 0.02);
}

function sound(kind) {
  if (!state.soundOn) return;
  if (kind === 'report') {
    tone(523.25, 0.09, 'square', 0.03, 0);
    tone(659.25, 0.09, 'square', 0.03, 0.09);
    tone(783.99, 0.14, 'square', 0.035, 0.18);
  } else if (kind === 'finish') {
    tone(783.99, 0.09, 'square', 0.03, 0);
    tone(659.25, 0.09, 'square', 0.03, 0.09);
    tone(523.25, 0.16, 'square', 0.03, 0.18);
  } else if (kind === 'join') {
    tone(659.25, 0.08, 'square', 0.028, 0);
    tone(880, 0.1, 'square', 0.03, 0.08);
  } else if (kind === 'paper') {
    tone(1046.5, 0.05, 'square', 0.025, 0);
    tone(1318.5, 0.07, 'square', 0.02, 0.06);
  } else if (kind === 'knock') {
    tone(164.81, 0.07, 'square', 0.04, 0);
    tone(146.83, 0.09, 'square', 0.035, 0.09);
  } else if (kind === 'quest') {
    tone(659.25, 0.06, 'square', 0.025, 0);
    tone(783.99, 0.06, 'square', 0.025, 0.06);
    tone(1046.5, 0.12, 'square', 0.025, 0.12);
  } else if (kind === 'levelup') {
    tone(523.25, 0.08, 'square', 0.03, 0);
    tone(659.25, 0.08, 'square', 0.03, 0.08);
    tone(783.99, 0.08, 'square', 0.03, 0.16);
    tone(1046.5, 0.2, 'square', 0.035, 0.24);
  } else if (kind === 'smoke') {
    tone(392, 0.08, 'triangle', 0.025, 0);
    tone(329.63, 0.1, 'triangle', 0.02, 0.08);
  } else if (kind === 'caught') {
    tone(220, 0.12, 'sawtooth', 0.04, 0);
    tone(176, 0.12, 'sawtooth', 0.04, 0.13);
    tone(220, 0.12, 'sawtooth', 0.04, 0.26);
  } else if (kind === 'flushTap') {
    tone(523.25, 0.04, 'square', 0.02, 0);
  } else if (kind === 'flush') {
    tone(392, 0.12, 'sine', 0.03, 0);
    tone(523.25, 0.12, 'sine', 0.03, 0.1);
    tone(659.25, 0.18, 'sine', 0.03, 0.2);
  } else if (kind === 'flushFail') {
    tone(130.81, 0.16, 'triangle', 0.03, 0);
  } else if (kind === 'patrol') {
    tone(293.66, 0.08, 'square', 0.025, 0);
    tone(246.94, 0.1, 'square', 0.025, 0.1);
  } else if (kind === 'error') {
    tone(155.56, 0.12, 'sawtooth', 0.025, 0);
  }
}

function toggleSound() {
  state.soundOn = !state.soundOn;
  localStorage.setItem('loo_sound', state.soundOn ? 'on' : 'off');
  if (state.soundOn) {
    ensureAudio();
    sound('join');
  }
  renderHeader();
  toast(state.soundOn ? '音效已打开，会有轻轻的像素提示音' : '音效已关闭', 'info');
}

/* ------------------------------------------------------------------ */
/* 分享 / 连接                                                         */
/* ------------------------------------------------------------------ */

async function copyShareLink() {
  const url = location.origin + '/';
  try {
    await navigator.clipboard.writeText(url);
    toast('地址已复制，发到群里吧', 'success');
  } catch {
    window.prompt('复制这个地址发到群里：', url);
  }
}

function setConnection(connected) {
  state.sseConnected = connected;
  if (state.data && !connected) {
    els.sceneHost.textContent = '重连中…';
  }
}

function connectSSE() {
  if (state.sse) state.sse.close();
  const source = new EventSource('/api/events');
  state.sse = source;

  source.addEventListener('open', () => {
    setConnection(true);
    refreshState({ quiet: true });
  });

  source.addEventListener('message', (event) => {
    let payload;
    try {
      payload = JSON.parse(event.data);
    } catch {
      return;
    }
    if (payload.type === 'state' && payload.state) {
      applyState(payload.state);
    } else if (payload.type === 'fx' && payload.fx) {
      playFx(payload.fx);
    } else if (payload.type === 'presence' && typeof payload.online === 'number') {
      state.lastOnline = payload.online;
      if (state.data) {
        state.data.online = payload.online;
        els.onlineText.textContent = String(payload.online);
      }
    } else if (payload.type === 'shutdown') {
      toast('厕所服务器正在关灯维护，稍后再来', 'error');
    }
  });

  source.addEventListener('error', () => {
    setConnection(false);
  });
}

/* ------------------------------------------------------------------ */
/* 事件绑定 & 启动                                                     */
/* ------------------------------------------------------------------ */

function bindEvents() {
  els.shareBtn.addEventListener('click', copyShareLink);
  els.soundBtn.addEventListener('click', toggleSound);

  els.userBtn.addEventListener('click', () => {
    if (state.me) openCreator('edit');
    else openCreator('create');
  });
  els.editProfileBtn.addEventListener('click', () => openCreator('edit'));

  els.actionBody.addEventListener('click', (event) => {
    const styleButton = event.target.closest('[data-style]');
    if (styleButton) {
      const styleKey = styleButton.dataset.style;
      if (!Object.hasOwn(STYLE_META, styleKey)) return;
      state.selectedStyle = styleKey;
      localStorage.setItem('loo_style', styleKey);
      $$('.style-option', els.actionBody).forEach((button) => {
        const selected = button === styleButton;
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-checked', selected ? 'true' : 'false');
      });
      const quote = $('#styleQuote');
      if (quote) quote.textContent = `“${STYLE_META[styleKey].quote}”`;
      return;
    }
    if (event.target.closest('#joinBtn')) { openCreator('create'); return; }
    if (event.target.closest('#editInlineBtn')) { openCreator('edit'); return; }
    if (event.target.closest('#reportBtn')) { report(state.selectedStyle); return; }
    if (event.target.closest('#smokeBtn')) { smoke(); return; }
    if (event.target.closest('#returnBtn')) { openFlushDialog(); return; }
    if (event.target.closest('#cancelQueueBtn')) { finish(true); return; }
  });

  els.stallRow.addEventListener('click', (event) => {
    const stall = event.target.closest('.stall');
    if (stall) openStallDetail(Number(stall.dataset.stall));
  });

  els.stallDetailBody.addEventListener('click', (event) => {
    const reactButton = event.target.closest('[data-react-kind]');
    if (!reactButton) return;
    const session = state.data?.stalls?.find((stall) => stall.no === state.detailStall)?.session;
    if (!session) return;
    reactTo(session.id, reactButton.dataset.reactKind);
  });

  els.questList.addEventListener('click', (event) => {
    if (event.target.closest('#questJoinBtn')) {
      openCreator('create');
      return;
    }
    const claimButton = event.target.closest('[data-quest-id]');
    if (claimButton && !claimButton.disabled) {
      claimQuest(claimButton.dataset.questId, claimButton);
    }
  });
  els.achievementBtn.addEventListener('click', showAchievements);
  els.rankBtn.addEventListener('click', showRank);
  els.closeResultBtn.addEventListener('click', () => els.resultDialog.close());
  els.closeAchievementBtn.addEventListener('click', () => els.achievementDialog.close());
  els.closeRankBtn.addEventListener('click', () => els.rankDialog.close());

  els.flushBtn.addEventListener('click', () => {
    if (state.flush.failed) {
      resetFlushChallenge();
      return;
    }
    handleFlushTap();
  });
  els.skipFlushBtn.addEventListener('click', skipFlush);
  els.closeFlushBtn.addEventListener('click', () => {
    closeFlushDialog();
    toast('还没冲水呢，先别走。', 'info');
  });

  els.onboardForm.addEventListener('submit', submitCreator);
  els.closeOnboardBtn.addEventListener('click', closeCreator);
  els.watchBtn.addEventListener('click', closeCreator);
  els.randomizeBtn.addEventListener('click', () => {
    state.creator.draft = randomAvatar();
    syncCreator();
    sound('paper');
  });
  els.nameInput.addEventListener('input', () => {
    const typed = els.nameInput.value.trim();
    els.previewName.textContent = typed || '未命名';
    if (els.onboardError.textContent) setCreatorError('');
  });
  els.onboardForm.addEventListener('click', (event) => {
    const option = event.target.closest('[data-avatar-field]');
    if (!option) return;
    const field = option.dataset.avatarField;
    if (!field || !state.creator.draft) return;
    state.creator.draft[field] = option.dataset.value;
    syncCreator();
  });

  for (const dialog of [
    els.onboardDialog,
    els.stallDialog,
    els.resultDialog,
    els.flushDialog,
    els.achievementDialog,
    els.rankDialog
  ]) {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  }
  els.flushDialog.addEventListener('close', () => {
    clearInterval(state.flush.timer);
    state.flush.active = false;
  });
  els.resultDialog.addEventListener('close', () => {
    state.resultOpen = false;
    if (!state.busy) refreshState({ quiet: true });
  });
  els.onboardDialog.addEventListener('close', () => {
    state.creator.pendingStyle = null;
  });
  els.stallDialog.addEventListener('close', () => {
    state.detailStall = null;
  });
  els.closeStallBtn.addEventListener('click', () => els.stallDialog.close());

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      refreshState({ quiet: true });
      if (state.sse && state.sse.readyState === EventSource.CLOSED) connectSSE();
    }
  });

  window.addEventListener('online', () => {
    if (!state.sse || state.sse.readyState === EventSource.CLOSED) connectSSE();
    refreshState({ quiet: true });
    toast('网络回来了，厕所重新开门', 'success');
  });

  window.addEventListener('offline', () => {
    setConnection(false);
    toast('网络断开了，先把报备攒着', 'error');
  });

  // 点击 toast 可以提前关掉
  els.toastRegion.addEventListener('click', (event) => {
    const item = event.target.closest('.toast');
    if (item) item.remove();
  });
}

async function init() {
  cacheEls();
  buildCreatorOptions();
  bindEvents();
  els.sceneHost.textContent = '连接中…';
  await refreshState({ quiet: true });
  if (!state.data) {
    setConnection(false);
    toast('连不上厕所服务器，请确认服务还开着', 'error');
  }
  connectSSE();
  setInterval(tick, 1000);
  setInterval(() => {
    if (!state.sseConnected) refreshState({ quiet: true });
  }, 15000);
}

init();
