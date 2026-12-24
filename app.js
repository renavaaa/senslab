'use strict';

/* ============================================================
   SensLab — logika aplikasi
   ============================================================ */

const GAMES = {
  valorant: { name: 'VALORANT', yaw: 0.07, color: '#ff4655', cmRange: [25, 40] },
  cs2: { name: 'Counter-Strike 2', yaw: 0.022, color: '#f5a623', cmRange: [25, 45] },
  apex: { name: 'Apex Legends', yaw: 0.022, color: '#da292a', cmRange: [20, 35] },
  ow2: { name: 'Overwatch 2', yaw: 0.0066, color: '#f99e1a', cmRange: [20, 35] },
  r6: { name: 'Rainbow Six Siege', yaw: 0.00572958, color: '#4aa8ff', cmRange: [25, 40] },
  cod: { name: 'Call of Duty / Warzone', yaw: 0.0066, color: '#9fe870', cmRange: [22, 35] },
  fortnite: { name: 'Fortnite', yaw: 0.00555556, color: '#7c6bff', cmRange: [20, 35] },
  marvelrivals: { name: 'Marvel Rivals', yaw: 0.0175, color: '#ffd166', cmRange: [22, 38] },
  thefinals: { name: 'The Finals', yaw: 0.001, color: '#ff7a59', cmRange: [25, 45] },
  destiny2: { name: 'Destiny 2', yaw: 0.0066, color: '#5fd0ff', cmRange: [20, 35] },
  haloinfinite: { name: 'Halo Infinite', yaw: 0.0225, color: '#5a9fff', cmRange: [25, 45] },
  arcraiders: { name: 'ARC Raiders', yaw: 0.00136101, color: '#a85aff', cmRange: [20, 60] },
  roblox: { name: 'Roblox', yaw: 0.401785714286, color: '#ff6b6b', cmRange: [10, 50] },
  rust: { name: 'Rust', yaw: 0.1125, color: '#ffa623', cmRange: [20, 40] },
};

const STORE_KEY = 'senslab.history.v1';
const AI_SETTINGS_KEY = 'senslab.ai.openrouter.v1';
const AI_DEFAULT_MODEL = 'google/gemma-4-31b-it:free';

const AI_PROVIDERS = {
  openrouter: {
    id: 'openrouter',
    name: 'OpenRouter',
    label: 'OpenRouter',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    consent: 'openrouter.ai',
    keyHint: 'sk-or-v1-…',
    keyPrefix: 'sk-or-',
    keyUrl: 'https://openrouter.ai/keys',
    defaultModel: 'google/gemma-4-31b-it:free',
    models: [
      ['google/gemma-4-31b-it:free', 'Gemma 4 31B — gratis'],
      ['google/gemma-4-26b-a4b-it:free', 'Gemma 4 26B A4B — gratis'],
      ['nvidia/nemotron-3-ultra-550b-a55b:free', 'Nemotron 3 Ultra — gratis'],
      ['openrouter/free', 'OpenRouter Free Router — gratis'],
    ],
  },
  groq: {
    id: 'groq',
    name: 'Groq',
    label: 'Groq',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    consent: 'Groq',
    keyHint: 'gsk_…',
    keyPrefix: 'gsk_',
    keyUrl: 'https://console.groq.com/keys',
    defaultModel: 'openai/gpt-oss-120b',
    models: [
      ['openai/gpt-oss-120b', 'GPT-OSS 120B'],
      ['openai/gpt-oss-20b', 'GPT-OSS 20B'],
    ],
  },
  gemini: {
    id: 'gemini',
    name: 'Google Gemini',
    label: 'Gemini',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    consent: 'Google Gemini',
    keyHint: 'AIza…',
    keyPrefix: '',
    keyUrl: 'https://aistudio.google.com/apikey',
    defaultModel: 'gemini-3.8-flash',
    models: [
      ['gemini-3.8-flash', 'Gemini 3.8 Flash — gratis'],
    ],
  },
};

function providerOf(id) {
  return Object.hasOwn(AI_PROVIDERS, id) ? AI_PROVIDERS[id] : AI_PROVIDERS.openrouter;
}

const $ = (sel, root = document) => root.querySelector(sel);
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

const els = {
  convFrom: $('#convFrom'),
  convTo: $('#convTo'),
  convSens: $('#convSens'),
  convDpi: $('#convDpi'),
  convFromDot: $('#convFromDot'),
  convToDot: $('#convToDot'),
  convResult: $('#convResult'),
  convNote: $('#convNote'),
  copyBtn: $('#copyBtn'),
  swapBtn: $('#swapBtn'),
  mEdpi: $('#mEdpi'),
  mCm: $('#mCm'),
  mIn: $('#mIn'),
  mCounts: $('#mCounts'),
  profileLabel: $('#profileLabel'),
  profileDesc: $('#profileDesc'),
  scaleCm: $('#scaleCm'),
  scaleMarker: $('#scaleMarker'),
  testGame: $('#testGame'),
  testGameDot: $('#testGameDot'),
  testSens: $('#testSens'),
  testDpi: $('#testDpi'),
  testCm: $('#testCm'),
  testEdpi: $('#testEdpi'),
  modeTabs: $('#modeTabs'),
  modeDesc: $('#modeDesc'),
  sensField: $('#sensField'),
  testMetrics: $('#testMetrics'),
  abFields: $('#abFields'),
  abA: $('#abA'),
  abB: $('#abB'),
  sessionPanel: $('#sessionPanel'),
  testHint: $('#testHint'),
  blindCover: $('#blindCover'),
  startTest: $('#startTest'),
  tester: $('#tester'),
  abResults: $('#abResults'),
  arenaWrap: $('#arenaWrap'),
  arena: $('#arena'),
  overlay: $('#arenaOverlay'),
  hudTargets: $('#hudTargets'),
  hudAcc: $('#hudAcc'),
  hudTime: $('#hudTime'),
  testResults: $('#testResults'),
  resTitle: $('#resTitle'),
  resScore: $('#resScore'),
  resAcc: $('#resAcc'),
  resTime: $('#resTime'),
  resCm: $('#resCm'),
  resEdpi: $('#resEdpi'),
  resVerdict: $('#resVerdict'),
  newBestBadge: $('#newBestBadge'),
  coachCard: $('#coachCard'),
  coachSource: $('#coachSource'),
  coachConfidence: $('#coachConfidence'),
  coachLabel: $('#coachLabel'),
  coachSens: $('#coachSens'),
  coachUnit: $('#coachUnit'),
  coachContext: $('#coachContext'),
  coachStats: $('#coachStats'),
  coachWhy: $('#coachWhy'),
  coachTry: $('#coachTry'),
  coachCopy: $('#coachCopy'),
  coachNote: $('#coachNote'),
  coachChart: $('#coachChart'),
  coachLegend: $('#coachLegend'),
  coachLegendAvg: $('#coachLegendAvg'),
  onlineCoach: $('#onlineCoach'),
  onlineSource: $('#onlineSource'),
  onlineStatus: $('#onlineStatus'),
  onlineSettingsBtn: $('#onlineSettingsBtn'),
  onlineTeaser: $('#onlineTeaser'),
  onlineTeaserTitle: $('#onlineTeaserTitle'),
  onlineTeaserText: $('#onlineTeaserText'),
  onlineConnect: $('#onlineConnect'),
  onlineSetup: $('#onlineSetup'),
  aiProvider: $('#aiProvider'),
  aiKeyField: $('#aiKeyField'),
  aiKeyLabel: $('#aiKeyLabel'),
  aiKeyLink: $('#aiKeyLink'),
  aiModelList: $('#aiModelList'),
  aiKey: $('#aiKey'),
  aiModel: $('#aiModel'),
  aiSave: $('#aiSave'),
  aiDisable: $('#aiDisable'),
  aiClear: $('#aiClear'),
  onlineLoading: $('#onlineLoading'),
  onlineLoadingTitle: $('#onlineLoadingTitle'),
  onlineLoadingText: $('#onlineLoadingText'),
  onlineError: $('#onlineError'),
  onlineErrorText: $('#onlineErrorText'),
  onlineErrorTip: $('#onlineErrorTip'),
  onlineRetry: $('#onlineRetry'),
  onlineErrorSettings: $('#onlineErrorSettings'),
  onlineResult: $('#onlineResult'),
  onlineModelTag: $('#onlineModelTag'),
  onlineSens: $('#onlineSens'),
  onlineUnit: $('#onlineUnit'),
  onlineContext: $('#onlineContext'),
  onlineStats: $('#onlineStats'),
  onlineHeadline: $('#onlineHeadline'),
  onlineReasoning: $('#onlineReasoning'),
  onlineNoise: $('#onlineNoise'),
  onlineNext: $('#onlineNext'),
  onlineTry: $('#onlineTry'),
  onlineCopy: $('#onlineCopy'),
  onlineAgain: $('#onlineAgain'),
  onlineNote: $('#onlineNote'),
  retryLower: $('#retryLower'),
  retrySame: $('#retrySame'),
  retryHigher: $('#retryHigher'),
  shareResult: $('#shareResult'),
  sharedBanner: $('#sharedBanner'),
  historyBody: $('#historyBody'),
  clearHistory: $('#clearHistory'),
  gameTable: $('#gameTable'),
  proTabs: $('#proTabs'),
  proBody: $('#proBody'),
  proUserDpi: $('#proUserDpi'),
  proSource: $('#proSource'),
  toast: $('#toast'),
  year: $('#year'),
};

const ctx = els.arena.getContext('2d');

/* ============================================================
   Util
   ============================================================ */

function num(n, dec = 2) {
  if (!Number.isFinite(n)) return '—';
  const d = Math.abs(n) >= 1 ? dec : Math.max(dec, 4);
  return String(Number(n.toFixed(d)));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

function prefersReducedMotion() {
  return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

const numberAnims = new WeakMap();

// Tween angka di elemen (count-up / perubahan nilai converter). Nilai target selalu
// disimpan di dataset.numText supaya swap/copy tidak membaca angka yang masih berjalan.
function setNumberText(el, value, format, duration = 220) {
  if (!el) return;
  const pending = numberAnims.get(el);
  if (pending) {
    cancelAnimationFrame(pending);
    numberAnims.delete(el);
  }
  if (!Number.isFinite(value)) {
    el.textContent = '—';
    delete el.dataset.numText;
    delete el.dataset.numPrev;
    return;
  }
  const text = format(value);
  const shown = Number(String(el.textContent).replace(/,/g, ''));
  const prev = Number.isFinite(shown) ? shown : (Number.isFinite(Number(el.dataset.numPrev)) ? Number(el.dataset.numPrev) : 0);
  el.dataset.numText = text;
  if (!Number.isFinite(prev) || prefersReducedMotion() || Math.abs(value - prev) < 1e-9) {
    el.textContent = text;
    el.dataset.numPrev = String(value);
    return;
  }
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = t >= 1 ? text : format(prev + (value - prev) * eased);
    if (t < 1) {
      numberAnims.set(el, requestAnimationFrame(tick));
    } else {
      numberAnims.delete(el);
      el.dataset.numPrev = String(value);
    }
  };
  numberAnims.set(el, requestAnimationFrame(tick));
  el.classList.remove('value-flash');
  void el.offsetWidth;
  el.classList.add('value-flash');
}

function replayClass(el, className) {
  if (!el) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

function cm360For(gameId, sens, dpi) {
  const g = GAMES[gameId];
  if (!g || !Number.isFinite(sens) || !Number.isFinite(dpi) || sens <= 0 || dpi <= 0) return NaN;
  return (360 / (g.yaw * sens)) / dpi * 2.54;
}

function counts360For(gameId, sens) {
  const g = GAMES[gameId];
  if (!g || !Number.isFinite(sens) || sens <= 0) return NaN;
  return 360 / (g.yaw * sens);
}

function setDot(dotEl, gameId) {
  const g = GAMES[gameId];
  if (!g || !dotEl) return;
  dotEl.style.background = g.color;
  dotEl.style.boxShadow = `0 0 10px ${g.color}aa`;
}

let toastTimer = 0;
function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => els.toast.classList.remove('show'), 2200);
}

function isCoarse() {
  return window.matchMedia('(pointer: coarse)').matches;
}

/* ============================================================
   Converter
   ============================================================ */

function fillGameSelects() {
  const options = Object.entries(GAMES)
    .map(([id, g]) => `<option value="${id}">${g.name}</option>`)
    .join('');
  els.convFrom.innerHTML = options;
  els.convTo.innerHTML = options;
  els.testGame.innerHTML = options;

  els.convFrom.value = 'cs2';
  els.convTo.value = 'valorant';
  els.testGame.value = 'valorant';
}

function profileFor(cm) {
  if (!Number.isFinite(cm) || cm <= 0) {
    return { label: '—', color: '#8b96ad', desc: '' };
  }
  if (cm < 16) {
    return {
      label: 'Ekstrem tinggi',
      color: '#ff7a7a',
      desc: 'Sangat cepat. Cocok untuk wrist aim dan mousepad kecil, tapi kontrol jarak jauh lebih sulit.',
    };
  }
  if (cm < 25) {
    return {
      label: 'Tinggi',
      color: '#ffb347',
      desc: 'Gesit untuk flick dan tracking cepat. Butuh presisi tangan yang stabil.',
    };
  }
  if (cm < 38) {
    return {
      label: 'Seimbang',
      color: '#35e0ff',
      desc: 'Zona favorit banyak pemain FPS kompetitif: cepat, tapi masih terkontrol.',
    };
  }
  if (cm < 52) {
    return {
      label: 'Rendah / kontrol',
      color: '#a78bfa',
      desc: 'Lebih stabil untuk tracking dan micro-adjust. Butuh sapuan lengan dan mousepad lega.',
    };
  }
  if (cm < 70) {
    return {
      label: 'Sangat rendah',
      color: '#7c8cff',
      desc: 'Kontrol maksimal, gerakan besar. Pastikan mousepad dan meja cukup luas.',
    };
  }
  return {
    label: 'Ekstrem rendah',
    color: '#b6ff3d',
    desc: 'Butuh ruang sapuan sangat besar. Jarang dipakai kecuali untuk presisi ekstrem.',
  };
}

function renderConverter() {
  const fromId = els.convFrom.value;
  const toId = els.convTo.value;
  const from = GAMES[fromId];
  const to = GAMES[toId];
  if (!from || !to) return;

  let sens = parseFloat(els.convSens.value);
  let dpi = parseFloat(els.convDpi.value);
  if (!Number.isFinite(sens) || sens <= 0) sens = 0;
  if (!Number.isFinite(dpi) || dpi <= 0) dpi = 0;

  const out = sens > 0 ? sens * from.yaw / to.yaw : NaN;
  setNumberText(els.convResult, out, (v) => num(v, 5), 200);
  els.convNote.textContent = dpi > 0
    ? `Nilai ini dipakai di ${to.name} dengan DPI ${Math.round(dpi)}.`
    : `Masukkan DPI untuk melihat cm/360° dan eDPI.`;

  if (sens > 0 && dpi > 0) {
    const cm = cm360For(fromId, sens, dpi);
    const counts = counts360For(fromId, sens);
    setNumberText(els.mEdpi, sens * dpi, (v) => num(v, 0), 200);
    setNumberText(els.mCm, cm, (v) => num(v, 1), 200);
    setNumberText(els.mIn, cm / 2.54, (v) => num(v, 1), 200);
    setNumberText(els.mCounts, counts, (v) => Math.round(v).toLocaleString('en-US'), 200);
    setNumberText(els.scaleCm, cm, (v) => num(v, 1), 200);

    const p = profileFor(cm);
    els.profileLabel.textContent = p.label;
    els.profileLabel.style.color = p.color;
    els.profileDesc.textContent = p.desc;
    els.scaleMarker.style.left = `${clamp((cm - 5) / 80, 0, 1) * 100}%`;
    els.scaleMarker.style.background = p.color;
    els.scaleMarker.style.boxShadow = `0 0 16px ${p.color}`;
  } else {
    setNumberText(els.mEdpi, NaN);
    setNumberText(els.mCm, NaN);
    setNumberText(els.mIn, NaN);
    setNumberText(els.mCounts, NaN);
    setNumberText(els.scaleCm, NaN);
    const p = profileFor(NaN);
    els.profileLabel.textContent = p.label;
    els.profileLabel.style.color = p.color;
    els.profileDesc.textContent = 'Masukkan sens dan DPI untuk melihat profil.';
  }
}

function swapSides() {
  const resultText = els.convResult.dataset.numText || els.convResult.textContent;
  if (!resultText || resultText === '—') {
    toast('Masukkan angka sensitivitas yang valid dulu.');
    return;
  }
  const prevFrom = els.convFrom.value;
  els.convFrom.value = els.convTo.value;
  els.convTo.value = prevFrom;
  els.convSens.value = resultText;
  setDot(els.convFromDot, els.convFrom.value);
  setDot(els.convToDot, els.convTo.value);
  renderConverter();
  toast('Game dan sens ditukar');
}

async function copyResult() {
  const text = els.convResult.dataset.numText || els.convResult.textContent;
  if (!text || text === '—') return;
  try {
    await navigator.clipboard.writeText(text);
  } catch (err) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    area.remove();
  }
  els.copyBtn.classList.add('copied');
  window.setTimeout(() => els.copyBtn.classList.remove('copied'), 1200);
  toast(`Sens ${text} disalin`);
}

/* ============================================================
   Reference table
   ============================================================ */

function renderGamesTable() {
  els.gameTable.innerHTML = Object.entries(GAMES).map(([id, g]) => {
    const [a, b] = g.cmRange;
    const left = clamp((a - 5) / 80, 0, 1) * 100;
    const width = clamp((b - a) / 80, 0, 1) * 100;
    return `<tr>
      <td><div class="game-cell"><span class="dot" style="background:${g.color};box-shadow:0 0 8px ${g.color}aa"></span>${g.name}</div></td>
      <td class="yaw">${g.yaw}</td>
      <td class="range-cell">
        <div class="range-bar"><span style="left:${left}%;width:${width}%"></span></div>
        <span class="range-text">${a}–${b} cm</span>
      </td>
      <td><button class="mini-btn" type="button" data-game="${id}">Konversi</button></td>
    </tr>`;
  }).join('');
}

