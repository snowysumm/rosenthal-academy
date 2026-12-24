import { firebaseConfig } from './firebase-config.js';
import { syncDecision, syncPayload, validSave } from './cloud-save-core.js';

const guestKey = 'rosenthal-v1';
const sdk = 'https://www.gstatic.com/firebasejs/13.4.0/';
const saveDelay = 20000;
const testSaveField = 'rosenthalSyncTestV1';
let account, auth, api, timer, busy = false, status = '使用本機存檔';
let conflict, lastSync, applying = false;
let lastAttempt = 0;

function accountKey(uid) { return guestKey + ':cloud:' + uid; }
function update(message) {
  status = message;
  paint();
}

function persist(next) {
  const key = accountKey(account.uid);
  if (localStorage.getItem(key) !== account.persisted) {
    throw new Error('另一個分頁已更新這份本機存檔');
  }
  const raw = JSON.stringify(next);
  localStorage.setItem(key, raw);
  Object.assign(account, next, { persisted: raw });
}

function snapshot() {
  return { local: account.local, base: account.base, syncedAt: account.syncedAt };
}

function schedule() {
  if (!account || conflict || timer || !navigator.onLine) return;
  timer = setTimeout(() => { timer = null; sync(); }, saveDelay);
}

function activate(raw) {
  applying = true;
  try {
    s = { ...fresh(), ...JSON.parse(raw) };
    normalizeSave();
    render();
  } finally { applying = false; }
}

function editingNote() {
  const note = document.getElementById('note');
  return note && note.value !== s.notes;
}

function payload(raw) { return raw ? syncPayload(raw) : null; }

window.academyCloudSave = raw => {
  if (applying) return;
  if (!account) {
    localStorage.setItem(guestKey, raw);
    return;
  }
  if (raw === account.local) return;
  const changed = payload(raw) !== payload(account.local);
  persist({ ...snapshot(), local: raw });
  if (changed) schedule();
};

window.academyCloudPanel = view => {
  const section = document.createElement('section');
  section.id = 'cloud-save';
  section.setAttribute('aria-label', '雲端存檔');
  section.innerHTML = '<hr><h3>雲端存檔</h3><p role="status"></p><div></div>';
  view.append(section);
  paint();
};

function paint() {
  const panel = document.getElementById('cloud-save');
  if (!panel) return;
  panel.querySelector('p').textContent = status + (lastSync
    ? ' · 上次同步 ' + new Date(lastSync).toLocaleString('zh-TW') : '');
  const actions = panel.querySelector('div');
  actions.replaceChildren();
  function action(label, run) {
    const button = document.createElement('button');
    button.textContent = label;
    button.disabled = busy;
    button.onclick = run;
    actions.append(button);
  }
  if (!api) return;
  if (!account) {
    action('使用 Google 登入', () => {
      // Invoke the popup directly from the click so Safari retains user activation.
      api.signInWithPopup(auth, new api.GoogleAuthProvider()).catch(error => {
        if (error.code === 'auth/popup-blocked' || error.code === 'auth/web-storage-unsupported') {
          update('無法開啟 Google 登入 · 請用 Safari 或 Chrome 直接開啟學院，並允許登入彈出視窗');
          return;
        }
        update('登入未完成（' + (error.code || '連線錯誤') + '）');
      });
    });
    return;
  }
  if (conflict) {
    if (conflict.remote) {
      action('下載雲端備份', () => download(conflict.remote.save, 'rosenthal-cloud-backup.json'));
      action('使用雲端進度', () => sync('cloud'));
    }
    action('以上傳本機進度解決衝突', () => sync('local'));
  } else {
    action('立即同步', () => sync());
  }
  action('登出', async () => {
    if (editingNote()) {
      update('請先儲存筆記，再登出');
      return;
    }
    // Skip the warning when nothing local is waiting; sync() also returns false when throttled.
    const synced = !account.local || payload(account.local) === account.base?.save || await sync();
    if (!synced && account &&
        !confirm('仍有本機進度尚未同步。登出後會保留在此瀏覽器的帳號存檔。確定登出？')) return;
    await api.signOut(auth).catch(() => update('登出失敗，請再試一次'));
  });
}

