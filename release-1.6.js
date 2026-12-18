const jpPractice = [
  '進門時向館員說「こんにちは」，再說「すみません」引起對方注意。',
  '和同學用「おはよう」，向老師改用「おはようございます」。',
  '借到書時說「ありがとうございます」，聽到別人道謝時練習回答「どういたしまして」。',
  '試著說「はじめまして。ゆきです。よろしくおねがいします。」再換成自己的名字。',
  '跟朋友說「またあした」，如果約的是下週，改說「またらいしゅう」。',
  '練習「すみません、もういちどおねがいします」，請對方再說一次。',
  '道晚安時用「おやすみなさい」。剛見面時改用「こんばんは」。',
  '用「これは本です」指著一本書，再用「それは何ですか」詢問對方手邊的東西。',
  '把「図書館はどこですか」中的「図書館」換成「駅」，練習詢問車站的位置。',
  '用「コーヒーをください」點餐，再將「コーヒー」換成「お茶」。',
];
const jpChecks = [
  ['白天第一次在走廊遇到熟人，怎麼打招呼？', ['こんにちは', 'おやすみなさい', 'またあした'], 0, 'こんにちは 用於白天見面。'],
  ['早上遇到老師，哪句最禮貌？', ['おはようございます', 'おはよう', 'こんばんは'], 0, 'ございます 使語氣更禮貌。'],
  ['想回應對方的道謝，可以說什麼？', ['どういたしまして', 'またあした', 'はじめまして'], 0, 'どういたしまして 是「不客氣」。'],
  ['哪一句可以用來說「我是 Yuki」？', ['ゆきです', 'ゆきですか', 'ゆきはどこですか'], 0, '名字加上 です 可以用來自我介紹。'],
  ['「またらいしゅう」的意思是？', ['下週見', '明天見', '待會見'], 0, 'らいしゅう 是下週。'],
  ['聽不清楚時，哪一句請對方再說一次？', ['もういちどおねがいします', 'おやすみなさい', 'またあした'], 0, 'もういちど 指再一次。'],
  ['晚上剛見面時說什麼？', ['こんばんは', 'おやすみなさい', 'おはようございます'], 0, 'こんばんは 是晚間見面的問候。'],
  ['想問對方手邊的東西是什麼，該說？', ['それは何ですか', 'これは本です', '図書館はどこですか'], 0, 'それ 指靠近對方的東西。'],
  ['「駅はどこですか」在問什麼？', ['車站在哪裡', '車站幾點開', '車票多少錢'], 0, 'どこ 詢問地點。'],
  ['想點一杯茶，可以說？', ['お茶をください', 'お茶はどこですか', 'これは本です'], 0, '名詞加上 をください 可以用來索取或點餐。'],
];
const enPractice = [
  '把 busy 換成 quiet 或 productive，回答 How has your day been?',
  '把 repeat that 換成 speak more slowly，練習請對方說慢一點。',
  '把 the station 換成 the library。用 The library is next to the café 回答。',
  '改寫 We are waiting for approval，用 await 表達相同意思。',
  '用 due to a delay 改寫例句，再用一句話摘要事件和原因。',
  '用 as soon as 寫一句承諾，說明什麼時候會把修訂版寄出。',
  '用 I would prefer to 提議改成線上會議。',
  '用 Would Friday afternoon work for you? 提出替代時間。',
  '先確認最新進度，再用 The revised schedule is attached 附上新版時程。',
  '先用 I see your point 回應對方，再用 however 提出一個具體疑慮。',
];
const enChecks = [
  ['哪一句可以回答 How has your day been?', ['It has been busy.', 'It is tomorrow.', 'It was last year.'], 0, '用 has been 描述今天截至目前的情況。'],
  ['請對方說慢一點，哪句正確？', ['Could you speak more slowly?', 'Could you speaking slowly?', 'Could you spoke slowly?'], 0, 'could 後接原形動詞。'],
  ['The library is next to the café. 圖書館在哪裡？', ['咖啡館旁邊', '咖啡館對面', '車站裡面'], 0, 'next to 表示緊鄰。'],
  ['We are ___ approval.', ['waiting for', 'awaiting for', 'wait for'], 0, 'be waiting for 接名詞。'],
  ['The flight was delayed due to fog. 延誤的原因是？', ['霧', '改票', '登機門變更'], 0, 'due to fog 表示因為有霧。'],
  ['I will send the file as soon as it ___ ready.', ['is', 'will be', 'has'], 0, 'as soon as 的時間從句用現在式表未來。'],
  ['想委婉提議改成線上會議，可以怎麼說？', ['I would prefer to meet online.', 'I would prefer meet online.', 'I would preferring to meet online.'], 0, 'would prefer to 後接原形動詞。'],
  ['Would Friday afternoon work for you? 在問什麼？', ['週五下午是否方便', '週五下午是否上班', '何時開始工作'], 0, 'work for you 在這裡表示時間適合。'],
  ['The revised schedule is attached. 收件人應在哪裡找時程？', ['郵件附件', '紙本郵件', '會議現場'], 0, 'attached 表示檔案已附上。'],
  ['想先肯定對方再提出疑慮，哪句合適？', ['I see your point. However, we may need more time.', 'I see your point because I agree completely.', 'We never need to discuss this.'], 0, 'however 可在承接對方意見後引出不同看法。'],
];

