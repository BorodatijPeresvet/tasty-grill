// Сдвиг календаря для проверок: GRILL_DATE=2027-07-05 node -r ./date.js проверка.js — игра и проверка живут в этом дне
if (process.env.GRILL_DATE) {
  const day = 864e5,
    shift = Math.round((Date.parse(process.env.GRILL_DATE + 'T12:00:00Z') - Date.now()) / day) * day,
    set = ([shift, near]) => {
      const D = Date;
      if (near && Math.abs(D.now() - near) > 864e5) return; // проверка сама поставила часы
      globalThis.Date = class extends D {
        constructor(...a) {
          super(...(a.length ? a : [D.now() + shift]));
        }
        static now() {
          return D.now() + shift;
        }
      };
    };
  const real = Date.now();
  set([shift, 0]);
  const type = require('playwright').chromium,
    launch = type.launch;
  type.launch = async function (...a) {
    const b = await launch.apply(this, a),
      make = b.newContext;
    b.newContext = async function (...o) {
      const c = await make.apply(this, o);
      await c.addInitScript(set, [shift, real]);
      return c;
    };
    return b;
  };
}
