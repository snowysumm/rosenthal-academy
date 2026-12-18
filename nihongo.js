// 墨夜的日語手帳 · V1.7.0
// 多鄰國式每日 15 分鐘課程，以 FSRS 排程穿插全模組複習。
// 進度存在主存檔 s.nihongo，沿用既有的本機存檔、備份與雲端同步。
(() => {
  const W = [0.4072, 1.1829, 3.1262, 15.4722, 7.2102, 0.5316, 1.0651, 0.0234, 1.616, 0.1544, 1.0824, 1.9813, 0.0953, 0.2975, 2.2042, 0.2407, 2.9466, 0.5034, 0.6567];
  const DECAY = -0.5, FACTOR = 19 / 81, RETENTION = 0.9;
  const TASKS = [
    ['vocab', '單字與複習', 4],
    ['grammar', '文法與造句', 4],
    ['listen', '情景聽力', 3],
    ['read', '閱讀與句子解析', 2],
    ['write', '漢字・跟讀・寫作', 2],
  ];
  const GOOD = ['正解。這個你記住了。', '很好，小貓。', 'そう、その通り。', '嗯，今天的狀態不錯。', '對了。我就知道你會。'];
  const MISS = ['沒關係，我們再看一次。', '差一點。看看我寫的說明。', '這裡很多人會搞混，不是你的問題。', '我記下來了，等一下會再考你一次。'];

  // ---------- FSRS ----------
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const initD = g => clamp(W[4] - Math.exp(W[5] * (g - 1)) + 1, 1, 10);
  const retrievability = (t, S) => Math.pow(1 + FACTOR * t / S, DECAY);
  const interval = S => Math.max(1, Math.round(S / FACTOR * (Math.pow(RETENTION, 1 / DECAY) - 1)));
  const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  function addDays(d, n) { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toLocaleDateString('sv-SE'); }

  // g: 1 = 答錯（Again），3 = 答對（Good）
  function schedule(card, g, now) {
    if (!card || !card.reps) {
      const S = W[g - 1];
      return { d: initD(g), s: S, reps: 1, lapses: g === 1 ? 1 : 0, last: now, due: addDays(now, g === 1 ? 1 : interval(S)) };
    }
    const t = Math.max(0, dayDiff(card.last, now));
    const R = retrievability(t, card.s);
    let S;
    if (t === 0) S = card.s * Math.exp(W[17] * (g - 3 + W[18]));
    else if (g === 1) S = Math.min(card.s, W[11] * Math.pow(card.d, -W[12]) * (Math.pow(card.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)));
    else S = card.s * (1 + Math.exp(W[8]) * (11 - card.d) * Math.pow(card.s, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1));
    S = Math.max(0.1, S);
    let d = card.d - W[6] * (g - 3);
    d = clamp(W[7] * initD(4) + (1 - W[7]) * d, 1, 10);
    return { d, s: S, reps: card.reps + 1, lapses: card.lapses + (g === 1 ? 1 : 0), last: now, due: addDays(now, g === 1 ? 1 : interval(S)) };
  }

  // ---------- 存檔 ----------
  function st() {
    const n = s.nihongo && typeof s.nihongo === 'object' && !Array.isArray(s.nihongo) ? s.nihongo : (s.nihongo = {});
    for (const k of ['cards', 'unitDone', 'wrong', 'log', 'writing']) if (!n[k] || typeof n[k] !== 'object' || Array.isArray(n[k])) n[k] = {};
    return n;
  }
  function todayLog() { const l = st().log; return l[today()] ??= { n: 0, ok: 0, sec: 0, tasks: {} }; }
  const unitById = id => NH_UNITS.find(u => u.id === id);
  const unitDone = u => TASKS.every(([k]) => st().unitDone[u.id]?.[k]);
  function currentUnit() { return NH_UNITS.find(u => !unitDone(u)) || null; }
  function unlocked(i) { return i === 0 || unitDone(NH_UNITS[i - 1]); }
  function dueList(types) {
    const t = today(), cards = st().cards;
    return Object.entries(cards)
      .filter(([id, c]) => c.due <= t && types.includes(id[0]) && unitById(id.split('|')[1]))
      .sort((a, b) => (b[1].lapses - a[1].lapses) || a[1].due.localeCompare(b[1].due))
      .map(([id]) => id);
  }
  const dueCount = () => dueList('vgblra').length;

  // ---------- 小工具 ----------
  function el(tag, attrs = {}, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : String(k));
    return e;
  }
  const pickOne = a => a[Math.floor(Math.random() * a.length)];
  function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const pad = n => String(n).padStart(2, '0');

  // ---------- 語音 ----------
  function speak(text, who) {
    return new Promise(done => {
      if (!('speechSynthesis' in window)) { done(); return; }
      const u = new SpeechSynthesisUtterance(text.replace(/[　 ]/g, ''));
      u.lang = 'ja-JP'; u.rate = 0.85;
      u.pitch = who === '墨夜' ? 0.8 : who === '小貓' ? 1.2 : 1;
      const v = speechSynthesis.getVoices().find(x => x.lang === 'ja-JP' || x.lang === 'ja_JP');
      if (v) u.voice = v;
      u.onend = u.onerror = () => done();
      speechSynthesis.speak(u);
    });
  }
  function playBtn(text, label = '▶ 播放', who) {
    return el('button', { class: 'nh-play', onclick: () => { window.speechSynthesis?.cancel(); speak(text, who); } }, label);
  }
  async function playLines(lines) {
    window.speechSynthesis?.cancel();
    for (const [who, jp] of lines) await speak(jp, who);
  }

  // ---------- 題目資料 ----------
  const vocabPool = () => NH_UNITS.filter((u, i) => unlocked(i)).flatMap(u => u.vocab);
  function vocabQuestion(u, i, mode) {
    const w = u.vocab[i], pool = vocabPool().filter(x => x[0] !== w[0]);
    const wrong = shuffle(pool).slice(0, 3);
    if (mode === 'reverse') {
      const opts = shuffle([w, ...wrong]);
      return { prompt: el('div', {}, el('p', { class: 'nh-hint', text: '選出對應的日文' }), el('p', { class: 'nh-big', text: w[2] })),
        opts: opts.map(x => x[0]), a: opts.indexOf(w), why: `${w[0]}${w[3] ? '（' + w[3] + '）' : ''}：${w[2]}`, say: w[0], label: w[2] + ' → ' + w[0], src: findSource(u, w[0]) };
    }
    const opts = shuffle([w, ...wrong]);
    const listen = mode === 'listen';
    return { prompt: el('div', {}, el('p', { class: 'nh-hint', text: listen ? '聽發音，選出意思' : '選出意思' }),
        listen ? el('p', {}, playBtn(w[0], '▶ 再聽一次')) : el('p', { class: 'nh-big nh-jp', text: w[0] }), listen ? null : playBtn(w[0])),
      opts: opts.map(x => x[2]), a: opts.indexOf(w), why: `${w[0]}${w[3] ? '（' + w[3] + '）' : ''}：${w[2]}`, say: null, autoplay: listen ? w[0] : null, label: w[0] + ' → ' + w[2], src: findSource(u, w[0]) };
  }
  function grammarQuestion(u, i) {
    const g = u.grammar[i], [q, o, a, why] = g.q, opts = shuffle(o.map((x, j) => [x, j === a]));
    return { prompt: el('div', {}, el('p', { class: 'nh-hint', text: '＿＿に 入る ものは どれですか（選出填入空格的答案）' }), el('p', { class: 'nh-big nh-jp', text: q })),
      opts: opts.map(x => x[0]), a: opts.findIndex(x => x[1]), why: `${g.pt}：${why}`, label: q, src: { jp: g.ex[0], zh: g.ex[1], where: '文法例句 · ' + g.pt } };
  }
  function contextQuestion(u, kind) {
    const src = kind === 'l' ? u.dialogue.q : u.reading.q, [q, o, a, why] = src;
    const opts = shuffle(o.map((x, j) => [x, j === a]));
    const ctx = kind === 'l'
      ? el('div', {}, el('p', { class: 'nh-hint', text: '情景聽力 · ' + u.dialogue.scene }), playBtnLines(u.dialogue.lines), el('details', {}, el('summary', { text: '看對話文字' }), dialogueText(u.dialogue.lines)))
      : (() => { const m = markedText(u.reading.text, u.vocab); return el('div', {}, el('p', { class: 'nh-hint', text: '讀解 · 讀完回答問題' }), m.p, playBtn(u.reading.text)); })();
    return { prompt: el('div', {}, ctx, el('p', { class: 'nh-big nh-jp', text: q })), opts: opts.map(x => x[0]), a: opts.findIndex(x => x[1]), why, label: q, src: contextSource(u, kind, why) };
  }
  function analysisQuestion(u) {
    const p = u.analysis.pick, opts = shuffle(p.opts.map((x, j) => [x, j === p.a]));
    return { prompt: el('div', {}, el('p', { class: 'nh-hint', text: '句子解析' }), el('p', { class: 'nh-big nh-jp', text: p.q })),
      opts: opts.map(x => x[0][0]), a: opts.findIndex(x => x[1]), why: p.opts[p.a][2], label: p.q, analysis: p.opts, src: { jp: u.analysis.s, zh: u.analysis.zh, where: '句子解析原句' } };
  }
  function playBtnLines(lines) { return el('button', { class: 'nh-play', onclick: () => playLines(lines) }, '▶ 播放整段對話'); }
  function dialogueText(lines) {
    return el('div', { class: 'nh-dialogue' }, lines.map(([who, jp, zh]) => el('p', {}, el('b', { text: who + '：' }), el('span', { class: 'nh-jp', text: jp }), el('small', { text: zh }))));
  }

  // ---------- 原文出處 ----------
  const norm = x => String(x).replace(/[\s　]/g, '');
  function unitSentences(u) {
    const out = [];
    u.dialogue.lines.forEach(([who, jp, zh]) => out.push({ jp, zh, where: '對話 · ' + who, who }));
    u.grammar.forEach(g => out.push({ jp: g.ex[0], zh: g.ex[1], where: '文法例句 · ' + g.pt }));
    u.reading.text.split(/(?<=。)/).map(x => x.trim()).filter(Boolean).forEach(jp => out.push({ jp, zh: null, where: '讀解' }));
    out.push({ jp: u.analysis.s, zh: u.analysis.zh, where: '句子解析' });
    out.push({ jp: u.shadow[0], zh: u.shadow[1], where: '跟讀' });
    return out;
  }
  function findSource(u, needle, only) {
    const n = norm(needle); if (!u || !n) return null;
    return unitSentences(u).find(x => (!only || x.where.startsWith(only)) && norm(x.jp).includes(n)) || null;
  }
  const quotesIn = t => [...String(t).matchAll(/「([^」]+)」/g)].map(m => m[1]);
  function contextSource(u, kind, why) {
    for (const q of quotesIn(why)) {
      const parts = q.split(/(?<=。)/).map(x => x.trim()).filter(Boolean);
      const hit = findSource(u, parts[0] || q, kind === 'l' ? '對話' : '讀解');
      if (hit) return kind === 'r' && parts.length > 1 ? { jp: q, zh: null, where: '讀解' } : hit;
    }
    return kind === 'l' ? null : { jp: u.reading.text, zh: u.reading.zh, where: '讀解全文' };
  }
  function quoteBox(src) {
    return el('blockquote', { class: 'nh-quote' }, el('small', { text: '原文 · ' + src.where }),
      el('p', { class: 'nh-jp', text: src.jp }), src.zh ? el('small', { class: 'nh-quote-zh', text: src.zh }) : null,
      el('div', {}, playBtn(src.jp, '▶ 聽原文', src.who)));
  }
  // 單字第四欄可能是漢字寫法，也可能是中文補充說明
  function wordForms(w) {
    const raw = w[3] || '', seg = raw.split(/[，（]/)[0].trim();
    const kanji = seg && seg !== w[0] && !/形容詞|的|結尾/.test(seg) && (/[ぁ-んァ-ン]/.test(seg) || seg.length <= 4) ? seg : '';
    const note = (kanji ? raw.slice(seg.length) : raw).replace(/^[，、\s]+/, '').replace(/^（(.*)）$/, '$1').trim();
    return { kanji, note };
  }
  // 讀解：標出本課單字，下方列出讀音與意思
  function markedText(text, vocab) {
    const words = [...vocab].filter(w => w[0].length > 1).sort((a, b) => b[0].length - a[0].length);
    const p = el('p', { class: 'nh-jp nh-text' }), used = [];
    let i = 0, buf = '';
    while (i < text.length) {
      const w = words.find(x => text.startsWith(x[0], i));
      if (w) {
        if (buf) { p.append(buf); buf = ''; }
        p.append(el('mark', { class: 'nh-mark', onclick: () => { window.speechSynthesis?.cancel(); speak(w[0]); } }, w[0]));
        if (!used.includes(w)) used.push(w);
        i += w[0].length;
      } else buf += text[i++];
    }
    if (buf) p.append(buf);
    return { p, used };
  }
  function keyList(used) {
    if (!used.length) return null;
    return el('div', { class: 'nh-keys' }, el('small', { text: '重點單字 · 點文中的字可以聽發音' }),
      used.map(w => { const f = wordForms(w); return el('div', {}, el('b', { class: 'nh-jp', text: w[0] }), f.kanji ? el('span', { class: 'nh-jp nh-muted', text: f.kanji }) : null, el('span', { text: w[2] })); }));
  }

  // ---------- 佇列 ----------
  function reviewItem(id) {
    const [t, uid, i] = id.split('|');
    const map = { v: 'qV', g: 'qG', b: 'build', l: 'qL', r: 'qR', a: 'qA' };
    return { t: map[t], u: uid, i: i == null ? 0 : +i, review: true, mode: pickOne(['meaning', 'reverse', 'listen']) };
  }
  function buildQueue(task, u) {
    const q = [], has = id => st().cards[id];
    if (task === 'vocab') {
      const rev = dueList('v').filter(id => id.split('|')[1] !== u.id).slice(0, 8).map(reviewItem);
      const fresh = u.vocab.map((_, i) => i).filter(i => !has(`v|${u.id}|${i}`));
      const words = fresh.length ? fresh : shuffle(u.vocab.map((_, i) => i)).slice(0, 5);
      for (const i of words) {
        if (fresh.length) q.push({ t: 'learnV', u: u.id, i });
        q.push({ t: 'qV', u: u.id, i, mode: fresh.length ? 'meaning' : pickOne(['meaning', 'reverse']) });
        if (rev.length) q.push(rev.shift());
      }
      q.push(...rev);
      for (const i of shuffle(words).slice(0, 2)) q.push({ t: 'qV', u: u.id, i, mode: 'reverse' });
    } else if (task === 'grammar') {
      const rev = dueList('gb').filter(id => id.split('|')[1] !== u.id).slice(0, 4).map(reviewItem);
      u.grammar.forEach((_, i) => { q.push({ t: 'explainG', u: u.id, i }, { t: 'qG', u: u.id, i }); if (rev.length) q.push(rev.shift()); });
      u.build.forEach((_, i) => q.push({ t: 'build', u: u.id, i }));
      q.push(...rev);
    } else if (task === 'listen') {
      const rev = dueList('l').filter(id => id.split('|')[1] !== u.id).slice(0, 2).map(reviewItem);
      q.push({ t: 'dialogue', u: u.id }, { t: 'qL', u: u.id }, ...rev);
      for (const i of shuffle(u.vocab.map((_, i) => i)).slice(0, 3)) q.push({ t: 'qV', u: u.id, i, mode: 'listen' });
    } else if (task === 'read') {
      const rev = dueList('ra').filter(id => id.split('|')[1] !== u.id).slice(0, 3).map(reviewItem);
      q.push({ t: 'reading', u: u.id }, { t: 'qR', u: u.id }, { t: 'analysis', u: u.id }, { t: 'qA', u: u.id }, ...rev);
    } else if (task === 'write') {
      q.push({ t: 'kanji', u: u.id }, { t: 'shadow', u: u.id }, { t: 'writing', u: u.id });
    } else if (task === 'review') {
      q.push(...dueList('vgblra').slice(0, 20).map(reviewItem));
    } else if (task === 'wrong') {
      q.push(...Object.entries(st().wrong).sort((a, b) => b[1].n - a[1].n).slice(0, 15).map(([id]) => ({ ...reviewItem(id), practice: true })));
    }
    return q;
  }
  const cardId = it => ({ qV: 'v', qG: 'g', build: 'b', qL: 'l', qR: 'r', qA: 'a' }[it.t]) + '|' + it.u + (['qV', 'qG', 'build'].includes(it.t) ? '|' + it.i : '');

  // ---------- 畫面狀態 ----------
  let view = 'home', sess = null, unitFocus = null, tick = 0, flash = null;
  function addTime() {
    const now = Date.now();
    if (tick) todayLog().sec += Math.min(90, Math.round((now - tick) / 1000));
    tick = now;
  }

  function start(task, u) {
    const queue = buildQueue(task, u);
    if (!queue.length) { alert(task === 'review' ? '今天沒有到期的複習。' : '錯題本是空的。'); return; }
    sess = { task, u: u?.id, queue, pos: 0, n: 0, ok: 0, answered: false };
    tick = Date.now();
    view = 'session'; show();
  }

  function grade(it, correct, label) {
    const n = st(), log = todayLog(), id = cardId(it);
    log.n++; if (correct) log.ok++;
    sess.n++; if (correct) sess.ok++;
    if (it.practice) {
      const w = n.wrong[id];
      if (w) { if (correct) { w.ok = (w.ok || 0) + 1; if (w.ok >= 3) delete n.wrong[id]; } else w.ok = 0; }
    } else if (!it.retry) {
      n.cards[id] = schedule(n.cards[id], correct ? 3 : 1, today());
    }
    if (!correct) {
      const w = n.wrong[id] ??= { n: 0, ok: 0 };
      if (!it.retry) w.n++;
      w.ok = 0; w.last = today(); w.label = label;
      if (!it.retry && !it.practice) sess.queue.splice(Math.min(sess.queue.length, sess.pos + 3), 0, { ...it, retry: true, review: true });
    }
    if (!s.days.includes(today())) s.days.push(today());
    save();
  }

  function finishSession() {
    addTime(); tick = 0;
    const log = todayLog(), n = st(), u = unitById(sess.u);
    let unitNew = false, dayNew = false;
    if (u && TASKS.some(([k]) => k === sess.task)) {
      log.tasks[sess.task] = u.id;
      const before = unitDone(u);
      (n.unitDone[u.id] ??= {})[sess.task] = true;
      if (!before && unitDone(u)) {
        unitNew = true; reward(30);
        if (typeof earnStudyAffection === 'function') earnStudyAffection('noctiel');
      } else reward(5);
      if (TASKS.every(([k]) => log.tasks[k]) && !log.rewarded) {
        log.rewarded = true; dayNew = true; reward(20);
        s.dailyTasks ??= {}; (s.dailyTasks[today()] ??= {}).jp = true;
      }
    }
    save();
    sess.result = { unitNew, dayNew };
    view = 'done'; show();
  }

  // ---------- 渲染 ----------
  function portrait(pose) {
    const img = el('img', { class: 'reaction', alt: '墨夜', src: `noctiel-${pose}-alpha.webp` });
    img.onerror = () => { img.onerror = null; img.src = `noctiel-${pose}.webp`; };
    return img;
  }
  function frame(...kids) { return el('div', { class: 'nh' }, ...kids); }
  function show() { render(); $('view').scrollIntoView({ block: 'start' }); }
  function nav(v) { view = v; sess = null; show(); }

  function homeView() {
    const n = st(), cu = currentUnit(), log = todayLog();
    const doneCount = TASKS.filter(([k]) => log.tasks[k]).length;
    const mins = TASKS.filter(([k]) => log.tasks[k]).reduce((a, x) => a + x[2], 0);
    const target = cu || NH_UNITS[NH_UNITS.length - 1];
    const ti = NH_UNITS.indexOf(target);
    const nextTask = TASKS.find(([k]) => !log.tasks[k]) || TASKS.find(([k]) => !n.unitDone[target.id]?.[k]) || TASKS[0];
    const due = dueCount(), wrongN = Object.keys(n.wrong).length;
    return frame(
      el('div', { class: 'nh-paper' },
        el('div', { class: 'nh-greet' }, portrait('smile'),
          el('div', {}, el('small', { text: 'NOCTIEL · 日語手帳' }), el('p', { text: greeting(doneCount) }), el('small', { class: 'nh-muted', text: `連續 ${streak()} 天 · 今天 ${Math.round(log.sec / 60)} 分鐘` }))),
        dailyLine(),
        el('div', { class: 'nh-unit' },
          el('div', {}, el('span', { class: 'nh-tag', text: 'UNIT ' + pad(ti + 1) }), ' ', el('span', { class: 'nh-jp nh-muted', text: target.jp })),
          el('h2', { text: target.title }),
          el('p', { class: 'nh-muted', text: cu ? target.place : '已完成目前所有課程，今天的任務會以複習為主。' }),
          el('button', { class: 'nh-primary nh-wide', onclick: () => start(nextTask[0], target) }, doneCount === TASKS.length ? '再練一次 →' : '繼續學習 →')),
        el('div', { class: 'nh-taskhead' }, el('h3', { text: '今日任務' }), el('span', {}, el('b', { text: mins }), ` / 15 分鐘`)),
        el('div', { class: 'nh-tasks' }, TASKS.map(([k, name, m]) => el('button', { class: 'nh-row', onclick: () => start(k, target) },
          el('span', { text: name }), el('small', { text: `${m} 分鐘 ${log.tasks[k] ? '✓' : '›'}` })))),
        el('div', { class: 'nh-taskhead' }, el('h3', { text: '穿插複習' }), el('small', { text: 'FSRS 排程' })),
        el('div', { class: 'nh-tasks' },
          el('button', { class: 'nh-row', onclick: () => start('review') }, el('span', { text: '今天到期的複習' }), el('small', { text: `${due} 張 ›` })),
          el('button', { class: 'nh-row', onclick: () => nav('wrong') }, el('span', { text: '錯題本' }), el('small', { text: `${wrongN} 題 ›` }))),
        el('div', { class: 'nh-taskhead' }, el('h3', { text: '隨身工具' })),
        el('div', { class: 'nh-tasks' },
          el('button', { class: 'nh-row', onclick: () => openFlash(cu ? 'unit:' + cu.id : 'all') }, el('span', { text: '單字卡' }), el('small', { text: '翻面背單字 ›' })),
          el('button', { class: 'nh-row', onclick: () => nav('gcards') }, el('span', { text: '文法卡' }), el('small', { text: '接續與例句 ›' })),
          el('button', { class: 'nh-row', onclick: () => nav('stats') }, el('span', { text: '學習統計' }), el('small', { text: '›' }))),
        el('h3', { text: '課程地圖 · N5 → N4' }),
        el('div', { class: 'nh-path' },
          NH_UNITS.map((u, i) => {
            const ok = unlocked(i), done = unitDone(u), parts = TASKS.filter(([k]) => n.unitDone[u.id]?.[k]).length;
            return el('button', { class: 'nh-node' + (done ? ' is-done' : ok ? ' is-open' : ''), disabled: ok ? null : '', onclick: () => { unitFocus = u.id; nav('unit'); } },
              el('span', { class: 'nh-dot', text: done ? '✓' : String(i + 1) }),
              el('span', {}, el('b', { text: u.title }), el('small', { class: 'nh-jp', text: `${u.level} · ${u.jp} · ${parts}/5` })));
          }),
          NH_PLANNED.length ? el('div', { class: 'nh-node is-planned' }, el('span', { class: 'nh-dot', text: '…' }),
            el('span', {}, el('b', { text: `第 ${NH_UNITS.length + 1}–${NH_UNITS.length + NH_PLANNED.length} 課` }), el('small', { text: '墨夜編寫中，' + NH_PLANNED.slice(0, 3).map(x => x[1]).join('、') + '…' }))) : null),
        el('p', { class: 'nh-foot', text: '建議每天 15 分鐘。答錯的題目會在幾題後再出現，並排進隔天複習；錯得越多，出現得越頻繁。' })));
  }
  function greeting(doneCount) {
    if (doneCount === TASKS.length) return '今天的手帳寫滿了。辛苦了，小貓。';
    if (doneCount) return '還剩幾頁，我陪你寫完。';
    return pickOne(['今天也一起學習吧。', '書替你翻好了，從這一頁開始。', '待ってたよ。十五分鐘就好。']);
  }
  function streak() {
    const log = st().log; let d = today(), c = 0;
    if (!(log[d]?.n)) d = addDays(d, -1);
    while (log[d]?.n) { c++; d = addDays(d, -1); }
    return c;
  }

  function unitView() {
    const u = unitById(unitFocus), i = NH_UNITS.indexOf(u), done = st().unitDone[u.id] || {};
    return frame(el('div', { class: 'nh-paper' },
      el('button', { onclick: () => nav('home') }, '← 回手帳'),
      el('p', {}, el('span', { class: 'nh-tag', text: 'UNIT ' + pad(i + 1) }), ' ', el('span', { class: 'nh-jp nh-muted', text: u.jp })),
      el('h2', { text: u.title }), el('p', { class: 'nh-muted', text: u.level + ' · ' + u.place }),
      el('div', { class: 'nh-tasks' }, TASKS.map(([k, name, m]) => el('button', { class: 'nh-row', onclick: () => start(k, u) },
        el('span', { text: name }), el('small', { text: `${m} 分鐘 ${done[k] ? '✓' : '›'}` })))),
      el('h3', { text: '本課單字' }),
      el('div', { class: 'nh-wordlist' }, u.vocab.map(w => el('button', { class: 'nh-word', onclick: () => speak(w[0]) }, el('span', { class: 'nh-jp', text: w[0] }), el('small', { text: w[2] })))),
      el('h3', { text: '本課文法' }),
      u.grammar.map(g => el('div', { class: 'nh-note' }, el('b', { class: 'nh-jp', text: g.pt }), el('p', { text: g.zh }), el('p', { class: 'nh-jp', text: g.ex[0] }), el('small', { text: g.ex[1] })))));
  }

  function sessionView() {
    const it = sess.queue[sess.pos], u = unitById(it.u);
    const title = sess.task === 'review' ? '穿插複習' : sess.task === 'wrong' ? '錯題練習' : TASKS.find(x => x[0] === sess.task)[1];
    const box = el('div', { class: 'nh-paper nh-insession' },
      el('div', { class: 'nh-sesstop' },
        el('button', { 'aria-label': '離開練習，已作答的題目會保留', onclick: () => { addTime(); tick = 0; nav('home'); } }, '✕'),
        el('progress', { value: sess.pos, max: sess.queue.length }),
        el('small', { text: `${sess.pos + 1}/${sess.queue.length}` })),
      el('small', { class: 'nh-muted', text: title + (it.review ? ' · 複習' : '') + (u ? ` · ${u.title}` : '') }));
    const body = el('div', { class: 'nh-body' }), fb = el('div', { id: 'nhFeedback' });
    box.append(body);
    const next = () => { addTime(); sess.pos++; sess.answered = false; if (sess.pos >= sess.queue.length) finishSession(); else show(); };
    const nextBtn = (label = '繼續 →') => el('button', { class: 'nh-primary nh-wide', onclick: next }, label);

    const ask = q => {
      body.append(q.prompt);
      if (q.autoplay) setTimeout(() => speak(q.autoplay), 300);
      const opts = el('div', { class: 'nh-opts' });
      q.opts.forEach((o, j) => opts.append(el('button', { class: 'nh-opt nh-jp', onclick: () => {
        if (sess.answered) return; sess.answered = true;
        const ok = j === q.a;
        opts.querySelectorAll('button').forEach((b, k) => { b.disabled = true; if (k === q.a) b.classList.add('correct-option'); else if (k === j) b.classList.add('wrong-option'); });
        grade(it, ok, q.label);
        if (q.say) speak(q.say);
        feedback(fb, ok, q.why, q.analysis, nextBtn(), q.src);
      } }, o)));
      body.append(opts);
    };

    if (it.t === 'learnV') {
      const w = u.vocab[it.i];
      body.append(el('p', { class: 'nh-hint', text: '新單字' }), el('p', { class: 'nh-big nh-jp', text: w[0] }),
        el('p', { text: w[2] + (w[3] ? '　' : '') }, w[3] ? el('small', { class: 'nh-muted nh-jp', text: w[3] }) : null),
        playBtn(w[0]), nextBtn('記住了 →'));
      speak(w[0]);
    } else if (it.t === 'qV') ask(vocabQuestion(u, it.i, it.mode));
    else if (it.t === 'explainG') {
      const g = u.grammar[it.i];
      body.append(el('p', { class: 'nh-hint', text: '文法' }), el('h3', { class: 'nh-jp', text: g.pt }), el('p', { text: g.zh }),
        el('div', { class: 'nh-note' }, el('p', { class: 'nh-jp nh-big', text: g.ex[0] }), el('small', { text: g.ex[1] }), el('div', {}, playBtn(g.ex[0]))), nextBtn('試試看 →'));
    } else if (it.t === 'qG') ask(grammarQuestion(u, it.i));
    else if (it.t === 'build') buildView(u, it, body, fb, nextBtn);
    else if (it.t === 'dialogue') {
      const d = u.dialogue;
      body.append(el('p', { class: 'nh-hint', text: '情景聽力 · ' + d.scene }), el('p', { text: '先只用聽的，聽兩遍再看文字。' }), playBtnLines(d.lines),
        el('details', {}, el('summary', { text: '看對話文字與翻譯' }), dialogueText(d.lines)), nextBtn('聽完了 →'));
    } else if (it.t === 'qL') ask(contextQuestion(u, 'l'));
    else if (it.t === 'reading') {
      const r = u.reading;
      const m = markedText(r.text, u.vocab);
      body.append(el('p', { class: 'nh-hint', text: '閱讀' }), m.p, playBtn(r.text), keyList(m.used),
        el('details', {}, el('summary', { text: '看翻譯' }), el('p', { text: r.zh })), nextBtn('讀完了 →'));
    } else if (it.t === 'qR') ask(contextQuestion(u, 'r'));
    else if (it.t === 'analysis') {
      const a = u.analysis;
      body.append(el('p', { class: 'nh-hint', text: '句子解析' }), el('p', { class: 'nh-big nh-jp', text: a.s }), el('small', { text: a.zh }), el('div', {}, playBtn(a.s)),
        el('div', { class: 'nh-parts' }, a.parts.map(([p, z]) => el('div', {}, el('b', { class: 'nh-jp', text: p }), el('small', { text: z })))), nextBtn('看懂了 →'));
    } else if (it.t === 'qA') ask(analysisQuestion(u));
    else if (it.t === 'kanji') {
      body.append(el('p', { class: 'nh-hint', text: '漢字字源' }),
        u.kanji.map(([k, r, story]) => el('div', { class: 'nh-kanji' }, el('span', { class: 'nh-k', text: k }), el('div', {}, el('b', { class: 'nh-jp', text: r }), el('p', { text: story })))),
        el('p', { class: 'nh-foot', text: '字源說明採較常見的解釋，學界對部分字仍有不同看法。' }), nextBtn());
    } else if (it.t === 'shadow') shadowView(u, body, nextBtn);
    else if (it.t === 'writing') {
      const [prompt, model] = u.writing, ta = el('textarea', { rows: 4, class: 'nh-ta', placeholder: 'ここに かいて ください' });
      ta.value = st().writing[u.id] || '';
      ta.addEventListener('input', () => { st().writing[u.id] = ta.value; save(); });
      const modelBox = el('div', { class: 'nh-note', hidden: '' }, el('small', { text: '墨夜的範例' }), el('p', { class: 'nh-jp', text: model }), playBtn(model));
      body.append(el('p', { class: 'nh-hint', text: '寫作' }), el('p', { text: prompt }), ta,
        el('button', { onclick: () => modelBox.hidden = false }, '對照範例'), modelBox,
        el('p', { class: 'nh-foot', text: '寫作不計分。內容存在你的學院存檔裡。' }), nextBtn('完成 →'));
    }
    return frame(box, fb);
  }

  function buildView(u, it, body, fb, nextBtn) {
    const [zh, ans] = u.build[it.i];
    let bank = shuffle(ans.map((w, k) => ({ w, k }))), line = [];
    const lineBox = el('div', { class: 'nh-line' }), bankBox = el('div', { class: 'nh-bank' });
    const check = el('button', { class: 'nh-primary nh-wide', disabled: '' }, '檢查');
    const paint = () => {
      lineBox.replaceChildren(...line.map(t => el('button', { class: 'nh-tile nh-jp', onclick: () => { if (sess.answered) return; line = line.filter(x => x !== t); paint(); } }, t.w)));
      bankBox.replaceChildren(...bank.map(t => el('button', { class: 'nh-tile nh-jp', disabled: line.includes(t) ? '' : null, onclick: () => { if (sess.answered) return; line.push(t); paint(); } }, t.w)));
      check.disabled = line.length !== ans.length;
    };
    check.addEventListener('click', () => {
      if (sess.answered) return; sess.answered = true;
      const ok = line.map(t => t.w).join(' ') === ans.join(' ');
      grade(it, ok, zh);
      speak(ans.join(''));
      check.remove();
      feedback(fb, ok, '正確順序：' + ans.join(' '), null, nextBtn(), findSource(u, ans.join('')) || { jp: ans.join(' '), zh, where: '造句' });
    });
    body.append(el('p', { class: 'nh-hint', text: '造句 · 依中文排出日文' }), el('p', { class: 'nh-big', text: zh }), lineBox, bankBox, check);
    paint();
  }

  function shadowView(u, body, nextBtn) {
    const [jp, zh] = u.shadow, mine = el('audio', { controls: '', hidden: '' }), status = el('p', { class: 'nh-muted' });
    let rec = null, chunks = [];
    const recBtn = el('button', { onclick: async () => {
      if (rec && rec.state === 'recording') { rec.stop(); return; }
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { status.textContent = '這個瀏覽器不支援錄音，可以先跟著唸三次。'; return; }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        rec = new MediaRecorder(stream); chunks = [];
        rec.ondataavailable = e => chunks.push(e.data);
        rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); mine.src = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })); mine.hidden = false; recBtn.textContent = '● 重新錄音'; status.textContent = '聽聽自己的聲音，再和原音比對。錄音不會上傳或保存。'; };
        rec.start(); recBtn.textContent = '■ 停止錄音'; status.textContent = '錄音中…';
      } catch (e) { status.textContent = '沒有取得麥克風權限，可以先跟著唸三次。'; }
    } }, '● 錄下我的跟讀');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const heard = el('p', { class: 'nh-jp' });
    const srBtn = SR ? el('button', { onclick: () => {
      const r = new SR(); r.lang = 'ja-JP'; r.interimResults = false;
      heard.textContent = '請開始唸…';
      r.onresult = e => { const t = e.results[0][0].transcript; heard.textContent = `辨識到：${t} · 吻合度 ${similarity(t, jp)}%`; };
      r.onerror = () => { heard.textContent = '這次沒有聽清楚，再試一次。'; };
      r.start();
    } }, '讓墨夜聽聽') : null;
    body.append(el('p', { class: 'nh-hint', text: '跟讀' }), el('p', { class: 'nh-big nh-jp', text: jp }), el('small', { text: zh }),
      el('p', {}, '先聽原音，再錄下自己的版本。'), el('div', {}, playBtn(jp, '▶ 原音'), recBtn, srBtn), mine, status, heard, nextBtn());
  }
  function similarity(a, b) {
    const clean = x => x.replace(/[\s、。，．,.!?！？「」]/g, '');
    a = clean(a); b = clean(b); if (!b.length) return 0;
    let hit = 0; const pool = [...a];
    for (const c of b) { const k = pool.indexOf(c); if (k >= 0) { hit++; pool.splice(k, 1); } }
    return Math.round(100 * hit / Math.max(b.length, a.length));
  }

  function feedback(box, ok, why, analysis, next, src) {
    box.className = 'teacher-feedback nh-fb';
    const parts = [el('small', { text: 'NOCTIEL · 墨夜' }), el('p', { text: pickOne(ok ? GOOD : MISS) })];
    if (!ok && src) parts.push(el('p', { text: pickOne(['這句的原文在這裡。', '先看這一句是怎麼寫的。', '答案就藏在這句裡。']) }), quoteBox(src));
    parts.push(el('p', { class: 'nh-jp', text: why }));
    if (analysis) parts.push(el('details', { open: ok ? null : '' }, el('summary', { text: '選項辨析' }),
      analysis.map(([jp, zh, note]) => el('p', {}, el('b', { class: 'nh-jp', text: jp }), ' ', el('span', { text: zh }), el('br'), el('small', { text: note })))));
    parts.push(next);
    box.replaceChildren(portrait(ok ? 'smile' : 'teach'), el('div', {}, ...parts));
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function doneView() {
    const { n, ok, result } = sess, rate = n ? Math.round(100 * ok / n) : 100;
    const line = result.dayNew ? '十五分鐘完成了。今天的日文課到這裡，明天再見。'
      : result.unitNew ? '這一課你全部走過一遍了。下一課的書，我已經放在桌上。'
      : n ? (rate >= 80 ? '做得很好。錯的那幾題，我會挑個時間再拿出來。' : '今天錯得多，代表學到的也多。它們會在複習裡再出現。')
      : '這一頁寫完了。';
    return frame(el('div', { class: 'nh-paper nh-center' },
      el('div', { class: 'nh-greet' }, portrait('smile'), el('div', {}, el('small', { text: 'NOCTIEL · 墨夜' }), el('p', { text: line }))),
      n ? el('p', {}, `答對 ${ok}/${n} · 正確率 ${rate}%`) : null,
      result.unitNew ? el('p', { text: '墨夜的好感度提升了。' }) : null,
      el('button', { class: 'nh-primary nh-wide', onclick: () => nav('home') }, '回到手帳')));
  }

  function wrongView() {
    const list = Object.entries(st().wrong).sort((a, b) => b[1].n - a[1].n);
    return frame(el('div', { class: 'nh-paper' },
      el('button', { onclick: () => nav('home') }, '← 回手帳'), el('h2', { text: '錯題本' }),
      el('p', { class: 'nh-muted', text: '在錯題練習裡連續答對 3 次，題目會自動移出。' }),
      list.length ? el('button', { class: 'nh-primary nh-wide', onclick: () => start('wrong') }, `練習錯題（${Math.min(15, list.length)} 題）`) : el('p', { text: '目前沒有錯題。' }),
      el('div', { class: 'nh-tasks' }, list.map(([id, w]) => {
        const u = unitById(id.split('|')[1]);
        return el('div', { class: 'nh-row' }, el('span', { class: 'nh-jp', text: w.label || id }),
          el('small', { text: `${u ? u.title + ' · ' : ''}錯 ${w.n} 次${w.ok ? ` · 連對 ${w.ok}` : ''}` }),
          el('button', { class: 'nh-mini', onclick: () => { delete st().wrong[id]; save(); show(); } }, '移出'));
      }))));
  }

  function statsView() {
    const n = st(), log = n.log, cards = Object.values(n.cards), t = today();
    const totalMin = Math.round(Object.values(log).reduce((a, x) => a + (x.sec || 0), 0) / 60);
    let an = 0, aok = 0;
    for (let i = 0; i < 30; i++) { const x = log[addDays(t, -i)]; if (x) { an += x.n; aok += x.ok; } }
    const days = [...Array(7)].map((_, i) => addDays(t, i - 6));
    const mins = days.map(d => Math.round((log[d]?.sec || 0) / 60)), maxM = Math.max(15, ...mins);
    const ahead = [...Array(7)].map((_, i) => addDays(t, i));
    const fc = ahead.map((d, i) => cards.filter(c => i === 0 ? c.due <= d : c.due === d).length), maxF = Math.max(5, ...fc);
    const mature = cards.filter(c => c.s >= 21).length;
    const bars = (vals, max, labels, unit) => el('div', { class: 'nh-bars' }, vals.map((v, i) => el('div', {},
      el('span', { class: 'nh-bar', style: `height:${Math.round(100 * v / max)}%`, title: v + unit }), el('small', { text: String(v) }), el('small', { class: 'nh-muted', text: labels[i] }))));
    const short = d => d.slice(5).replace('-', '/');
    return frame(el('div', { class: 'nh-paper' },
      el('button', { onclick: () => nav('home') }, '← 回手帳'), el('h2', { text: '學習統計' }),
      el('div', { class: 'nh-stats' },
        [['連續天數', streak() + ' 天'], ['累計時間', totalMin + ' 分鐘'], ['已學卡片', cards.length + ' 張'], ['穩固記憶', mature + ' 張'],
         ['今日待複習', dueCount() + ' 張'], ['近 30 天正確率', an ? Math.round(100 * aok / an) + '%' : '—'], ['完成課數', NH_UNITS.filter(unitDone).length + '/' + NH_UNITS.length], ['錯題本', Object.keys(n.wrong).length + ' 題']]
          .map(([k, v]) => el('div', {}, el('small', { text: k }), el('b', { text: v })))),
      el('h3', { text: '最近 7 天（分鐘）' }), bars(mins, maxM, days.map(short), ' 分鐘'),
      el('h3', { text: '接下來 7 天的複習量' }), bars(fc, maxF, ahead.map((d, i) => i ? short(d) : '今天'), ' 張'),
      el('p', { class: 'nh-foot', text: '「穩固記憶」指預計 21 天後仍記得 90% 的卡片。複習排程使用 FSRS 預設參數，目標記憶率 90%。' })));
  }


  // ---------- 今日一句 ----------
  function dailyLine() {
    const pool = NH_UNITS.filter((u, i) => unlocked(i)).flatMap(u => [
      ...u.dialogue.lines.filter(l => norm(l[1]).length >= 6).map(([who, jp, zh]) => ({ jp, zh, who })),
      ...u.grammar.map(g => ({ jp: g.ex[0], zh: g.ex[1] })), { jp: u.shadow[0], zh: u.shadow[1] }]);
    if (!pool.length) return null;
    let h = 0; for (const c of today()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const x = pool[h % pool.length];
    return el('button', { class: 'nh-daily', onclick: () => { window.speechSynthesis?.cancel(); speak(x.jp, x.who); } },
      el('small', { text: '今日一句 · 點一下聽發音' }), el('span', { class: 'nh-jp nh-daily-jp', text: x.jp }), el('small', { class: 'nh-daily-zh', text: x.zh }));
  }

  // ---------- 單字卡 ----------
  function flashWords(scope) {
    if (scope === 'learned') {
      const ids = Object.keys(st().cards).filter(id => id[0] === 'v');
      return ids.map(id => { const [, uid, i] = id.split('|'); return unitById(uid)?.vocab[+i]; }).filter(Boolean);
    }
    if (scope.startsWith('unit:')) return unitById(scope.slice(5))?.vocab || [];
    return NH_UNITS.flatMap(u => u.vocab);
  }
  function openFlash(scope) {
    const words = flashWords(scope);
    flash = { scope, words: words.length ? words : NH_UNITS[0].vocab, pos: 0, flipped: false };
    nav('flash');
  }
  function flashView() {
    const f = flash, w = f.words[f.pos], N = f.words.length;
    const move = d => { f.pos = (f.pos + d + N) % N; f.flipped = false; nhRender(); };
    const sel = el('select', { class: 'nh-select', 'aria-label': '選擇單字範圍', onchange: e => openFlash(e.target.value) },
      [['all', `全部 N5（${NH_UNITS.reduce((a, u) => a + u.vocab.length, 0)} 字）`], ['learned', '學過的單字'], ...NH_UNITS.map((u, i) => ['unit:' + u.id, `第 ${i + 1} 課 · ${u.title}`])]
        .map(([v, t]) => el('option', { value: v, selected: v === f.scope ? '' : null }, t)));
    const card = el('button', { class: 'nh-flash' + (f.flipped ? ' is-back' : ''), 'aria-label': f.flipped ? '翻回日文' : '翻面看意思', onclick: () => { f.flipped = !f.flipped; nhRender(); } },
      f.flipped
        ? el('span', { class: 'nh-flash-face' }, el('small', { text: 'MEANING' }), el('span', { class: 'nh-flash-zh', text: w[2] }),
            el('span', { class: 'nh-jp nh-flash-sub', text: wordForms(w).kanji ? `${w[0]}（${wordForms(w).kanji}）` : w[0] }),
            wordForms(w).note ? el('small', { class: 'nh-muted', text: wordForms(w).note }) : null)
        : el('span', { class: 'nh-flash-face' }, el('small', { text: 'JAPANESE' }), el('span', { class: 'nh-jp nh-flash-jp', text: w[0] }), el('small', { class: 'nh-muted', text: '點一下翻面' })));
    let x0 = null;
    card.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    card.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) { e.preventDefault(); move(dx < 0 ? 1 : -1); } });
    return frame(el('div', { class: 'nh-paper' },
      el('button', { onclick: () => nav('home') }, '← 回手帳'), el('h2', { text: '單字卡' }),
      sel, el('p', { class: 'nh-flash-count' }, el('b', { text: String(f.pos + 1) }), ` / ${N}`),
      card,
      el('div', { class: 'nh-flash-bar' },
        el('button', { 'aria-label': '上一張', onclick: () => move(-1) }, '‹ 上一張'),
        el('button', { onclick: () => { window.speechSynthesis?.cancel(); speak(w[0]); } }, '▶ 發音'),
        el('button', { onclick: () => { f.words = shuffle(f.words); f.pos = 0; f.flipped = false; nhRender(); } }, '洗牌'),
        el('button', { 'aria-label': '下一張', onclick: () => move(1) }, '下一張 ›')),
      el('p', { class: 'nh-foot', text: '左右滑動也可以換卡。單字卡只用來翻閱，不會影響複習排程。' })));
  }

  // ---------- 文法卡 ----------
  function grammarCardsView() {
    return frame(el('div', { class: 'nh-paper' },
      el('button', { onclick: () => nav('home') }, '← 回手帳'), el('h2', { text: '文法卡' }),
      el('p', { class: 'nh-muted', text: '每張卡：接續方式、一句話意思、一個例句。點例句可以聽發音。' }),
      NH_UNITS.map((u, i) => el('section', { class: 'nh-gsec' },
        el('h3', {}, el('span', { class: 'nh-tag', text: 'UNIT ' + pad(i + 1) }), ' ', u.title),
        u.grammar.map((g, k) => {
          const [conn, brief] = (typeof NH_GRAMMAR_CARDS !== 'undefined' && NH_GRAMMAR_CARDS[u.id]?.[k]) || [g.pt, g.zh];
          return el('div', { class: 'nh-gcard' },
            el('b', { class: 'nh-jp', text: g.pt }),
            el('p', { class: 'nh-gconn' }, el('small', { text: '接續' }), el('span', { class: 'nh-jp', text: conn })),
            el('p', { class: 'nh-gbrief', text: brief }),
            el('button', { class: 'nh-gex', onclick: () => { window.speechSynthesis?.cancel(); speak(g.ex[0]); } },
              el('span', { class: 'nh-jp', text: '▶ ' + g.ex[0] }), el('small', { text: g.ex[1] })));
        })))));
  }

  function nhRender() {
    const v = $('view');
    let node;
    if (view === 'session' && sess) node = sessionView();
    else if (view === 'done' && sess) node = doneView();
    else if (view === 'unit' && unitFocus) node = unitView();
    else if (view === 'wrong') node = wrongView();
    else if (view === 'stats') node = statsView();
    else if (view === 'flash' && flash) node = flashView();
    else if (view === 'gcards') node = grammarCardsView();
    else { view = 'home'; node = homeView(); }
    v.replaceChildren(node);
    if (typeof campusBack === 'function') campusBack();
  }

  // ---------- 接進學院 ----------
  const baseRender = render;
  render = function () {
    if (page === 'nihongo') { save(); nhRender(); return; }
    baseRender();
    if (page === 'tasks') {
      const log = todayLog(), c = TASKS.filter(([k]) => log.tasks[k]).length;
      const card = el('div', { class: 'answer' }, el('h3', { text: (c === TASKS.length ? '✓ ' : '') + `墨夜的日語手帳 · ${c}/5` }),
        el('p', { text: `單字、文法、聽力、閱讀、寫作，每天 15 分鐘。今天到期的複習 ${dueCount()} 張。完成五項也會算進日文任務。` }),
        el('button', { onclick: () => go('nihongo') }, c ? '繼續手帳' : '打開手帳'));
      const first = $('view').querySelector('.answer');
      first ? first.before(card) : $('view').append(card);
    }
  };
  const baseGo = go;
  go = function (p) { if (p === 'nihongo' && !['session'].includes(view)) { view = 'home'; sess = null; } baseGo(p); };

  // 學院選單用的今日摘要
  window.nhSummary = function () {
    const log = todayLog();
    return { done: TASKS.filter(([k]) => log.tasks[k]).length, total: TASKS.length, due: dueCount() };
  };

  document.head.append(el('style', {}, `
.nh-paper{position:relative;margin:4px 0}
.nh-paper h2,.nh-paper h3{margin:.6em 0 .3em}
.nh-paper button{min-height:44px}
.nh-paper button:disabled{opacity:.45;cursor:default}
.nh-paper button.nh-primary{background:#633b49;border-color:#c5b29a}
.nh-paper button.nh-primary:hover{background:#7a4a5a}
.nh-wide{display:block;width:100%;margin:12px 0 4px!important}
.nh-muted{color:#c5b29a}
.nh-jp{font-family:"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP","Noto Serif TC",serif}
.nh-big{font-size:1.45em;line-height:1.6;margin:.3em 0}
.nh-hint{font-size:.8em;letter-spacing:.12em;color:#c5b29a;margin:.4em 0}
.nh-text{font-size:1.15em;line-height:2;background:#222a28;padding:10px 12px;border-radius:6px}
.nh-greet{display:flex;gap:14px;align-items:center}
.nh-greet img{float:none;margin:0;max-width:none;width:64px;height:84px;border-radius:6px;object-fit:cover;object-position:center 12%;background:#222a28;border:1px solid #a38c6b88;flex:none}
.nh-greet p{margin:2px 0}
.nh-unit{background:#222a28;border:1px solid #a38c6b;border-radius:8px;padding:14px;margin:16px 0}
.nh-unit h2{margin:.2em 0}
.nh-tag{display:inline-block;border:1px solid #a38c6b;color:#c5b29a;border-radius:4px;padding:0 6px;font-size:.75em;letter-spacing:.12em}
.nh-taskhead{display:flex;justify-content:space-between;align-items:baseline;margin-top:18px}
.nh-taskhead b{color:#c5b29a;font-weight:500}
.nh-tasks{display:flex;flex-direction:column;gap:6px}
.nh-paper .nh-row{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;margin:0;text-align:left;background:#222a28;border:1px solid #a38c6b66;border-radius:6px;padding:10px 12px;min-height:50px}
.nh-paper button.nh-row:hover{background:#38483f}
.nh-row small{white-space:nowrap}
div.nh-row>span{flex:1}
.nh-paper .nh-mini{padding:4px 10px;margin:0;font-size:.85em;min-height:36px}
.nh-path{display:flex;flex-direction:column;gap:6px;margin:8px 0}
.nh-paper .nh-node{display:flex;align-items:center;gap:12px;margin:0;text-align:left;background:#222a28;border:1px solid #a38c6b66;border-radius:6px;padding:6px 12px 6px 6px;min-height:50px}
.nh-node small{display:block}
.nh-dot{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:#38483f;border:1px solid #a38c6b;flex:none}
.nh-node.is-open .nh-dot{background:#633b49;border-color:#c5b29a}
.nh-node.is-done .nh-dot{background:#45604b;border-color:#b4d2ad}
.nh-paper .nh-node.is-planned{opacity:.55;background:transparent;border-style:dashed}
.nh-foot{font-size:.82em;color:#c5b29a;margin-top:14px}
.nh-sesstop{display:flex;align-items:center;gap:10px}
.nh-sesstop progress{flex:1}
.nh-sesstop button{margin:0;padding:4px 12px}
.nh-opts{display:grid;gap:8px;margin:12px 0}
.nh-paper .nh-opt{margin:0;text-align:left;font-size:1.1em;padding:12px 14px;min-height:52px}
.nh-line{min-height:54px;border-bottom:1px solid #c5b29a;display:flex;flex-wrap:wrap;gap:6px;padding:6px 0;margin:10px 0}
.nh-bank{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}
.nh-paper .nh-tile{margin:0;padding:8px 14px;font-size:1.1em}
.nh-note{background:#222a28;border-left:2px solid #a38c6b;padding:8px 12px;margin:10px 0;border-radius:4px}
.nh-note p{margin:.3em 0}
.nh-dialogue p{margin:.5em 0}
.nh-dialogue small,.nh-parts small{display:block}
.nh-parts{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.nh-parts>div{background:#222a28;border:1px solid #a38c6b66;border-radius:6px;padding:6px 10px}
.nh-kanji{display:flex;gap:14px;align-items:flex-start;margin:10px 0}
.nh-k{font-size:52px;line-height:1;font-family:"Hiragino Mincho ProN","Yu Mincho","Noto Serif TC",serif;border:1px solid #a38c6b;border-radius:6px;padding:8px;background:#222a28}
.nh-kanji p{margin:.2em 0}
.nh-ta{width:100%;font-size:16px;border:1px solid #a38c6b}
.nh-wordlist{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px}
.nh-paper .nh-word{margin:0;text-align:left}
.nh-word small{display:block}
.nh-fb{margin-top:0}
.nh-fb details{margin:6px 0}
.nh-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.nh-stats>div{background:#222a28;border:1px solid #a38c6b66;border-radius:6px;padding:8px 10px}
.nh-stats small{display:block}
.nh-bars{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;height:150px;align-items:end;margin:8px 0 4px}
.nh-bars>div{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%}
.nh-bar{display:block;width:70%;min-height:2px;background:#c5b29a;border-radius:3px 3px 0 0}
.nh-bars small{font-size:11px}
.nh-daily{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;margin:14px 0 0;padding:12px 14px;text-align:left;background:linear-gradient(90deg,#633b4955,#222a28 80%);border:1px solid #a38c6b;border-radius:8px}
.nh-daily-jp{font-size:1.2em;line-height:1.6}
.nh-quote{margin:8px 0;padding:8px 12px;border-left:2px solid #efdcb4;background:#1b2220;border-radius:0 6px 6px 0}
.nh-quote p{margin:.2em 0;font-size:1.08em}
.nh-quote .nh-quote-zh{display:block}
.nh-quote button{margin:4px 0 0;min-height:36px;padding:4px 10px;font-size:.85em}
.nh-mark{background:none;color:#efdcb4;border-bottom:1px solid #c5b29a;cursor:pointer;padding:0 1px}
.nh-keys{display:grid;gap:4px;margin:10px 0;padding:10px 12px;background:#222a28;border:1px solid #a38c6b66;border-radius:6px}
.nh-keys>div{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline}
.nh-select{width:100%;min-height:44px;padding:8px 10px;border-radius:6px;font-size:16px;margin:4px 0 8px;background:#222a28;color:#eee7de;border:1px solid #a38c6b}
.nh-flash-count{text-align:center;margin:6px 0;color:#c5b29a}
.nh-flash-count b{color:#efdcb4;font-weight:500}
.nh-paper .nh-flash{display:grid;place-items:center;width:100%;min-height:240px;margin:4px 0 12px;padding:20px;background:radial-gradient(circle at 50% 30%,#2e3935,#1b2220);border:1px solid #c5b29a;border-radius:12px;box-shadow:0 0 0 4px #1b2220,0 0 0 5px #a38c6b66,0 10px 24px #0008}
.nh-paper .nh-flash.is-back{background:radial-gradient(circle at 50% 30%,#4a2c37,#241a1e)}
.nh-flash-face{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
.nh-flash-jp{font-size:2.4rem;line-height:1.3;letter-spacing:.06em}
.nh-flash-zh{font-size:1.9rem;line-height:1.3}
.nh-flash-sub{font-size:1.1rem;color:#c5b29a}
.nh-flash-bar{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.nh-flash-bar button{margin:0;padding:8px 2px;font-size:.9em}
.nh-gsec h3{display:flex;align-items:center;gap:8px;margin:18px 0 8px}
.nh-gcard{background:#222a28;border:1px solid #a38c6b66;border-radius:8px;padding:12px 14px;margin:8px 0}
.nh-gcard>b{font-size:1.1em;font-weight:500;color:#efdcb4}
.nh-gconn{margin:6px 0 2px;display:flex;gap:8px;align-items:baseline;flex-wrap:nowrap}
.nh-gconn small{border:1px solid #a38c6b;border-radius:3px;padding:0 5px;font-size:11px;letter-spacing:.1em;flex-shrink:0;white-space:nowrap}
.nh-gbrief{margin:2px 0 6px}
.nh-paper .nh-gex{display:flex;flex-direction:column;align-items:flex-start;width:100%;margin:0;text-align:left;background:#1b2220;border:1px solid #a38c6b44}
#view:has(.nh-insession)>.campus-back{display:none}
.nh-center{text-align:center}.nh-center .nh-greet{justify-content:center;text-align:left}
@media(min-width:700px){.nh-stats{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:600px){.nh-big{font-size:1.3em}.nh-k{font-size:44px}}
`));
  // 離線快取：網路優先，離線時改用上次載入的版本。
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