function download(raw, name) {
  if (!raw) return;
  const url = URL.createObjectURL(new Blob([raw], {type:'application/json'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function readRemote(result) {
  if (!result.exists()) return null;
  const data = result.data();
  // The test site stores its save in one separate field of the same user document.
  const fields = Object.keys(data);
  if (fields.length === 1 && fields[0] === testSaveField) return null;
  if (typeof data.save !== 'string' || !validSave(data.save) || !Number.isSafeInteger(data.revision) || data.revision < 1) {
    throw new Error('雲端存檔格式無法辨識，請先保留備份');
  }
  return { save: data.save, revision: data.revision };
}

async function sync(choice) {
  if (!account || busy) return false;
  if (localStorage.getItem(accountKey(account.uid)) !== account.persisted) {
    update('另一個分頁已更新進度 · 請匯出本頁備份後重新開啟');
    return false;
  }
  if (!navigator.onLine) { update('離線 · 進度儲存在本機'); return false; }
  if (editingNote()) { update('請先儲存編輯中的筆記，再同步'); return false; }
  if (conflict && !choice) return false;
  if (!choice && Date.now() - lastAttempt < 5000) return false;
  if (choice && !confirm('確定使用這份進度？其他版本會保留為此瀏覽器的備份。')) return false;
  clearTimeout(timer);
  timer = null;
  busy = true;
  lastAttempt = Date.now();
  const current = account;
  const local = account.local;
  const localPayload = payload(local);
  update('同步中');
  try {
    const ref = api.doc(api.db, 'users', current.uid);
    const remote = readRemote(await api.getDocFromServer(ref));
    if (current !== account) return false;
    const observed = remote?.revision ?? 0;
    if (choice && (observed !== (conflict.remote?.revision ?? 0) || remote?.save !== conflict.remote?.save)) {
      conflict = { remote };
      update('雲端進度已更新，請重新確認要使用的版本');
      return false;
    }
    let decision = localPayload ? syncDecision(current.base, localPayload, remote) : (remote ? 'pull' : 'empty');
    if (!choice && decision === 'push' && current.first && localPayload) {
      conflict = { remote };
      update('首次同步 · 請確認是否上傳本機進度');
      return false;
    }
    if (choice) {
      if (choice === 'cloud' && !remote) { update('目前沒有雲端存檔可使用'); return false; }
      localStorage.setItem(accountKey(current.uid) + ':archive:' + Date.now(),
        JSON.stringify({local, cloud:remote?.save}));
      decision = choice === 'local' ? 'push' : 'pull';
    }
    if (decision === 'conflict') {
      conflict = { remote };
      update('偵測到不同版本 · 請先匯出備份，再選擇要使用的進度');
      return false;
    }
    if (decision === 'push') {
      if (!localPayload || new TextEncoder().encode(localPayload).length > 900000) throw new Error('存檔大小超過同步上限');
      if (observed === Number.MAX_SAFE_INTEGER) throw new Error('雲端存檔版本已達上限');
      await api.runTransaction(api.db, async tx => {
        const latest = readRemote(await tx.get(ref));
        if (current !== account || localStorage.getItem(accountKey(current.uid)) !== current.persisted) {
          throw new Error('本機帳號狀態已變更，已停止上傳');
        }
        if ((latest?.revision ?? 0) !== observed || latest?.save !== remote?.save) {
          throw new Error('雲端已有較新的進度，請重新同步');
        }
        tx.set(ref, {
          save: localPayload,
          revision: observed + 1,
          updatedAt: api.serverTimestamp()
        }, { mergeFields: ['save', 'revision', 'updatedAt'] });
      });
    }
    if (current !== account) return false;
    if (decision === 'pull' && (account.local !== local || editingNote())) {
      update('同步期間有新的本機內容，請再同步一次');
      return false;
    }
    const base = decision === 'push' ? {save:localPayload, revision:observed+1} : remote;
    let nextLocal = account.local;
    if (decision === 'pull') {
      const downloaded = JSON.parse(remote.save);
      const previous = JSON.parse(local || '{}');
      if (previous.lastBackup) downloaded.lastBackup = previous.lastBackup;
      if (previous.trial?.seconds) downloaded.trial = { ...downloaded.trial, seconds: previous.trial.seconds };
      nextLocal = JSON.stringify(downloaded);
    }
    lastSync = Date.now();
    persist({ local: nextLocal, base, syncedAt: lastSync });
    current.first = false;
    conflict = undefined;
    if (decision === 'pull') activate(nextLocal);
    update('雲端已同步');
    return true;
  } catch (error) {
    update('同步暫停 · ' + error.message);
    return false;
  } finally {
    busy = false;
    paint();
    if (current === account && account.local !== local && !conflict) schedule();
  }
}

async function initialize() {
  if (!firebaseConfig?.apiKey || !firebaseConfig?.appId) {
    update('雲端存檔尚未設定');
    return;
  }
  const [app, authentication, store] = await Promise.all([
    import(sdk + 'firebase-app.js'), import(sdk + 'firebase-auth.js'), import(sdk + 'firebase-firestore.js')
  ]);
  const firebase = app.initializeApp(firebaseConfig);
  auth = authentication.getAuth(firebase);
  api = { ...authentication, ...store, db: store.getFirestore(firebase) };
  api.onAuthStateChanged(auth, user => {
    clearTimeout(timer);
    timer = null;
    conflict = undefined;
    lastSync = undefined;
    lastAttempt = 0;
    try {
      if (!user) {
        const previous = account;
        account = undefined;
        if (previous) activate(localStorage.getItem(guestKey) || JSON.stringify(fresh()));
        update('使用本機存檔');
        return;
      }
      const persisted = localStorage.getItem(accountKey(user.uid));
      const saved = persisted && JSON.parse(persisted);
      const guest = localStorage.getItem(guestKey);
      const guestHasProgress = validSave(guest) && (
        payload(guest) !== payload(JSON.stringify(fresh())) &&
        Object.entries(JSON.parse(payload(guest))).some(([k,v]) => {
          if (['xp','en'].includes(k)) return v !== 0 && v !== null;
          return v && (typeof v !== 'object' || Object.keys(v).length);
        })
      );
      account = { uid:user.uid, persisted, first:!saved?.base,
        local:saved?.local || (guestHasProgress ? guest : null),
        base:saved?.base || null, syncedAt:saved?.syncedAt };
      lastSync = account.syncedAt;
      if (account.local) {
        if (!persisted) persist(snapshot());
        activate(account.local);
      }
      else activate(JSON.stringify(fresh()));
      sync();
    } catch (error) { update('無法開啟帳號存檔 · ' + error.message); }
  });
  addEventListener('online', () => sync());
  addEventListener('offline', () => { if (account) update('離線 · 進度儲存在本機'); });
  setInterval(() => { if (document.visibilityState === 'visible' && !timer) sync(); }, 120000);
  paint();
}

initialize().catch(() => update('雲端服務無法連線 · 可繼續使用本機存檔'));