function initializeRelease() {
  const newJapanese = [
    ['指認物品','はひふへほ','これは本です','這是一本書','これ 指靠近說話者的東西。'],
    ['校園問路','まみむめも','図書館はどこですか','圖書館在哪裡？','地點加上 はどこですか 可以詢問位置。'],
    ['咖啡館點餐','やゆよらり','コーヒーをください','請給我咖啡','助詞 を 在此讀 o，標示索取的東西。'],
  ];
  lessons.push(...newJapanese);
  ec.push(
    ['改約會議','Would Friday afternoon work for you?','週五下午方便嗎？','Would … work for you? 用於詢問對方的時間是否方便。','Would Friday morning ___ for you?',['work','works','worked'],0],
    ['郵件附件','The revised schedule is attached.','修訂後的時程已附上。','revised 表示修訂過的，可放在名詞前修飾名詞。','Please review the ___ schedule.',['revise','revision','revised'],2],
    ['委婉異議','I see your point. However, we may need more time.','我明白你的觀點。但我們可能需要更多時間。','However 可置於新句開頭，後接逗號，引出轉折。','I see your point. ___, this may exceed our budget.',['However','Therefore','Likewise'],0],
  );
  vocab.push(...newJapanese.map(l => [l[2],l[3],'ja-JP']),
    ['Would Friday afternoon work for you?','週五下午方便嗎？','en-US'],
    ['The revised schedule is attached.','修訂後的時程已附上。','en-US'],
    ['I see your point.','我明白你的觀點。','en-US'],
  );
  normalizeSave();
}

function normalizeSave() {
  for (const key of ['known','done','wrong','days','engDone']) {
    if (!Array.isArray(s[key])) s[key] = [];
  }
  s.wrong = s.wrong.filter(item => Array.isArray(item) && typeof item[0] === 'string' && typeof item[1] === 'string');
  for (const key of ['review','dailyTasks','affection','visits','album','trial']) {
    if (!s[key] || typeof s[key] !== 'object' || Array.isArray(s[key])) s[key] = {};
  }
  if (!Number.isFinite(s.xp)) s.xp = 0;
  if (typeof s.notes !== 'string') s.notes = '';
}

function recordAnswer(correct) {
  const day = s.dailyTasks[today()] ??= {};
  day.answers = (day.answers || 0) + 1;
  day.correct = (day.correct || 0) + Number(correct);
  save();
}

function calendarDay(base, offset) {
  const date = new Date(base + 'T12:00:00');
  date.setDate(date.getDate()+offset);
  return date.toLocaleDateString('sv-SE');
}

