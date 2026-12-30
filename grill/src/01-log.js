// Журнал: касания, ходы, ошибки
// ---------- Журнал для проверки игры: касания, ходы, расклады, окошки, ошибки. С аккаунтом уходят владельцу игры, без аккаунта копятся на устройстве, и их можно отправить кнопкой.
const LOG = { v: '__VER__', sid: '', part: 0, ev: [], size: 0, dirty: false, send: null, ok: null, t0: Date.now() };
{
  const d = new Date(),
    z = n => String(n).padStart(2, '0');
  LOG.sid = `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`;
}
const logDoc = () => ({
  sid: LOG.sid,
  part: LOG.part,
  v: LOG.v,
  scr: `${innerWidth}x${innerHeight}@${devicePixelRatio}`,
  ua: navigator.userAgent.slice(0, 160),
  ev: LOG.ev.join('\n'),
});
// До этой сборки в журнал попадали письма и имена: такие записи больше не читаем и не отправляем
const CLEAN = '2026-12-30T12:55';
const ARCH = 'tasty-grill-logs',
  same = a => b => a.sid === b.sid && a.part === b.part;
const arch = () => {
  try {
    const a = JSON.parse(localStorage.getItem(ARCH) || '[]');
    return Array.isArray(a) ? a.filter(d => d && d.v >= CLEAN && typeof d.ev === 'string') : [];
  } catch (_) {
    return [];
  }
};
const putArch = a => {
  if (putArch.off) return;
  let n = a.reduce((m, d) => m + d.ev.length, 0);
  while (a.length > 1 && n > 250000) n -= a.shift().ev.length;
  try {
    a.length ? localStorage.setItem(ARCH, JSON.stringify(a)) : localStorage.removeItem(ARCH);
  } catch (_) {}
};
const stash = () => {
  if (!LOG.ev.length) return;
  const d = logDoc(),
    a = arch(),
    i = a.findIndex(same(d));
  i < 0 ? a.push(d) : (a[i] = d);
  putArch(a);
};
const logText = max => {
  const L = arch().flatMap(d => [`== ${d.sid}-${d.part} v${d.v} ${d.scr} ${d.ua}`, ...d.ev.split('\n')]);
  let n = 0,
    i = L.length;
  while (i > 0 && (n += L[i - 1].length + 1) < max) i--;
  return L.slice(i).join('\n');
};
let logT;
const flush = async () => {
  clearTimeout(logT);
  logT = 0;
  if (!LOG.dirty) return LOG.ok;
  if (!LOG.send) {
    stash();
    return false;
  }
  if (flush.run) return flush.run;
  LOG.dirty = false;
  flush.run = LOG.send(logDoc()).then(
    () => (LOG.ok = true),
    () => {
      LOG.dirty = true;
      return (LOG.ok = false);
    },
  );
  const r = await flush.run;
  flush.run = null;
  if (LOG.dirty && !logT) logT = setTimeout(flush, r ? 5000 : 20000);
  return r;
};
function log(e, o) {
  try {
    const line = JSON.stringify({ t: Math.round((Date.now() - LOG.t0) / 100) / 10, e, ...o });
    if (LOG.size > 60000) {
      if (!LOG.send) stash();
      else if (LOG.dirty) {
        const d = logDoc();
        LOG.send(d).catch(() => {
          const a = arch();
          a.push(d);
          putArch(a);
        });
      }
      LOG.part++;
      LOG.ev = [];
      LOG.size = 0;
    }
    if (LOG.part > 30) return;
    LOG.ev.push(line);
    LOG.size += line.length;
    LOG.dirty = true;
    if (!logT) logT = setTimeout(flush, 5000);
  } catch (_) {}
}
const keepLog = () => {
  if (LOG.dirty) stash();
  flush();
};
addEventListener('error', e =>
  log('ОШИБКА', { m: '' + e.message, at: `${e.lineno}:${e.colno}`, st: ('' + (e.error?.stack || '')).slice(0, 500) }),
);
addEventListener('unhandledrejection', e =>
  log('ОШИБКА', { m: '' + (e.reason?.message || e.reason), st: ('' + (e.reason?.stack || '')).slice(0, 500) }),
);
addEventListener('pagehide', keepLog);
document.addEventListener('visibilitychange', () => {
  log(document.hidden ? 'свернули' : 'вернулись');
  if (document.hidden) keepLog();
});
