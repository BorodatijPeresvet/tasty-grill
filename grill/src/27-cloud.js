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
    const absorb = R => {
      if (school) leave();
      const rr = +R.rs || 0,
        rs = +save.rs || 0;
      if (rr < rs) return;
      if (rr > rs) {
        $('dlg').close();
        wipe(rr);
        save.t = 0;
      }
      save.school = Math.max(save.school | 0, R.school | 0);
      save.lid = save.lid || R.lid | 0;
      const atHome = isHome(),
        newer = (+R.t || 0) > (+save.t || 0);
      const done = [];
      for (let i = 0; i < DAILY; i++) if (save.done[i] || R.done?.[i]) done[i] = 1;
      save.done = done;
      save.fr = save.fr.map((n, i) => Math.max(n, +R.fr?.[i] || 0));
      mergeNew(R, newer, true);
      save.tl = ALL.map(i => (save.tl[i] || R.tl?.[i] ? 1 : 0));
      for (const k of ['st', 'kd', 'eat']) save[k] = save[k].map((n, i) => Math.max(n, +R[k]?.[i] || 0));
      if (Array.isArray(R.dl)) save.dl = save.dl.concat(R.dl);
      tidy();
      if (R.day && (R.day > save.day || (R.day === save.day && (!save.best || R.best < save.best)))) {
        save.day = '' + R.day;
        save.best = +R.best || 0;
      }
      if (newer) {
        log('облако', { m: 'взят прогресс с другого устройства' });
        save.hearts = Math.min(4, R.hearts | 0);
        save.spice = Math.min(9, R.spice | 0);
        if (R.sea === save.sea || !save.sea) save.mood = R.mood | 0;
        if (Array.isArray(R.wear)) save.wear = ALL.map(i => +R.wear[i] || 0);
        if (R.pos && typeof R.pos === 'object') save.pos = cleanPos(R.pos);
        save.t = +R.t;
        if (!hist.length && !busy && lv < DAILY && !$('dlg').open && (R.lv | 0) !== lv) start(Math.min(R.lv | 0, DAILY - 1));
      }
      if (R.gift > save.gift) save.gift = '' + R.gift;
      if (R.hol > save.hol) save.hol = '' + R.hol;
      save.wkn = Math.max(save.wkn | 0, R.wkn | 0);
      if (
        R.wk &&
        Array.isArray(R.wk.t) &&
        (!save.wk || R.wk.k > save.wk.k || (R.wk.k === save.wk.k && sum(R.wk.p || []) > sum(save.wk.p)))
      )
        save.wk = JSON.parse(JSON.stringify(R.wk));
      if (Array.isArray(R.fam) && R.ft > me.ft) {
        me.fam = famOk(R.fam);
        me.ft = +R.ft;
        keepWho();
      }
      save.fam = me.fam;
      save.ft = me.ft;
      if (R.nm && (newer || !me.list[me.cur].n)) {
        me.list[me.cur] = { n: ('' + R.nm).slice(0, 14), a: Math.min(8, Math.max(0, R.av | 0)) };
        save.nm = me.list[me.cur].n;
        save.av = me.list[me.cur].a;
        keepWho();
      }
      save.med = medals();
      lift(R, newer ? save.spice : 0);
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
        const v = JSON.parse(JSON.stringify(save));
        v.done = Array.from({ length: DAILY }, (_, i) => (save.done[i] ? 1 : 0));
        v.t = v.t || 0;
        v.by = ME;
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