function learnedCards() {
  return vocab.map((_,i)=>i).filter(i=>{const jp=lessons.findIndex(l=>l[2]===vocab[i][0]); const en=ec.findIndex(l=>l[1]===vocab[i][0]); return (jp>=0 && s.done.includes(jp)) || (en>=0 && s.engDone.includes(en));});
}
let reviewLanguage='all', reviewMessage='';
function visibleLearnedCards(){return learnedCards().filter(i=>reviewLanguage==='all'||vocab[i][2]===reviewLanguage);}
function dueCards() {
  return visibleLearnedCards().filter(i => {
    const due = s.review[i]?.due;
    return typeof due !== 'string' || due <= today();
  });
}

let scheduledOnly = true;
function renderCards() {
  const due = dueCards();
  const available = scheduledOnly ? due : visibleLearnedCards();
  if (!available.includes(vi)) vi = available[0] ?? 0;
  const card = vocab[vi];
  const status = '<h2>單字圖鑑</h2><div><button onclick="reviewLanguage=\'all\';flipped=false;renderCards()">全部</button><button onclick="reviewLanguage=\'ja-JP\';flipped=false;renderCards()">日文</button><button onclick="reviewLanguage=\'en-US\';flipped=false;renderCards()">英文</button></div><p role="status">'+reviewMessage+'</p><p>目前待複習 '+due.length+' 張 · 全部 '+visibleLearnedCards().length+' 張</p><button onclick="switchCardMode()">'+(scheduledOnly?'瀏覽全部':'只看待複習')+'</button>';
  $('view').innerHTML = status + (available.length ? `
    <div class="answer"><h3>${card[0]}</h3><p>${flipped ? card[1] : '先回想意思，再翻面確認。'}</p></div>
    <button onclick="flipped=!flipped;render()">翻面</button>
    <button onclick="say(vocab[vi][0],vocab[vi][2])">發音</button>
    <button onclick="rate(false)" ${flipped?'':'disabled'}>不熟悉</button>
    <button onclick="rate(true)" ${flipped?'':'disabled'}>熟悉</button>
    <button onclick="nextCard()">下一張</button>` : '<p>目前沒有待複習卡片。完成課程後會加入已學單字。</p>');
}
function switchCardMode() {
  scheduledOnly = !scheduledOnly;
  flipped = false;
  renderCards();
}
function nextCard() {
  const available = scheduledOnly ? dueCards() : visibleLearnedCards();
  vi = available[(available.indexOf(vi)+1)%available.length] ?? 0;
  flipped = false;
  renderCards();
}
function rate(ok) {
  if (!flipped) return;
  const day = today();
  const task = s.dailyTasks[day] ??= {};
  task.reviewedCards ??= {};
  if (!task.reviewedCards[vi]) {
    task.reviewedCards[vi] = true;
    task.cards = (task.cards || 0)+1;
  }
  const old = s.review[vi];
  if (!ok) {
    s.review[vi] = {step:0, anchor:day, due:day};
  } else if (!old?.due || old.due <= day) {
    const offsets = [0,1,3,5,7];
    const previousStep = Number.isInteger(old?.step) && old.step >= 0 && old.step <= 4 ? old.step : 0;
    if (previousStep === 4 && old?.anchor) {
      s.review[vi] = {step:4, anchor:old.anchor, due:calendarDay(day,7)};
    } else {
      const step = Math.min(previousStep + 1,4);
      const anchor = old?.anchor || calendarDay(day,-offsets[previousStep]);
      const planned = calendarDay(anchor,offsets[step]);
      s.review[vi] = {step, anchor, due:planned > day ? planned : calendarDay(day,1)};
    }
  }
  if (!s.days.includes(day)) s.days.push(day);
  reviewMessage = ok ? '已記錄熟悉；下次複習：'+s.review[vi].due : '已記錄不熟悉；本日稍後再練習。';
  save();
  nextCard();
}

