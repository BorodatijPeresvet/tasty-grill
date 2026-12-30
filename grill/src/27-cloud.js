// Сохранение в аккаунт
// Сохранение в аккаунт: прогресс личный, результат уровня дня виден тем, у кого есть доступ
(async () => {
  try {
    const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]);
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return log('облако', { m: 'нет id' });
    LOG.send = o => db.doc(`logs/${id}/s/${o.sid}-${o.part}`).set(o);
    try {
      const old = JSON.parse(localStorage.getItem('tasty-grill-log') || 'null');
      if (old && old.ev) {
        const a = arch();
        a.unshift(old);
        putArch(a);
      }
      localStorage.removeItem('tasty-grill-log');
    } catch (_) {}
    (async () => {
      for (const d of arch()) {
        try {
          await LOG.send(d);
        } catch (_) {
          break;
        }
        putArch(arch().filter(x => !same(d)(x)));
      }
      flush();
    })();
    const docOf = n => db.doc(`data/users/${id}/grill${n ? n + 1 : ''}`);
    let ref = docOf(me.cur);
    // Имя и праздники семьи живут в списке игроков, поэтому берутся отдельно
    const adopt = (r, newer) => {
      if (r.fam && r.ft > me.ft) {
        me.fam = r.fam;
        me.ft = r.ft;
      }
      save.fam = me.fam;
      save.ft = me.ft;
      if (r.nm && (newer || !me.list[me.cur].n)) {
        save.nm = r.nm;
        save.av = r.av || 0;
        me.list[me.cur] = { n: save.nm, a: save.av };
      }
      keepWho();
    };
    const absorb = raw => {
      if (school) leave();
      const r = cleanSave(raw),
        rs = r.rs || 0;
      if (rs < save.rs) return;
      if (rs > save.rs) {
        $('dlg').close();
        wipe(rs);
        save.t = 0;
      }
      const atHome = isHome(),
        newer = (r.t || 0) > save.t;
      mergeSave(r, { cloud: true, newer });
      adopt(r, newer);
      if (newer) {
        log('облако', { m: 'взят прогресс с другого устройства' });
        if (!hist.length && !busy && lv < DAILY && !$('dlg').open && r.lv !== undefined && r.lv !== lv) start(r.lv);
      }
      look();
      meters();
      if (atHome) home(true);
    };
    const sync = async () => {
      const mine = save,
        first = await ref.get();
      if (mine !== save) return true;
      if (first.metadata?.fromCache && !first.exists) return false;
      if (first.exists) absorb(first.data());
      return true;
    };
    if (!(await sync())) return;
    cloudUse = () => {
      ref = docOf(me.cur);
      sync()
        .then(ok => ok && store())
        .catch(() => {});
    };
    (async () => {
      for (let n = me.list.length; n < 4; n++) {
        const q = await docOf(n).get();
        if (!q.exists) break;
        if (me.list.length !== n) break;
        const v = q.data();
        me.list.push({ n: ('' + (v.nm || '')).slice(0, 14), a: Math.min(8, Math.max(0, v.av | 0)) });
        keepWho();
        if (isHome()) home(true);
      }
    })().catch(() => {});
    const ME = Math.random().toString(36).slice(2) + Date.now().toString(36);
    let run = false,
      again = false;
    const push = async () => {
      if (school) {
        setTimeout(() => cloudSave(), 4000);
        return;
      }
      if (run) {
        again = true;
        return;
      }
      run = true;
      const mine = save,
        to = ref;
      try {
        const now = await to.get();
        if (mine !== save) throw Error('сменился игрок');
        if (now.exists && now.data().by !== ME) absorb(now.data());
        if (school) {
          run = false;
          setTimeout(() => cloudSave(), 4000);
          return;
        }
        const v = { ...copy(save), by: ME };
        await to.set(v);
      } catch (e) {
        log('облако', { m: 'не сохранилось: ' + (e?.message || e) });
      }
      run = false;
      if (again) {
        again = false;
        cloudSave();
      }
    };
    let tm;
    cloudSave = () => {
      if (!save.t && !save.done.some(Boolean)) return;
      clearTimeout(tm);
      tm = setTimeout(push, 1200);
    };
    store();
    share = () => {
      if (me.cur) return;
      db.doc('daily/' + id)
        .set({ d: save.day, m: save.best })
        .catch(e => log('облако', { m: 'день: ' + (e?.message || e) }));
    };
    if (save.best && save.day === today()) share();
    db.collection('daily').onSnapshot(
      async q => {
        rows = q.docs.map(x => ({ id: x.id, d: '' + x.data().d, m: x.data().m | 0, me: x.id === id }));
        results();
        try {
          const ps = await user.profiles(rows.filter(r => r.d === today()).map(r => r.id));
          names = {};
          for (const k in ps) names[k] = ps[k].name;
          results();
        } catch (e) {}
      },
      () => {},
    );
  } catch (e) {
    log('облако', { m: '' + (e?.message || e) });
  }
})();