/* ============================================================
   Pro presets
   ============================================================ */

// Sumber: prosettings.net (daftar VALORANT, CS2, Apex Legends) dan aimbench.com (daftar Rust), dicek 24 Desember 2026.
// dpi + sens = sens hipfire; multiplier ADS/scope tidak disertakan.
// Rust: daftar AimBench berisi streamer/kreator (belum ada pro esports KBM yang terdata).
const PRO_PRESETS = {
  valorant: [
    { player: 'TenZ', team: 'T1', dpi: 1600, sens: 0.275 },
    { player: 'f0rsakeN', team: 'Paper Rex', dpi: 800, sens: 0.55 },
    { player: 'something', team: 'Paper Rex', dpi: 800, sens: 0.58 },
    { player: 't3xture', team: 'Gen.G', dpi: 800, sens: 0.45 },
    { player: 'nAts', team: 'Team Liquid', dpi: 800, sens: 0.49 },
    { player: 'Zekken', team: 'NRG', dpi: 1600, sens: 0.175 },
  ],
  cs2: [
    { player: 'ZywOo', team: 'Team Vitality', dpi: 400, sens: 2.0 },
    { player: 'donk', team: 'Team Spirit', dpi: 800, sens: 1.25 },
    { player: 'm0NESY', team: 'Falcons Esports', dpi: 400, sens: 2.3 },
    { player: 'NiKo', team: 'Falcons Esports', dpi: 800, sens: 0.8 },
    { player: 'ropz', team: 'Team Vitality', dpi: 400, sens: 1.77 },
    { player: 'Twistzz', team: 'FaZe Clan', dpi: 400, sens: 1.59 },
  ],
  apex: [
    { player: 'ImperialHal', team: 'Falcons Esports', dpi: 800, sens: 1.1 },
    { player: 'Genburten', team: 'Crazy Thieves', dpi: 800, sens: 1.5 },
    { player: 'Zer0', team: 'Team Liquid', dpi: 1600, sens: 0.6 },
    { player: 'Albralelie', team: 'Stallions', dpi: 800, sens: 1.0 },
    { player: 'sweet', team: 'NRG', dpi: 1600, sens: 0.65 },
    { player: 'Monsoon', team: 'Sentinels', dpi: 800, sens: 0.8 },
  ],
  rust: [
    { player: 'Posty', team: 'Streamer', dpi: 400, sens: 0.55 },
    { player: 'hJune', team: 'Streamer · YouTuber', dpi: 400, sens: 0.6 },
    { player: 'Trausi', team: 'Streamer · YouTuber', dpi: 1600, sens: 0.19 },
    { player: 'Frost', team: 'Streamer · YouTuber', dpi: 800, sens: 0.37 },
    { player: 'Blooprint', team: 'Streamer · YouTuber', dpi: 400, sens: 0.4 },
    { player: 'Welyn', team: 'Streamer · YouTuber', dpi: 1800, sens: 0.3 },
  ],
};

const PRO_GAME_ORDER = ['valorant', 'cs2', 'apex', 'rust'];
const PRO_SOURCES = {
  valorant: 'https://prosettings.net/lists/valorant/',
  cs2: 'https://prosettings.net/lists/cs2/',
  apex: 'https://prosettings.net/lists/apex-legends/',
  rust: 'https://aimbench.com/games/rust',
};
const PRO_SOURCE_NAMES = {
  valorant: 'prosettings.net',
  cs2: 'prosettings.net',
  apex: 'prosettings.net',
  rust: 'AimBench',
};
let proGame = 'valorant';
let proActiveKey = '';

function renderProTabs() {
  els.proTabs.innerHTML = PRO_GAME_ORDER.map((gameId) => {
    const active = gameId === proGame;
    return `<button class="pro-tab" type="button" aria-pressed="${active}" data-pro-game="${gameId}">${GAMES[gameId].name}</button>`;
  }).join('');
  if (els.proSource) {
    els.proSource.href = PRO_SOURCES[proGame];
    els.proSource.textContent = PRO_SOURCE_NAMES[proGame];
  }
}

function renderProPresets() {
  if (!els.proBody || !els.proTabs) return;
  renderProTabs();
  els.proBody.innerHTML = PRO_PRESETS[proGame].map((preset, index) => {
    const cm = cm360For(proGame, preset.sens, preset.dpi);
    const active = proActiveKey === `${proGame}:${index}`;
    return `<tr class="${active ? 'active' : ''}">
      <td><div class="pro-player"><strong>${escapeHtml(preset.player)}</strong><span class="pro-team">${escapeHtml(preset.team)}</span></div></td>
      <td class="mono">${preset.dpi}</td>
      <td class="mono">${num(preset.sens, 3)}</td>
      <td class="mono">${Math.round(preset.sens * preset.dpi)}</td>
      <td class="mono">${num(cm, 1)}</td>
      <td><button class="mini-btn${active ? ' active' : ''}" type="button" data-pro-index="${index}">${active ? 'Target aktif' : 'Pakai buat target'}</button></td>
    </tr>`;
  }).join('');
}

function userTestDpi() {
  const raw = parseFloat(els.testDpi.value);
  return Math.round(clamp(Number.isFinite(raw) && raw > 0 ? raw : 800, 100, 32000));
}

function updateProDpiNote() {
  if (!els.proUserDpi) return;
  els.proUserDpi.textContent = String(userTestDpi());
}

function clearProActive() {
  if (!proActiveKey) return;
  proActiveKey = '';
  renderProPresets();
}

function useProTarget(index) {
  const list = PRO_PRESETS[proGame];
  const preset = list && list[index];
  if (!preset) return;

  const userDpi = userTestDpi();
  const cm = cm360For(proGame, preset.sens, preset.dpi);
  const sens = roundSens(sensForCm(proGame, cm, userDpi));
  if (!Number.isFinite(sens) || sens <= 0) return;

  returnToNormalMode();
  els.testGame.value = proGame;
  setDot(els.testGameDot, proGame);
  els.testDpi.value = String(userDpi);
  els.testSens.value = num(sens, 4);
  updateTestMeta();
  els.testResults.hidden = true;
  els.sharedBanner.hidden = true;
  els.retrySame.textContent = 'Ulangi';

  proActiveKey = `${proGame}:${index}`;
  renderProPresets();
  const testSection = els.tester.closest('.section') || els.tester;
  testSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const proRef = userDpi === preset.dpi
    ? ''
    : ` (pro: ${preset.dpi} DPI × ${num(preset.sens, 3)})`;
  toast(`Target ${preset.player}: ${GAMES[proGame].name} sens ${num(sens, 4)} @ ${userDpi} DPI${proRef}`);
}

/* ============================================================
   Aim test
   ============================================================ */

const TEST_MODES = ['normal', 'blind', 'ab', 'wizard'];
const MODE_DESCRIPTIONS = {
  normal: 'Uji biasa. Sens, cm/360°, dan eDPI terlihat seperti biasanya.',
  blind: 'Angka sens, cm/360°, dan eDPI disembunyikan selama uji berjalan.',
  ab: 'Dua kandidat diuji bergantian 2 ronde dengan nama acak X dan Y.',
  wizard: '4 uji singkat. Sens tiap langkah dihitung otomatis, angkanya baru dibuka di akhir.',
};
const AB_ROUND_TOTAL = 4;
const WIZARD_ROUND_TOTAL = 4;

let testMode = 'normal';
let abSession = null;
let wizard = null;

const test = {
  running: false,
  paused: false,
  finished: false,
  locked: false,
  totalTargets: 12,
  done: 0,
  shots: 0,
  hits: 0,
  timeSum: 0,
  target: null,
  targetStart: 0,
  nextSpawnAt: 0,
  startTs: 0,
  pausedTotal: 0,
  pausedAt: 0,
  camYaw: 0,
  camPitch: 0,
  pxPerDeg: 11,
  w: 0,
  h: 0,
  lastHitAt: 0,
  lastHitPos: null,
  lastMissAt: 0,
  raf: 0,
  gameId: 'valorant',
  sens: 0.4,
  dpi: 800,
};

function resizeArena() {
  const rect = els.arena.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.round(rect.width * dpr);
  const h = Math.round(rect.height * dpr);
  if (els.arena.width !== w || els.arena.height !== h) {
    els.arena.width = w;
    els.arena.height = h;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  test.w = rect.width;
  test.h = rect.height;
  test.pxPerDeg = rect.width / 90;
  if (!test.running) draw(performance.now());
}

function updateTestMeta() {
  const gameId = els.testGame.value;
  const sens = parseFloat(els.testSens.value);
  const dpi = parseFloat(els.testDpi.value);
  if (isBlindMasked()) {
    els.testCm.textContent = '••••';
    els.testEdpi.textContent = '••••';
  } else if (Number.isFinite(sens) && sens > 0 && Number.isFinite(dpi) && dpi > 0) {
    els.testCm.textContent = num(cm360For(gameId, sens, dpi), 1);
    els.testEdpi.textContent = num(sens * dpi, 0);
  } else {
    els.testCm.textContent = '—';
    els.testEdpi.textContent = '—';
  }
  updateProDpiNote();
}

/* ---------- Mode uji: state & panel ---------- */

function currentSession() {
  if (testMode === 'ab') return abSession;
  if (testMode === 'wizard') return wizard;
  return null;
}

function hasActiveSession() {
  const session = currentSession();
  return !!(session && session.active);
}

function isBlindMasked() {
  return testMode === 'blind' && test.running && !test.finished;
}

function syncBlindMask() {
  const masked = isBlindMasked();
  els.tester.classList.toggle('blind-running', masked);
  updateTestMeta();
}

function startButtonLabel() {
  if (testMode === 'ab') {
    if (abSession && abSession.done) return 'Sesi A/B selesai';
    if (abSession && abSession.active) return test.running ? 'Ronde berjalan…' : 'Mulai uji berikutnya';
    return 'Mulai sesi A/B';
  }
  if (testMode === 'wizard') {
    if (wizard && wizard.done) return 'Sesi cari sens selesai';
    if (wizard && wizard.active) return test.running ? 'Uji berjalan…' : 'Mulai uji berikutnya';
    return 'Mulai cari sens';
  }
  return 'Mulai uji';
}

function fillAbDefaults() {
  const raw = parseFloat(els.testSens.value);
  const a = roundSens(Number.isFinite(raw) && raw > 0 ? clamp(raw, 0.001, 10000) : 0.4);
  const up = a * 1.1 <= 10000 ? a * 1.1 : a * 0.9;
  const b = roundSens(up);
  els.abA.value = num(a, 4);
  els.abB.value = num(b, 4);
}

function updateModeUi() {
  if (!els.modeTabs) return;
  const running = test.running;
  const session = currentSession();
  const active = !!(session && session.active);
  const done = !!(session && session.done);
  const sessionLock = active || done;
  const hideSens = testMode === 'ab' || testMode === 'wizard';

  els.modeTabs.querySelectorAll('[data-test-mode]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.testMode === testMode));
    button.disabled = running;
  });
  els.modeDesc.textContent = MODE_DESCRIPTIONS[testMode] || MODE_DESCRIPTIONS.normal;

  els.testGame.disabled = running || sessionLock;
  els.testDpi.disabled = running || sessionLock;
  els.testSens.disabled = running && !hideSens;
  els.abA.disabled = running || active || done;
  els.abB.disabled = running || active || done;

  els.sensField.hidden = hideSens;
  els.testMetrics.hidden = hideSens;
  if (els.abFields) els.abFields.hidden = testMode !== 'ab';

  els.startTest.textContent = startButtonLabel();
  els.startTest.disabled = running || done;
}

function renderSessionPanel() {
  if (!els.sessionPanel) return;
  const session = currentSession();
  if (!session) {
    els.sessionPanel.hidden = true;
    els.sessionPanel.innerHTML = '';
    return;
  }

  els.sessionPanel.hidden = false;

  if (testMode === 'ab' && abSession) {
    const s = abSession;
    const finished = (s.rounds.X.length + s.rounds.Y.length);
    const roundNo = Math.min(AB_ROUND_TOTAL, s.index + 1);
    if (s.active) {
      const dots = Array.from({ length: AB_ROUND_TOTAL }, (_, i) => {
        if (i < finished) return '<span class="on"></span>';
        if (i === finished) return '<span class="current"></span>';
        return '<span></span>';
      }).join('');
      const label = s.order[s.index];
      const status = s.pendingNext
        ? `Ronde ${roundNo}/${AB_ROUND_TOTAL} selesai. Lanjut lewat tombol di arena atau "Mulai uji berikutnya".`
        : `Ronde ${roundNo}/${AB_ROUND_TOTAL} berjalan sebagai Sens ${label}. Sens asli baru diungkap setelah ${AB_ROUND_TOTAL} ronde.`;
      els.sessionPanel.innerHTML = `<div class="session-head">
          <span class="session-kicker">Sesi A/B</span>
          <span class="session-dots" aria-hidden="true">${dots}</span>
        </div>
        <h4 class="session-title">Ronde ${roundNo}/${AB_ROUND_TOTAL}</h4>
        <p class="session-copy">${status}</p>`;
      return;
    }
    els.sessionPanel.innerHTML = `<div class="session-head">
        <span class="session-kicker">Sesi A/B selesai</span>
      </div>
      <p class="session-copy">Perbandingan Sens X dan Y sudah diungkap di bawah arena.</p>
      <div class="session-actions">
        <button class="btn primary small" type="button" data-action="ab-view">Lihat perbandingan</button>
        <button class="btn ghost small" type="button" data-action="ab-repeat">Ulangi</button>
        <button class="btn ghost small" type="button" data-action="ab-close">Tutup</button>
      </div>`;
    return;
  }

  if (testMode === 'wizard' && wizard) {
    const w = wizard;
    const finished = w.entries.length;
    if (w.active) {
      const nextNo = Math.min(WIZARD_ROUND_TOTAL, finished + 1);
      const dots = Array.from({ length: WIZARD_ROUND_TOTAL }, (_, i) => {
        if (i < finished) return '<span class="on"></span>';
        if (i === finished) return '<span class="current"></span>';
        return '<span></span>';
      }).join('');
      const last = w.lastEntry
        ? `<p class="session-last">Uji terakhir: <b>${w.lastEntry.score}/100</b> · ${Math.round(w.lastEntry.acc * 100)}% akurasi</p>`
        : '';
      const status = w.pendingNext
        ? `Uji ${finished}/${WIZARD_ROUND_TOTAL} selesai. Lanjut lewat tombol di arena atau "Mulai uji berikutnya".`
        : `Uji ${nextNo}/${WIZARD_ROUND_TOTAL} berjalan — angka sens disembunyikan sampai sesi selesai.`;
      els.sessionPanel.innerHTML = `<div class="session-head">
          <span class="session-kicker">Cari sens</span>
          <span class="session-dots" aria-hidden="true">${dots}</span>
        </div>
        <h4 class="session-title">Uji ${nextNo}/${WIZARD_ROUND_TOTAL}</h4>
        <p class="session-copy">${status}</p>
        ${last}`;
      return;
    }
    const rec = w.rec;
    if (!rec) {
      els.sessionPanel.hidden = true;
      els.sessionPanel.innerHTML = '';
      return;
    }
    const recLabel = rec.mode === 'perfect' ? 'Sens optimal' : 'Sens rekomendasi';
    els.sessionPanel.innerHTML = `<div class="session-head">
        <span class="session-kicker">Cari sens selesai</span>
      </div>
      <div class="session-rec">
        <span>${recLabel}</span>
        <strong>Sens ${num(rec.sens, 4)} @ ${Math.round(w.dpi)} DPI · ${num(rec.cm, 1)} cm/360°</strong>
      </div>
      <p class="session-why">${rec.why}</p>
      <div class="session-actions">
        <button class="btn primary small" type="button" data-action="wizard-apply">Pakai sens ini</button>
        <button class="btn ghost small" type="button" data-action="wizard-repeat">Ulangi sesi</button>
        <button class="btn ghost small" type="button" data-action="wizard-close">Tutup</button>
      </div>`;
  }
}

function abortRunningTest() {
  const wasRunning = test.running;
  test.running = false;
  test.paused = false;
  test.finished = false;
  test.target = null;
  window.cancelAnimationFrame(test.raf);
  test.raf = 0;
  if (document.pointerLockElement === els.arena) document.exitPointerLock();
  if (wasRunning) {
    updateHud();
    draw(performance.now());
  }
  syncBlindMask();
}

function resetModeState() {
  abortRunningTest();
  abSession = null;
  wizard = null;
  els.abResults.hidden = true;
  els.abResults.innerHTML = '';
  els.sessionPanel.hidden = true;
  els.sessionPanel.innerHTML = '';
  els.testResults.hidden = true;
  els.sharedBanner.hidden = true;
  updateHud();
  syncBlindMask();
  updateModeUi();
}

function showIdleForCurrentMode() {
  showOverlay(idleOverlay(), bindIdle);
}

function setTestMode(mode) {
  if (!TEST_MODES.includes(mode) || test.running) return;
  resetModeState();
  testMode = mode;
  if (mode === 'ab') fillAbDefaults();
  updateTestMeta();
  updateModeUi();
  showIdleForCurrentMode();
}

function returnToNormalMode() {
  resetModeState();
  testMode = 'normal';
  els.retrySame.textContent = 'Ulangi';
  updateTestMeta();
  updateModeUi();
  showIdleForCurrentMode();
}

function cancelSession() {
  if (!abSession && !wizard) return;
  resetModeState();
  updateTestMeta();
  updateModeUi();
  showIdleForCurrentMode();
  toast('Sesi dibatalkan');
}

