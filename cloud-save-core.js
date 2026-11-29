export function syncDecision(base, local, remote) {
  if (!remote) return base ? 'conflict' : 'push';
  if (local === remote.save) return 'equal';
  if (!base) return 'conflict';
  if (base.save === local) return 'pull';
  if (base.save === remote.save) return 'push';
  return 'conflict';
}

export function syncPayload(raw) {
  const { lastBackup, trial, ...save } = JSON.parse(raw);
  if (trial && typeof trial === 'object') {
    const { seconds, ...activity } = trial;
    if (Object.keys(activity).length) save.trial = activity;
  }
  return JSON.stringify(save);
}

export function validSave(raw) {
  try {
    const x = JSON.parse(raw);
    return x && ['known','done','wrong','days'].every(k => Array.isArray(x[k]))
      && Number.isFinite(x.xp);
  } catch { return false; }
}