function errorReview() {
  const items = new Map();
  for (const item of s.wrong) {
    const key = JSON.stringify(item);
    const entry = items.get(key) ?? {item,count:0};
    entry.count++;
    items.set(key,entry);
  }
  const view = $('view');
  view.innerHTML = '<h2>錯題專項複習</h2><p>待複習 '+items.size+' 題</p><button onclick="go(\'notes\')">返回宿舍</button>';
  for (const [key,{item,count}] of items) {
    const box = document.createElement('section');
    box.className = 'answer study-block';
    const prompt = document.createElement('p');
    prompt.textContent = item[0]+'（答錯 '+count+' 次）';
    const reveal = document.createElement('button');
    reveal.textContent = '顯示答案';
    const answer = document.createElement('p');
    answer.hidden = true;
    answer.textContent = item[1];
    const master = document.createElement('button');
    master.textContent = '已掌握';
    master.disabled = true;
    reveal.onclick = () => { answer.hidden = false; master.disabled = false; };
    master.onclick = () => {
      s.wrong = s.wrong.filter(entry => JSON.stringify(entry)!==key);
      const day = s.dailyTasks[today()] ??= {};
      day.mastered = (day.mastered || 0)+1;
      save();
      errorReview();
    };
    box.append(prompt,reveal,answer,master);
    view.append(box);
  }
}

function weeklyReport() {
  const dates = Array.from({length:7},(_,i) => calendarDay(today(),i-6));
  const accuracy = d => d.answers ? Math.round(100*(d.correct || 0)/d.answers)+'%' : '—';
  $('view').innerHTML = '<h2>近七日學習報告</h2>'+dates.map(date => {
    const d = s.dailyTasks[date] || {};
    return `<div class="answer study-block"><small>${date}</small>
      <p>日文 ${d.jp?'完成':'—'} · 英文 ${d.en?'完成':'—'} · 單字 ${Number(d.cards)||0} 張</p>
      <p>答題 ${Number(d.answers)||0} 題 · 正確率 ${accuracy(d)} · 已掌握錯題 ${Number(d.mastered)||0} 題</p></div>`;
  }).join('')+`<p>累計日文 ${s.done.length}/${lessons.length} 課 · 英文 ${s.engDone.length}/${ec.length} 課</p><button onclick="go('notes')">返回宿舍</button>`;
}

function toggleClose(button) {
  const close = button.parentElement.classList.toggle('is-close');
  button.setAttribute('aria-pressed',String(close));
}
function earnStudyAffection(k) {
  s.affection[k] = (Number(s.affection[k])||0)+1;
}
function recordGreeting(k) {
  const key = k+'-'+today();
  if (!s.visits[key]) {
    s.visits[key] = true;
    earnStudyAffection(k);
    save();
  }
  $('aff').textContent = rooms[k].name+' · 好感度 '+(s.affection[k]||0);
}
function teachRoom(k,destination) {
  setPortrait(k,'teach');
  typeLine(k==='moy'?'大小姐，先跟我讀一遍例句。':'小貓，先聽發音，再跟我讀。');
  const next = document.createElement('button');
  next.textContent = '前往課程';
  next.onclick = () => go(destination);
  const line = $('roomline');
  line.parentElement.querySelector('.room-lesson')?.remove();
  next.className = 'room-lesson';
  line.parentElement.append(next);
}
const eventArt = {
  moy: { file: 'moy-tea-cake-CG.webp', caption: '紅茶與蛋糕' },
  noctiel: { file: 'noctiel-moon-letter-CG.webp', caption: '月夜遞信' },
};

function renderGallery() {
  $('view').innerHTML = '<h2>私人相冊</h2><div class="gallery">'+Object.keys(rooms).map(k => {
    const unlocked = s.album[k] || Number(s.affection[k])>=3;
    const art = eventArt[k];
    return `<section><h3>${rooms[k].name}</h3><figure><img src="${k}-academy-portrait.webp" alt="${rooms[k].name}全身立繪" loading="lazy"><figcaption>學院肖像</figcaption></figure>
      ${unlocked ? `<figure><img src="${art.file}" alt="${rooms[k].name}・${art.caption}" loading="lazy"><figcaption>${art.caption}</figcaption></figure>` : '<p>好感度達 3 後開啟私人邀約與紀念插畫。問候或初次通過角色的課程可增加好感。</p>'}</section>`;
  }).join('')+'</div>';
}
