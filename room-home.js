// 房間首頁：打開學院先看到墨夜（或莫伊）站在房間裡。
// 上方有日期時間與天氣，左右是圓形按鈕，下方對話框可以聽聲音、點一下換句、長按查字、雙擊看文法。
// 台詞都是固定的（room-lines.js），依時段、天氣、平日週末、學習進度與好感度挑選。
// 另有「聊天」分頁：點話題，角色用固定台詞回覆。
(function () {
  if (typeof ROOM_LINES === 'undefined') return;

  const CH = {
    noctiel: { name: '墨夜', en: 'NOCTIEL', place: '文學部圖書館', bg: 'library.webp', role: '文學部部長・日文講師' },
    moy: { name: '莫伊', en: 'MOY', place: '學生會長室', bg: 'council.webp', role: '學生會長・英文講師' },
  };
  const CITY = { taipei: ['台北', 25.0330, 121.5654], hsinchu: ['新竹', 24.8138, 120.9675] };
  const WEATHER_KEY = 'rosenthal-weather';
  const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
  const ICON = {
    menu: '<path d="M5 8h14M5 12h14M5 16h14"/>',
    more: '<circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/>',
    cal: '<rect x="4.5" y="5.5" width="15" height="14" rx="2"/><path d="M4.5 10h15M9 3.5v4M15 3.5v4"/>',
    hand: '<path d="M8 12.5V6.8a1.4 1.4 0 0 1 2.8 0V11M10.8 10.5V5.5a1.4 1.4 0 0 1 2.8 0v5M13.6 10.5V6.5a1.4 1.4 0 0 1 2.8 0v6.3c0 3.8-2.3 6.7-5.6 6.7-2.3 0-3.6-1-4.9-3l-2-3.2a1.4 1.4 0 0 1 2.3-1.6L8 12.5"/>',
    chat: '<path d="M5 6.5h14v9.5H11l-4 3.2V16H5z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
    book: '<path d="M4 5.5C6.5 4 9.5 4 12 5.5 14.5 4 17.5 4 20 5.5V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0z"/><path d="M12 5.5V19"/>',
    heart: '<path d="M12 19.5s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 9.5c0 5.6-7 10-7 10z"/>',
    sound: '<path d="M5 10v4h3l4 3.5v-11L8 10z"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M17.8 7.2a6.8 6.8 0 0 1 0 9.6"/>',
    refresh: '<path d="M18.5 8.5A7 7 0 1 0 19 13"/><path d="M19 4.5v4h-4"/>',
    swap: '<path d="M7 8h11l-3-3M17 16H6l3 3"/>',
  };
  const svg = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c);
    return e;
  }
  // 從立繪裁出臉部的小圓頭像
  const face = (k, cls) => h('span', { class: 'rh-face ' + (cls || ''), 'aria-hidden': 'true' },
    h('img', { src: k + '-smile-alpha.webp', alt: '', onerror: e => { e.target.onerror = null; e.target.src = k + '-smile.webp'; } }));
  const btn = (cls, label, onclick, extra) => h('button', { type: 'button', class: cls, onclick, ...(extra || {}) }, label);

  // ---- 狀態 ----
  const cur = () => (s.roomChar === 'moy' ? 'moy' : 'noctiel');
  const city = () => (CITY[s.roomCity] ? s.roomCity : 'taipei');
  const showZh = () => s.roomZh !== false;
  let W = null;                 // 天氣資料
  let weatherNote = '';
  const recent = [];            // 最近說過的台詞，避免重複
  let lineNow = null;           // { k, jp, zh, note }
  let typeTimer = 0, clockTimer = 0;
  const chatLog = { noctiel: [], moy: [] };

  // ---- 單字與文法 ----
  const glossJA = new Map();
  for (const [w, r, m] of ROOM_GLOSS_JA) if (!glossJA.has(w)) glossJA.set(w, [w, r, m]);
  try {
    for (const u of (typeof NH_UNITS !== 'undefined' ? NH_UNITS : [])) for (const v of u.vocab || []) {
      const kana = v[0], zh = v[2] || '', note = v[3] || '';
      const form = note.split(/[，（(]/)[0].trim();
      if (form && form !== kana && !/形容詞|的|結尾/.test(form) && form.length <= 6 && !glossJA.has(form)) glossJA.set(form, [form, v[1] || kana, zh]);
      if (kana.length >= 3 && !glossJA.has(kana)) glossJA.set(kana, [kana, v[1] || kana, zh]);
    }
  } catch (e) { /* 沒有手帳資料也能用 */ }
  const glossKeys = [...glossJA.keys()].sort((a, b) => b.length - a.length);
  const glossEN = new Map(ROOM_GLOSS_EN.map(([w, m]) => [w, m]));

  function tokens(text, lang) {
    const out = [];
    if (lang.startsWith('ja')) {
      let i = 0, plain = '';
      while (i < text.length) {
        let hit = null;
        for (const k of glossKeys) if (text.startsWith(k, i)) { hit = k; break; }
        if (hit) { if (plain) { out.push({ t: plain }); plain = ''; } out.push({ t: hit, g: glossJA.get(hit) }); i += hit.length; }
        else plain += text[i++];
      }
      if (plain) out.push({ t: plain });
    } else {
      for (const part of text.split(/([A-Za-z]+(?:'[a-z]+)?)/)) {
        if (!part) continue;
        const key = part.toLowerCase();
        out.push(glossEN.has(key) ? { t: part, g: [part, '', glossEN.get(key)] } : { t: part });
      }
    }
    return out;
  }
  function lineNodes(text, lang) {
    return tokens(text, lang).map(x => x.g ? h('span', { class: 'rh-w', 'data-w': x.g[0], 'data-r': x.g[1], 'data-m': x.g[2] }, x.t) : document.createTextNode(x.t));
  }
  function grammarNotes(line, lang) {
    const notes = [];
    if (line.note) notes.push(line.note);
    if (lang.startsWith('ja')) { for (const [p, n] of ROOM_GRAMMAR_JA) if (line.jp.includes(p) && !notes.includes(n)) notes.push(n); }
    else for (const [re, n] of ROOM_GRAMMAR_EN) if (re.test(line.jp) && !notes.includes(n)) notes.push(n);
    return notes;
  }

  // ---- 挑台詞 ----
  const addDays = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toLocaleDateString('sv-SE'); };
  function slot(hr) { return hr >= 5 && hr < 11 ? 'morning' : hr >= 11 && hr < 14 ? 'noon' : hr >= 14 && hr < 18 ? 'afternoon' : hr >= 18 && hr < 23 ? 'evening' : 'late'; }
  function studyDays(k) {
    if (k === 'noctiel') { const log = (s.nihongo && s.nihongo.log) || {}; return new Set(Object.keys(log).filter(d => log[d] && log[d].n > 0)); }
    return new Set(Array.isArray(s.days) ? s.days : []);
  }
  function streakOf(set) { let d = today(), c = 0; if (!set.has(d)) d = addDays(d, -1); while (set.has(d)) { c++; d = addDays(d, -1); } return c; }
  function gapOf(set) { if (!set.size) return null; const last = [...set].sort().pop(); return Math.round((Date.parse(today()) - Date.parse(last)) / 86400000); }
  function weatherTags() {
    if (!W) return [];
    const c = W.code, t = W.t, tags = [];
    if (c <= 1) tags.push('clear'); else if (c <= 48) tags.push('cloudy'); else if (c >= 71 && c <= 77) tags.push('cold'); else tags.push('rain');
    if (t < 15 && !tags.includes('cold')) tags.push('cold');
    if (t >= 29) tags.push('hot');
    return tags;
  }
  function context(k) {
    const now = new Date(), tags = [[slot(now.getHours()), 3], ['idle', 3]], vars = {};
    for (const w of weatherTags()) tags.push([w, 2]);
    tags.push([[0, 6].includes(now.getDay()) ? 'weekend' : 'weekday', 1]);
    const days = studyDays(k), st = streakOf(days), gap = gapOf(days);
    if (k === 'noctiel') {
      let sm = null; try { sm = window.nhSummary && window.nhSummary(); } catch (e) { sm = null; }
      if (!days.size) tags.push(['nh_none', 3]);
      else if (sm) {
        if (sm.done >= sm.total) tags.push(['nh_done', 3]);
        else { if (!sm.done) tags.push(['nh_zero', 2]); tags.push(['nh_todo', 2]); vars.left = sm.total - sm.done; }
        if (sm.due > 0) { tags.push(['nh_due', 2]); vars.due = sm.due; }
      }
    } else {
      const d = s.dailyTasks && s.dailyTasks[today()];
      tags.push([d && d.en ? 'en_done' : 'en_todo', 2]);
    }
    if (st >= 3) { tags.push(['streak', 2]); vars.streak = st; }
    if (gap != null && gap >= 3) tags.push(['back', 4]);
    const a = Number(s.affection && s.affection[k]) || 0;
    tags.push([a < 3 ? 'aff_low' : a < 10 ? 'aff_mid' : 'aff_high', 1]);
    return { tags, vars };
  }
  const fill = (str, vars) => str.replace(/\{(\w+)\}/g, (m, n) => (vars[n] != null ? vars[n] : m));
  function fromPool(k, list, vars) {
    const fresh = list.filter(x => !recent.includes(k + x[0]));
    const x = (fresh.length ? fresh : list)[Math.floor(Math.random() * (fresh.length ? fresh : list).length)];
    recent.push(k + x[0]); if (recent.length > 14) recent.shift();
    return { k, jp: fill(x[0], vars || {}), zh: fill(x[1], vars || {}), note: x[2] || '' };
  }
  function pickLine(k, forced) {
    const L = ROOM_LINES[k], { tags, vars } = context(k);
    if (forced) return fromPool(k, L[forced], vars);
    const pools = tags.filter(([p]) => L[p] && L[p].length);
    let r = Math.random() * pools.reduce((a, [, w]) => a + w, 0), pick = pools[0][0];
    for (const [p, w] of pools) { if ((r -= w) < 0) { pick = p; break; } }
    return fromPool(k, L[pick], vars);
  }

  // ---- 天氣 ----
  function codeText(c) {
    if (c === 0 || c === 1) return '晴'; if (c === 2) return '晴時多雲'; if (c === 3) return '陰'; if (c === 45 || c === 48) return '霧';
    if (c >= 51 && c <= 57) return '毛毛雨'; if (c >= 61 && c <= 67) return '雨'; if (c >= 71 && c <= 77) return '雪';
    if (c >= 80 && c <= 82) return '陣雨'; if (c >= 95) return '雷雨'; return '—';
  }
  async function loadWeather(force) {
    const c = city();
    try {
      const cache = JSON.parse(localStorage.getItem(WEATHER_KEY) || 'null');
      if (!force && cache && cache.city === c && Date.now() - cache.at < 30 * 60000) { W = cache.data; weatherNote = ''; return; }
    } catch (e) { /* 沒有本機儲存也沒關係 */ }
    const [, lat, lon] = CITY[c];
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FTaipei&forecast_days=1`;
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      W = { t: j.current.temperature_2m, code: j.current.weather_code, max: j.daily.temperature_2m_max[0], min: j.daily.temperature_2m_min[0], pop: j.daily.precipitation_probability_max[0] };
      weatherNote = '';
      try { localStorage.setItem(WEATHER_KEY, JSON.stringify({ city: c, at: Date.now(), data: W })); } catch (e) { /* 略過 */ }
    } catch (e) { W = null; weatherNote = '暫時連不上天氣'; }
  }
  function paintWeather() {
    const box = document.querySelector('.rh-weather');
    if (!box) return;
    box.replaceChildren(...[
      h('div', { class: 'rh-wtop' },
        btn('rh-city', CITY[city()][0], () => { s.roomCity = city() === 'taipei' ? 'hsinchu' : 'taipei'; save(); W = null; paintWeather(); loadWeather(true).then(paintWeather); }, { 'aria-label': '切換天氣城市' }),
        btn('rh-wref', h('span', { html: svg('refresh') }), () => loadWeather(true).then(paintWeather), { 'aria-label': '重新整理天氣' })),
      W ? h('div', { class: 'rh-wnow' }, h('b', { text: Math.round(W.t) + '°' }), h('span', { text: codeText(W.code) }))
        : h('div', { class: 'rh-wnow is-empty' }, h('span', { text: weatherNote || '讀取中' })),
      W ? h('small', { text: `今天 ${Math.round(W.min)}–${Math.round(W.max)}° · 降雨 ${W.pop ?? 0}%` }) : null].filter(Boolean));
  }

  // ---- 時鐘 ----
  function paintClock() {
    const box = document.querySelector('.rh-clock');
    if (!box) { clearInterval(clockTimer); return; }
    const d = new Date(), p = n => String(n).padStart(2, '0');
    box.replaceChildren(
      h('small', { text: `${d.getMonth() + 1}月${d.getDate()}日 · 週${WEEK[d.getDay()]}` }),
      h('div', { class: 'rh-time' }, h('b', { text: `${p(d.getHours())}:${p(d.getMinutes())}` }), h('span', { text: p(d.getSeconds()) })));
  }
  function stopTimers() { clearInterval(clockTimer); clearInterval(typeTimer); }

  // ---- 好感 ----
  function greetOnce(k) {
    s.affection = s.affection || { moy: 0, noctiel: 0 };
    s.visits = s.visits || {};
    const key = k + '-' + today();
    if (!s.visits[key]) { s.visits[key] = true; s.affection[k] = (Number(s.affection[k]) || 0) + 1; save(); }
  }
  const affOf = k => Number(s.affection && s.affection[k]) || 0;

  // ---- 說話 ----
  function speak(text, lang) {
    try { say(text.replace(/[『』「」“”"]/g, ''), lang); } catch (e) { /* 不支援語音 */ }
  }
  function showLine(line, mood) {
    const box = document.querySelector('.rh-box');
    if (!box) return;
    lineNow = line;
    const lang = ROOM_LINES[line.k].lang, p = box.querySelector('.rh-line'), zh = box.querySelector('.rh-zh');
    box.querySelector('.rh-actions').replaceChildren();
    clearInterval(typeTimer);
    p.lang = lang.slice(0, 2);
    zh.textContent = showZh() ? line.zh : '';
    const done = () => { clearInterval(typeTimer); p.classList.remove('is-typing'); p.replaceChildren(...lineNodes(line.jp, lang)); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) done();
    else {
      let i = 0; p.textContent = ''; p.classList.add('is-typing');
      typeTimer = setInterval(() => { if (!p.isConnected) { clearInterval(typeTimer); return; } if (i >= line.jp.length) { done(); return; } p.textContent += line.jp[i++]; }, 34);
    }
    if (mood) setPortrait(line.k, mood);
    if (s.roomVoice) speak(line.jp, lang);
  }
  function finishTyping() {
    const p = document.querySelector('.rh-line');
    if (p && p.classList.contains('is-typing') && lineNow) { clearInterval(typeTimer); p.classList.remove('is-typing'); p.replaceChildren(...lineNodes(lineNow.jp, ROOM_LINES[lineNow.k].lang)); return true; }
    return false;
  }
  function nextLine() {
    if (finishTyping()) return;
    const k = cur();
    showLine(pickLine(k), Math.random() < 0.3 ? 'smile' : 'default');
  }

  // ---- 手勢：點一下、雙擊、長按 ----
  function gestures(el, { tap, dbl, long }) {
    let press = 0, longDone = false, tapT = 0, last = 0, sx = 0, sy = 0;
    const skip = e => e.target.closest('button,a,select');
    el.addEventListener('pointerdown', e => {
      if (skip(e)) return;
      longDone = false; sx = e.clientX; sy = e.clientY;
      const w = e.target.closest('.rh-w');
      clearTimeout(press);
      press = setTimeout(() => { longDone = true; long(w, e); }, 480);
    });
    el.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 10) clearTimeout(press); });
    el.addEventListener('pointercancel', () => clearTimeout(press));
    el.addEventListener('pointerup', e => {
      if (skip(e)) return;
      clearTimeout(press);
      if (longDone) { longDone = false; return; }
      const now = Date.now();
      if (now - last < 320) { clearTimeout(tapT); last = 0; dbl(e); return; }
      last = now;
      tapT = setTimeout(() => tap(e), 320);
    });
    el.addEventListener('contextmenu', e => e.preventDefault());
  }

  // ---- 小視窗與底部面板 ----
  function closePop() { document.querySelector('.rh-pop')?.remove(); }
  function wordPop(w) {
    closePop();
    if (!w) return;
    const ja = /[ぁ-んァ-ン一-龥]/.test(w.dataset.w);
    const r = w.getBoundingClientRect();
    const pop = h('div', { class: 'rh-pop', role: 'dialog', 'aria-label': '單字' },
      h('div', { class: 'rh-pop-head' }, h('b', { lang: ja ? 'ja' : 'en', text: w.dataset.w }),
        w.dataset.r && w.dataset.r !== w.dataset.w ? h('span', { lang: 'ja', text: w.dataset.r }) : null),
      h('p', { text: w.dataset.m }),
      h('div', { class: 'rh-pop-row' },
        btn('rh-mini', '▶ 發音', () => speak(w.dataset.r || w.dataset.w, ja ? 'ja-JP' : 'en-GB')),
        btn('rh-mini', '關閉', closePop)));
    document.body.append(pop);
    const pw = pop.offsetWidth, ph = pop.offsetHeight;
    pop.style.left = Math.max(8, Math.min(innerWidth - pw - 8, r.left + r.width / 2 - pw / 2)) + 'px';
    pop.style.top = Math.max(8, r.top - ph - 10) + 'px';
  }
  function closeSheet() { document.querySelector('.rh-sheet')?.remove(); }
  function sheet(title, ...body) {
    closeSheet(); closePop();
    const wrap = h('div', { class: 'rh-sheet', onclick: e => { if (e.target === wrap) closeSheet(); } },
      h('section', { class: 'rh-panel', role: 'dialog', 'aria-label': title },
        h('div', { class: 'rh-panel-head' }, h('h3', { text: title }), btn('rh-x', '✕', closeSheet, { 'aria-label': '關閉' })),
        ...body));
    document.body.append(wrap);
    wrap.querySelector('.rh-x').focus({ preventScroll: true });
    return wrap;
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closePop(); closeSheet(); } });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.rh-pop,.rh-w')) closePop(); }, true);

  function wordList(line) {
    const lang = ROOM_LINES[line.k].lang, seen = new Set();
    const rows = tokens(line.jp, lang).filter(x => x.g && !seen.has(x.g[0]) && seen.add(x.g[0])).map(x =>
      h('div', { class: 'rh-wrow' },
        h('b', { lang: lang.slice(0, 2), text: x.g[0] }),
        x.g[1] && x.g[1] !== x.g[0] ? h('span', { lang: 'ja', class: 'rh-read', text: x.g[1] }) : h('span'),
        h('span', { text: x.g[2] }),
        btn('rh-mini', '▶', () => speak(x.g[1] || x.g[0], lang), { 'aria-label': '發音' })));
    sheet('這句的單字', h('p', { class: 'rh-src', lang: lang.slice(0, 2), text: line.jp }),
      rows.length ? h('div', { class: 'rh-wlist' }, rows) : h('p', { class: 'rh-muted', text: '這句沒有標出的單字。' }));
  }
  function grammarSheet(line) {
    const lang = ROOM_LINES[line.k].lang, notes = grammarNotes(line, lang);
    sheet('這句的文法',
      h('p', { class: 'rh-src', lang: lang.slice(0, 2), text: line.jp }),
      h('p', { class: 'rh-muted', text: line.zh }),
      notes.length ? h('ul', { class: 'rh-notes' }, notes.map(n => h('li', { text: n }))) : h('p', { text: '這句沒有特別的文法，整句記起來就好。' }),
      btn('rh-mini', '▶ 聽整句', () => speak(line.jp, lang)));
  }

  function scheduleSheet() {
    const d = new Date(), t = (s.dailyTasks && s.dailyTasks[today()]) || {};
    let sm = null; try { sm = window.nhSummary && window.nhSummary(); } catch (e) { sm = null; }
    const row = (label, value, ok) => h('div', { class: 'rh-srow' + (ok ? ' is-ok' : '') }, h('span', { text: label }), h('b', { text: value }));
    sheet(`今日 · ${d.getMonth() + 1}月${d.getDate()}日 週${WEEK[d.getDay()]}`,
      h('div', { class: 'rh-slist' },
        sm ? row('日語手帳', `${sm.done} / ${sm.total}`, sm.done >= sm.total) : null,
        sm ? row('待複習卡片', sm.due ? `${sm.due} 張` : '沒有', !sm.due) : null,
        row('日文任務', t.jp ? '完成' : '還沒做', !!t.jp),
        row('英文任務', t.en ? '完成' : '還沒做', !!t.en)),
      h('div', { class: 'rh-sbtns' },
        btn('rh-wide is-main', '打開今日安排', () => { closeSheet(); go('tasks'); }),
        btn('rh-wide', '打開日語手帳', () => { closeSheet(); go('nihongo'); })));
  }
  function affectionSheet() {
    const k = cur(), c = CH[k], a = affOf(k);
    const tier = a < 3 ? ['初識', 3] : a < 10 ? ['熟悉', 10] : ['親密', null];
    const body = h('div', { class: 'rh-aff' },
      h('img', { src: k + '-smile-alpha.webp', alt: c.name, onerror: e => { e.target.onerror = null; e.target.src = k + '-smile.webp'; } }),
      h('div', {},
        h('p', { class: 'rh-muted', text: c.role }),
        h('p', { class: 'rh-affnum' }, h('b', { text: String(a) }), ' 好感度 · ' + tier[0]),
        h('progress', { value: tier[1] ? a : 1, max: tier[1] || 1 }),
        h('p', { class: 'rh-muted', text: tier[1] ? `再 ${tier[1] - a} 點進入下一階段。每天第一次見面、初次完成課程都會增加。` : '你們已經很親近了。' })));
    const invite = btn('rh-wide is-main', a >= 3 ? '私人邀約' : '私人邀約（好感度 3 開啟）', () => privateScene2(k));
    if (a < 3) invite.disabled = true;
    sheet(c.name + ' ' + c.en, body, h('div', { class: 'rh-sbtns' }, invite, btn('rh-wide', '私人相冊', () => { closeSheet(); gallery(); })));
  }
  function privateScene2(k) {
    s.album = s.album || {}; s.album[k] = true; save();
    const art = (typeof eventArt !== 'undefined' && eventArt[k]) || null;
    setPortrait(k, 'smile');
    const text = k === 'moy' ? '「小貓，今天想說什麼都可以。你慢慢說，我聽著。」莫伊將茶杯和蛋糕推到你手邊。' : '「小貓，這封信是留給妳的。」墨夜將蓋著銀色月牙封蠟的信推到你手邊。';
    sheet(k === 'moy' ? '紅茶與蛋糕' : '月夜遞信',
      art ? h('img', { class: 'rh-cg', src: art.file, alt: CH[k].name + '・' + art.caption }) : null,
      h('p', { text }));
  }
  function menuSheet() {
    const places = [['日語手帳', 'nihongo'], ['日文課程', 'daily'], ['五十音', 'kana'], ['歌詞閱覽室', 'lyrics'], ['英文課程', 'course'], ['商務英文', 'business'], ['考試中心', 'english'], ['玻璃花房', 'story'], ['私人相冊', 'gallery'], ['單字圖鑑', 'cards'], ['私人宿舍', 'notes']];
    sheet('校園',
      h('p', { class: 'rh-muted', text: `Lv. ${1 + Math.floor((s.xp || 0) / 100)} · ${s.xp || 0} EXP` }),
      h('div', { class: 'rh-grid' }, places.map(([label, p]) => btn('rh-place', label, () => { closeSheet(); p === 'gallery' ? gallery() : go(p); }))));
  }
  function settingsSheet() {
    const toggle = (label, on, set) => {
      const b = btn('rh-toggle' + (on ? ' is-on' : ''), h('span', { text: label }), () => { set(!b.classList.contains('is-on')); save(); b.classList.toggle('is-on'); b.setAttribute('aria-pressed', String(b.classList.contains('is-on'))); }, { 'aria-pressed': String(on) });
      b.append(h('i', { 'aria-hidden': 'true' }));
      return b;
    };
    const cities = h('div', { class: 'rh-seg' }, Object.entries(CITY).map(([key, [name]]) => {
      const b = btn('rh-segb' + (city() === key ? ' is-on' : ''), name, () => {
        s.roomCity = key; save(); cities.querySelectorAll('button').forEach(x => x.classList.toggle('is-on', x === b));
        W = null; paintWeather(); loadWeather(true).then(paintWeather);
      });
      return b;
    }));
    sheet('設定',
      h('p', { class: 'rh-label', text: '天氣城市' }), cities,
      toggle('自動唸出台詞', !!s.roomVoice, v => { s.roomVoice = v; }),
      toggle('顯示中文翻譯', showZh(), v => { s.roomZh = v; const z = document.querySelector('.rh-zh'); if (z && lineNow) z.textContent = v ? lineNow.zh : ''; }));
  }

  // ---- 房間 ----
  function switchChar() {
    s.roomChar = cur() === 'moy' ? 'noctiel' : 'moy';
    save();
    roomView();
  }
  function touch() {
    const stage = document.querySelector('.rh-stage');
    if (!stage) return;
    const close = stage.classList.toggle('is-close');
    const k = cur();
    if (close) showLine(pickLine(k, 'touch'), Math.random() < 0.5 ? 'smile' : 'tease');
    else showLine(pickLine(k), 'default');
  }
  function teach() {
    const k = cur();
    showLine(pickLine(k, 'teach'), 'teach');
    const dest = k === 'moy' ? (s.en === null ? 'english' : 'course') : 'nihongo';
    document.querySelector('.rh-actions').replaceChildren(btn('rh-go', '前往課程 ›', () => go(dest)));
  }
  function side(icon, label, fn, cls) {
    return h('button', { type: 'button', class: 'rh-side ' + (cls || ''), onclick: fn, 'aria-label': label },
      h('span', { class: 'rh-orb', html: svg(icon) }), h('span', { class: 'rh-tag', text: label }));
  }
  function roomView() {
    const k = cur(), c = CH[k], v = $('view');
    stopTimers(); closeSheet(); closePop();
    document.body.classList.remove('in-room', 'campus-detail');
    document.body.classList.add('room-home');
    v.hidden = false;
    const other = k === 'moy' ? 'noctiel' : 'moy';
    const motes = h('div', { class: 'rh-motes', 'aria-hidden': 'true' },
      Array.from({ length: 14 }, (_, i) => h('i', { style: `left:${(i * 37) % 100}%;animation-delay:-${(i * 1.7) % 12}s;animation-duration:${10 + (i % 5) * 2}s` })));
    const box = h('div', { class: 'rh-box', tabindex: '0', 'aria-label': '對話框，點一下換下一句', onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { if (e.target === box) { e.preventDefault(); nextLine(); } } } },
      h('div', { class: 'rh-name' }, h('b', { text: c.name }), h('span', { text: c.en })),
      btn('rh-voice', h('span', { html: svg('sound') }), () => lineNow && speak(lineNow.jp, ROOM_LINES[k].lang), { 'aria-label': '聽聲音' }),
      h('p', { class: 'rh-line' }),
      h('p', { class: 'rh-zh' }),
      h('div', { class: 'rh-actions' }),
      h('div', { class: 'rh-foot' },
        h('span', {}, btn('rh-hint', '長按查字', () => lineNow && wordList(lineNow)), ' · ', btn('rh-hint', '雙擊看文法', () => lineNow && grammarSheet(lineNow))),
        h('span', { class: 'rh-next', text: '點一下，再說一句 ▾' })));
    box.querySelector('.rh-voice').append(h('span', { text: '聽聲音' }));
    gestures(box, { tap: () => nextLine(), dbl: () => lineNow && grammarSheet(lineNow), long: w => (w ? wordPop(w) : lineNow && wordList(lineNow)) });

    const root = h('div', { class: 'rh', 'data-char': k, style: `--rh-bg:url(${c.bg})` },
      h('div', { class: 'rh-bg', 'aria-hidden': 'true' }), motes,
      h('div', { class: 'rh-stage' }, h('img', { id: 'portrait', alt: c.name })),
      h('div', { class: 'rh-top' },
        btn('rh-round', h('span', { html: svg('menu') }), menuSheet, { 'aria-label': '校園選單' }),
        h('button', { type: 'button', class: 'rh-avatar', onclick: switchChar, 'aria-label': `換成${CH[other].name}` },
          face(k), h('span', { class: 'rh-swap', html: svg('swap') })),
        btn('rh-round', h('span', { html: svg('more') }), settingsSheet, { 'aria-label': '設定' })),
      h('div', { class: 'rh-widgets' }, h('div', { class: 'rh-clock' }), h('div', { class: 'rh-weather' })),
      h('div', { class: 'rh-col rh-left' }, side('cal', '日程', scheduleSheet), side('hand', '摸摸他', touch)),
      h('div', { class: 'rh-col rh-right' }, side('chat', '聊天', () => go('chat')), side('book', '授課', teach), side('heart', c.name, affectionSheet, 'is-heart')),
      box);
    v.replaceChildren(root);
    setPortrait(k, 'default');
    greetOnce(k);
    paintClock(); clockTimer = setInterval(paintClock, 1000);
    paintWeather();
    loadWeather(false).then(paintWeather);
    showLine(pickLine(k, slot(new Date().getHours())), 'default');
  }

  // ---- 聊天 ----
  function chatReply(k, topic) {
    const L = ROOM_LINES[k], hr = new Date().getHours();
    if (topic === 'weather') {
      const ws = weatherTags().filter(t => L[t]);
      return ws.length ? pickLine(k, ws[Math.floor(Math.random() * ws.length)]) : fromPool(k, L.chat.weather);
    }
    if (topic === 'night' && hr >= 6 && hr < 20) return fromPool(k, L.chat.early);
    return fromPool(k, L.chat[topic]);
  }
  function bubble(m) {
    if (m.me) return h('div', { class: 'rc-msg is-me' }, h('p', { class: 'rc-b', text: m.text }));
    const lang = ROOM_LINES[m.line.k].lang;
    const b = h('div', { class: 'rc-b' }, h('p', { class: 'rc-jp', lang: lang.slice(0, 2) }, lineNodes(m.line.jp, lang)), showZh() ? h('small', { text: m.line.zh }) : null);
    gestures(b, { tap: () => speak(m.line.jp, lang), dbl: () => grammarSheet(m.line), long: w => (w ? wordPop(w) : wordList(m.line)) });
    return h('div', { class: 'rc-msg' }, face(m.line.k, 'rc-face'), b);
  }
  function chatView() {
    const k = cur(), c = CH[k], other = k === 'moy' ? 'noctiel' : 'moy', log = chatLog[k], v = $('view');
    document.body.classList.remove('room-home');
    if (!log.length) log.push({ line: pickLine(k, slot(new Date().getHours())) });
    const list = h('div', { class: 'rc-log', 'aria-live': 'polite' }, log.map(bubble));
    const chips = h('div', { class: 'rc-chips' }, ROOM_TOPICS[k].map(([key, label]) => btn('rc-chip', label, () => {
      log.push({ me: true, text: label });
      list.append(bubble(log[log.length - 1]));
      const dots = h('div', { class: 'rc-msg rc-typing', 'aria-label': `${c.name}正在輸入` }, h('p', { class: 'rc-b', text: '…' }));
      list.append(dots); dots.scrollIntoView({ block: 'end', behavior: 'smooth' });
      chips.querySelectorAll('button').forEach(b => { b.disabled = true; });
      setTimeout(() => {
        const m = { line: chatReply(k, key) };
        log.push(m); if (log.length > 40) log.splice(0, log.length - 40);
        dots.replaceWith(bubble(m));
        chips.querySelectorAll('button').forEach(b => { b.disabled = false; });
        list.lastChild.scrollIntoView({ block: 'end', behavior: 'smooth' });
        if (s.roomVoice) speak(m.line.jp, ROOM_LINES[k].lang);
      }, 700);
    })));
    v.replaceChildren(h('div', { class: 'rc', 'data-char': k },
      h('div', { class: 'rc-head' },
        face(k, 'rc-headface'),
        h('div', {}, h('b', { text: c.name }), h('small', { text: c.place })),
        btn('rc-switch', `換成${CH[other].name}`, () => { s.roomChar = other; save(); chatView(); })),
      list, h('p', { class: 'rc-hint', text: '點訊息聽聲音 · 長按查字 · 雙擊看文法' }), chips));
    requestAnimationFrame(() => list.lastChild && list.lastChild.scrollIntoView({ block: 'end' }));
  }

  // ---- 接上學院 ----
  const baseRender = render;
  render = function () {
    if (page === 'home') { roomView(); return; }
    stopTimers(); closeSheet(); closePop();
    document.body.classList.remove('room-home');
    if (page === 'chat') { save(); campusDetail(); chatView(); return; }
    baseRender();
  };
  campusHome = function () {
    clearInterval(roomTimer);
    page = 'home';
    roomView();
    window.scrollTo(0, 0);
  };
  const baseDetail = campusDetail;
  campusDetail = function () { stopTimers(); closeSheet(); closePop(); document.body.classList.remove('room-home'); baseDetail(); };
  enterRoom = function (k) { s.roomChar = k === 'moy' ? 'moy' : 'noctiel'; save(); campusHome(); };
  leaveRoom = campusHome;
  window.roomHome = { pickLine, tokens, grammarNotes, context, chatReply };

  document.head.append(h('style', {}, `
body.room-home{padding-bottom:0}
body.room-home header,body.room-home footer,body.room-home main>:not(#view){display:none!important}
body.room-home main{max-width:none;padding:0}
body.room-home #view{padding:0;margin:0;border:0;border-radius:0;background:transparent}
.rh{position:relative;height:calc(100vh - 76px);height:calc(100svh - 76px - env(safe-area-inset-bottom));min-height:600px;overflow:hidden;color:#eee7de;
  -webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.rh-bg{position:absolute;inset:0;background:linear-gradient(180deg,#141a18cc 0%,#141a1800 22%,#141a1800 55%,#141a18ee 100%),var(--rh-bg) center/cover no-repeat}
.rh-motes{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.rh-motes i{position:absolute;top:-6px;width:4px;height:4px;border-radius:50%;background:#f6ead2;opacity:.55;box-shadow:0 0 6px #efdcb4;animation:rh-fall linear infinite}
@keyframes rh-fall{from{transform:translate(0,-10px)}to{transform:translate(30px,105vh)}}
.rh-stage{position:absolute;inset:0;pointer-events:none}
.rh #portrait{position:absolute;left:50%;bottom:140px;height:calc(100% - 210px);width:auto;max-width:none;transform:translateX(-50%);transform-origin:50% 12%;transition:transform .3s ease;filter:drop-shadow(0 10px 24px #000a)}
.rh-stage.is-close #portrait{transform:translateX(-50%) scale(1.38)}
.rh-top{position:absolute;top:10px;left:12px;right:12px;display:flex;justify-content:space-between;align-items:center;z-index:3}
.rh button{margin:0;min-width:0}
.rh-round{width:44px;height:44px;padding:0;border-radius:50%;display:grid;place-items:center;background:#1b2220cc;border:1px solid #a38c6b;color:#efdcb4}
.rh-round svg,.rh-orb svg,.rh-voice svg,.rh-wref svg{width:22px;height:22px;display:block}
.rh-avatar{position:relative;width:52px;height:52px;padding:0;border-radius:50%;overflow:visible;background:#2a3430;border:1px solid #efdcb4;box-shadow:0 0 0 3px #1b2220cc}
.rh-face{position:relative;display:block;overflow:hidden;border-radius:50%;background:#2a3430}
.rh-face img{position:absolute;left:50%;top:-5%;width:280%;max-width:none;height:auto;transform:translateX(-50%)}
.rh-avatar .rh-face{width:100%;height:100%}
.rh-swap{position:absolute;right:-6px;bottom:-4px;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:#633b49;border:1px solid #efdcb4;color:#f6ead2}
.rh-swap svg{width:13px;height:13px}
.rh-widgets{position:absolute;top:70px;left:12px;right:12px;display:flex;justify-content:space-between;gap:10px;z-index:3}
.rh-clock,.rh-weather{min-width:0;max-width:48%;padding:8px 12px;border-radius:12px;background:#1b2220c7;border:1px solid #a38c6b88;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);line-height:1.3}
.rh-clock small,.rh-weather small{display:block;font-size:11px;color:#c5b29a;letter-spacing:.04em}
.rh-time b{font-size:28px;font-weight:600;letter-spacing:.02em}
.rh-time span{font-size:12px;color:#c5b29a;margin-left:3px}
.rh-weather{text-align:right}
.rh-wtop{display:flex;justify-content:flex-end;align-items:center;gap:2px}
.rh-city,.rh-wref{min-height:28px;padding:0 4px;background:transparent;border:0;color:#eee7de;font-size:12px}
.rh-wref svg{width:15px;height:15px}
.rh-wnow{display:flex;justify-content:flex-end;align-items:baseline;gap:6px}
.rh-wnow b{font-size:26px;font-weight:600}
.rh-wnow.is-empty{font-size:12px;color:#c5b29a;min-height:28px;align-items:center}
.rh-col{position:absolute;top:168px;display:flex;flex-direction:column;gap:14px;z-index:3}
.rh-left{left:10px}.rh-right{right:10px}
.rh-side{display:flex;flex-direction:column;align-items:center;gap:4px;padding:0;background:transparent;border:0;color:#eee7de}
.rh-orb{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#3a4641,#1b2220);border:1px solid #a38c6b;box-shadow:0 4px 12px #0008;color:#efdcb4}
.rh-side.is-heart .rh-orb{background:radial-gradient(circle at 35% 30%,#8a5466,#633b49 60%,#3f2530);color:#f6ead2}
.rh-tag{font-size:11px;letter-spacing:.08em;padding:1px 8px;border-radius:10px;background:#1b2220cc;border:1px solid #a38c6b66}
.rh-box{position:absolute;left:12px;right:12px;bottom:32px;z-index:4;padding:20px 16px 8px;border-radius:14px;background:linear-gradient(180deg,#1f2825f2,#151b19fa);border:1px solid #a38c6b;box-shadow:0 0 0 1px #0006 inset,0 10px 30px #000c;cursor:pointer;outline-offset:3px}
.rh-box::after{content:"";position:absolute;inset:4px;border:1px solid #a38c6b33;border-radius:10px;pointer-events:none}
.rh-name{position:absolute;top:-14px;left:14px;display:flex;white-space:nowrap;align-items:baseline;gap:8px;padding:3px 14px;border-radius:14px;background:#2a3430;border:1px solid #efdcb4;font-size:14px}
.rh-name span{font-size:11px;letter-spacing:.24em;color:#c5b29a}
.rh-voice{position:absolute;top:-15px;right:14px;display:flex;align-items:center;gap:4px;min-height:30px;padding:2px 12px;border-radius:15px;background:#633b49;border:1px solid #efdcb4;color:#f6ead2;font-size:13px}
.rh-voice svg{width:17px;height:17px}
.rh-line{margin:4px 0 2px;min-height:3.3em;font-size:1.13rem;line-height:1.65;font-family:"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",Georgia,"Noto Serif TC",serif}
.rh-line:lang(en){font-family:Georgia,"Noto Serif TC",serif}
.rh-w{border-bottom:1px dotted #c5b29a99}
.rh-zh{margin:0 0 4px;min-height:1.4em;font-size:13px;color:#c5b29a;line-height:1.5}
.rh-actions:empty{display:none}
.rh-actions{margin:4px 0}
.rh-go{min-height:40px;padding:4px 16px;border-radius:8px;background:#633b49;border:1px solid #efdcb4;color:#f6ead2}
.rh-foot{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11px;color:#a8977d;letter-spacing:.04em;border-top:1px solid #a38c6b33;padding-top:4px}
.rh-hint{min-height:30px;padding:0 2px;background:transparent;border:0;color:#a8977d;font-size:11px;text-decoration:underline dotted #a38c6b77}
.rh-next{white-space:nowrap}
.rh-pop{position:fixed;z-index:70;max-width:min(300px,calc(100vw - 16px));padding:10px 12px;border-radius:10px;background:#2a3430;border:1px solid #efdcb4;box-shadow:0 8px 24px #000c;color:#eee7de}
.rh-pop-head{display:flex;gap:10px;align-items:baseline}
.rh-pop-head b{font-size:1.25rem}
.rh-pop-head span{color:#c5b29a}
.rh-pop p{margin:4px 0 8px}
.rh-pop-row{display:flex;gap:8px}
.rh-mini{min-height:36px;margin:0;padding:2px 12px;font-size:13px}
.rh-sheet{position:fixed;inset:0;z-index:60;display:flex;align-items:flex-end;justify-content:center;background:#000a}
.rh-panel{width:min(560px,100%);max-height:82vh;overflow:auto;padding:14px 16px calc(18px + env(safe-area-inset-bottom));border-radius:16px 16px 0 0;background:#262f2b;border:1px solid #a38c6b;border-bottom:0;box-shadow:0 -10px 30px #000c}
.rh-panel-head{display:flex;justify-content:space-between;align-items:center}
.rh-panel-head h3{margin:.2em 0;letter-spacing:.08em}
.rh-x{width:44px;height:44px;margin:0;padding:0;background:transparent;border:0;color:#c5b29a;font-size:18px}
.rh-muted{color:#c5b29a;font-size:14px}
.rh-src{font-size:1.15rem;line-height:1.7;margin:.4em 0 .2em}
.rh-notes{padding-left:1.2em;margin:.6em 0}
.rh-notes li{margin:.35em 0;line-height:1.6}
.rh-wlist{display:grid;gap:6px;margin:8px 0}
.rh-wrow{display:grid;grid-template-columns:auto auto minmax(0,1fr) auto;gap:10px;align-items:center;padding:6px 10px;border-radius:8px;background:#1f2725;border:1px solid #a38c6b44}
.rh-read{color:#c5b29a;font-size:13px}
.rh-slist{display:grid;gap:8px;margin:8px 0 14px}
.rh-srow{display:flex;justify-content:space-between;padding:10px 12px;border-radius:8px;background:#1f2725;border:1px solid #a38c6b55}
.rh-srow.is-ok b{color:#b4d2ad}
.rh-sbtns{display:grid;gap:8px}
.rh-wide{width:100%;min-height:46px;margin:0}
.rh-wide.is-main{background:#633b49;border-color:#efdcb4}
.rh-wide:disabled{opacity:.5}
.rh-aff{display:flex;gap:14px;align-items:center;margin-bottom:14px}
.rh-aff img{width:96px;height:128px;object-fit:cover;object-position:50% 8%;border-radius:8px;border:1px solid #a38c6b;background:#1f2725;flex:none;max-width:none}
.rh-aff p{margin:.3em 0}
.rh-affnum b{font-size:1.8rem;margin-right:6px;color:#efdcb4}
.rh-aff progress{width:100%}
.rh-cg{width:100%;height:auto;border-radius:8px;border:1px solid #a38c6b;margin:6px 0}
.rh-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:8px}
.rh-place{min-height:56px;margin:0;padding:6px 4px;font-size:14px}
.rh-label{margin:.6em 0 .3em;color:#c5b29a;font-size:13px}
.rh-seg{display:flex;gap:8px;margin-bottom:12px}
.rh-segb{flex:1;min-height:44px;margin:0}
.rh-segb.is-on{background:#633b49;border-color:#efdcb4}
.rh-toggle{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:50px;margin:6px 0 0;padding:6px 14px}
.rh-toggle i{position:relative;width:44px;height:24px;border-radius:12px;background:#1b2220;border:1px solid #a38c6b}
.rh-toggle i::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#a8977d;transition:left .2s}
.rh-toggle.is-on i{background:#633b49}
.rh-toggle.is-on i::after{left:23px;background:#f6ead2}
.rc{display:flex;flex-direction:column;min-height:calc(100svh - 120px)}
.rc-head{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:12px;padding:8px 4px 10px;background:#222a28;border-bottom:1px solid #a38c6b66}
.rc-headface{width:48px;height:48px;border:1px solid #efdcb4;flex:none}
.rc-head div{display:flex;flex-direction:column;flex:1;min-width:0}
.rc-head small{font-size:11px;color:#c5b29a;line-height:1.4}
.rc-switch{min-height:40px;margin:0;padding:4px 10px;font-size:13px;flex:none}
.rc-log{flex:1;display:flex;flex-direction:column;gap:10px;padding:14px 0}
.rc-msg{display:flex;gap:8px;align-items:flex-end;max-width:88%}
.rc-msg.is-me{align-self:flex-end}
.rc-face{width:34px;height:34px;border:1px solid #a38c6b;flex:none}
.rc-hint{margin:0;font-size:11px;color:#a8977d;text-align:center;letter-spacing:.06em}
.rc-b{margin:0;padding:10px 13px;border-radius:14px 14px 14px 4px;background:#2f3a35;border:1px solid #a38c6b77;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;cursor:pointer}
.rc-b small{display:block;margin-top:4px;color:#c5b29a;font-size:12px;line-height:1.5}
.rc-jp{margin:0;font-size:1.05rem;line-height:1.65}
.rc-jp:lang(ja){font-family:"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif}
.rc-msg.is-me .rc-b{border-radius:14px 14px 4px 14px;background:#633b49;border-color:#c5b29a;cursor:auto}
.rc-typing .rc-b{letter-spacing:.3em;color:#c5b29a}
.rc-chips{position:sticky;bottom:calc(76px + env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;gap:8px;padding:10px 0;background:linear-gradient(180deg,#222a2800,#222a28 30%)}
.rc-chip{min-height:40px;margin:0;padding:4px 14px;border-radius:20px;font-size:14px;background:#2a3430;border:1px solid #a38c6b}
@media (prefers-reduced-motion: reduce){.rh-motes{display:none}.rh #portrait{transition:none}}
@media(min-width:760px){.rh{max-width:560px;margin:12px auto 0;border:1px solid #a38c6b;border-radius:16px;height:calc(100svh - 110px)}}
`));

  if (page === 'home') campusHome();
})();
