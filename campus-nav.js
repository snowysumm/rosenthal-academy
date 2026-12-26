// 校園導覽：手機版底部分頁列（乙女遊戲風）。
// 房間、聊天、今日、手帳、收藏五個分頁；手帳分日文（墨夜）與英文（莫伊）兩頁入口卡片，收藏也有一頁。
(function () {
  const nav = document.getElementById('nav');
  if (!nav) return;

  const HUBS = {
    'hub-jp': {
      kicker: 'JAPANESE', title: '日文', who: '墨夜', img: 'noctiel-smile-alpha.webp', fallback: 'noctiel-smile.webp',
      line: '今天想從哪一頁開始？我陪你。',
      items: [
        ['nihongo', '墨夜的日語手帳', 'NIHONGO', () => go('nihongo')],
        ['daily', '日文課程', '課程目錄', () => go('daily')],
        ['kana', '五十音', 'KANA', () => go('kana')],
        ['lyrics', '歌詞閱覽室', 'LYRICS', () => go('lyrics')],
      ],
    },
    'hub-en': {
      kicker: 'ENGLISH', title: '英文', who: '莫伊', img: 'moy-smile-alpha.webp', fallback: 'moy-smile.webp',
      line: '課本已經翻好了，大小姐。',
      items: [
        ['course', '英文課程', '課程目錄', () => go('course')],
        ['business', '商務英文', 'BUSINESS', () => go('business')],
        ['english', '考試中心', 'EXAM', () => go('english')],
      ],
    },
    'hub-col': {
      kicker: 'COLLECTION', title: '收藏', who: '', img: '', line: '故事、相冊，還有你一路的紀錄。',
      items: [
        ['story', '玻璃花房', 'STORY', () => go('story')],
        ['gallery', '私人相冊', 'CG', () => gallery()],
        ['cards', '單字圖鑑', 'VOCAB', () => go('cards')],
        ['notes', '私人宿舍', '紀錄與備份', () => go('notes')],
      ],
    },
  };

  const TAB_OF = {
    home: 'room', chat: 'chat', tasks: 'today',
    'hub-jp': 'study', nihongo: 'study', daily: 'study', kana: 'study', lyrics: 'study',
    'hub-en': 'study', course: 'study', business: 'study', english: 'study', legacyEN: 'study',
    'hub-col': 'col', story: 'col', gallery: 'col', cards: 'col', notes: 'col',
  };
  const studyHub = () => (s.roomChar === 'moy' ? 'hub-en' : 'hub-jp');

  const ICONS = {
    room: '<path d="M4 20V10l8-6 8 6v10"/><path d="M9.5 20v-5.5a2.5 2.5 0 0 1 5 0V20"/><path d="M12 4V2"/>',
    chat: '<path d="M5 6.5h14v9.5H11l-4 3.2V16H5z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
    jp: '<path d="M5 4h14v16H5z"/><path d="M8.5 9h7M12 7v6.5c0 2-1.4 3.2-3 3.2-1.2 0-1.8-.8-1.8-1.6 0-1.8 2.6-3 6-2.2 1.6.4 2.3 1.2 2.3 2.2"/>',
    today: '<path d="M12 3l2.3 5.4 5.7.5-4.4 3.8 1.4 5.6L12 15.3l-5 3 1.4-5.6L4 8.9l5.7-.5z"/>',
    study: '<path d="M4 5.5C6.5 4 9.5 4 12 5.5 14.5 4 17.5 4 20 5.5V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0z"/><path d="M12 5.5V19"/>',
    col: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  };
  const TABS = [['room', '房間', () => go('home')], ['chat', '聊天', () => go('chat')], ['today', '今日', () => go('tasks')], ['study', '手帳', () => go(studyHub())], ['col', '收藏', () => go('hub-col')]];

  function mk(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function nihongoLine() {
    try {
      const x = window.nhSummary && window.nhSummary();
      if (!x) return '每日 15 分鐘';
      return `今天 ${x.done}/${x.total}` + (x.due ? ` · 待複習 ${x.due}` : x.done >= x.total ? ' 完成' : ' · 每日 15 分鐘');
    } catch (e) { return '每日 15 分鐘'; }
  }
  function todayOpen() {
    try { const x = window.nhSummary && window.nhSummary(); return !!x && (x.done < x.total || x.due > 0); } catch (e) { return false; }
  }

  // ---- 分頁列 ----
  nav.replaceChildren();
  nav.hidden = true;
  const bar = mk('nav', 'tabbar');
  bar.setAttribute('aria-label', '校園導覽');
  const buttons = {};
  for (const [key, label, fn] of TABS) {
    const b = mk('button', 'tab tab-' + key);
    b.type = 'button';
    b.innerHTML = `<span class="tab-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[key]}</svg></span>`;
    b.append(mk('span', 'tab-label', label));
    b.onclick = fn;
    buttons[key] = b;
    bar.append(b);
  }
  document.body.append(bar);

  function syncBar() {
    const t = document.body.classList.contains('in-room') ? '' : (TAB_OF[page] || 'room');
    for (const [k, b] of Object.entries(buttons)) {
      const on = k === t;
      b.classList.toggle('is-active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    }
    buttons.today.classList.toggle('has-dot', todayOpen());
    document.body.dataset.page = page;
  }

  // ---- 入口頁 ----
  function hubView(key) {
    const h = HUBS[key], v = $('view');
    const banner = mk('div', 'hub-banner' + (h.img ? '' : ' no-portrait'));
    if (h.img) {
      const img = mk('img', 'hub-portrait');
      img.src = h.img; img.alt = h.who;
      img.onerror = () => { if (h.fallback && !img.src.endsWith(h.fallback)) img.src = h.fallback; };
      banner.append(img);
    }
    const txt = mk('div', 'hub-text');
    txt.append(mk('small', 'hub-kicker', h.kicker), mk('h2', 'hub-title', h.title),
      mk('p', 'hub-line', h.who ? `${h.who}：「${h.line}」` : h.line));
    banner.append(txt);
    const list = mk('div', 'hub-list');
    let seg = null;
    if (key === 'hub-jp' || key === 'hub-en') {
      seg = mk('div', 'hub-seg');
      for (const [k2, label] of [['hub-jp', '日文 · 墨夜'], ['hub-en', '英文 · 莫伊']]) {
        const b = mk('button', 'hub-segb' + (k2 === key ? ' is-on' : ''), label);
        b.type = 'button';
        if (k2 === key) b.setAttribute('aria-current', 'page');
        b.onclick = () => go(k2);
        seg.append(b);
      }
    }
    for (const [k, label, sub, fn] of h.items) {
      const b = mk('button', 'hub-card' + (k === 'nihongo' ? ' is-feature' : ''));
      b.type = 'button';
      b.dataset.key = k;
      const t = mk('span', 'hub-card-text');
      t.append(mk('span', 'hub-card-label', label), mk('small', 'hub-card-sub', k === 'nihongo' ? nihongoLine() : sub));
      b.append(t, mk('span', 'hub-card-arrow', '›'));
      b.onclick = fn;
      list.append(b);
    }
    v.replaceChildren(...(seg ? [seg] : []), banner, list);
  }

  const renderBase = render;
  render = function () {
    if (HUBS[page]) { campusDetail(); hubView(page); syncBar(); return; }
    renderBase();
    syncBar();
  };
  const goBase = go;
  go = function (p) { goBase(p); syncBar(); };
  const homeBase = campusHome;
  campusHome = function () { homeBase(); syncBar(); };
  leaveRoom = campusHome;
  const roomBase = enterRoom;
  enterRoom = function (k) { roomBase(k); syncBar(); };
  syncBar();

  const style = document.createElement('style');
  style.textContent = `
body{padding-bottom:calc(84px + env(safe-area-inset-bottom))}
#nav[hidden]{display:none!important}
body .campus-back{display:none}
.tabbar{position:fixed;z-index:50;left:0;right:0;bottom:0;display:flex;align-items:flex-end;
  padding:6px max(8px,env(safe-area-inset-left)) calc(6px + env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-right));
  background:linear-gradient(180deg,#1d2522f0,#121816fa);border-top:1px solid #a38c6b;box-shadow:0 -1px 0 #a38c6b33 inset,0 -10px 24px #0008;
  -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.tabbar::before{content:"";position:absolute;left:50%;top:-1px;width:200px;height:1px;transform:translateX(-50%);background:linear-gradient(90deg,transparent,#efdcb4,transparent)}
.tabbar .tab{flex:1 1 0;min-width:0;position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;min-height:56px;margin:0;padding:6px 0 2px;background:transparent;border:0;border-radius:0;color:#a8977d;font-size:11px;letter-spacing:.14em}
.tabbar .tab:hover{background:transparent;color:#eee7de}
.tab-icon{display:grid;place-items:center;width:30px;height:30px}
.tab-icon svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}
.tabbar .tab.is-active{color:#efdcb4;text-shadow:0 0 8px #efdcb480}
.tabbar .tab.is-active .tab-icon svg{filter:drop-shadow(0 0 4px #efdcb499)}
.tabbar .tab.is-active::before{content:"";position:absolute;top:0;left:50%;margin-left:-3px;width:6px;height:6px;background:#efdcb4;transform:rotate(45deg);box-shadow:0 0 6px #efdcb4}
.tabbar .tab-today{margin-top:-26px}
.tabbar .tab-today .tab-icon{width:58px;height:58px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#8a5466,#633b49 55%,#3f2530);border:1px solid #efdcb4;box-shadow:0 0 0 3px #1a201e,0 0 0 4px #a38c6b,0 6px 16px #000a;color:#f6ead2}
.tabbar .tab-today .tab-icon svg{width:28px;height:28px}
.tabbar .tab-today.is-active::before{display:none}
.tabbar .tab-today.is-active .tab-icon{box-shadow:0 0 0 3px #1a201e,0 0 0 4px #efdcb4,0 0 18px #efdcb466,0 6px 16px #000a}
.tabbar .tab-today.has-dot::after{content:"";position:absolute;top:4px;left:calc(50% + 16px);width:10px;height:10px;border-radius:50%;background:#d4a1a1;border:2px solid #1a201e}
body.in-room .tabbar,body[data-page="vnStory"] .tabbar,body:has(.nh-insession) .tabbar{display:none}
body.in-room,body[data-page="vnStory"],body:has(.nh-insession){padding-bottom:0}
.hub-banner{position:relative;display:flex;align-items:flex-end;min-height:190px;margin:0 0 18px;padding:18px;border:1px solid #a38c6b;border-radius:10px;overflow:hidden;
  background:linear-gradient(90deg,#1b2220 0%,#1b2220dd 45%,#1b222033 100%),url(library.webp) center/cover}
.hub-banner::after{content:"";position:absolute;inset:6px;border:1px solid #a38c6b55;border-radius:6px;pointer-events:none}
.hub-portrait{position:absolute;right:-10px;bottom:0;height:118%;max-width:none;width:auto;object-fit:contain;filter:drop-shadow(0 4px 10px #0009)}
.hub-text{position:relative;z-index:1;max-width:62%;text-shadow:0 2px 6px #000}
.hub-banner.no-portrait .hub-text{max-width:none}
.hub-kicker{letter-spacing:.24em;font-size:11px}
.hub-title{margin:.1em 0 .3em;font-size:1.7rem;letter-spacing:.2em}
.hub-line{margin:0;font-size:.95rem;line-height:1.6}
.hub-list{display:grid;gap:10px}
.hub-list .hub-card{position:relative;display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:64px;margin:0;padding:10px 18px;text-align:left;
  background:linear-gradient(90deg,#2a3430,#222a28);border:1px solid #a38c6b99;border-radius:8px;box-shadow:0 0 0 1px #1a201e inset}
.hub-list .hub-card::before{content:"";position:absolute;left:8px;top:50%;width:5px;height:5px;background:#a38c6b;transform:translateY(-50%) rotate(45deg)}
.hub-list .hub-card:hover,.hub-list .hub-card:active{background:linear-gradient(90deg,#3a2c32,#222a28)}
.hub-list .hub-card.is-feature{background:linear-gradient(90deg,#633b49aa,#222a28 75%);border-color:#efdcb4}
.hub-list .hub-card.is-feature::before{background:#efdcb4;box-shadow:0 0 6px #efdcb4}
.hub-card-text{display:flex;flex-direction:column;min-width:0;padding-left:6px}
.hub-card-label{font-size:1.08rem;line-height:1.4;letter-spacing:.06em}
.hub-card-sub{font-size:12px;letter-spacing:.08em;line-height:1.4}
.hub-card-arrow{color:#c5b29a;font-size:1.4rem;line-height:1;flex:none}
.hub-seg{display:flex;gap:8px;margin:0 0 12px}
.hub-seg .hub-segb{flex:1;min-height:44px;margin:0;border-radius:22px;font-size:14px;letter-spacing:.08em}
.hub-seg .hub-segb.is-on{background:#633b49;border-color:#efdcb4;color:#f6ead2}
@media(min-width:760px){.tabbar{left:50%;right:auto;width:560px;transform:translateX(-50%);border:1px solid #a38c6b;border-bottom:0;border-radius:14px 14px 0 0}.hub-list{grid-template-columns:1fr 1fr}.hub-portrait{height:130%}}
`;
  document.head.append(style);
})();
