// 校園導覽：把原本的九宮格改成分組清單，手機上一行一個入口，點擊範圍更大，也比較好找。
(function () {
  const nav = document.getElementById('nav');
  if (!nav) return;

  const GROUPS = [
    ['日文', 'JAPANESE', [
      ['nihongo', '墨夜的日語手帳', 'NIHONGO', () => go('nihongo')],
      ['daily', '日文課程', '課程目錄', () => go('daily')],
      ['kana', '五十音', 'KANA', () => go('kana')],
      ['lyrics', '歌詞閱覽室', 'LYRICS', () => go('lyrics')],
    ]],
    ['英文', 'ENGLISH', [
      ['course', '英文課程', '課程目錄', () => go('course')],
      ['business', '商務英文', 'BUSINESS', () => go('business')],
      ['english', '考試中心', 'EXAM', () => go('english')],
    ]],
    ['故事與收藏', 'STORY', [
      ['story', '玻璃花房', 'STORY', () => go('story')],
      ['gallery', '私人相冊', 'CG', () => gallery()],
      ['cards', '單字圖鑑', 'VOCAB', () => go('cards')],
      ['notes', '私人宿舍', '紀錄與備份', () => go('notes')],
    ]],
  ];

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
      if (x.done >= x.total) return `今天 ${x.done}/${x.total} 完成` + (x.due ? ` · 待複習 ${x.due}` : '');
      return `今天 ${x.done}/${x.total}` + (x.due ? ` · 待複習 ${x.due}` : ' · 每日 15 分鐘');
    } catch (e) { return '每日 15 分鐘'; }
  }

  function build() {
    nav.className = 'campus-menu';
    nav.replaceChildren(...GROUPS.map(([zh, en, items]) => {
      const g = mk('section', 'cm-group');
      const h = mk('h3', 'cm-head');
      h.append(mk('span', null, zh), mk('small', null, en));
      const list = mk('div', 'cm-list');
      for (const [key, label, sub, fn] of items) {
        const b = mk('button', 'cm-row' + (key === 'nihongo' ? ' cm-feature' : ''));
        b.type = 'button';
        b.dataset.key = key;
        const t = mk('span', 'cm-text');
        t.append(mk('span', 'cm-label', label), mk('small', 'cm-sub', key === 'nihongo' ? nihongoLine() : sub));
        b.append(t, mk('span', 'cm-arrow', '›'));
        b.onclick = fn;
        list.append(b);
      }
      g.append(h, list);
      return g;
    }));
  }
  build();

  // 從課程返回校園時，停在選單這裡，不用再從頂端往下滑。
  const homeBase = campusHome;
  campusHome = function () {
    const back = document.body.classList.contains('campus-detail') || document.body.classList.contains('in-room');
    homeBase();
    build();
    if (back) requestAnimationFrame(() => nav.scrollIntoView({ block: 'start', behavior: 'instant' }));
  };
  leaveRoom = campusHome;

  const style = document.createElement('style');
  style.textContent = `
#nav.campus-menu{display:grid;grid-template-columns:1fr;gap:18px;margin:22px 0;scroll-margin-top:12px}
#nav.campus-menu .cm-head{display:flex;align-items:baseline;justify-content:space-between;margin:0 4px 8px;font-size:1rem;letter-spacing:.12em}
#nav.campus-menu .cm-head small{font-size:10px;letter-spacing:.18em}
#nav.campus-menu .cm-list{background:#303a35;border:1px solid #766c59;border-radius:10px;overflow:hidden}
#nav.campus-menu .cm-row{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:58px;margin:0;padding:9px 16px;text-align:left;background:transparent;border:0;border-radius:0;border-top:1px solid #a38c6b44}
#nav.campus-menu .cm-row:first-child{border-top:0}
#nav.campus-menu .cm-row:hover,#nav.campus-menu .cm-row:active{background:#38483f}
#nav.campus-menu .cm-text{display:flex;flex-direction:column;min-width:0}
#nav.campus-menu .cm-label{font-size:1.05rem;line-height:1.4}
#nav.campus-menu .cm-sub{display:block;font-size:12px;letter-spacing:.06em;line-height:1.4}
#nav.campus-menu .cm-arrow{color:#c5b29a;font-size:1.4rem;line-height:1;flex:none}
#nav.campus-menu .cm-feature{background:linear-gradient(90deg,#633b4966,transparent 70%);border-left:3px solid #c5b29a}
@media(min-width:760px){#nav.campus-menu{grid-template-columns:repeat(3,minmax(0,1fr));align-items:start}}
`;
  document.head.append(style);
})();