function applySensAndReturnNormal(game, dpi, sens, message) {
  resetModeState();
  testMode = 'normal';
  els.testGame.value = game;
  setDot(els.testGameDot, game);
  els.testDpi.value = String(Math.round(dpi));
  els.testSens.value = num(sens, 4);
  els.retrySame.textContent = 'Ulangi';
  updateTestMeta();
  updateModeUi();
  showIdleForCurrentMode();
  els.tester.closest('.section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  toast(message);
}

function readTestInputs() {
  let sens = parseFloat(els.testSens.value);
  let dpi = parseFloat(els.testDpi.value);
  if (!Number.isFinite(sens) || sens <= 0) {
    sens = 0.4;
    els.testSens.value = '0.4';
  }
  if (!Number.isFinite(dpi) || dpi <= 0) {
    dpi = 800;
    els.testDpi.value = '800';
  }
  test.gameId = els.testGame.value;
  test.sens = clamp(sens, 0.001, 10000);
  test.dpi = clamp(dpi, 100, 32000);
}

function updateHud() {
  els.hudTargets.textContent = `${test.done}/${test.totalTargets}`;
  els.hudAcc.textContent = test.shots ? `${Math.round(test.hits / test.shots * 100)}%` : '–';
}

function spawnTarget() {
  const px = Math.max(4, test.pxPerDeg);
  const maxX = Math.max(60, test.w / 2 - 64);
  const maxY = Math.max(50, test.h / 2 - 58);
  const angle = Math.random() * Math.PI * 2;
  const dist = 70 + Math.random() * Math.min(maxX, maxY) * 0.95;

  let ox = clamp(Math.cos(angle) * dist, -maxX, maxX);
  let oy = clamp(Math.sin(angle) * dist * 0.72, -maxY, maxY);
  if (Math.hypot(ox, oy) < 70) ox += ox >= 0 ? 90 : -90;

  const rDeg = clamp(26 / px, 1.5, 3.4);
  test.target = {
    yaw: test.camYaw + ox / px,
    pitch: clamp(test.camPitch - oy / px, -62, 62),
    r: rDeg,
    seed: Math.random() * 10,
  };
  test.targetStart = performance.now();
  updateHud();
}

function shoot() {
  const now = performance.now();
  const t = test.target;
  if (!t) return;

  test.shots += 1;
  const dx = t.yaw - test.camYaw;
  const dy = t.pitch - test.camPitch;

  if (Math.hypot(dx, dy) <= t.r) {
    test.timeSum += (now - test.targetStart) / 1000;
    test.hits += 1;
    test.done += 1;
    test.lastHitAt = now;
    test.lastHitPos = {
      x: test.w / 2 + dx * test.pxPerDeg,
      y: test.h / 2 - dy * test.pxPerDeg,
    };
    test.target = null;
    updateHud();

    if (test.done >= test.totalTargets) {
      finishTest();
      return;
    }
    test.nextSpawnAt = now + 140;
  } else {
    test.lastMissAt = now;
    updateHud();
  }
}

function computeScore(avg, acc) {
  const timeScore = clamp((1.9 - avg) / 1.5, 0, 1);
  return Math.round((0.55 * timeScore + 0.45 * acc) * 100);
}

function verdictFor(entry) {
  const base = entry.score >= 85
    ? 'Kontrol dan kecepatanmu seimbang — ini kandidat kuat.'
    : entry.score >= 70
      ? 'Hasil solid. Sens ini sudah cukup nyaman untuk dipakai harian.'
      : entry.score >= 55
        ? 'Lumayan, tapi masih bisa lebih konsisten.'
        : 'Masih terasa canggung. Jangan dipaksa jadi sens harian.';

  let tune;
  if (entry.acc < 0.7 && entry.cm < 30) {
    tune = 'Akurasi rendah padahal sens cepat — coba turunkan 10–15%.';
  } else if (entry.acc < 0.7) {
    tune = 'Banyak klik meleset. Coba turunkan sens sedikit atau latihan tracking dulu.';
  } else if (entry.avg > 1.3 && entry.cm > 45) {
    tune = 'Target terasa jauh — coba naikkan sens sekitar 10%.';
  } else if (entry.score >= 80) {
    tune = 'Uji variasi ±10% untuk memastikan ini titik terbaikmu.';
  } else {
    tune = 'Bandingkan dengan variasi ±10% di atas dan di bawah, lalu pakai skor tertinggi.';
  }
  return `${base} ${tune}`;
}

function finishTest() {
  if (!test.running) return;
  const elapsed = Math.max(0, (performance.now() - test.startTs - test.pausedTotal) / 1000);

  test.running = false;
  test.finished = true;
  window.cancelAnimationFrame(test.raf);
  test.raf = 0;
  if (document.pointerLockElement === els.arena) document.exitPointerLock();

  const avg = test.timeSum / test.totalTargets;
  const acc = test.hits / Math.max(1, test.shots);
  const score = computeScore(avg, acc);
  const cm = cm360For(test.gameId, test.sens, test.dpi);
  const entry = {
    ts: Date.now(),
    game: test.gameId,
    sens: test.sens,
    dpi: test.dpi,
    cm,
    edpi: test.sens * test.dpi,
    score,
    avg,
    acc,
  };

  els.hudTime.textContent = `${elapsed.toFixed(1)}s`;
  const saved = saveHistory(entry);

  if (testMode === 'ab' && abSession && abSession.active) {
    handleAbRoundFinished(entry, saved);
    return;
  }
  if (testMode === 'wizard' && wizard && wizard.active) {
    handleWizardRoundFinished(entry, saved);
    return;
  }

  // Mode biasa dan mode buta: mask dilepas tepat setelah uji selesai.
  syncBlindMask();
  updateModeUi();
  showResult(entry, saved.isNewBest);
  draw(performance.now());
  showOverlay(finishedOverlay(entry), bindFinished);
}

function showResult(entry, isNewBest = false, opts = {}) {
  const shared = opts.shared === true;
  currentEntry = entry;
  clearProActive();
  els.testResults.hidden = false;
  els.sharedBanner.hidden = !shared;
  els.newBestBadge.hidden = shared || !isNewBest;
  els.retrySame.textContent = shared ? 'Coba sens ini' : 'Ulangi';
  els.resTitle.textContent = `${GAMES[entry.game].name} · sens ${num(entry.sens, 3)} @ ${Math.round(entry.dpi)} DPI`;
  setNumberText(els.resScore, entry.score, (v) => String(Math.round(v)), 550);
  setNumberText(els.resAcc, entry.acc * 100, (v) => `${Math.round(v)}%`, 550);
  setNumberText(els.resTime, entry.avg, (v) => `${num(v, 2)}s`, 550);
  setNumberText(els.resCm, entry.cm, (v) => num(v, 1), 550);
  setNumberText(els.resEdpi, entry.edpi, (v) => num(v, 0), 550);
  els.resVerdict.textContent = verdictFor(entry);
  replayClass(els.testResults, 'result-enter');
  renderCoach(entry);
  renderOnlineAdvisor(entry);
}

/* ============================================================
   Mode A/B (dua kandidat, nama acak X/Y)
   ============================================================ */

function summarizeAb(session, label) {
  const candKey = session.map[label];
  const list = session.rounds[label] || [];
  const n = list.length;
  const sum = (pick) => list.reduce((total, item) => total + pick(item), 0);
  const scores = list.map((item) => item.score);
  const avgScore = n ? sum((item) => item.score) / n : 0;
  const avgAcc = n ? sum((item) => item.acc) / n : 0;
  const range = n ? Math.max(...scores) - Math.min(...scores) : 0;
  const cm = n
    ? sum((item) => item.cm) / n
    : cm360For(session.game, session.cand[candKey], session.dpi);
  return {
    label,
    candKey,
    sens: session.cand[candKey],
    dpi: session.dpi,
    n,
    avgScore,
    avgAcc,
    range,
    cm,
  };
}

function compareAb(a, b) {
  if (Math.abs(a.avgScore - b.avgScore) > 1e-9) return a.avgScore > b.avgScore ? 1 : -1;
  if (Math.abs(a.avgAcc - b.avgAcc) > 1e-9) return a.avgAcc > b.avgAcc ? 1 : -1;
  if (Math.abs(a.range - b.range) > 1e-9) return a.range < b.range ? 1 : -1;
  return 0;
}

function renderAbResults() {
  const session = abSession;
  if (!session || !session.done) {
    els.abResults.hidden = true;
    els.abResults.innerHTML = '';
    return;
  }

  const x = summarizeAb(session, 'X');
  const y = summarizeAb(session, 'Y');
  const cmp = compareAb(x, y);
  const winner = cmp > 0 ? 'X' : cmp < 0 ? 'Y' : '';
  const orderText = session.order.map((label, index) => `R${index + 1} ${label}`).join(' → ');
  const originX = `Kandidat ${session.map.X} (${num(session.cand[session.map.X], 4)})`;
  const originY = `Kandidat ${session.map.Y} (${num(session.cand[session.map.Y], 4)})`;
  const winText = winner
    ? `Sens ${winner} unggul — pakai sebagai titik awal, lalu konfirmasi dengan uji ulang.`
    : 'Hasilnya seri persis — pilih yang paling nyaman atau ulangi sesi.';

  const row = (stat) => {
    const isWin = winner === stat.label;
    const chipClass = stat.label === 'X' ? 'x' : 'y';
    return `<tr class="${isWin ? 'winner' : ''}">
      <td>
        <span class="ab-label"><span class="ab-chip ${chipClass}">${stat.label}</span>Sens ${stat.label}${isWin ? '<span class="ab-badge">TERBAIK</span>' : ''}</span>
        <span class="ab-origin">Kandidat ${stat.candKey} · ${num(stat.sens, 4)} @ ${Math.round(stat.dpi)} DPI</span>
      </td>
      <td class="mono">${num(stat.avgScore, 1)}</td>
      <td class="mono">${Math.round(stat.avgAcc * 100)}%</td>
      <td class="mono">${num(stat.range, 1)}<span class="ab-range">poin skor</span></td>
      <td class="mono">${num(stat.cm, 1)}</td>
    </tr>`;
  };
  const applyBtn = (stat) => {
    const isWin = winner === stat.label;
    return `<button class="btn ${isWin ? 'primary' : 'ghost'} small" type="button" data-action="ab-apply" data-ab-label="${stat.label}">Pakai Sens ${stat.label}</button>`;
  };

  els.abResults.innerHTML = `<div class="ab-head">
      <div>
        <span class="section-index">HASIL A/B · ${AB_ROUND_TOTAL} RONDE</span>
        <h3>Sens X vs Sens Y</h3>
      </div>
      <span class="ab-sub">Urutan: ${orderText}</span>
    </div>
    <p class="ab-lead">Sens asli sudah diungkap: <b>Sens X = ${originX}</b> dan <b>Sens Y = ${originY}</b> @ ${Math.round(session.dpi)} DPI. ${winText}</p>
    <div class="table-scroll">
      <table class="ab-table">
        <thead>
          <tr><th>Sens</th><th>Rata-rata skor</th><th>Akurasi</th><th>Konsistensi</th><th>cm/360°</th></tr>
        </thead>
        <tbody>${row(x)}${row(y)}</tbody>
      </table>
    </div>
    <div class="ab-actions">
      ${applyBtn(x)}${applyBtn(y)}
      <button class="btn ghost small" type="button" data-action="ab-repeat">Ulangi sesi A/B</button>
      <button class="btn ghost small" type="button" data-action="ab-close">Tutup</button>
    </div>
    <p class="ab-note">Sampel kecil: 2 ronde × 12 target per sens. Anggap hasil ini petunjuk, bukan vonis — ulangi sesi atau uji ulang sebelum memakainya jadi sens harian.</p>`;
  els.abResults.hidden = false;
  replayClass(els.abResults, 'result-enter');
}

function startAbSession() {
  if (test.running) return;
  const a = roundSens(parseFloat(els.abA.value));
  const b = roundSens(parseFloat(els.abB.value));
  if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0 || b <= 0) {
    toast('Isi kandidat A dan B dengan angka lebih dari 0.');
    (Number.isFinite(a) && a > 0 ? els.abB : els.abA).focus();
    return;
  }
  if (a < 0.001 || a > 10000 || b < 0.001 || b > 10000) {
    toast('Kandidat harus di antara 0,001 dan 10.000.');
    (a < 0.001 || a > 10000 ? els.abA : els.abB).focus();
    return;
  }
  if (a === b) {
    toast('Kandidat A dan B harus berbeda.');
    els.abB.focus();
    return;
  }

  els.abA.value = num(a, 4);
  els.abB.value = num(b, 4);
  clearProActive();
  const game = GAMES[els.testGame.value] ? els.testGame.value : 'valorant';
  const dpi = userTestDpi();
  els.testGame.value = game;
  els.testDpi.value = String(dpi);
  setDot(els.testGameDot, game);

  const map = Math.random() < 0.5 ? { X: 'A', Y: 'B' } : { X: 'B', Y: 'A' };
  abSession = {
    active: true,
    done: false,
    pendingNext: false,
    game,
    dpi,
    cand: { A: a, B: b },
    map,
    order: ['X', 'Y', 'X', 'Y'],
    index: 0,
    rounds: { X: [], Y: [] },
    lastEntry: null,
    newBest: false,
  };
  els.testResults.hidden = true;
  els.abResults.hidden = true;
  els.abResults.innerHTML = '';
  updateModeUi();
  renderSessionPanel();
  startAbRound();
}

function startAbRound() {
  const session = abSession;
  if (!session || !session.active) return;
  const label = session.order[session.index];
  const sens = session.cand[session.map[label]];
  els.testGame.value = session.game;
  els.testDpi.value = String(session.dpi);
  els.testSens.value = num(sens, 4);
  setDot(els.testGameDot, session.game);
  updateTestMeta();
  beginTestRound();
}

function nextAbRound() {
  const session = abSession;
  if (!session || !session.active || test.running || !session.pendingNext) return;
  session.index += 1;
  session.pendingNext = false;
  startAbRound();
}

function handleAbRoundFinished(entry, saved) {
  const session = abSession;
  if (!session || !session.active) return;
  const label = session.order[session.index];
  session.rounds[label].push(entry);
  session.lastEntry = entry;
  session.newBest = session.newBest || saved.isNewBest;

  if (session.index < session.order.length - 1) {
    session.pendingNext = true;
    draw(performance.now());
    updateModeUi();
    renderSessionPanel();
    showOverlay(abRoundOverlay(session, entry), bindAbRoundOverlay);
    return;
  }
  finishAbSession();
}

