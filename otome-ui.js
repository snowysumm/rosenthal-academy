// Rosenthal Academy — otome-style home screen, dock and menu sheets (V1.7.0).
// Builds new navigation on top of the existing pages. Every entry calls the same
// functions the old grid used (go, gallery, enterRoom), so saves and pages are unchanged.
(() => {
  const themeKey = 'rosenthal-ui-theme';
  const themes = {
    glass: ['夜色玻璃', 'NIGHT GLASS', '深色霧面玻璃、香檳金細線', 'linear-gradient(135deg,#2a1f33,#16111b)'],
    ivory: ['象牙紙本', 'IVORY', '象牙白紙面、酒紅文字', 'linear-gradient(135deg,#fbf6ee,#e9dccf)'],
    gothic: ['黑銀哥德', 'GOTHIC', '近黑底色、銀灰細線', 'linear-gradient(135deg,#202026,#050506)'],
  };
  function setTheme(t) {
    if (!themes[t]) t = 'glass';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem(themeKey, t); } catch (e) {}
  }
  const fromUrl = new URLSearchParams(location.search).get('theme');
  if (fromUrl) setTheme(fromUrl);
  else if (!themes[document.documentElement.dataset.theme]) setTheme('glass');

  const svgPaths = {
    home: '<path d="M4 11 12 4l8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/>',
    book: '<path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5Z"/><path d="M12 6v13.5"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    rose: '<path d="M12 21v-8"/><path d="M12 13c-3 0-5-2-5-5 2 0 3.2.6 4 1.6C11.6 7 13.5 5 16 5c0 4-1.6 8-4 8Z"/><path d="M12 17c-1.5-1.5-3.5-2-5-1.5"/>',
    moon: '<path d="M18 15.5A7 7 0 0 1 8.5 6a7 7 0 1 0 9.5 9.5Z"/>',
    check: '<rect x="5" y="4" width="14" height="17" rx="1"/><path d="M9 4V3h6v1"/><path d="m9 13 2 2 4-4"/>',
    image: '<rect x="4" y="5" width="16" height="14" rx="1"/><circle cx="9" cy="10" r="1.6"/><path d="m5 18 5-5 3 3 2-2 4 4"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrow: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    palette: '<path d="M12 4a8 8 0 1 0 0 16c1.2 0 1.6-.9 1.2-1.8-.5-1 .1-2.2 1.3-2.2H17a3 3 0 0 0 3-3c0-4.9-3.6-9-8-9Z"/><circle cx="8" cy="11" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="15.5" cy="8.5" r="1"/>',
    kana: '<path d="M6 7h8M10 4c0 6-1 11-4 14"/><path d="M14 10c3 1 4 3 4 5s-2 3-4 3"/>',
    letter: '<path d="M5 19 10 5h1l5 14"/><path d="M7.2 14h7.6"/>',
    pen: '<path d="M14.5 4.5 19.5 9.5 9 20H4v-5Z"/><path d="M12.5 6.5l5 5"/>',
    exam: '<rect x="5" y="3.5" width="14" height="17" rx="1"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
    cards: '<rect x="4" y="7" width="12" height="13" rx="1"/><path d="M8 4h11a1 1 0 0 1 1 1v12"/>',
  };
  const icon = name => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'oh-icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = svgPaths[name];
    return svg;
  };
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };
  const button = (cls, iconName, label, run, en) => {
    const b = el('button', cls);
    b.type = 'button';
    if (iconName) b.append(icon(iconName));
    b.append(el('span', '', label));
    if (en) b.append(el('small', '', en));
    b.onclick = run;
    return b;
  };
  const speakerKey = name => (name === '莫伊' ? 'moy' : 'noctiel');
  const roles = { moy: '學生會長・英文講師', noctiel: '文學部部長・日文講師' };
  const romaji = { moy: 'MOY', noctiel: 'NOCTIEL' };

  // ---------- Menu sheets ----------
  const sheets = {
    study: {
      title: '課程', en: 'LESSONS',
      items: [
        ['TODAY', 'check', '每日任務', () => go('tasks'), true],
        ['JAPANESE', 'kana', '日文課程', () => go('daily')],
        ['ENGLISH', 'letter', '英文課程', () => go('course')],
        ['BUSINESS', 'pen', '商務英文', () => go('business')],
        ['KANA', 'book', '五十音', () => go('kana')],
        ['EXAM', 'exam', '考試中心', () => go('english')],
        ['VOCAB', 'cards', '單字圖鑑', () => go('cards')],
      ],
    },
    memory: {
      title: '回憶', en: 'MEMORIES',
      items: [
        ['STORY', 'rose', '玻璃花房', () => go('story')],
        ['ALBUM', 'image', '私人相冊', () => gallery()],
        ['LYRICS', 'music', '歌詞閱覽室', () => go('lyrics')],
      ],
    },
    visit: { title: '拜訪', en: 'VISIT' },
    theme: { title: '外觀', en: 'APPEARANCE' },
  };

  const sheet = el('div', 'oh-sheet');
  sheet.hidden = true;
  const card = el('div', 'oh-card');
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  sheet.append(card);
  let lastFocus = null;

  function closeSheet() {
    if (sheet.hidden) return;
    sheet.hidden = true;
    lastFocus?.focus?.();
  }
  const choose = run => () => { closeSheet(); run(); markDock(); };

  function openSheet(key) {
    const cfg = sheets[key];
    lastFocus = document.activeElement;
    card.replaceChildren();
    const h = el('h2', '', cfg.title);
    h.id = 'oh-sheet-title';
    card.setAttribute('aria-labelledby', h.id);
    const close = el('button', 'oh-close');
    close.type = 'button';
    close.append(icon('close'));
    close.setAttribute('aria-label', '關閉');
    close.onclick = closeSheet;
    card.append(close, h, el('span', 'oh-en', cfg.en));
    if (key === 'visit') {
      const wrap = el('div', 'oh-chars');
      for (const k of ['moy', 'noctiel']) {
        const r = rooms[k];
        const b = el('button', 'oh-char');
        b.type = 'button';
        b.style.setProperty('--char-bg', `url(${r.bg})`);
        const img = el('img');
        img.src = `${k}-academy-portrait.webp`;
        img.alt = '';
        const info = el('span');
        info.append(el('strong', '', r.name), el('small', '', r.place), el('small', '', roles[k]),
          el('em', '', '好感度 ' + (s.affection?.[k] ?? 0)));
        b.append(img, info);
        b.setAttribute('aria-label', `拜訪${r.name}（${r.place}）`);
        b.onclick = choose(() => enterRoom(k));
        wrap.append(b);
      }
      card.append(wrap);
    } else if (key === 'theme') {
      const wrap = el('div', 'oh-themes');
      const current = document.documentElement.dataset.theme;
      for (const [k, [zh, en, note, swatch]] of Object.entries(themes)) {
        const b = el('button');
        b.type = 'button';
        b.setAttribute('aria-pressed', String(k === current));
        const sw = el('span', 'oh-swatch');
        sw.style.background = swatch;
        const text = el('span');
        text.append(el('strong', '', zh), el('small', 'oh-en', en), el('small', '', ' · ' + note));
        b.append(sw, text);
        b.onclick = () => { setTheme(k); openSheet('theme'); };
        wrap.append(b);
      }
      card.append(wrap);
    } else {
      const grid = el('div', 'oh-grid');
      for (const [en, iconName, label, run, wide] of cfg.items) {
        grid.append(button('oh-item' + (wide ? ' is-wide' : ''), iconName, label, choose(run), en));
      }
      card.append(grid);
    }
    sheet.hidden = false;
    card.querySelector('.oh-grid button, .oh-chars button, .oh-themes button')?.focus();
  }
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

  // ---------- Dock ----------
  const dock = el('nav', 'oh-dock');
  dock.setAttribute('aria-label', '學院導覽');
  const dockItems = {
    home: button('', 'home', '校園', () => { closeSheet(); go('home'); markDock(); }),
    study: button('', 'book', '課程', () => openSheet('study')),
    visit: button('', 'heart', '拜訪', () => openSheet('visit')),
    memory: button('', 'rose', '回憶', () => openSheet('memory')),
    notes: button('', 'moon', '宿舍', () => { closeSheet(); go('notes'); markDock(); }),
  };
  dock.append(...Object.values(dockItems));
  const sectionOf = p => {
    if (p === 'home') return 'home';
    if (p === 'room') return 'visit';
    if (['story', 'vnStory', 'gallery', 'lyrics'].includes(p)) return 'memory';
    if (p === 'notes') return 'notes';
    return 'study';
  };
  function markDock() {
    const current = sectionOf(typeof page === 'string' ? page : 'home');
    for (const [k, b] of Object.entries(dockItems)) {
      if (k === current) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    }
  }

  // ---------- Home stage ----------
  const home = el('section', 'oh');
  home.id = 'otomeHome';
  home.setAttribute('aria-label', '學院大廳');
  const bg = el('div', 'oh-bg');
  const figure = el('button', 'oh-figure');
  figure.type = 'button';
  const figureImg = el('img');
  figureImg.alt = '';
  figure.append(figureImg);

  const top = el('div', 'oh-top');
  const status = el('div', 'oh-status');
  const lv = el('div', 'oh-lv');
  const exp = el('div', 'oh-exp');
  const expText = el('small');
  exp.append(el('i'), expText);
  status.append(lv, exp);
  const right = el('div', 'oh-right');
  const date = el('div', 'oh-date');
  const themeButton = el('button', 'oh-theme');
  themeButton.type = 'button';
  themeButton.append(icon('palette'));
  themeButton.setAttribute('aria-label', '切換外觀');
  themeButton.onclick = () => openSheet('theme');
  right.append(date, themeButton);
  top.append(status, right);

  const side = el('div', 'oh-side');
  side.append(
    button('', 'check', '任務', () => go('tasks')),
    button('', 'image', '相冊', () => gallery()),
    button('', 'music', '歌詞', () => go('lyrics')),
  );

  const bottom = el('div', 'oh-bottom');
  const dialogue = el('div', 'oh-dialogue');
  const name = el('div', 'oh-name');
  const next = el('span', 'oh-next');
  next.setAttribute('aria-hidden', 'true');
  const quote = document.getElementById('welcomeQuote');
  dialogue.append(name, quote, next);
  const cta = document.querySelector('.hero button');
  cta.className = 'oh-cta';
  cta.replaceChildren(el('span', '', '開始今日課程'), el('span', 'oh-en', 'START'), icon('arrow'));
  bottom.append(cta, dialogue);

  home.append(bg, figure, top, side, bottom);
  document.querySelector('main').prepend(home);
  const brand = document.querySelector('header span');
  if (brand) brand.textContent = 'ROSENTHAL ACADEMY';
  document.body.append(dock, sheet);

  // The backup reminder is inserted after the old grid; float it on the stage instead.
  const reminder = document.querySelector('.backup-reminder');
  if (reminder) { reminder.classList.add('oh-reminder'); home.append(reminder); }

  function paintHome() {
    const speaker = (document.getElementById('welcomeAuthor').textContent || '').replace(/^[—\s]+/, '') || '墨夜';
    const k = speakerKey(speaker);
    bg.style.setProperty('--oh-bg', `url(${rooms[k].bg})`);
    figureImg.src = `${k}-academy-portrait.webp`;
    figure.setAttribute('aria-label', `拜訪${rooms[k].name}（${rooms[k].place}）`);
    figure.onclick = () => enterRoom(k);
    name.replaceChildren(el('span', '', speaker), el('span', 'oh-en', romaji[k]), el('em', '', '好感度 ' + (s.affection?.[k] ?? 0)));
    const xp = Number(s.xp) || 0;
    lv.replaceChildren(el('small', 'oh-en', 'LEVEL'), el('b', '', String(1 + Math.floor(xp / 100))));
    exp.style.setProperty('--exp', (xp % 100) + '%');
    expText.textContent = `EXP ${xp % 100} / 100`;
    const d = new Date();
    date.replaceChildren(el('b', '', `${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`),
      el('small', 'oh-en', ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][d.getDay()]));
    markDock();
  }

  paintHome();
  // Repaint when returning to the hall, when EXP changes, and when the page changes.
  new MutationObserver(paintHome).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(paintHome).observe(document.getElementById('stats'), { childList: true, characterData: true, subtree: true });
  new MutationObserver(markDock).observe(document.getElementById('view'), { childList: true });
})();