function finishAbSession() {
  const session = abSession;
  if (!session) return;
  session.active = false;
  session.done = true;
  session.pendingNext = false;
  draw(performance.now());
  showResult(session.lastEntry, session.newBest);
  renderAbResults();
  renderSessionPanel();
  updateModeUi();
  showOverlay(abDoneOverlay(), bindAbDone);
  window.requestAnimationFrame(() => {
    els.abResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function applyAbChoice(label) {
  const session = abSession;
  if (!session || !session.done || !session.cand) return;
  const candKey = session.map[label];
  const sens = session.cand[candKey];
  if (!Number.isFinite(sens)) return;
  applySensAndReturnNormal(
    session.game,
    session.dpi,
    sens,
    `Sens ${label} dipakai: ${num(sens, 4)} @ ${Math.round(session.dpi)} DPI`,
  );
}

function repeatAbSession() {
  if (test.running || !abSession || !abSession.done) return;
  startAbSession();
}

function closeAbSession() {
  if (test.running || !abSession) return;
  resetModeState();
  testMode = 'ab';
  updateTestMeta();
  updateModeUi();
  showIdleForCurrentMode();
}

/* ============================================================
   Mode Cari Sens (wizard 4 uji)
   ============================================================ */

function startWizardSession() {
  if (test.running) return;
  const game = GAMES[els.testGame.value] ? els.testGame.value : 'valorant';
  const dpi = userTestDpi();
  const [low, high] = GAMES[game].cmRange;
  const cm0 = (low + high) / 2;
  const sens0 = roundSens(sensForCm(game, cm0, dpi));
  if (!Number.isFinite(sens0) || sens0 <= 0) {
    toast('Gagal menghitung sens awal. Periksa game dan DPI.');
    return;
  }

  clearProActive();
  els.testGame.value = game;
  els.testDpi.value = String(dpi);
  setDot(els.testGameDot, game);

  wizard = {
    active: true,
    done: false,
    pendingNext: false,
    game,
    dpi,
    entries: [],
    total: WIZARD_ROUND_TOTAL,
    nextSens: sens0,
    nextCm: cm0,
    lastEntry: null,
    rec: null,
    newBest: false,
  };
  els.testResults.hidden = true;
  els.abResults.hidden = true;
  updateModeUi();
  renderSessionPanel();
  startWizardRound();
}

function startWizardRound() {
  const state = wizard;
  if (!state || !state.active) return;
  els.testGame.value = state.game;
  els.testDpi.value = String(state.dpi);
  els.testSens.value = num(state.nextSens, 4);
  setDot(els.testGameDot, state.game);
  updateTestMeta();
  beginTestRound();
}

function nextWizardTarget(state, lastEntry) {
  const coach = computeCoach(lastEntry, state.entries);
  let cm = coach && Number.isFinite(coach.cm) && coach.cm > 0 ? clamp(coach.cm, 8, 90) : state.nextCm;
  if (!Number.isFinite(cm) || cm <= 0) cm = state.nextCm;

  const tested = state.entries.map((item) => item.cm).filter((value) => Number.isFinite(value));
  const near = (value) => tested.some((point) => Math.abs(point - value) < 0.2);

  if (near(cm)) {
    const best = state.entries.reduce((top, item) => (item.score > top.score ? item : top), state.entries[0]);
    const preferSlower = best.acc < 0.72 ? true : best.avg > 1.25 ? false : best.cm < 33;
    const directions = preferSlower ? [1, -1] : [-1, 1];
    outer: for (const step of [0.08, 0.16, 0.24, 0.36]) {
      for (const dir of directions) {
        const candidate = clamp(cm * (1 + dir * step), 8, 90);
        if (!near(candidate)) {
          cm = candidate;
          break outer;
        }
      }
    }
  }

  return { cm, sens: roundSens(sensForCm(state.game, cm, state.dpi)) };
}

function handleWizardRoundFinished(entry, saved) {
  const state = wizard;
  if (!state || !state.active) return;
  state.entries.push(entry);
  state.lastEntry = entry;
  state.newBest = state.newBest || saved.isNewBest;

  if (entry.score >= 100 || state.entries.length >= state.total) {
    finishWizardSession();
    return;
  }

  const next = nextWizardTarget(state, entry);
  state.nextSens = next.sens;
  state.nextCm = next.cm;
  state.pendingNext = true;
  draw(performance.now());
  updateModeUi();
  renderSessionPanel();
  showOverlay(wizardRoundOverlay(state, entry), bindWizardRoundOverlay);
}

function nextWizardRound() {
  const state = wizard;
  if (!state || !state.active || test.running || !state.pendingNext) return;
  state.pendingNext = false;
  startWizardRound();
}

function finishWizardSession() {
  const state = wizard;
  if (!state) return;
  state.rec = computeCoach(state.lastEntry, state.entries);
  state.active = false;
  state.done = true;
  state.pendingNext = false;
  draw(performance.now());
  showResult(state.lastEntry, state.newBest);
  renderSessionPanel();
  updateModeUi();
  if (state.rec) showOverlay(wizardDoneOverlay(state), bindWizardDone);
}

function applyWizardChoice() {
  const state = wizard;
  if (!state || !state.done || !state.rec || !Number.isFinite(state.rec.sens)) return;
  applySensAndReturnNormal(
    state.game,
    state.dpi,
    state.rec.sens,
    `Sens rekomendasi dipakai: ${num(state.rec.sens, 4)} @ ${Math.round(state.dpi)} DPI`,
  );
}

function repeatWizardSession() {
  if (test.running || !wizard || !wizard.done) return;
  startWizardSession();
}

function closeWizardSession() {
  if (test.running || !wizard) return;
  resetModeState();
  testMode = 'wizard';
  updateTestMeta();
  updateModeUi();
  showIdleForCurrentMode();
}

/* ---------- Shareable result links ---------- */

const SHARE_BASE_URL = 'https://renavaaa.github.io/senslab/';
let currentEntry = null;

function shareBaseUrl() {
  if (/^https?:$/.test(location.protocol)) return location.origin + location.pathname;
  return SHARE_BASE_URL;
}

function buildShareUrl(entry) {
  const params = new URLSearchParams();
  params.set('game', entry.game);
  params.set('dpi', String(Math.round(entry.dpi)));
  params.set('sens', num(entry.sens, 4));
  params.set('score', String(entry.score));
  params.set('acc', String(Math.round(entry.acc * 100)));
  params.set('avg', num(entry.avg, 2));
  return `${shareBaseUrl()}?${params.toString()}#uji`;
}

function readSharedResult() {
  const params = new URLSearchParams(location.search);
  if (!params.has('game') || !params.has('score')) return null;

  const game = params.get('game');
  if (!Object.hasOwn(GAMES, game)) return null;

  const dpiRaw = Number(params.get('dpi'));
  const sens = Number(params.get('sens'));
  const score = Number(params.get('score'));
  const accPct = Number(params.get('acc'));
  const avg = Number(params.get('avg'));
  if (!Number.isFinite(dpiRaw) || dpiRaw < 100 || dpiRaw > 32000) return null;
  if (!Number.isFinite(sens) || sens < 0.001 || sens > 10000) return null;
  if (!Number.isFinite(score) || !Number.isFinite(accPct) || !Number.isFinite(avg)) return null;
  if (accPct < 0 || accPct > 100 || avg <= 0 || avg > 60) return null;

  const dpi = Math.round(dpiRaw);
  return {
    game,
    dpi,
    sens,
    cm: cm360For(game, sens, dpi),
    edpi: sens * dpi,
    score: Math.round(clamp(score, 0, 100)),
    avg,
    acc: accPct / 100,
    shared: true,
  };
}

function applySharedResult(shared) {
  els.testGame.value = shared.game;
  els.testDpi.value = String(shared.dpi);
  els.testSens.value = num(shared.sens, 4);
  setDot(els.testGameDot, shared.game);
  updateTestMeta();
  showResult(shared, false, { shared: true });

  // The browser's hash scroll (#uji) and scroll restoration can land after load
  // and override an early scrollIntoView, so scroll again once the page settles.
  const scrollToResult = () => {
    if (els.testResults.hidden) return;
    els.testResults.scrollIntoView({ block: 'start' });
  };
  window.requestAnimationFrame(scrollToResult);
  const settle = () => {
    scrollToResult();
    window.setTimeout(scrollToResult, 150);
    window.setTimeout(scrollToResult, 450);
  };
  if (document.readyState === 'complete') {
    window.setTimeout(settle, 0);
  } else {
    window.addEventListener('load', () => window.setTimeout(settle, 0), { once: true });
  }
}

async function shareCurrentResult() {
  const entry = currentEntry;
  if (!entry) return;

  const url = buildShareUrl(entry);
  const title = 'SensLab — hasil aim test';
  const text = `Skor ${entry.score}/100 di aim test SensLab: ${GAMES[entry.game].name}, sens ${num(entry.sens, 3)} @ ${Math.round(entry.dpi)} DPI. Coba sens ini:`;

  if (isCoarse() && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  await copyText(url, 'Link hasil disalin — tempel buat bagikan');
  els.shareResult.classList.add('copied');
  window.setTimeout(() => els.shareResult.classList.remove('copied'), 1400);
}

/* ---------- Canvas drawing ---------- */

function draw(now) {
  const { w, h, pxPerDeg } = test;
  if (!w || !h) return;

  ctx.clearRect(0, 0, w, h);

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.42, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  bg.addColorStop(0, '#0c1626');
  bg.addColorStop(0.55, '#080d17');
  bg.addColorStop(1, '#05070c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const step = 10;
  const maxYaw = (w / 2) / pxPerDeg + step;
  const maxPitch = (h / 2) / pxPerDeg + step;

  for (let a = Math.ceil((test.camYaw - maxYaw) / step) * step; a <= test.camYaw + maxYaw; a += step) {
    const x = w / 2 + (a - test.camYaw) * pxPerDeg;
    const major = Math.abs(a) < 0.001;
    ctx.strokeStyle = major ? 'rgba(53,224,255,.2)' : 'rgba(96,180,255,.085)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let a = Math.ceil((test.camPitch - maxPitch) / step) * step; a <= test.camPitch + maxPitch; a += step) {
    const y = h / 2 - (a - test.camPitch) * pxPerDeg;
    const major = Math.abs(a) < 0.001;
    ctx.strokeStyle = major ? 'rgba(53,224,255,.2)' : 'rgba(96,180,255,.085)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const horizonY = h / 2 + test.camPitch * pxPerDeg;
  if (horizonY > -90 && horizonY < h + 90) {
    const glow = ctx.createLinearGradient(0, horizonY, 0, horizonY + 110);
    glow.addColorStop(0, 'rgba(53,224,255,.055)');
    glow.addColorStop(1, 'rgba(53,224,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, horizonY, w, 110);
  }

  if (test.target && test.running && !test.paused) drawTarget(now);

  if (test.lastHitAt && test.lastHitPos && now - test.lastHitAt < 360) {
    const p = (now - test.lastHitAt) / 360;
    ctx.strokeStyle = `rgba(182,255,61,${(1 - p) * 0.85})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(test.lastHitPos.x, test.lastHitPos.y, 10 + p * 38, 0, Math.PI * 2);
    ctx.stroke();
  }

  const vignette = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.78);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,.52)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);

  const miss = test.lastMissAt && now - test.lastMissAt < 150;
  drawCrosshair(w / 2, h / 2, miss ? '#ff6b6b' : '#b6ff3d');
}

function drawTarget(now) {
  const t = test.target;
  const x = test.w / 2 + (t.yaw - test.camYaw) * test.pxPerDeg;
  const y = test.h / 2 - (t.pitch - test.camPitch) * test.pxPerDeg;
  const r = t.r * test.pxPerDeg * (1 + 0.03 * Math.sin(now / 240 + t.seed));

  ctx.save();

  const glow = ctx.createRadialGradient(x, y, Math.max(1, r * 0.1), x, y, r * 2.1);
  glow.addColorStop(0, 'rgba(255,92,138,.22)');
  glow.addColorStop(1, 'rgba(255,92,138,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,92,138,.12)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#ff5c8a';
  ctx.shadowColor = 'rgba(255,92,138,.9)';
  ctx.shadowBlur = 14;
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.beginPath();
  ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,.32)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x, y, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();

  const a = r + 5;
  const b = r + 10;
  ctx.strokeStyle = 'rgba(255,255,255,.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - a); ctx.lineTo(x, y - b);
  ctx.moveTo(x, y + a); ctx.lineTo(x, y + b);
  ctx.moveTo(x - a, y); ctx.lineTo(x - b, y);
  ctx.moveTo(x + a, y); ctx.lineTo(x + b, y);
  ctx.stroke();

  ctx.restore();
}

function drawCrosshair(x, y, color) {
  const gap = 6;
  const len = 9;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(x - gap - len, y); ctx.lineTo(x - gap, y);
  ctx.moveTo(x + gap, y); ctx.lineTo(x + gap + len, y);
  ctx.moveTo(x, y - gap - len); ctx.lineTo(x, y - gap);
  ctx.moveTo(x, y + gap); ctx.lineTo(x, y + gap + len);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* ---------- Overlay ---------- */

function showOverlay(html, bind) {
  els.overlay.innerHTML = html;
  els.overlay.classList.remove('hidden');
  if (typeof bind === 'function') bind();
}

function hideOverlay() {
  els.overlay.classList.add('hidden');
}

function idleOverlay() {
  if (isCoarse()) {
    return `<div class="overlay-card">
      <div class="overlay-kicker">BUTUH MOUSE</div>
      <h3>Uji aim butuh mouse fisik.</h3>
      <p>Aim test memakai gerakan mouse mentah, jadi hasilnya tidak valid di layar sentuh. Kamu tetap bisa memakai konverter sens di perangkat ini.</p>
      <a class="btn primary" href="#konverter">Buka konverter</a>
    </div>`;
  }
  const startLabel = startButtonLabel();
  if (testMode === 'blind') {
    return `<div class="overlay-card">
      <div class="overlay-kicker"><span class="live-dot"></span> MODE BUTA</div>
      <h3>Uji tanpa lihat angkanya.</h3>
      <p>Sens, cm/360°, dan eDPI disembunyikan selama 12 target. Setelah selesai, semua angka muncul lagi di kartu hasil.</p>
      <div class="overlay-facts"><span>12 target</span><span>Angka disamarkan</span><span>FOV 90°</span></div>
      <button class="btn primary" id="ovStart" type="button">${startLabel}</button>
      <p class="overlay-hint">Tekan <kbd>Esc</kbd> untuk jeda</p>
    </div>`;
  }
  if (testMode === 'ab') {
    return `<div class="overlay-card">
      <div class="overlay-kicker"><span class="live-dot"></span> SESI A/B</div>
      <h3>Dua sens, empat ronde.</h3>
      <p>Kandidat A dan B diacak menjadi Sens X dan Y. Tiap sens diuji 2 ronde; angka aslinya baru diungkap di akhir.</p>
      <div class="overlay-facts"><span>4 ronde</span><span>12 target/ronde</span><span>X ↔ Y acak</span></div>
      <button class="btn primary" id="ovStart" type="button">${startLabel}</button>
      <p class="overlay-hint">Tekan <kbd>Esc</kbd> untuk jeda</p>
    </div>`;
  }
  if (testMode === 'wizard') {
    return `<div class="overlay-card">
      <div class="overlay-kicker"><span class="live-dot"></span> CARI SENS</div>
      <h3>Empat uji, satu rekomendasi.</h3>
      <p>Mulai dari titik tengah rentang aman game, lalu 3 uji berikutnya mengikuti saran advisor. Angka sens baru dibuka di akhir.</p>
      <div class="overlay-facts"><span>4 uji</span><span>12 target/uji</span><span>Saran otomatis</span></div>
      <button class="btn primary" id="ovStart" type="button">${startLabel}</button>
      <p class="overlay-hint">Tekan <kbd>Esc</kbd> untuk jeda</p>
    </div>`;
  }
  return `<div class="overlay-card">
    <div class="overlay-kicker"><span class="live-dot"></span> AIM TEST</div>
    <h3>Siap cari sens yang pas?</h3>
    <p>Klik 12 target secepat dan seakurat mungkin. Sens dari pengaturan di panel dipakai apa adanya.</p>
    <div class="overlay-facts"><span>12 target</span><span>FOV 90°</span><span>Raw input</span></div>
    <button class="btn primary" id="ovStart" type="button">${startLabel}</button>
    <p class="overlay-hint">Tekan <kbd>Esc</kbd> untuk jeda</p>
  </div>`;
}

function pausedOverlay() {
  const cancel = hasActiveSession()
    ? '<button class="btn ghost" id="ovCancelSession" type="button">Batalkan sesi</button>'
    : '';
  return `<div class="overlay-card">
    <div class="overlay-kicker">JEDA</div>
    <h3>Timer berhenti.</h3>
    <p>Klik lanjutkan untuk meneruskan target berikutnya. Jika kursor belum terkunci, klik sekali lagi setelah jeda singkat.</p>
    <div class="overlay-actions">
      <button class="btn primary" id="ovResume" type="button">Lanjutkan</button>
      <button class="btn ghost" id="ovRestart" type="button">Ulangi</button>
      ${cancel}
    </div>
  </div>`;
}

function lockFailOverlay() {
  const cancel = hasActiveSession()
    ? '<button class="btn ghost" id="ovCancelSession" type="button">Batalkan sesi</button>'
    : '<button class="btn ghost" id="ovCancel" type="button">Batal</button>';
  return `<div class="overlay-card">
    <div class="overlay-kicker">POINTER LOCK</div>
    <h3>Browser menahan kursor.</h3>
    <p>Klik "Coba lagi" dan izinkan kontrol kursor. Jika tetap gagal, coba Chrome, Edge, atau Firefox terbaru.</p>
    <div class="overlay-actions">
      <button class="btn primary" id="ovResume" type="button">Coba lagi</button>
      ${cancel}
    </div>
  </div>`;
}

function finishedOverlay(entry) {
  const short = entry.score >= 85
    ? 'Sens ini benar-benar pas.'
    : entry.score >= 70
      ? 'Solid — kandidat sens harian.'
      : entry.score >= 55
        ? 'Lumayan, masih bisa dioprek.'
        : 'Belum nyaman. Coba nilai lain.';
  return `<div class="overlay-card">
    <div class="overlay-kicker">SELESAI · ${Math.round(entry.acc * 100)}% AKURASI</div>
    <div class="overlay-score">${entry.score}<span>/100</span></div>
    <p>${short}</p>
    <div class="overlay-actions">
      <button class="btn primary" id="ovDetail" type="button">Lihat rincian</button>
      <button class="btn ghost" id="ovAgain" type="button">Ulangi</button>
    </div>
  </div>`;
}

function abRoundOverlay(session, entry) {
  const roundNo = session.index + 1;
  const label = session.order[session.index];
  return `<div class="overlay-card">
    <div class="overlay-kicker">RONDE ${roundNo}/${AB_ROUND_TOTAL} · SENS ${label} SELESAI</div>
    <div class="overlay-score">${entry.score}<span>/100</span></div>
    <p>${Math.round(entry.acc * 100)}% akurasi. Sens asli tetap disembunyikan sampai sesi selesai.</p>
    <div class="overlay-actions">
      <button class="btn primary" id="ovNext" type="button">Lanjut ke ronde ${roundNo + 1}/${AB_ROUND_TOTAL}</button>
      <button class="btn ghost" id="ovCancelSession" type="button">Batalkan sesi</button>
    </div>
  </div>`;
}

function abDoneOverlay() {
  return `<div class="overlay-card">
    <div class="overlay-kicker">SESI SELESAI</div>
    <h3>${AB_ROUND_TOTAL} ronde selesai.</h3>
    <p>Perbandingan Sens X dan Y sudah terbuka di bawah arena. Sens asli kini bisa kamu lihat.</p>
    <div class="overlay-actions">
      <button class="btn primary" id="ovDetail" type="button">Lihat perbandingan</button>
    </div>
  </div>`;
}

function wizardRoundOverlay(state, entry) {
  const done = state.entries.length;
  const total = state.total;
  return `<div class="overlay-card">
    <div class="overlay-kicker">CARI SENS · UJI ${done}/${total} SELESAI</div>
    <div class="overlay-score">${entry.score}<span>/100</span></div>
    <p>${Math.round(entry.acc * 100)}% akurasi. Lanjut ke uji berikutnya — angka sens tetap disembunyikan.</p>
    <div class="overlay-actions">
      <button class="btn primary" id="ovNext" type="button">Lanjut ke uji ${done + 1}/${total}</button>
      <button class="btn ghost" id="ovCancelSession" type="button">Batalkan sesi</button>
    </div>
  </div>`;
}

function wizardDoneOverlay(state) {
  const perfect = !!(state.rec && state.rec.mode === 'perfect');
  return `<div class="overlay-card">
    <div class="overlay-kicker">SESI SELESAI · ${state.entries.length} UJI</div>
    <h3>${perfect ? 'Skor sempurna ditemukan.' : 'Rekomendasi sudah siap.'}</h3>
    <p>${perfect
    ? 'Sens dengan skor 100/100 ada di panel pengaturan. Pakai, atau ulangi sesi kalau mau memastikan.'
    : 'Sens rekomendasi dan alasannya ada di panel pengaturan. Rincian hasil dan advisor ada di bawah arena.'}</p>
    <div class="overlay-actions">
      <button class="btn primary" id="ovRec" type="button">Lihat rekomendasi</button>
      <button class="btn ghost" id="ovDetail" type="button">Lihat rincian</button>
    </div>
  </div>`;
}

function bindIdle() {
  const start = document.getElementById('ovStart');
  if (start) start.addEventListener('click', startTest);
}

function bindCancel(event) {
  const cancel = document.getElementById(event === 'lock' ? 'ovCancel' : 'ovCancelSession')
    || document.getElementById(event === 'lock' ? 'ovCancelSession' : 'ovCancel');
  if (!cancel) return;
  cancel.addEventListener('click', () => {
    if (hasActiveSession()) cancelSession();
    else stopTestToIdle();
  });
}

function bindPaused() {
  const resume = document.getElementById('ovResume');
  if (resume) resume.addEventListener('click', resumeTest);
  const restart = document.getElementById('ovRestart');
  if (restart) restart.addEventListener('click', startTest);
  bindCancel('session');
}

function bindLockFail() {
  const resume = document.getElementById('ovResume');
  if (resume) resume.addEventListener('click', resumeTest);
  bindCancel('lock');
}

function bindFinished() {
  const detail = document.getElementById('ovDetail');
  if (detail) detail.addEventListener('click', () => {
    els.testResults.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  const again = document.getElementById('ovAgain');
  if (again) again.addEventListener('click', startTest);
}

function bindAbRoundOverlay() {
  const next = document.getElementById('ovNext');
  if (next) next.addEventListener('click', nextAbRound);
  const cancel = document.getElementById('ovCancelSession');
  if (cancel) cancel.addEventListener('click', cancelSession);
}

function bindAbDone() {
  const detail = document.getElementById('ovDetail');
  if (detail) detail.addEventListener('click', () => {
    els.abResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function bindWizardRoundOverlay() {
  const next = document.getElementById('ovNext');
  if (next) next.addEventListener('click', nextWizardRound);
  const cancel = document.getElementById('ovCancelSession');
  if (cancel) cancel.addEventListener('click', cancelSession);
}

function bindWizardDone() {
  const rec = document.getElementById('ovRec');
  if (rec) rec.addEventListener('click', () => {
    els.tester.closest('.section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  const detail = document.getElementById('ovDetail');
  if (detail) detail.addEventListener('click', () => {
    els.testResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function stopTestToIdle() {
  test.running = false;
  test.paused = false;
  test.finished = false;
  test.target = null;
  window.cancelAnimationFrame(test.raf);
  test.raf = 0;
  if (document.pointerLockElement === els.arena) document.exitPointerLock();
  updateHud();
  syncBlindMask();
  updateModeUi();
  draw(performance.now());
  showOverlay(idleOverlay(), bindIdle);
}

/* ---------- Test flow ---------- */

function startTest() {
  if (isCoarse()) {
    toast('Aim test butuh mouse. Buka di desktop untuk mencoba.');
    return;
  }
  if (typeof els.arena.requestPointerLock !== 'function') {
    toast('Browser ini tidak mendukung pointer lock. Coba Chrome, Edge, atau Firefox.');
    return;
  }

  if (testMode === 'ab') {
    if (abSession && abSession.active) {
      if (test.running) {
        // "Ulangi" saat jeda: mulai ulang ronde yang sama tanpa mencatat hasil.
        abortRunningTest();
        startAbRound();
      } else if (abSession.pendingNext) {
        nextAbRound();
      }
      return;
    }
    if (abSession && abSession.done) return;
    startAbSession();
    return;
  }

  if (testMode === 'wizard') {
    if (wizard && wizard.active) {
      if (test.running) {
        abortRunningTest();
        startWizardRound();
      } else if (wizard.pendingNext) {
        nextWizardRound();
      }
      return;
    }
    if (wizard && wizard.done) return;
    startWizardSession();
    return;
  }

  beginTestRound();
  syncBlindMask();
}

function beginTestRound() {
  readTestInputs();

  test.running = true;
  test.paused = false;
  test.finished = false;
  test.locked = false;
  test.done = 0;
  test.shots = 0;
  test.hits = 0;
  test.timeSum = 0;
  test.target = null;
  test.nextSpawnAt = 0;
  test.camYaw = 0;
  test.camPitch = 0;
  test.startTs = performance.now();
  test.pausedTotal = 0;
  test.pausedAt = 0;
  test.lastHitAt = 0;
  test.lastHitPos = null;
  test.lastMissAt = 0;

  els.testResults.hidden = true;
  els.sharedBanner.hidden = true;
  els.hudTime.textContent = '0.0s';
  updateHud();
  syncBlindMask();
  updateModeUi();
  renderSessionPanel();
  hideOverlay();
  canvasLock();
  spawnTarget();
  window.cancelAnimationFrame(test.raf);
  test.raf = 0;
  loop();
  ensureLock();
}

function canvasLock() {
  try {
    const result = els.arena.requestPointerLock({ unadjustedMovement: true });
    if (result && typeof result.catch === 'function') {
      result.catch(() => requestPlainLock());
    }
  } catch (err) {
    requestPlainLock();
  }
}

function requestPlainLock() {
  try {
    const result = els.arena.requestPointerLock();
    if (result && typeof result.catch === 'function') result.catch(() => {});
  } catch (err) { /* ignore */ }
}

function ensureLock() {
  window.setTimeout(() => {
    if (test.running && !test.paused && document.pointerLockElement !== els.arena) {
      test.paused = true;
      test.pausedAt = performance.now();
      window.cancelAnimationFrame(test.raf);
      test.raf = 0;
      showOverlay(lockFailOverlay(), bindLockFail);
    }
  }, 900);
}

function pauseTest() {
  if (!test.running || test.paused) return;
  test.paused = true;
  test.pausedAt = performance.now();
  window.cancelAnimationFrame(test.raf);
  test.raf = 0;
  showOverlay(pausedOverlay(), bindPaused);
  updateHud();
}

function resumeTest() {
  if (!test.running) {
    startTest();
    return;
  }
  test.paused = false;
  const delta = test.pausedAt ? performance.now() - test.pausedAt : 0;
  test.pausedTotal += delta;
  if (test.target) test.targetStart += delta;
  test.pausedAt = 0;
  hideOverlay();
  canvasLock();
  if (!test.raf) loop();
  ensureLock();
}

function loop() {
  if (!test.running) {
    test.raf = 0;
    return;
  }
  if (test.paused) {
    test.raf = 0;
    return;
  }
  const now = performance.now();
  if (!test.target && test.nextSpawnAt && now >= test.nextSpawnAt) {
    test.nextSpawnAt = 0;
    spawnTarget();
  }
  draw(now);
  els.hudTime.textContent = `${Math.max(0, (now - test.startTs - test.pausedTotal) / 1000).toFixed(1)}s`;
  test.raf = window.requestAnimationFrame(loop);
}

/* ---------- Test history ---------- */

function loadHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw.filter((item) => item && typeof item.score === 'number' && GAMES[item.game]);
  } catch (err) {
    return [];
  }
}

function saveHistory(entry) {
  const history = loadHistory();
  const previousBest = history.reduce((max, item) => Math.max(max, item.score || 0), 0);
  history.push(entry);
  const isNewBest = previousBest > 0 && entry.score > previousBest;
  history.sort((a, b) => b.score - a.score || b.ts - a.ts);
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(history.slice(0, 30)));
  } catch (err) { /* storage bisa penuh / diblokir */ }
  renderHistory();
  return { isNewBest, previousBest };
}

function renderHistory() {
  const history = loadHistory()
    .sort((a, b) => b.score - a.score || b.ts - a.ts)
    .slice(0, 8);

  if (!history.length) {
    els.historyBody.innerHTML = '<tr><td colspan="7" class="empty">Belum ada hasil. Uji sens pertamamu di atas.</td></tr>';
    return;
  }

  els.historyBody.innerHTML = history.map((entry, index) => `
    <tr class="${index === 0 ? 'best' : ''}">
      <td>${index === 0 ? '<span class="best-tag">BEST</span>' : index + 1}</td>
      <td>${GAMES[entry.game].name}</td>
      <td class="mono">${num(entry.sens, 3)} <span class="dim">@ ${Math.round(entry.dpi)}</span></td>
      <td class="mono">${num(entry.cm, 1)}</td>
      <td class="mono">${Math.round(entry.acc * 100)}%</td>
      <td class="mono">${num(entry.avg, 2)}s</td>
      <td class="mono strong">${entry.score}</td>
    </tr>`).join('');
}

/* ============================================================
   AI Sens Advisor
   ============================================================ */

let coachState = null;

function sensForCm(gameId, cm, dpi) {
  const game = GAMES[gameId];
  if (!game || !Number.isFinite(cm) || cm <= 0 || !Number.isFinite(dpi) || dpi <= 0) return NaN;
  return 360 / (game.yaw * (cm / 2.54 * dpi));
}

function roundSens(value) {
  if (!Number.isFinite(value)) return NaN;
  if (value >= 10) return Number(value.toFixed(2));
  if (value >= 1) return Number(value.toFixed(3));
  return Number(value.toFixed(4));
}

function solve3x3(matrix, vector) {
  const m = matrix.map((row, i) => [...row, vector[i]]);
  for (let col = 0; col < 3; col += 1) {
    let pivot = col;
    for (let row = col + 1; row < 3; row += 1) {
      if (Math.abs(m[row][col]) > Math.abs(m[pivot][col])) pivot = row;
    }
    if (Math.abs(m[pivot][col]) < 1e-9) return null;
    [m[col], m[pivot]] = [m[pivot], m[col]];
    const divisor = m[col][col];
    for (let k = col; k < 4; k += 1) m[col][k] /= divisor;
    for (let row = 0; row < 3; row += 1) {
      if (row === col) continue;
      const factor = m[row][col];
      if (!factor) continue;
      for (let k = col; k < 4; k += 1) m[row][k] -= factor * m[col][k];
    }
  }
  return [m[0][3], m[1][3], m[2][3]];
}

function fitQuadratic(points) {
  const n = points.length;
  if (n < 3) return null;
  let sx = 0;
  let sx2 = 0;
  let sx3 = 0;
  let sx4 = 0;
  let sy = 0;
  let sxy = 0;
  let sx2y = 0;
  points.forEach(({ x, y }) => {
    sx += x;
    sx2 += x * x;
    sx3 += x * x * x;
    sx4 += x * x * x * x;
    sy += y;
    sxy += x * y;
    sx2y += x * x * y;
  });
  const solved = solve3x3(
    [[sx4, sx3, sx2], [sx3, sx2, sx], [sx2, sx, n]],
    [sx2y, sxy, sy],
  );
  if (!solved) return null;
  const [a, b, c] = solved;
  const mean = sy / n;
  let ssTot = 0;
  let ssRes = 0;
  points.forEach(({ x, y }) => {
    const predicted = a * x * x + b * x + c;
    ssTot += (y - mean) ** 2;
    ssRes += (y - predicted) ** 2;
  });
  const r2 = ssTot > 1e-9 ? 1 - ssRes / ssTot : 1;
  return { a, b, c, r2 };
}

function fitLinear(points) {
  const n = points.length;
  if (n < 2) return null;
  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let sxy = 0;
  points.forEach(({ x, y }) => {
    sx += x;
    sy += y;
    sxx += x * x;
    sxy += x * y;
  });
  const denom = n * sxx - sx * sx;
  if (Math.abs(denom) < 1e-12) return null;
  const m = (n * sxy - sx * sy) / denom;
  const b = (sy - m * sx) / n;
  const mean = sy / n;
  let ssTot = 0;
  let ssRes = 0;
  points.forEach(({ x, y }) => {
    ssTot += (y - mean) ** 2;
    ssRes += (y - (m * x + b)) ** 2;
  });
  return { m, b, r2: ssTot > 1e-9 ? 1 - ssRes / ssTot : 1 };
}

// Model avg (waktu rata-rata per target) terhadap ln(cm).
// Kuadratik dipakai hanya jika >= 4 titik, cekung ke atas (a > 0), dan minimumnya di dalam rentang uji.
function fitAvgModel(recent) {
  const points = recent
    .filter((item) => Number.isFinite(item.cm) && item.cm > 0 && Number.isFinite(item.avg) && item.avg > 0)
    .map((item) => ({ x: Math.log(item.cm), y: item.avg }));
  if (points.length < 3) return null;
  const xs = points.map((point) => point.x);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  if (maxX - minX < 1e-6) return null;
  const quad = points.length >= 4 ? fitQuadratic(points) : null;
  if (quad && quad.a > 1e-9) {
    const optX = -quad.b / (2 * quad.a);
    if (optX > minX && optX < maxX) {
      return {
        kind: 'quad',
        a: quad.a,
        b: quad.b,
        c: quad.c,
        r2: quad.r2,
        minX,
        maxX,
        optCm: Math.exp(optX),
        evalAt: (cm) => {
          const x = Math.log(cm);
          return quad.a * x * x + quad.b * x + quad.c;
        },
      };
    }
  }
  const linear = fitLinear(points);
  if (!linear) return null;
  return {
    kind: 'linear',
    m: linear.m,
    b: linear.b,
    r2: linear.r2,
    minX,
    maxX,
    optCm: null,
    evalAt: (cm) => linear.m * Math.log(cm) + linear.b,
  };
}

function computeCoach(entry, pool) {
  let history = Array.isArray(pool) ? pool.slice() : loadHistory();
  if (!history.some((item) => item.ts === entry.ts)) history = history.concat(entry);

  const usable = history
    .filter((item) => GAMES[item.game] && Number.isFinite(item.cm) && item.cm > 0 && Number.isFinite(item.score))
    .sort((a, b) => b.ts - a.ts);
  const buckets = new Map();
  usable.forEach((item) => {
    const key = item.cm.toFixed(1);
    const previous = buckets.get(key);
    if (!previous || item.score > previous.score) buckets.set(key, item);
  });
  const recent = [...buckets.values()]
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 5)
    .reverse();

  if (!recent.length) return null;

  const n = recent.length;
  const best = recent.reduce((top, item) => (item.score > top.score ? item : top), recent[0]);
  const cms = recent.map((item) => item.cm);
  const minCm = Math.min(...cms);
  const maxCm = Math.max(...cms);
  const game = GAMES[entry.game] ? entry.game : best.game;
  const dpi = entry.dpi || best.dpi;
  const base = { game, dpi, n, recent, best, minCm, maxCm };
  const bestSensForGame = roundSens(sensForCm(game, best.cm, dpi));

  if (best.score >= 100) {
    return {
      ...base,
      mode: 'perfect',
      sens: bestSensForGame,
      cm: best.cm,
      predicted: null,
      predictedAvg: null,
      avgModel: null,
      confidence: 'tinggi',
      why: `Skor 100 di ${num(bestSensForGame, 3)} (${num(best.cm, 1)} cm/360°). Sens ini sudah ada di puncak uji — pertahankan dan latih konsistensi.`,
    };
  }

  if (n < 3) {
    const factor = best.acc < 0.72 ? 1.08 : best.avg > 1.25 ? 0.92 : (best.cm < 33 ? 1.08 : 0.92);
    const recCm = clamp(best.cm * factor, 10, 85);
    const recSens = roundSens(sensForCm(game, recCm, dpi));
    const direction = recCm > best.cm ? 'lebih lambat' : 'lebih cepat';
    return {
      ...base,
      mode: 'need-data',
      sens: recSens,
      cm: recCm,
      predicted: null,
      predictedAvg: null,
      avgModel: null,
      confidence: 'rendah',
      why: `Baru ${n} titik sens — AI butuh minimal 3, ideal 5 titik dengan sens berbeda. Sebagai langkah awal, coba sens ${direction} (${num(recCm, 1)} cm/360°) untuk mulai membaca kurva.`,
    };
  }

  const points = recent.map((item) => ({ x: Math.log(item.cm), y: item.score, cm: item.cm }));
  const fit = fitQuadratic(points);
  const avgModel = fitAvgModel(recent);
  const xs = points.map((point) => point.x);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const uniqueX = new Set(points.map((point) => point.x.toFixed(4))).size;

  if (uniqueX < 2) {
    return {
      ...base,
      mode: 'need-data',
      sens: bestSensForGame,
      cm: best.cm,
      predicted: null,
      predictedAvg: null,
      avgModel: null,
      confidence: 'rendah',
      why: 'Semua uji memakai sens yang sama, jadi belum ada kurva yang bisa dibaca. Uji sens lain sekitar 10% lebih cepat dan 10% lebih lambat dari angka ini.',
    };
  }

  let recCm = null;
  let predicted = null;
  let approach = 'refine';

  if (uniqueX >= 3 && fit && fit.a < -1e-9) {
    const peakX = -fit.b / (2 * fit.a);
    const peakScore = fit.a * peakX * peakX + fit.b * peakX + fit.c;
    const inside = peakX > minX + 1e-6 && peakX < maxX - 1e-6;
    if (inside && peakScore >= best.score - 1) {
      recCm = Math.exp(peakX);
      predicted = clamp(peakScore, best.score, 99);
      approach = 'fit';
    }
  }

  const faster = recent.filter((item) => item.cm < best.cm - 0.05).sort((a, b) => b.cm - a.cm);
  const slower = recent.filter((item) => item.cm > best.cm + 0.05).sort((a, b) => a.cm - b.cm);

  if (recCm == null) {
    if (!faster.length && !slower.length) {
      recCm = best.cm * (best.cm < 34 ? 1.1 : 0.9);
      approach = 'step';
    } else if (!faster.length) {
      recCm = best.cm * 0.9;
      approach = 'step';
    } else if (!slower.length) {
      recCm = best.cm * 1.1;
      approach = 'step';
    } else {
      const neighbor = faster[0].score >= slower[0].score ? faster[0] : slower[0];
      recCm = (best.cm + neighbor.cm) / 2;
      approach = 'refine';
    }
  }

  // Kurva avg ikut dipertimbangkan: kalau rekomendasi skor membuat target lebih lambat
  // (> 3%) padahal tambahan skornya tipis (< 3 poin), ikuti titik tercepat kurva avg
  // bila titik itu memang lebih cepat dari sens terbaik; kalau tidak, pertahankan sens terbaik.
  let avgAdjusted = false;
  let avgHold = false;
  if (avgModel && avgModel.kind === 'quad' && Number.isFinite(best.avg) && best.avg > 0) {
    const predAtRec = clamp(avgModel.evalAt(recCm), 0.15, 8);
    const scoreGain = predicted != null ? predicted - best.score : 0;
    const optCm = clamp(avgModel.optCm, 8, 90);
    const predAtOpt = clamp(avgModel.evalAt(optCm), 0.15, 8);
    if (predAtRec > best.avg * 1.03 && (predicted == null || scoreGain < 3)) {
      if (predAtOpt < best.avg * 0.99 && Math.abs(optCm - recCm) > 0.05) {
        recCm = optCm;
        approach = 'avg';
        predicted = null;
        avgAdjusted = true;
      } else if (Math.abs(best.cm - recCm) > 0.05) {
        recCm = best.cm;
        approach = 'hold';
        predicted = null;
        avgHold = true;
      }
    }
  }

  recCm = clamp(recCm, 8, 90);
  let predictedAvg = avgModel ? clamp(avgModel.evalAt(recCm), 0.15, 8) : null;
  if (predictedAvg != null && Number.isFinite(best.avg) && best.avg > 0 && Math.abs(recCm - best.cm) < 0.05) {
    predictedAvg = best.avg;
  }
  const recSens = roundSens(sensForCm(game, recCm, dpi));
  const deltaPct = (recCm / best.cm - 1) * 100;
  const direction = recCm < best.cm - 0.05 ? 'lebih cepat' : recCm > best.cm + 0.05 ? 'lebih lambat' : 'hampir sama';

  let confidence = 'rendah';
  const withinRange = recCm >= minCm - 1e-6 && recCm <= maxCm + 1e-6;
  if (n >= 5 && fit && fit.r2 >= 0.55 && withinRange && (approach === 'fit' || approach === 'refine')) confidence = 'tinggi';
  else if (approach === 'fit' || n >= 4) confidence = 'sedang';

  let why = `Dari ${n} titik sens (${num(minCm, 1)}–${num(maxCm, 1)} cm/360°), skor terbaik ${best.score} ada di ${num(bestSensForGame, 3)} (${num(best.cm, 1)} cm). `;
  if (approach === 'fit') {
    why += `Kurva performa memuncak di sekitar ${num(recCm, 1)} cm — ${Math.abs(deltaPct) < 1 ? 'praktis sama dengan' : `${num(Math.abs(deltaPct), 0)}% ${direction} dari`} sens terbaikmu.`;
  } else if (approach === 'step') {
    why += `Puncaknya belum terlihat di rentang yang diuji, jadi AI menyarankan satu langkah ${direction} (${num(Math.abs(deltaPct), 0)}%) untuk uji berikutnya.`;
  } else if (approach === 'avg') {
    why += 'Kurva waktu rata-rata paling cepat di sekitar titik ini; karena selisih skor di puncak lain tipis, AI mengikuti kurva waktu rata-rata agar target lebih cepat ditembak.';
  } else if (approach === 'hold') {
    why += 'Kenaikan skor di titik lain tipis dan justru memperlambat waktu rata-rata, jadi AI mempertahankan sens terbaikmu.';
  } else {
    why += 'Skor di kedua sisi titik terbaik lebih rendah, jadi rekomendasi di antara titik terbaik dan tetangga terbaiknya untuk mempersempit puncak.';
  }

  if (best.acc < 0.7) {
    why += ` Akurasi ${Math.round(best.acc * 100)}% di sens terbaik — kalau masih meleset, turunkan sedikit.`;
  } else if (best.avg > 1.3) {
    why += ` Waktu rata-rata ${num(best.avg, 2)}s per target masih tinggi; sens sedikit lebih cepat bisa membantu.`;
  }

  if (predictedAvg != null && Number.isFinite(best.avg) && best.avg > 0) {
    const diffPct = Math.abs(predictedAvg - best.avg) / best.avg * 100;
    const avgDir = predictedAvg < best.avg - 0.01 ? 'lebih cepat' : predictedAvg > best.avg + 0.01 ? 'lebih lambat' : 'praktis sama';
    why += ` Perkiraan waktu rata-rata di sens ini ~${num(predictedAvg, 2)}s per target (sekarang ${num(best.avg, 2)}s, ${avgDir}${avgDir === 'praktis sama' ? '' : ` ${num(diffPct, 0)}%`}).`;
  }

  return {
    ...base,
    mode: 'recommend',
    sens: recSens,
    cm: recCm,
    predicted,
    predictedAvg,
    avgModel,
    avgAdjusted,
    avgHold,
    confidence,
    why,
    approach,
    fit,
    deltaPct,
  };
}

function coachProgressHtml(n) {
  const dots = Array.from({ length: 5 }, (_, index) => `<span class="${index < n ? 'on' : ''}"></span>`).join('');
  return `<div class="coach-progress">
    <div class="progress-dots">${dots}</div>
    <strong>${n} / 5 titik</strong>
    <p>Setiap sens berbeda menambah satu titik. AI butuh minimal 3 titik (ideal 5).</p>
  </div>`;
}

function coachPerfectHtml() {
  return `<div class="coach-perfect">
    <div class="perfect-ring">100</div>
    <strong>Skor sempurna</strong>
    <p>Tidak ada rekomendasi perubahan. Sens ini sudah pas untuk uji ini.</p>
  </div>`;
}

function buildCoachChart(coach) {
  const { recent, best, predicted, avgModel } = coach;
  const recCm = coach.cm;
  const W = 340;
  const H = 172;
  const pad = { l: 32, r: avgModel ? 28 : 14, t: 14, b: 28 };
  const cms = recent.map((item) => item.cm);
  const minTestCm = Math.min(...cms);
  const maxTestCm = Math.max(...cms);

  let xLo = Math.log(Math.min(minTestCm, recCm));
  let xHi = Math.log(Math.max(maxTestCm, recCm));
  const xSpan = Math.max(0.04, xHi - xLo);
  xLo -= xSpan * 0.08;
  xHi += xSpan * 0.08;

  const scores = recent.map((item) => item.score).concat(predicted != null ? [predicted] : []);
  let yLo = Math.max(0, Math.min(...scores) - 8);
  let yHi = Math.min(100, Math.max(...scores) + 8);
  if (yHi - yLo < 20) {
    yLo = Math.max(0, yLo - 5);
    yHi = Math.min(100, yHi + 5);
  }
  if (yHi - yLo < 20) yHi = Math.min(100, yLo + 20);

  const sx = (cm) => pad.l + ((Math.log(cm) - xLo) / (xHi - xLo)) * (W - pad.l - pad.r);
  const sy = (score) => pad.t + (1 - (score - yLo) / (yHi - yLo)) * (H - pad.t - pad.b);
  const clampY = (score) => Math.min(yHi, Math.max(yLo, score));

  const fit = coach.approach === 'fit' ? coach.fit : null;
  let curve = '';
  let area = '';
  if (fit && fit.a < 0) {
    const curvePoints = [];
    for (let i = 0; i <= 60; i += 1) {
      const x = xLo + (xHi - xLo) * (i / 60);
      const y = clampY(fit.a * x * x + fit.b * x + fit.c);
      curvePoints.push(`${sx(Math.exp(x)).toFixed(1)},${sy(y).toFixed(1)}`);
    }
    curve = `<path class="chart-line" pathLength="1" d="M${curvePoints.join(' L')}" fill="none" stroke="rgba(53,224,255,.55)" stroke-width="2"/>`;
    area = `<path class="chart-area" d="M${curvePoints.join(' L')} L${sx(Math.exp(xHi)).toFixed(1)},${(H - pad.b).toFixed(1)} L${sx(Math.exp(xLo)).toFixed(1)},${(H - pad.b).toFixed(1)} Z" fill="url(#coachArea)"/>`;
  }

  const dots = recent.map((item) => {
    const cx = sx(item.cm).toFixed(1);
    const cy = sy(item.score).toFixed(1);
    const label = `${num(item.sens, 3)} · skor ${item.score}`;
    if (item.ts === best.ts) {
      return `<g><title>${label}</title><circle cx="${cx}" cy="${cy}" r="8" fill="rgba(182,255,61,.14)"/><circle cx="${cx}" cy="${cy}" r="4.5" fill="#b6ff3d" stroke="#0a0f18" stroke-width="1.5"/></g>`;
    }
    return `<circle cx="${cx}" cy="${cy}" r="3.2" fill="#8fa8c8" stroke="#0a0f18" stroke-width="1.2"><title>${label}</title></circle>`;
  }).join('');

  const grid = [yLo, (yLo + yHi) / 2, yHi].map((value) => {
    const y = sy(value).toFixed(1);
    return `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y}" y2="${y}" stroke="rgba(255,255,255,.06)"/>
      <text x="${pad.l - 6}" y="${(Number(y) + 3).toFixed(1)}" text-anchor="end" fill="#5f6b80" font-size="8" font-family="monospace">${Math.round(value)}</text>`;
  }).join('');

  let avgLayer = '';
  if (avgModel) {
    const avgVals = recent
      .map((item) => item.avg)
      .filter((value) => Number.isFinite(value) && value > 0);
    if (coach.predictedAvg != null) avgVals.push(coach.predictedAvg);
    if (avgVals.length) {
      let aLo = Math.max(0.1, Math.min(...avgVals) - 0.06);
      let aHi = Math.max(...avgVals) + 0.06;
      if (aHi - aLo < 0.2) {
        const mid = (aLo + aHi) / 2;
        aLo = Math.max(0.1, mid - 0.1);
        aHi = mid + 0.1;
      }
      const ay = (value) => pad.t + (1 - (value - aLo) / (aHi - aLo)) * (H - pad.t - pad.b);
      const clampAvg = (value) => Math.min(aHi, Math.max(aLo, value));
      const avgPoints = [];
      for (let i = 0; i <= 60; i += 1) {
        const cm = Math.exp(xLo + (xHi - xLo) * (i / 60));
        avgPoints.push(`${sx(cm).toFixed(1)},${ay(clampAvg(avgModel.evalAt(cm))).toFixed(1)}`);
      }
      const avgCurve = `<path class="chart-fade" d="M${avgPoints.join(' L')}" fill="none" stroke="rgba(255,209,102,.7)" stroke-width="1.6" stroke-dasharray="4 4"/>`;
      const avgDots = recent
        .filter((item) => Number.isFinite(item.avg) && item.avg > 0)
        .map((item) => `<circle cx="${sx(item.cm).toFixed(1)}" cy="${ay(clampAvg(item.avg)).toFixed(1)}" r="2.4" fill="#ffd166" stroke="#0a0f18" stroke-width="1"><title>avg ${num(item.avg, 2)}s · ${num(item.sens, 3)}</title></circle>`)
        .join('');
      const avgAxis = [aLo, (aLo + aHi) / 2, aHi]
        .map((value) => `<text x="${W - pad.r + 6}" y="${(ay(value) + 3).toFixed(1)}" text-anchor="start" fill="#a8905a" font-size="7.5" font-family="monospace">${num(value, 2)}s</text>`)
        .join('');
      avgLayer = `${avgCurve}<g class="chart-dots">${avgDots}</g><g class="chart-fade">${avgAxis}</g>`;
    }
  }

  const recX = sx(recCm).toFixed(1);
  const marker = predicted != null
    ? `<path class="chart-fade" d="M${recX},${sy(clampY(predicted)).toFixed(1)} l5,-7 l-5,-7 l-5,7 z" fill="#35e0ff"/>`
    : `<path class="chart-fade" d="M${recX},${pad.t + 9} l4,-6 l-4,-6 l-4,6 z" fill="#35e0ff"/>`;

  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik skor dan waktu rata-rata terhadap cm per 360 derajat, dengan rekomendasi sens dari AI">
    <defs>
      <linearGradient id="coachArea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#35e0ff" stop-opacity=".2"/>
        <stop offset="1" stop-color="#35e0ff" stop-opacity="0"/>
      </linearGradient>
    </defs>
    ${grid}
    ${area}
    ${curve}
    ${avgLayer}
    <line x1="${recX}" x2="${recX}" y1="${pad.t}" y2="${H - pad.b}" stroke="rgba(53,224,255,.5)" stroke-width="1" stroke-dasharray="3 4"/>
    ${marker}
    <g class="chart-dots">${dots}</g>
    <text x="${pad.l}" y="${H - 8}" fill="#5f6b80" font-size="8" font-family="monospace">${num(minTestCm, 0)} cm</text>
    <text x="${W - pad.r}" y="${H - 8}" text-anchor="end" fill="#5f6b80" font-size="8" font-family="monospace">${num(maxTestCm, 0)} cm</text>
    <text x="${(pad.l + W - pad.r) / 2}" y="${H - 8}" text-anchor="middle" fill="#4b5568" font-size="7.5" font-family="monospace">cm / 360°</text>
  </svg>`;
}

function renderCoach(entry) {
  coachState = computeCoach(entry);
  if (!coachState) {
    els.coachCard.hidden = true;
    return;
  }
  const coach = coachState;
  els.coachCard.hidden = false;

  els.coachLabel.textContent = coach.mode === 'recommend'
    ? 'Rekomendasi sens AI'
    : coach.mode === 'perfect' ? 'Sens optimal' : 'Saran uji berikutnya';
  els.coachSens.textContent = num(coach.sens, 4);
  els.coachUnit.textContent = coach.mode === 'perfect' ? 'sudah 100/100' : 'uji berikutnya';
  els.coachContext.textContent = `${GAMES[coach.game].name} · ${Math.round(coach.dpi)} DPI · ${num(coach.cm, 1)} cm/360°`;
  els.coachSource.textContent = coach.mode === 'perfect'
    ? 'Skor sempurna · tidak ada perubahan'
    : `Berdasarkan ${coach.n} titik sens · ${num(coach.minCm, 1)}–${num(coach.maxCm, 1)} cm/360°`;

  const confidenceLabel = coach.mode === 'perfect'
    ? 'Optimal'
    : coach.confidence === 'tinggi'
      ? 'Keyakinan tinggi'
      : coach.confidence === 'sedang' ? 'Keyakinan sedang' : 'Data terbatas';
  els.coachConfidence.textContent = confidenceLabel;
  els.coachConfidence.dataset.level = coach.confidence;

  const stats = [
    `Skor terbaik <b>${coach.best.score}</b>`,
    `Akurasi <b>${Math.round(coach.best.acc * 100)}%</b>`,
  ];
  if (coach.predicted != null) stats.push(`Potensi <b>~${Math.round(coach.predicted)}</b>`);
  if (coach.predictedAvg != null) stats.push(`Perkiraan avg <b>~${num(coach.predictedAvg, 2)}s</b>`);
  stats.push(`Data <b>${coach.n}/5</b>`);
  els.coachStats.innerHTML = stats.map((item) => `<span class="coach-stat">${item}</span>`).join('');

  els.coachWhy.textContent = coach.why;
  els.coachTry.hidden = coach.mode === 'perfect';
  els.coachTry.textContent = coach.mode === 'recommend' ? 'Uji rekomendasi' : `Uji ${num(coach.sens, 4)}`;
  els.coachCopy.hidden = false;

  if (coach.mode === 'need-data') {
    els.coachNote.textContent = 'Minimal 3 uji, ideal 5. Uji di rentang sens yang berbeda, bukan mengulang angka yang sama.';
    els.coachChart.innerHTML = coachProgressHtml(coach.n);
    els.coachLegend.hidden = true;
  } else if (coach.mode === 'perfect') {
    els.coachNote.textContent = 'Tidak perlu mengubah sens. Fokus pada konsistensi dan kondisi tangan.';
    els.coachChart.innerHTML = coachPerfectHtml();
    els.coachLegend.hidden = true;
  } else {
    els.coachNote.textContent = (coach.n < 5
      ? `Baru ${coach.n}/5 titik sens. Satu-dua uji di sens berbeda akan membuat rekomendasi makin yakin.`
      : 'Dihitung dari maksimal 5 titik sens berbeda; selalu konfirmasi dengan uji ulang.')
      + (coach.avgModel ? ' Garis amber = perkiraan waktu rata-rata per target (sumbu kanan).' : '');
    els.coachChart.innerHTML = buildCoachChart(coach);
    els.coachLegend.hidden = false;
    if (els.coachLegendAvg) els.coachLegendAvg.hidden = !coach.avgModel;
  }
}

function launchSens(game, dpi, sens) {
  if (!GAMES[game] || !Number.isFinite(sens) || sens <= 0) return;
  clearProActive();
  returnToNormalMode();
  els.testGame.value = game;
  els.testDpi.value = String(Math.round(dpi));
  els.testSens.value = num(sens, 4);
  setDot(els.testGameDot, game);
  updateTestMeta();
  els.testResults.hidden = true;
  els.tester.scrollIntoView({ block: 'center' });
  startTest();
}

function launchCoachSens() {
  const coach = coachState;
  if (!coach || !Number.isFinite(coach.sens)) return;
  launchSens(coach.game, coach.dpi, coach.sens);
}

function copyCoachSens() {
  const coach = coachState;
  if (!coach) return;
  copyText(
    `${num(coach.sens, 4)} (${GAMES[coach.game].name} @ ${Math.round(coach.dpi)} DPI)`,
    `Sens ${num(coach.sens, 4)} disalin`,
  );
}

async function copyText(text, message = 'Disalin') {
  try {
    await navigator.clipboard.writeText(text);
  } catch (err) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    area.remove();
  }
  toast(message);
}

/* ============================================================
   AI Sens Advisor — mode online (OpenRouter)
   ============================================================ */

const AI_SYSTEM_PROMPT = `Kamu adalah "SensLab AI", coach aim FPS kompetitif.
Tugasmu: memilih SATU kandidat sensitivitas untuk uji aim berikutnya dari data uji yang jumlahnya sedikit dan bisa berisik.

Aturan:
- Pilih hanya ID kandidat yang ada di daftar "candidates". Jangan mengarang angka sens atau cm.
- Perlakukan skor tinggi dengan akurasi rendah sebagai sinyal kurang kontrol; waktu per target yang lambat sebagai sinyal sens terlalu lambat.
- Jika data sedikit (kurang dari 4 titik sens) atau skor naik-turun tanpa pola, pilih kandidat dekat sens dengan skor terbaik dan set confidence "rendah".
- Jangan memilih sens ekstrem hanya karena satu skor outlier.
- Jika ada beberapa percobaan di sens yang sama, gunakan skor terbaik dan rata-ratanya; sebutkan bila hasilnya tidak konsisten.
- Jika skor terbaik sudah 100 atau puncak kurva jelas, kandidat yang sama dengan sens terbaik boleh dipilih.
- Bahasa Indonesia, ringkas, praktis, tanpa sapaan pembuka.
- Balas HANYA JSON valid, tanpa markdown, dengan skema:
{"candidate":"c7","confidence":"tinggi|sedang|rendah","headline":"maks 80 karakter","reasoning":"2-4 kalimat","noise":"1-2 kalimat tentang kualitas data","nextTest":"1 kalimat instruksi uji berikutnya"}`;

let onlineEntry = null;
let onlineView = 'idle';
let onlineSetupOpen = false;
let onlineResultData = null;
let onlineCacheKey = '';
let onlinePendingKey = '';
let onlineFailedKey = '';
let onlineRetryAt = 0;
let onlineErrorTip = '';
let onlineCooldownTimer = null;
let onlineSeq = 0;
let onlineAbort = null;

function formatWait(seconds) {
  const s = Math.max(1, Math.round(seconds));
  if (s < 60) return `${s} detik`;
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return rest ? `${m} menit ${rest} detik` : `${m} menit`;
}

function onlineCooldownLeft() {
  return onlineRetryAt > Date.now() ? Math.ceil((onlineRetryAt - Date.now()) / 1000) : 0;
}

function refreshOnlineCooldown() {
  onlineCooldownTimer = null;
  const left = onlineCooldownLeft();
  if (!left) onlineRetryAt = 0;
  updateOnlineVisibility();
  if (left) {
    onlineCooldownTimer = window.setTimeout(refreshOnlineCooldown, 1000);
  }
}

function roundTo(value, dec) {
  return Number.isFinite(value) ? Number(value.toFixed(dec)) : null;
}

function loadAiSettings() {
  const fallback = {
    provider: 'openrouter', key: '', model: AI_DEFAULT_MODEL, enabled: false,
  };
  try {
    const raw = JSON.parse(localStorage.getItem(AI_SETTINGS_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return fallback;
    const provider = AI_PROVIDERS[raw.provider] ? raw.provider : 'openrouter';
    const preset = providerOf(provider);
    const model = typeof raw.model === 'string' && raw.model.trim()
      ? raw.model.trim()
      : preset.defaultModel;
    return {
      provider,
      key: typeof raw.key === 'string' ? raw.key.trim() : '',
      model,
      enabled: raw.enabled === true,
    };
  } catch (err) {
    return fallback;
  }
}

function saveAiSettings(settings) {
  try {
    const provider = AI_PROVIDERS[settings.provider] ? settings.provider : 'openrouter';
    localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify({
      provider,
      key: settings.key || '',
      model: settings.model || providerOf(provider).defaultModel,
      enabled: settings.enabled === true,
    }));
  } catch (err) { /* storage bisa penuh / diblokir */ }
}

function setOnlineStatus(text, level = 'sedang') {
  els.onlineStatus.textContent = text;
  els.onlineStatus.dataset.level = level;
}

function onlineConfidenceLabel(confidence) {
  if (confidence === 'tinggi') return 'Keyakinan tinggi';
  if (confidence === 'rendah') return 'Data terbatas';
  return 'Keyakinan sedang';
}

function onlineTimeAgo(ts) {
  const seconds = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (seconds < 50) return 'baru saja';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.round(minutes / 60);
  return `${hours} jam lalu`;
}

function updateOnlineTeaser(settings) {
  const hasKey = !!settings.key;
  const preset = providerOf(settings.provider);
  els.onlineTeaserTitle.textContent = hasKey ? 'AI online sedang nonaktif.' : 'Data sedikit? Biar model yang membaca polanya.';
  els.onlineTeaserText.textContent = hasKey
    ? `${preset.name} · ${settings.model} tersimpan. Aktifkan supaya seluruh riwayat uji ikut dianalisis.`
    : 'Hubungkan OpenRouter, Groq, atau Google Gemini. AI menerima seluruh riwayat uji, lalu memilih sens dari kandidat yang sudah dihitung. Key disimpan di browser ini.';
  els.onlineConnect.textContent = hasKey ? 'Aktifkan AI online' : 'Hubungkan AI online';
}

function updateOnlineVisibility() {
  const settings = loadAiSettings();
  const hasResult = onlineView === 'result' && !!onlineResultData;
  const showTeaser = !onlineSetupOpen && !settings.enabled
    && onlineView !== 'loading' && onlineView !== 'result' && onlineView !== 'error';

  updateOnlineTeaser(settings);
  els.onlineSettingsBtn.textContent = onlineSetupOpen ? 'Tutup' : 'Pengaturan';
  els.onlineSource.textContent = settings.key ? providerOf(settings.provider).name : 'Belum terhubung';
  els.onlineSetup.hidden = !onlineSetupOpen;
  els.onlineTeaser.hidden = !showTeaser;
  els.onlineLoading.hidden = onlineView !== 'loading';
  els.onlineError.hidden = onlineView !== 'error';
  if (onlineView === 'error' && els.onlineRetry) {
    const left = onlineCooldownLeft();
    els.onlineRetry.disabled = left > 0;
    els.onlineRetry.textContent = left > 0 ? `Coba lagi (${formatWait(left)})` : 'Coba lagi';
  }
  els.onlineResult.hidden = !hasResult;
  if (hasResult) renderOnlineResult();
}

function renderOnlineAdvisor(entry) {
  onlineEntry = entry;
  const settings = loadAiSettings();

  els.onlineCoach.hidden = false;
  els.onlineSource.textContent = settings.key ? providerOf(settings.provider).name : 'Belum terhubung';
  els.onlineSettingsBtn.textContent = onlineSetupOpen ? 'Tutup' : 'Pengaturan';
  els.aiClear.hidden = !settings.key;
  els.aiDisable.hidden = !(settings.key && settings.enabled);
  if (!onlineSetupOpen) {
    els.aiProvider.value = settings.provider;
    els.aiKey.value = settings.key;
    els.aiModel.value = settings.model;
  }

  if (!settings.enabled || !settings.key) {
    if (onlineView === 'loading') {
      onlineSeq += 1;
      if (onlineAbort) onlineAbort.abort();
      onlineAbort = null;
    }
    onlineView = 'idle';
    onlineResultData = null;
    onlineCacheKey = '';
    onlinePendingKey = '';
    onlineFailedKey = '';

    setOnlineStatus(settings.key ? 'Nonaktif' : 'Belum aktif', settings.key ? 'sedang' : 'rendah');
    updateOnlineVisibility();
    return;
  }

  const cacheKey = `${entry.ts}|${settings.provider}|${settings.model}|${loadHistory().length}`;
  if (onlinePendingKey === cacheKey || onlineFailedKey === cacheKey) {
    updateOnlineVisibility();
    return;
  }
  if (onlineCacheKey === cacheKey && onlineResultData) {
    onlineView = 'result';
    setOnlineStatus(onlineConfidenceLabel(onlineResultData.confidence), onlineResultData.confidence);
    updateOnlineVisibility();
    return;
  }
  requestOnlineAnalysis(entry);
}

function buildAiCandidates(entry) {
  const game = GAMES[entry.game] ? entry.game : 'valorant';
  const dpi = Number(entry.dpi) > 0 ? Number(entry.dpi) : 800;
  const history = loadHistory().filter((item) => GAMES[item.game]
    && Number.isFinite(item.cm) && item.cm > 4 && item.cm < 120);
  const all = history.slice();
  if (!all.some((item) => item.ts === entry.ts) && Number.isFinite(entry.cm)) all.push(entry);

  const values = all.map((item) => item.cm);
  const center = Number.isFinite(entry.cm) ? entry.cm : (values.length ? values[0] : 35);
  const minCm = Math.min(center, ...values);
  const maxCm = Math.max(center, ...values);
  const lo = Math.max(6, minCm * 0.93);
  const hi = Math.min(110, maxCm * 1.07);

  const points = [center];
  const steps = 12;
  for (let i = 0; i < steps; i += 1) {
    points.push(lo * Math.pow(hi / lo, i / (steps - 1)));
  }
  const best = all.reduce((top, item) => (item.score > top.score ? item : top), all[0] || entry);
  if (best && Number.isFinite(best.cm)) points.push(best.cm);

  const seen = new Set();
  return points
    .filter((cm) => Number.isFinite(cm) && cm > 0)
    .sort((a, b) => a - b)
    .filter((cm) => {
      const bucket = cm.toFixed(2);
      if (seen.has(bucket)) return false;
      seen.add(bucket);
      return true;
    })
    .map((cm, index) => ({ id: `c${index + 1}`, cm, sens: roundSens(sensForCm(game, cm, dpi)) }))
    .filter((candidate) => Number.isFinite(candidate.sens) && candidate.sens > 0);
}

function buildAiPayload(entry, history, candidates) {
  const game = GAMES[entry.game] ? entry.game : 'valorant';
  const dpi = Number(entry.dpi) > 0 ? entry.dpi : 800;
  const all = history.filter((item) => GAMES[item.game]
    && Number.isFinite(item.cm) && item.cm > 0 && Number.isFinite(item.score));
  if (!all.some((item) => item.ts === entry.ts)) all.push(entry);
  if (!all.length) all.push(entry);

  const best = all.reduce((top, item) => (item.score > top.score ? item : top), all[0]);
  const rows = all.slice()
    .sort((a, b) => a.ts - b.ts)
    .slice(-20)
    .map((item) => ({
      game: GAMES[item.game].name,
      sens: roundTo(item.sens, 4),
      dpi: Math.round(item.dpi),
      cm360: roundTo(item.cm, 2),
      score: item.score,
      accuracy: Math.round(item.acc * 100),
      avgSec: roundTo(item.avg, 2),
    }));

  const buckets = new Map();
  all.forEach((item) => {
    const key = item.cm.toFixed(1);
    const bucket = buckets.get(key) || {
      cm360: Number(item.cm.toFixed(1)),
      attempts: 0,
      scores: [],
      games: new Set(),
    };
    bucket.attempts += 1;
    bucket.scores.push(item.score);
    bucket.games.add(GAMES[item.game].name);
    buckets.set(key, bucket);
  });

  const sensGroups = [...buckets.values()]
    .map((bucket) => ({
      cm360: bucket.cm360,
      attempts: bucket.attempts,
      bestScore: Math.max(...bucket.scores),
      avgScore: roundTo(bucket.scores.reduce((sum, value) => sum + value, 0) / bucket.scores.length, 1),
      games: [...bucket.games],
    }))
    .sort((a, b) => a.cm360 - b.cm360);

  return {
    game: GAMES[game].name,
    gameId: game,
    dpi,
    yaw: GAMES[game].yaw,
    formula: 'cm/360 = (360 / (yaw * sens)) / dpi * 2.54',
    currentTest: {
      sens: roundTo(entry.sens, 4),
      cm360: roundTo(entry.cm, 2),
      score: entry.score,
      accuracy: Math.round(entry.acc * 100),
      avgSec: roundTo(entry.avg, 2),
    },
    bestEver: {
      game: GAMES[best.game].name,
      sens: roundTo(best.sens, 4),
      dpi: Math.round(best.dpi),
      cm360: roundTo(best.cm, 2),
      score: best.score,
      accuracy: Math.round(best.acc * 100),
      avgSec: roundTo(best.avg, 2),
    },
    totalTests: all.length,
    distinctSensPoints: sensGroups.length,
    tests: rows,
    sensGroups,
    candidates: candidates.map((candidate) => ({
      id: candidate.id,
      cm360: roundTo(candidate.cm, 2),
      sens: candidate.sens,
    })),
  };
}

function extractMessageText(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content.map((part) => {
      if (typeof part === 'string') return part;
      if (part && typeof part.text === 'string') return part.text;
      return '';
    }).join('');
  }
  return '';
}

function parseAiJson(text) {
  if (typeof text !== 'string') return null;
  let source = text.trim();
  source = source.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  try { return JSON.parse(source); } catch (err) { /* lanjut ke ekstraksi */ }
  const start = source.indexOf('{');
  const end = source.lastIndexOf('}');
  if (start >= 0 && end > start) {
    try { return JSON.parse(source.slice(start, end + 1)); } catch (err) { /* gagal */ }
  }
  return null;
}

function cleanAiText(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, maxLength);
}

function pickAiCandidate(candidates, raw) {
  const text = String(raw == null ? '' : raw).trim().toLowerCase();
  if (!text) return null;
  const exact = candidates.find((candidate) => candidate.id.toLowerCase() === text);
  if (exact) return exact;
  const match = text.match(/c?\s*(\d{1,3})/);
  if (!match) return null;
  return candidates.find((candidate) => candidate.id === `c${match[1]}`)
    || candidates[Number(match[1]) - 1]
    || null;
}

function normalizeAiConfidence(value) {
  return value === 'tinggi' || value === 'rendah' || value === 'sedang' ? value : 'sedang';
}

async function requestOnlineAnalysis(entry, force = false) {
  if (!entry) return;
  const settings = loadAiSettings();
  if (!settings.enabled || !settings.key) {
    onlineView = 'idle';
    updateOnlineVisibility();
    return;
  }

  if (onlineCooldownLeft()) {
    updateOnlineVisibility();
    return;
  }

  const history = loadHistory();
  const preset = providerOf(settings.provider);
  const cacheKey = `${entry.ts}|${settings.provider}|${settings.model}|${history.length}`;
  if (!force && onlineCacheKey === cacheKey && onlineResultData) {
    onlineView = 'result';
    updateOnlineVisibility();
    return;
  }

  const seq = onlineSeq + 1;
  onlineSeq = seq;
  if (onlineAbort) onlineAbort.abort();
  const controller = new AbortController();
  onlineAbort = controller;
  let timedOut = false;
  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, 45000);

  onlineView = 'loading';
  onlineSetupOpen = false;
  onlineResultData = null;
  onlinePendingKey = cacheKey;
  onlineFailedKey = '';
  onlineErrorTip = '';
  els.onlineSettingsBtn.textContent = 'Pengaturan';
  els.onlineLoadingTitle.textContent = 'Menganalisis data uji…';
  els.onlineLoadingText.textContent = `Mengirim ${Math.min(history.length, 20)} uji ke ${settings.model}.`;
  setOnlineStatus('Menganalisis', 'sedang');
  updateOnlineVisibility();

  const started = performance.now();

  try {
    const candidates = buildAiCandidates(entry);
    const payload = buildAiPayload(entry, history, candidates);

    const requestHeaders = {
      Authorization: `Bearer ${settings.key}`,
      'Content-Type': 'application/json',
    };
    if (preset.id === 'openrouter') requestHeaders['X-Title'] = 'SensLab';
    // Gemini's OpenAI-compatible endpoint uses Bearer authentication.

    const response = await fetch(preset.endpoint, {
      method: 'POST',
      headers: requestHeaders,
      signal: controller.signal,
      body: JSON.stringify({
        model: settings.model,
        temperature: 0.2,
        max_tokens: 900,
        messages: [
          { role: 'system', content: AI_SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Data aim test dan kandidat sens:\n${JSON.stringify(payload)}\n\nPilih satu kandidat dan balas JSON sesuai skema.`,
          },
        ],
      }),
    });

    if (seq !== onlineSeq) return;

    if (!response.ok) {
      let detail = '';
      let retryAfter = 0;
      try {
        const body = await response.json();
        detail = typeof body?.error?.message === 'string' ? body.error.message : '';
        const raw = Number(body?.error?.metadata?.retry_after_seconds ?? body?.error?.metadata?.retry_after);
        if (Number.isFinite(raw) && raw > 0) retryAfter = Math.ceil(raw);
      } catch (err) { /* bukan JSON */ }
      const retryAfterHeader = Number(response.headers.get('retry-after'));
      if (!retryAfter && Number.isFinite(retryAfterHeader) && retryAfterHeader > 0) {
        retryAfter = Math.ceil(retryAfterHeader);
      }
      if (response.status === 401 || (response.status === 400 && preset.id === 'gemini' && /api key|credential|invalid/i.test(detail))) {
        throw new Error(`API key ${preset.name} ditolak. Periksa lagi key di Pengaturan.`);
      }
      if (response.status === 402) {
        throw new Error(`Saldo ${preset.name} tidak cukup atau kuota habis. Pilih model gratis atau periksa akun.`);
      }
      if (response.status === 403) {
        throw new Error(`Akses ditolak ${preset.name}. Pastikan key boleh memakai model ini.`);
      }
      if (response.status === 404) {
        throw new Error('Model tidak ditemukan. Ganti ID model di Pengaturan.');
      }
      if (response.status === 429) {
        onlineRetryAt = retryAfter ? Date.now() + retryAfter * 1000 : 0;
        onlineErrorTip = preset.id === 'openrouter'
          ? 'Model gratis dibatasi per menit dan per hari. Ganti ke model gratis lain di Pengaturan, tunggu beberapa menit, atau isi saldo OpenRouter untuk menaikkan limit.'
          : 'Limit gratis per menit/per hari tercapai. Tunggu sebentar atau pindah ke provider lain (OpenRouter, Groq, Gemini) di Pengaturan.';
        throw new Error(retryAfter
          ? `Rate limit ${preset.name} (429). Coba lagi dalam ${formatWait(retryAfter)}.`
          : `Rate limit ${preset.name} (429). Tunggu beberapa saat sebelum mencoba lagi.`);
      }
      throw new Error(`${preset.name} menolak permintaan (${response.status})${detail ? `: ${detail.slice(0, 160)}` : ''}.`);
    }

    const data = await response.json();
    if (seq !== onlineSeq) return;

    const parsed = parseAiJson(extractMessageText(data?.choices?.[0]?.message?.content));
    if (!parsed) throw new Error('Jawaban AI tidak bisa dibaca. Coba lagi atau ganti model.');

    const candidate = pickAiCandidate(candidates, parsed.candidate);
    if (!candidate) throw new Error('AI memilih kandidat yang tidak dikenal. Coba lagi.');

    const confidence = normalizeAiConfidence(parsed.confidence);
    onlineResultData = {
      sens: candidate.sens,
      cm: candidate.cm,
      candidateId: candidate.id,
      confidence,
      headline: cleanAiText(parsed.headline, 180),
      reasoning: cleanAiText(parsed.reasoning, 1400),
      noise: cleanAiText(parsed.noise, 700),
      nextTest: cleanAiText(parsed.nextTest, 500),
      provider: preset.id,
      providerName: preset.name,
      model: typeof data.model === 'string' && data.model ? data.model : settings.model,
      latency: Math.round(performance.now() - started),
      tokens: Number.isFinite(Number(data?.usage?.total_tokens)) ? Number(data.usage.total_tokens) : null,
      testsCount: payload.totalTests,
      pointsCount: payload.distinctSensPoints,
      candidateCount: candidates.length,
      game: payload.gameId,
      dpi: payload.dpi,
      finishedAt: Date.now(),
      entryTs: entry.ts,
    };

    onlineCacheKey = cacheKey;
    onlinePendingKey = '';
    onlineFailedKey = '';
    onlineRetryAt = 0;
    onlineView = 'result';
    setOnlineStatus(onlineConfidenceLabel(confidence), confidence);
    updateOnlineVisibility();
  } catch (err) {
    if (seq !== onlineSeq) return;
    onlinePendingKey = '';
    if (err && err.name === 'AbortError' && !timedOut) return;
    onlineFailedKey = cacheKey;
    onlineResultData = null;
    onlineView = 'error';
    if (!err || !/429|rate limit/i.test(err.message || '')) onlineErrorTip = '';
    els.onlineErrorText.textContent = timedOut
      ? `${preset.name} tidak merespons dalam 45 detik. Coba lagi atau ganti model/provider.`
      : (err && err.message ? err.message : `Terjadi kesalahan saat menghubungi ${preset.name}.`);
    els.onlineErrorTip.textContent = onlineErrorTip;
    els.onlineErrorTip.hidden = !onlineErrorTip;
    setOnlineStatus('Gagal', 'error');
    updateOnlineVisibility();
    if (onlineCooldownLeft()) {
      refreshOnlineCooldown();
    }
  } finally {
    window.clearTimeout(timer);
    if (onlineAbort === controller) onlineAbort = null;
  }
}

function renderOnlineResult() {
  const result = onlineResultData;
  if (!result) return;
  const gameName = GAMES[result.game] ? GAMES[result.game].name : result.game;

  els.onlineModelTag.textContent = result.model;
  els.onlineSens.textContent = num(result.sens, 4);
  const sameAsCurrent = onlineEntry && Number.isFinite(onlineEntry.cm)
    && Math.abs(result.cm - onlineEntry.cm) < 0.08;
  els.onlineUnit.textContent = sameAsCurrent ? 'sens yang baru diuji' : 'uji berikutnya';
  els.onlineTry.textContent = sameAsCurrent ? 'Uji ulang sens ini' : 'Uji rekomendasi';
  els.onlineContext.textContent = `${gameName} · ${Math.round(result.dpi)} DPI · ${num(result.cm, 1)} cm/360°`;

  const stats = [
    `Uji <b>${result.testsCount}</b>`,
    `Titik sens <b>${result.pointsCount}</b>`,
    `Respons <b>${(result.latency / 1000).toFixed(1)}s</b>`,
  ];
  if (result.tokens) stats.push(`Token <b>${result.tokens}</b>`);
  els.onlineStats.innerHTML = stats.map((item) => `<span class="coach-stat">${item}</span>`).join('');

  els.onlineHeadline.textContent = result.headline || `Rekomendasi ${result.model}`;
  els.onlineReasoning.textContent = result.reasoning || 'AI memilih kandidat ini berdasarkan skor dan konsistensi data uji.';
  els.onlineNoise.textContent = result.noise || 'Data masih sedikit; anggap hasil ini hipotesis yang perlu diuji ulang.';
  els.onlineNext.textContent = result.nextTest || 'Uji sens ini 2–3 kali, lalu bandingkan skor rata-ratanya.';
  els.onlineNote.textContent = `Dianalisis ${onlineTimeAgo(result.finishedAt)} oleh ${result.model} via ${result.providerName || 'OpenRouter'}. Data uji dikirim ke penyedia model.`;
}

function selectedProviderId() {
  return AI_PROVIDERS[els.aiProvider.value] ? els.aiProvider.value : 'openrouter';
}

function syncProviderUi(providerId, modelOverride) {
  const preset = providerOf(providerId);
  els.aiKeyLabel.textContent = `API key ${preset.name}`;
  els.aiKey.placeholder = preset.keyHint;
  els.aiKeyLink.textContent = `Buat key ${preset.name} ↗`;
  els.aiKeyLink.href = preset.keyUrl;
  els.aiModelList.innerHTML = preset.models
    .map(([value, label]) => `<option value="${value}">${label}</option>`)
    .join('');
  els.aiModel.placeholder = preset.defaultModel;
  const models = preset.models.map(([value]) => value);
  if (modelOverride && modelOverride.trim()) {
    els.aiModel.value = modelOverride.trim();
  } else if (!models.includes(els.aiModel.value)) {
    els.aiModel.value = preset.defaultModel;
  }
}

function openOnlineSetup(open) {
  onlineSetupOpen = open;
  els.onlineSettingsBtn.textContent = open ? 'Tutup' : 'Pengaturan';
  if (open) {
    const settings = loadAiSettings();
    els.aiProvider.value = settings.provider;
    els.aiKey.value = settings.key;
    syncProviderUi(settings.provider, settings.model);
    els.aiClear.hidden = !settings.key;
    els.aiDisable.hidden = !(settings.key && settings.enabled);
  }
  updateOnlineVisibility();
}

function enableOnline() {
  const settings = loadAiSettings();
  if (!settings.key) {
    openOnlineSetup(true);
    return;
  }
  settings.enabled = true;
  saveAiSettings(settings);
  onlineFailedKey = '';
  onlineRetryAt = 0;
  if (onlineEntry) requestOnlineAnalysis(onlineEntry, true);
  else {
    onlineView = 'idle';
    updateOnlineVisibility();
  }
}

function saveOnlineSettings() {
  const providerId = selectedProviderId();
  const preset = providerOf(providerId);
  const key = els.aiKey.value.trim();
  const model = els.aiModel.value.trim() || preset.defaultModel;
  if (!key) {
    toast(`Isi API key ${preset.name} dulu.`);
    els.aiKey.focus();
    return;
  }
  if (preset.keyPrefix && !key.startsWith(preset.keyPrefix)) {
    toast(`Key ${preset.name} biasanya diawali ${preset.keyPrefix}…`);
    els.aiKey.focus();
    return;
  }

  saveAiSettings({ provider: providerId, key, model, enabled: true });
  onlineSetupOpen = false;
  onlineView = 'idle';
  onlineResultData = null;
  onlineCacheKey = '';
  onlineFailedKey = '';
  onlineRetryAt = 0;
  els.onlineSettingsBtn.textContent = 'Pengaturan';
  els.aiClear.hidden = false;
  els.aiDisable.hidden = false;
  toast(`AI online aktif (${preset.name})`);
  if (onlineEntry) requestOnlineAnalysis(onlineEntry, true);
  else updateOnlineVisibility();
}

function disableOnline() {
  const settings = loadAiSettings();
  if (!settings.key) return;
  saveAiSettings({
    provider: settings.provider, key: settings.key, model: settings.model, enabled: false,
  });
  onlineSeq += 1;
  if (onlineAbort) onlineAbort.abort();
  onlineAbort = null;
  onlineSetupOpen = false;
  onlineView = 'idle';
  onlineResultData = null;
  onlineCacheKey = '';
  onlinePendingKey = '';
  onlineFailedKey = '';
  els.aiDisable.hidden = true;
  setOnlineStatus('Nonaktif', 'sedang');
  updateOnlineVisibility();
  toast('AI online dinonaktifkan');
}

function clearOnlineKey() {
  const settings = loadAiSettings();
  saveAiSettings({
    provider: settings.provider, key: '', model: settings.model, enabled: false,
  });
  onlineSeq += 1;
  if (onlineAbort) onlineAbort.abort();
  onlineAbort = null;
  onlineSetupOpen = false;
  onlineView = 'idle';
  onlineResultData = null;
  onlineCacheKey = '';
  onlinePendingKey = '';
  onlineFailedKey = '';
  els.aiKey.value = '';
  els.aiClear.hidden = true;
  els.aiDisable.hidden = true;
  els.onlineSettingsBtn.textContent = 'Pengaturan';
  setOnlineStatus('Belum aktif', 'rendah');
  updateOnlineVisibility();
  toast('API key AI online dihapus');
}

function launchOnlineSens() {
  const result = onlineResultData;
  if (!result) return;
  launchSens(result.game, result.dpi, result.sens);
}

function copyOnlineSens() {
  const result = onlineResultData;
  if (!result) return;
  copyText(
    `${num(result.sens, 4)} (${GAMES[result.game].name} @ ${Math.round(result.dpi)} DPI)`,
    `Sens ${num(result.sens, 4)} disalin`,
  );
}

function retryWith(factor) {
  const base = parseFloat(els.testSens.value);
  const sens = Number.isFinite(base) && base > 0 ? base : test.sens;
  const next = Number((sens * factor).toFixed(4));
  clearProActive();
  returnToNormalMode();
  els.testSens.value = String(next);
  updateTestMeta();
  els.testResults.hidden = true;
  els.tester.scrollIntoView({ block: 'center' });
  startTest();
}

/* ============================================================
   Events + init
   ============================================================ */

function handleSessionAction(event) {
  const button = event.target.closest('[data-action]');
  if (!button || button.disabled) return;
  const action = button.dataset.action;
  if (action === 'ab-view') {
    els.abResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (action === 'ab-repeat') {
    repeatAbSession();
  } else if (action === 'ab-close') {
    closeAbSession();
  } else if (action === 'ab-apply') {
    applyAbChoice(button.dataset.abLabel);
  } else if (action === 'wizard-apply') {
    applyWizardChoice();
  } else if (action === 'wizard-repeat') {
    repeatWizardSession();
  } else if (action === 'wizard-close') {
    closeWizardSession();
  }
}

function bindEvents() {
  els.convFrom.addEventListener('change', () => {
    setDot(els.convFromDot, els.convFrom.value);
    renderConverter();
  });
  els.convTo.addEventListener('change', () => {
    setDot(els.convToDot, els.convTo.value);
    renderConverter();
  });
  els.convSens.addEventListener('input', renderConverter);
  els.convDpi.addEventListener('input', renderConverter);
  els.swapBtn.addEventListener('click', swapSides);
  els.copyBtn.addEventListener('click', copyResult);

  els.testGame.addEventListener('change', () => {
    setDot(els.testGameDot, els.testGame.value);
    clearProActive();
    updateTestMeta();
  });
  els.testSens.addEventListener('input', () => {
    clearProActive();
    updateTestMeta();
  });
  els.testDpi.addEventListener('input', () => {
    clearProActive();
    updateTestMeta();
  });

  if (els.modeTabs) {
    els.modeTabs.addEventListener('click', (event) => {
      const button = event.target.closest('[data-test-mode]');
      if (!button || button.disabled) return;
      const mode = button.dataset.testMode;
      if (!TEST_MODES.includes(mode) || mode === testMode) return;
      setTestMode(mode);
    });
  }
  if (els.sessionPanel) els.sessionPanel.addEventListener('click', handleSessionAction);
  if (els.abResults) els.abResults.addEventListener('click', handleSessionAction);

  els.proTabs.addEventListener('click', (event) => {
    const button = event.target.closest('[data-pro-game]');
    if (!button) return;
    const next = button.dataset.proGame;
    if (!PRO_PRESETS[next] || next === proGame) return;
    proGame = next;
    proActiveKey = '';
    renderProPresets();
  });
  els.proBody.addEventListener('click', (event) => {
    const button = event.target.closest('[data-pro-index]');
    if (!button) return;
    useProTarget(Number(button.dataset.proIndex));
  });
  [els.testSens, els.testDpi].forEach((input) => {
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        startTest();
      }
    });
  });

  els.startTest.addEventListener('click', startTest);
  els.coachTry.addEventListener('click', launchCoachSens);
  els.coachCopy.addEventListener('click', copyCoachSens);
  els.onlineSettingsBtn.addEventListener('click', () => openOnlineSetup(!onlineSetupOpen));
  els.onlineConnect.addEventListener('click', enableOnline);
  els.aiSave.addEventListener('click', saveOnlineSettings);
  els.aiProvider.addEventListener('change', () => {
    const settings = loadAiSettings();
    const next = selectedProviderId();
    const saved = settings.provider === next ? settings.key : '';
    els.aiKey.value = saved;
    syncProviderUi(next, settings.provider === next ? settings.model : '');
  });
  els.aiDisable.addEventListener('click', disableOnline);
  els.aiClear.addEventListener('click', clearOnlineKey);
  els.onlineRetry.addEventListener('click', () => { if (onlineEntry) requestOnlineAnalysis(onlineEntry, true); });
  els.onlineErrorSettings.addEventListener('click', () => openOnlineSetup(true));
  els.onlineAgain.addEventListener('click', () => { if (onlineEntry) requestOnlineAnalysis(onlineEntry, true); });
  els.onlineTry.addEventListener('click', launchOnlineSens);
  els.onlineCopy.addEventListener('click', copyOnlineSens);
  [els.aiKey, els.aiModel].forEach((input) => {
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        saveOnlineSettings();
      }
    });
  });
  els.retryLower.addEventListener('click', () => retryWith(0.9));
  els.retrySame.addEventListener('click', startTest);
  els.retryHigher.addEventListener('click', () => retryWith(1.1));
  els.shareResult.addEventListener('click', shareCurrentResult);
  els.clearHistory.addEventListener('click', () => {
    if (!loadHistory().length) return;
    if (window.confirm('Hapus semua riwayat uji di browser ini?')) {
      try { localStorage.removeItem(STORE_KEY); } catch (err) { /* ignore */ }
      renderHistory();
      toast('Riwayat uji dihapus');
    }
  });

  els.gameTable.addEventListener('click', (event) => {
    const button = event.target.closest('[data-game]');
    if (!button) return;
    const gameId = button.dataset.game;
    els.convTo.value = gameId;
    setDot(els.convToDot, gameId);
    renderConverter();
    document.getElementById('konverter').scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast(`${GAMES[gameId].name} dipilih sebagai game tujuan`);
  });

  document.addEventListener('mousemove', (event) => {
    if (!test.running || test.paused) return;
    if (document.pointerLockElement !== els.arena) return;
    const perCount = GAMES[test.gameId].yaw * test.sens;
    const dx = clamp(event.movementX || 0, -320, 320);
    const dy = clamp(event.movementY || 0, -320, 320);
    test.camYaw += dx * perCount;
    test.camPitch = clamp(test.camPitch - dy * perCount, -70, 70);
  });

  document.addEventListener('mousedown', (event) => {
    if (event.button !== 0 || !test.running || test.paused) return;
    if (document.pointerLockElement !== els.arena) return;
    event.preventDefault();
    shoot();
  });

  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement === els.arena) {
      test.locked = true;
      return;
    }
    if (test.running && !test.paused && !test.finished) pauseTest();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && test.running && !test.paused) pauseTest();
  });

  els.arena.addEventListener('contextmenu', (event) => event.preventDefault());

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(() => resizeArena());
    observer.observe(els.arenaWrap);
  } else {
    window.addEventListener('resize', resizeArena);
  }
  window.addEventListener('resize', resizeArena);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && test.running && !test.paused) pauseTest();
  });
}

function initReveal() {
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) return;
  const groups = [];
  document.querySelectorAll('.hero-copy, .hero-visual, .footer-inner').forEach((el) => groups.push([el]));
  document.querySelectorAll('.section').forEach((section) => {
    const items = [...section.querySelectorAll(':scope > .section-head, :scope > .card, :scope > .guide-grid > .guide-card')]
      .filter((el) => el.id !== 'testResults' && el.id !== 'abResults' && el.id !== 'tester');
    if (items.length) groups.push(items);
  });
  const targets = [];
  groups.forEach((items) => items.forEach((el, index) => {
    el.classList.add('reveal');
    el.style.setProperty('--reveal-delay', `${Math.min(index, 4) * 60}ms`);
    targets.push(el);
  }));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
  targets.forEach((el) => observer.observe(el));
}

function init() {
  fillGameSelects();
  setDot(els.convFromDot, els.convFrom.value);
  setDot(els.convToDot, els.convTo.value);
  setDot(els.testGameDot, els.testGame.value);

  els.year.textContent = String(new Date().getFullYear());

  renderConverter();
  renderGamesTable();
  renderHistory();
  renderProPresets();
  updateTestMeta();
  updateModeUi();
  bindEvents();
  initReveal();
  resizeArena();
  showOverlay(idleOverlay(), bindIdle);

  const shared = readSharedResult();
  if (shared) applySharedResult(shared);
}

init();
