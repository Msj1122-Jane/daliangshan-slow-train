/* 整合版核心图：图 3 海拔 × 到动车站距离 × 县，图 8 赶集日历 × 时刻表，图 15 门到门，图 13 票的账。
   都用坐标轴、基线和直接标注；灰色打底，只用一个强调色。 */
(function () {
  'use strict';
  const { C, clamp, sm, div, svg, T } = window.FIGKIT;
  const FIGS = window.FIGS, D = window.DATA;
  const GREY = '#c4b9a6', GREY2 = '#8f8578', RED = C.red, INK = '#2a2420', MUTED = C.muted, BLUE = C.blue2, GREEN = C.green;
  const halo = ' stroke="#ece4d2" stroke-width="4" paint-order="stroke" stroke-linejoin="round"';
  const f1 = v => (+v).toFixed(1);
  const ln = (x1, y1, x2, y2, st, w = 1, ex = '') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${st}" stroke-width="${w}"${ex}/>`;
  const rc = (x, y, w, h, f, ex = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" fill="${f}"${ex}/>`;
  const hm = (m, short) => { m = Math.round(Math.abs(m)); const h = Math.floor(m / 60), r = m % 60; return h ? `${h} ${short ? '时' : '小时'}${r ? ' ' + String(r).padStart(2, '0') + ' 分' : ''}` : `${r} 分钟`; };
  const once = (root, test) => { let on = false; return v => { const t = test(v); if (t !== on) { on = t; root.classList.toggle('on', t); } }; };

  /* ===== 图 3：同一条横轴上，车站海拔和到动车站的距离 ===== */
  FIGS[3] = (b, o = {}) => {
    const N = o.narrow;
    const S = D.stations.stations, n = S.length;
    const seg = q => q.segment.startsWith('北段') ? 0 : q.segment.includes('普雄') ? 1 : 2;
    const segR = [0, 1, 2].map(k => { const ix = S.map((q, i) => seg(q) === k ? i : -1).filter(i => i >= 0); return [ix[0], ix[ix.length - 1]]; });
    const SEGN = ['峨眉—普雄', '普雄—西昌', '西昌南—攀枝花南'];
    const grp = []; S.forEach((q, i) => { const k = q.county || '乐山'; const g = grp[grp.length - 1]; if (g && g.k === k) g.j = i; else grp.push({ k, i, j: i, help: q.helpCounty }); });
    const tops = S.map((q, i) => q.elev_m >= 2000 ? i : -1).filter(i => i >= 0);
    const far1 = S.map((q, i) => seg(q) === 1 && q.road_km > 30 ? i : -1).filter(i => i >= 0);
    const cls = q => (seg(q) === 1 ? ' hl' : '') + (q.road_km > 30 ? ' far' : '');
    let s = `<defs><linearGradient id="f3e" x1="0" y1="0" x2="${N ? 1 : 0}" y2="${N ? 0 : 1}"><stop offset="0" stop-color="#55635c" stop-opacity="${N ? .08 : .5}"/><stop offset="1" stop-color="#55635c" stop-opacity="${N ? .5 : .06}"/></linearGradient>
      <pattern id="f3h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#ddd2bd"/><line x1="0" y1="0" x2="0" y2="6" stroke="${C.wood}" stroke-width="2"/></pattern></defs>`;
    let W, H;
    if (!N) {
      W = 1000; H = 556;
      const x0 = 64, x1 = 992, bw = (x1 - x0) / n, X = i => x0 + (i + .5) * bw;
      const eY = e => 214 - e / 2400 * 176;
      // 三段的范围
      segR.forEach(([a, z], k) => {
        const xa = X(a) - bw / 2 + 3, xz = X(z) + bw / 2 - 3, c = k === 1 ? RED : GREY2;
        s += `<path d="M${f1(xa)},30 V24 H${f1(xz)} V30" fill="none" stroke="${c}" stroke-width="${k === 1 ? 1.6 : 1}"/>` + T((xa + xz) / 2, 16, `${SEGN[k]} · ${z - a + 1} 站`, { a: 'middle', s: k === 1 ? 15 : 13.5, w: k === 1 ? 800 : 600, f: c });
      });
      // 上：海拔
      [1000, 2000].forEach(e => { s += ln(x0, eY(e), x1, eY(e), e === 2000 ? RED : INK, e === 2000 ? 1 : .6, ` stroke-dasharray="${e === 2000 ? '5 4' : '2 4'}" opacity="${e === 2000 ? .75 : .35}"`) + T(x0 - 8, eY(e) + 4, e + ' 米', { a: 'end', s: 13, f: e === 2000 ? RED : MUTED }); });
      s += ln(x0, eY(0), x1, eY(0), INK, 1) + T(x0 - 8, eY(0) + 4, '0', { a: 'end', s: 13, f: MUTED });
      const P = S.map((q, i) => [X(i), eY(q.elev_m)]), pl = P.map(p => f1(p[0]) + ',' + f1(p[1])).join(' L');
      s += `<path d="M${f1(P[0][0])},${f1(eY(0))} L${pl} L${f1(P[n - 1][0])},${f1(eY(0))}Z" fill="url(#f3e)"/><path class="f3-eline" d="M${pl}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" pathLength="1"/>`;
      S.forEach((q, i) => { s += `<circle class="f3-pt${cls(q)}${q.elev_m >= 2000 ? ' top' : ''}" cx="${f1(P[i][0])}" cy="${f1(P[i][1])}" r="${q.elev_m >= 2000 ? 4.2 : 3.2}"/>`; });
      const tz = tops[tops.length - 1];
      s += `<g class="f3-note">` + T(X(tz) + 16, eY(2150), '海拔 2000 米以上的 7 个站，全在这一段', { s: 15, w: 800, f: RED, extra: halo }) + `</g>`;
      // 中：普雄—西昌的站名
      S.forEach((q, i) => { if (seg(q) === 1 || i === 0 || i === n - 1) s += T(X(i), 226, q.name, { s: 13, w: seg(q) === 1 ? 700 : 400, f: seg(q) === 1 ? INK : GREY2, extra: ' writing-mode="vertical-rl"' }); });
      // 下：到最近动车站的公路里程
      const B0 = 288, kd = 2.85, dY = km => B0 + km * kd;
      s += ln(x0, B0, x1, B0, INK, 1) + T(x0 - 8, B0 + 4, '0', { a: 'end', s: 13, f: MUTED });
      s += ln(x0, dY(30), x1, dY(30), RED, 1.2, ' stroke-dasharray="5 4"') + T(x0 - 8, dY(30) + 4, '30 公里', { a: 'end', s: 13, w: 700, f: RED });
      s += T(x0 - 8, dY(50) + 4, '50', { a: 'end', s: 13, f: MUTED }) + ln(x0, dY(50), x1, dY(50), INK, .6, ' stroke-dasharray="2 4" opacity=".3"');
      S.forEach((q, i) => {
        s += `<rect class="f3-bar${cls(q)}" style="--d:${i}" x="${f1(X(i) - bw * .34)}" y="${B0}" width="${f1(bw * .68)}" height="${f1(Math.max(.01, q.road_km * kd))}"/>`;
        if (seg(q) === 1) s += T(X(i), dY(q.road_km) + 15, Math.round(q.road_km), { a: 'middle', s: 13, w: 700, f: q.road_km > 30 ? RED : INK, c: 'f3-v' });
        else if (q.road_km > 44) s += T(X(i), dY(q.road_km) + 15, q.name + ' ' + Math.round(q.road_km), { a: 'middle', s: 13, f: GREY2, c: 'f3-v' });
      });
      const fz = far1[far1.length - 1];
      s += `<g class="f3-note">` + T(X(fz) + 16, dY(44), '9 个站超过 30 公里', { s: 15, w: 800, f: RED, extra: halo }) + `</g>`;
      // 底：县
      const cy = 476;
      grp.forEach(g => {
        const xa = X(g.i) - bw / 2 + 1, xz = X(g.j) + bw / 2 - 1;
        s += rc(xa, cy, xz - xa, 20, g.help ? 'url(#f3h)' : '#e4dccb');
        if (xz - xa > 30) s += T((xa + xz) / 2, cy + 15, g.k, { a: 'middle', s: 13, w: 700, f: INK, extra: halo });
      });
      const ya = grp.find(g => g.k === '越西'), xd = grp.find(g => g.k === '喜德');
      const xm = (X(ya.i) + X(xd.j)) / 2;
      s += T(xm, cy + 44, '斜线：国家乡村振兴重点帮扶县', { a: 'middle', s: 13.5, w: 700, f: INK }) + T(xm, cy + 66, '越西、喜德农民人均年收入 1.6 万、1.5 万元，西昌 2.7 万元', { a: 'middle', s: 13.5, f: INK });
      s += T(x0, cy + 44, '县', { s: 13, f: MUTED });
    } else {
      W = 360; const rh = 13.4, y0 = 64; H = y0 + n * rh + 96;
      const Y = i => y0 + (i + .5) * rh;
      const eX = e => 12 + e / 2400 * 104, B0 = 184, kd = 3, dX = km => B0 + km * kd;
      s += T(12, 20, '海拔（米）', { s: 13, w: 700, f: INK }) + T(B0, 20, '到最近动车站（公里）', { s: 13, w: 700, f: INK });
      [1000, 2000].forEach(e => { s += ln(eX(e), 30, eX(e), H - 96, e === 2000 ? RED : INK, .8, ` stroke-dasharray="3 4" opacity="${e === 2000 ? .7 : .3}"`) + T(eX(e), 44, e, { a: 'middle', s: 12, f: e === 2000 ? RED : MUTED }); });
      s += ln(dX(30), 30, dX(30), H - 96, RED, 1.2, ' stroke-dasharray="4 4"') + T(dX(30), 44, '30', { a: 'middle', s: 12, w: 700, f: RED }) + ln(B0, 30, B0, H - 96, INK, 1) + T(B0, 44, '0', { a: 'middle', s: 12, f: MUTED });
      const P = S.map((q, i) => [eX(q.elev_m), Y(i)]), pl = P.map(p => f1(p[0]) + ',' + f1(p[1])).join(' L');
      s += `<path d="M${f1(eX(0))},${f1(P[0][1])} L${pl} L${f1(eX(0))},${f1(P[n - 1][1])}Z" fill="url(#f3e)"/><path class="f3-eline" d="M${pl}" fill="none" stroke="${INK}" stroke-width="1.5" pathLength="1"/>`;
      S.forEach((q, i) => {
        s += `<circle class="f3-pt${cls(q)}${q.elev_m >= 2000 ? ' top' : ''}" cx="${f1(P[i][0])}" cy="${f1(P[i][1])}" r="2.6"/>`;
        s += `<rect class="f3-bar${cls(q)}" style="--d:${i}" x="${B0}" y="${f1(Y(i) - rh * .36)}" width="${f1(Math.max(.01, q.road_km * kd))}" height="${f1(rh * .72)}"/>`;
        if (seg(q) === 1) s += T(B0 - 6, Y(i) + 4.5, q.name, { a: 'end', s: 12, w: 700, f: INK, extra: halo });
        if (seg(q) === 1 && q.road_km > 30) s += T(dX(q.road_km) - 4, Y(i) + 4.5, Math.round(q.road_km), { a: 'end', s: 11.5, w: 700, f: '#fff', c: 'f3-v' });
      });
      segR.forEach(([a, z], k) => { if (k !== 1) s += T(B0 - 6, (Y(a) + Y(z)) / 2 + 4, SEGN[k], { a: 'end', s: 12, f: GREY2, extra: halo }); s += ln(4, Y(a) - rh / 2, W - 4, Y(a) - rh / 2, INK, .5, ' opacity=".25"'); });
      const yb = H - 80;
      s += T(12, yb, '红色：普雄—西昌超过 30 公里的 9 个站', { s: 13, w: 700, f: RED }) + T(12, yb + 20, '海拔 2000 米以上的 7 个站全在这一段', { s: 13, f: INK }) + T(12, yb + 40, '越西、喜德是国家乡村振兴重点帮扶县，', { s: 13, f: INK }) + T(12, yb + 60, '农民人均年收入 1.6 万、1.5 万元，西昌 2.7 万元', { s: 13, f: INK });
    }
    const root = div('f-stack' + (N ? ' narrow' : ''), svg(W, H, s));
    const on = once(root, v => v > .25);
    return { el: root, w: 1000, update(p, vis) { on(vis); } };
  };

  /* ===== 图 8：11 月每天几处开集 + 从普雄出发，在各站能待多久 ===== */
  FIGS[8] = (b, o = {}) => {
    const N = o.narrow;
    const cal = D.markets.calendar.filter(r => r['公历'] && /^\d{4}-/.test(r['公历']));
    const tt = {}; D.timetable.rows.forEach(r => { tt[r['站名']] = r; });
    const m = t => { const [h, mm] = t.split(':').map(Number); return h * 60 + mm; };
    const MK = { 喜德: '11 月有集 9 天', 冕山: '天天有集', 冕宁: '天天有集', 月华: '11 月有集 5 天', 西昌: '' };
    const stay = [['喜德', '喜德'], ['冕山', '冕山'], ['泸沽（冕宁站）', '冕宁'], ['月华', '月华'], ['西昌', '西昌']].map(([lab, st]) => ({ lab, mk: MK[st], a: m(tt[st]['南下V6533到']), d: m(tt[st]['北上V6534开']) }));
    const t0 = m(tt['普雄']['南下V6533开']), t1 = m(tt['普雄']['北上V6534到']);
    let s = '', W, H;
    const days = cal.map(r => ({ d: +r['公历'].slice(8), n: +r['当天有集的车站数'] }));
    if (!N) {
      W = 1000; H = 446;
      const x0 = 70, x1 = 900, sl = (x1 - x0) / days.length, B = 150, k = 17;
      s += T(x0, 16, '11 月每天开集的场镇（个）', { s: 13.5, w: 700, f: INK });
      [2, 4, 6].forEach(v => { s += ln(x0, B - v * k, x1, B - v * k, INK, .6, ` stroke-dasharray="2 4" opacity="${v === 2 ? .55 : .25}"`) + T(x0 - 8, B - v * k + 4, v, { a: 'end', s: 13, f: MUTED }); });
      s += ln(x0, B, x1, B, INK, 1);
      days.forEach((q, i) => {
        const x = x0 + (i + .5) * sl, hi = q.d === 22;
        s += `<rect class="f8-bar" style="--d:${i}" x="${f1(x - sl * .3)}" y="${f1(B - q.n * k)}" width="${f1(sl * .6)}" height="${f1(q.n * k)}" fill="${hi ? RED : GREY2}"/>`;
        s += T(x, B + 17, q.d, { a: 'middle', s: 13, w: hi ? 800 : 400, f: hi ? RED : MUTED });
        if (hi) s += T(x, B - q.n * k - 8, '22 日 6 处', { a: 'middle', s: 14, w: 800, f: RED, extra: halo });
      });
      s += T(x1 + 8, B - 2 * k + 5, '每天至少 2 处', { s: 13.5, w: 700, f: INK });
      // 下：时间尺
      const gx0 = 150, gx1 = 990, X = t => gx0 + (t - 420) / 660 * (gx1 - gx0), R0 = 232, rh = 36;
      s += T(x0, 196, '从普雄出发，在各站能待多久', { s: 13.5, w: 700, f: INK });
      for (let h = 7; h <= 18; h++) { const x = X(h * 60); s += ln(x, 210, x, R0 + stay.length * rh - 8, INK, .5, ' opacity=".18"') + T(x, 222, h + ' 时', { a: 'middle', s: 13, f: MUTED }); }
      stay.forEach((q, i) => {
        const y = R0 + i * rh + 8, hi = q.lab === '西昌';
        s += T(gx0 - 12, y + 14, q.lab, { a: 'end', s: 15, w: 800, f: hi ? RED : INK });
        s += ln(X(t0), y + 9, X(q.a), y + 9, GREY2, 1.6, ' stroke-dasharray="3 4"') + ln(X(q.d), y + 9, X(t1), y + 9, GREY2, 1.6, ' stroke-dasharray="3 4"');
        s += `<rect class="f8-stay" style="--d:${i}" x="${f1(X(q.a))}" y="${y}" width="${f1(X(q.d) - X(q.a))}" height="19" fill="${hi ? RED : '#6f655a'}"/>`;
        s += T((X(q.a) + X(q.d)) / 2, y + 14.5, hm(q.d - q.a), { a: 'middle', s: 13.5, w: 800, f: '#fff' });
        if (q.mk) s += T(X(q.d) + 8, y + 14.5, q.mk, { s: 13, w: q.mk === '天天有集' ? 800 : 500, f: q.mk === '天天有集' ? INK : MUTED, extra: halo });
        if (i === 0) s += T(X(t0), y - 6, '坐车', { s: 13, f: MUTED }) + T(X(q.a) + 4, y - 6, '下车办事，赶北上的车回来', { s: 13, f: MUTED });
      });
      s += T(X(t0), R0 + stay.length * rh + 12, '7:15 普雄开', { a: 'middle', s: 13, f: MUTED }) + T(X(t1), R0 + stay.length * rh + 12, '17:33 回到普雄', { a: 'middle', s: 13, f: MUTED });
    } else {
      W = 360; H = 520;
      const x0 = 26, x1 = 354, sl = (x1 - x0) / days.length, B = 150, k = 17;
      s += T(4, 16, '11 月每天开集的场镇（个）', { s: 13, w: 700, f: INK });
      [2, 4, 6].forEach(v => { s += ln(x0, B - v * k, x1, B - v * k, INK, .6, ` stroke-dasharray="2 4" opacity="${v === 2 ? .55 : .25}"`) + T(x0 - 5, B - v * k + 4, v, { a: 'end', s: 12, f: MUTED }); });
      s += ln(x0, B, x1, B, INK, 1);
      days.forEach((q, i) => {
        const x = x0 + (i + .5) * sl, hi = q.d === 22;
        s += `<rect class="f8-bar" style="--d:${i}" x="${f1(x - sl * .32)}" y="${f1(B - q.n * k)}" width="${f1(sl * .64)}" height="${f1(q.n * k)}" fill="${hi ? RED : GREY2}"/>`;
        if (q.d % 5 === 0 || q.d === 1 || hi) s += T(x, B + 15, q.d, { a: 'middle', s: 12, w: hi ? 800 : 400, f: hi ? RED : MUTED });
        if (hi) s += T(x, B - q.n * k - 6, '22 日 6 处', { a: 'middle', s: 13, w: 800, f: RED, extra: halo });
      });
      const gx0 = 112, gx1 = 352, X = t => gx0 + (t - 420) / 660 * (gx1 - gx0), R0 = 236, rh = 46;
      s += T(4, 198, '从普雄出发，在各站能待多久', { s: 13, w: 700, f: INK });
      [7, 10, 13, 16].forEach(h => { const x = X(h * 60); s += ln(x, 214, x, R0 + stay.length * rh - 14, INK, .5, ' opacity=".18"') + T(x, 226, h + ' 时', { a: 'middle', s: 12, f: MUTED }); });
      stay.forEach((q, i) => {
        const y = R0 + i * rh, hi = q.lab === '西昌';
        s += T(gx0 - 8, y + 14, q.lab.replace('（冕宁站）', ''), { a: 'end', s: 14, w: 800, f: hi ? RED : INK });
        s += ln(X(t0), y + 9, X(q.a), y + 9, GREY2, 1.4, ' stroke-dasharray="3 4"') + ln(X(q.d), y + 9, X(t1), y + 9, GREY2, 1.4, ' stroke-dasharray="3 4"');
        s += `<rect class="f8-stay" style="--d:${i}" x="${f1(X(q.a))}" y="${y}" width="${f1(X(q.d) - X(q.a))}" height="18" fill="${hi ? RED : '#6f655a'}"/>`;
        s += T(X(q.a), y + 34, hm(q.d - q.a, true) + (q.mk ? ' · ' + q.mk : ''), { s: 13, w: 800, f: hi ? RED : INK });
      });
    }
    const root = div('f-market' + (N ? ' narrow' : ''), svg(W, H, s));
    const on = once(root, v => v > .25);
    return { el: root, w: N ? 1000 : 930, update(p, vis) { on(vis); } };
  };

  /* ===== 图 15：门到门，坐慢车直达 vs 换动车（拆成四段）；两边都提前 20 分钟进站 ===== */
  FIGS[15] = (b, o = {}) => {
    const N = o.narrow;
    const R = D.d2d.rows;
    const WT = '#d8cebb', DR = '#aea392', TR = '#7a7064', SL = '#3a332d';
    const SEG = [['开车', DR], ['进站', WT], ['动车', TR], ['进城', DR]];
    const lab = r => r.save >= 0 ? `省 ${hm(r.save)}` : `慢车快 ${hm(r.save)}`;
    const col = r => r.save < 20 ? RED : INK;
    const wgt = r => r.save < 20 || r.save >= 60 ? 800 : 500;
    const slowBar = (x, y, r, k, h) => `<g class="f15-s" style="--d:${r.i}">` + rc(x, y, 20 * k, h, WT) + rc(x + 20 * k, y, r.ride * k, h, SL) + `</g>`;
    const fastBar = (x, y, r, k, h) => { let t = `<g class="f15-f" style="--d:${r.i}">`; r.seg.forEach((v, j) => { t += rc(x, y, v * k, h, SEG[j][1]); x += v * k; }); return t + `</g><g class="f15-no">${ln(x - r.alt * k, y + h / 2, x, y + h / 2, RED, 2)}</g>`; };
    const legend = (x, y, sz, nar) => {
      const G = [['坐慢车：', [['进站', WT], ['慢车', SL]]], ['换动车：', [['开车', DR], ['进站', WT], ['动车', TR], ['进城', DR]]]];
      let t = '', xx = x, yy = y;
      G.forEach(([g, items], gi) => { if (nar && gi) { xx = x; yy += 18; } t += T(xx, yy + 9.5, g, { s: sz, f: MUTED }); xx += sz * 4; items.forEach(([n, c]) => { t += rc(xx, yy, 12, 10, c) + T(xx + 16, yy + 9.5, n, { s: sz, f: INK }); xx += 16 + n.length * sz + 10; }); xx += 14; });
      return t;
    };
    R.forEach((r, i) => { r.i = i; r.alt = r.seg.reduce((u, v) => u + v, 0); });
    let s = '', W, H;
    if (!N) {
      const x0 = 140, k = 2.55, top = 78, rh = 29, LX = 850; W = 1000; H = top + R.length * rh + 30;
      s += legend(x0, 6, 13);
      [0, 60, 120, 180, 240].forEach(v => { const x = x0 + v * k; s += ln(x, 52, x, H - 8, INK, .5, ` opacity="${v ? .18 : .6}"`) + T(x, 46, v ? v / 60 + ' 小时' : '0', { a: 'middle', s: 13, f: MUTED }); });
      s += `<g class="f15-l">` + T(LX, 46, '换动车省下多少', { s: 13, w: 700, f: MUTED }) + `</g>` + `<g class="f15-l2">` + T(LX, 46, '鸡和羊上不了动车', { s: 14, w: 800, f: RED }) + `</g>`;
      R.forEach((r, i) => {
        const y = top + i * rh + (i ? 18 : 0);
        s += T(x0 - 12, y + 17, r.n, { a: 'end', s: 15.5, w: 700, f: INK });
        s += slowBar(x0, y, r, k, 11) + fastBar(x0, y + 13, r, k, 11);
        if (i === 0) { let xx = x0; r.seg.forEach((v, j) => { s += T(xx + v * k / 2, y + 39, SEG[j][0], { a: 'middle', s: 13, w: 700, f: j === 2 ? TR : MUTED }); xx += v * k; }); s += T(x0 + 20 * k + 6, y - 5, '坐慢车 ' + hm(r.slow), { s: 13, w: 700, f: INK }) + T(x0 + 10 * k, y - 5, '进站', { a: 'middle', s: 13, f: MUTED }); }
        s += `<g class="f15-l">` + T(LX, y + 18, lab(r), { s: 14.5, w: wgt(r), f: col(r) }) + `</g>`;
      });
    } else {
      const x0 = 8, k = 1.3, top = 80, rh = 50; W = 360; H = top + R.length * rh + 6;
      s += legend(4, 2, 12, true);
      [0, 60, 120, 180, 240].forEach(v => { const x = x0 + v * k; s += ln(x, 58, x, H - 4, INK, .5, ` opacity="${v ? .16 : .5}"`) + T(Math.max(x, 10), 54, v ? v / 60 + ' 时' : '0', { a: v ? 'middle' : 'start', s: 12, f: MUTED }); });
      s += `<g class="f15-l2">` + T(352, 72, '鸡和羊上不了动车', { a: 'end', s: 13, w: 800, f: RED }) + `</g>`;
      R.forEach((r, i) => {
        const y = top + i * rh;
        s += T(x0, y + 13, r.n, { s: 14.5, w: 800, f: INK }) + `<g class="f15-l">` + T(352, y + 13, lab(r), { a: 'end', s: 13.5, w: wgt(r), f: col(r) }) + `</g>`;
        s += slowBar(x0, y + 20, r, k, 10) + fastBar(x0, y + 33, r, k, 10);
      });
    }
    const root = div('f-d2d' + (N ? ' narrow' : ''), `<div class="ctrl f15-ctrl"><span>${N ? '上：坐慢车　下：换动车' : '每站两根条：上面坐慢车，下面换动车'}</span><button type="button" class="on" aria-pressed="true" data-g="0">空着手</button><button type="button" aria-pressed="false" data-g="1">带着鸡和羊</button></div>` + svg(W, H, s));
    root.querySelector('.f15-ctrl').addEventListener('click', e => {
      const bt = e.target.closest('button'); if (!bt) return;
      root.querySelectorAll('.f15-ctrl button').forEach(x => { x.classList.toggle('on', x === bt); x.setAttribute('aria-pressed', x === bt ? 'true' : 'false'); });
      root.classList.toggle('goat', bt.dataset.g === '1');
    });
    const on = once(root, v => v > .25);
    return { el: root, w: N ? 1000 : 930, update(p, vis) { on(vis); } };
  };

  /* ===== 图 13：同一把尺子量几笔钱 ===== */
  FIGS[13] = (b, o = {}) => {
    const N = o.narrow;
    const inc20 = 11967 / 365, inc25 = 16135 / 365;
    let s = '', W, H;
    const arr = (x, y) => ln(x + 4, y, x + 40, y, GREY2, 1.6) + `<path d="M${f1(x + 44)},${f1(y)} l-8,-4.5 v9z" fill="${GREY2}"/>`;
    const rows = [
      { a: '慢车票', b: '普雄—西昌，乘客付', v: 12.5, v2: 12.5, c: GREEN, t: '12.5 元' },
      { a: '铁路平均每张票贴', b: '按年亏损和日客流粗算', v: 34, v2: 39, c: RED, t: '34—39 元' },
      { a: '动车票', b: '越西—西昌西', v: 32, v2: 32, c: GREY2, t: '32 元起', extra: '＋到越西站的车费', arrow: true }
    ];
    if (!N) {
      W = 1000; H = 300; const x0 = 300, k = 12, X = v => x0 + v * k;
      [0, 10, 20, 30, 40, 50].forEach(v => { s += ln(X(v), 52, X(v), 250, INK, .5, ` opacity="${v ? .15 : .6}"`) + T(X(v), 272, v, { a: 'middle', s: 13, f: MUTED }); });
      s += T(X(50) + 8, 272, '元', { s: 13, f: MUTED });
      [[inc20, '2020 年越西农民一天收入约 33 元'], [inc25, '2025 年约 44 元']].forEach(([v, t]) => { s += ln(X(v), 40, X(v), 250, INK, 1.2, ' stroke-dasharray="4 4"') + T(X(v) - 6, 36, t, { a: 'end', s: 13.5, w: 700, f: INK, extra: halo }); });
      rows.forEach((r, i) => {
        const y = 66 + i * 64;
        s += T(x0 - 14, y + 14, r.a, { a: 'end', s: 17, w: 800, f: i === 1 ? RED : INK }) + T(x0 - 14, y + 34, r.b, { a: 'end', s: 13, f: MUTED });
        s += `<g class="f13-bar" style="--d:${i}">` + rc(X(0), y, r.v * k, 30, r.c) + (r.v2 > r.v ? rc(X(r.v), y, (r.v2 - r.v) * k, 30, r.c, ' opacity=".45"') : '') + `</g>`;
        if (i === 0) s += T(X(r.v2) + 10, y + 21, r.t, { s: 15.5, w: 800, f: r.c });
        else s += T(X(r.v) - 8, y + 21, r.t, { a: 'end', s: 15.5, w: 800, f: '#fff' });
        if (r.arrow) s += arr(X(r.v), y + 15) + T(X(r.v) + 52, y + 21, r.extra, { s: 15, w: 700, f: INK, extra: halo });
      });
    } else {
      W = 360; H = 330; const x0 = 10, k = 6.0, X = v => x0 + v * k;
      [0, 10, 20, 30, 40, 50].forEach(v => { s += ln(X(v), 60, X(v), 292, INK, .5, ` opacity="${v ? .15 : .6}"`) + T(X(v), 310, v, { a: 'middle', s: 12, f: MUTED }); });
      s += ln(X(inc20), 46, X(inc20), 292, INK, 1, ' stroke-dasharray="4 4"') + ln(X(inc25), 46, X(inc25), 292, INK, 1, ' stroke-dasharray="4 4"');
      s += T(X(inc20) - 4, 22, '越西农民一天收入', { a: 'end', s: 12, f: INK }) + T(X(inc20) - 4, 40, '2020 年 33 元', { a: 'end', s: 12.5, w: 700, f: INK }) + T(X(inc25) + 4, 40, '2025 年 44 元', { s: 12.5, w: 700, f: INK });
      rows.forEach((r, i) => {
        const y = 78 + i * 74;
        s += T(x0, y, r.a + ' · ' + r.b, { s: 13.5, w: 700, f: i === 1 ? RED : INK });
        s += `<g class="f13-bar" style="--d:${i}">` + rc(X(0), y + 8, r.v * k, 22, r.c) + (r.v2 > r.v ? rc(X(r.v), y + 8, (r.v2 - r.v) * k, 22, r.c, ' opacity=".45"') : '') + `</g>` + (r.arrow ? arr(X(r.v), y + 19) : '');
        s += T(x0, y + 50, r.t + (r.extra ? '，另付到越西站的车费' : ''), { s: 14, w: 800, f: r.c === GREY2 ? INK : r.c });
      });
    }
    const root = div('f-ledger' + (N ? ' narrow' : ''), svg(W, H, s));
    const on = once(root, v => v > .25);
    return { el: root, w: 1000, update(p, vis) { on(vis); } };
  };
  /* ===== 图 17：两次人口普查之间，县城在长，山上和车站同名的乡镇在缩 ===== */
  FIGS[17] = (b, o = {}) => {
    const N = o.narrow;
    const P = [
      { n: '越城镇', s: '越西县城', a: 34986, z: 68103, g: 0 },
      { n: '光明镇', s: '喜德县城', a: 25119, z: 38858, g: 0 },
      { n: '普雄镇', s: '越西', a: 19485, z: 21633, g: 1 },
      { n: '冕山镇', s: '喜德', a: 14596, z: 15533, g: 1 },
      { n: '尼波镇', s: '喜德', a: 7131, z: 4477, g: 1 },
      { n: '沙马拉达乡', s: '喜德', a: 4669, z: 3507, g: 1 },
      { n: '乐武乡', s: '喜德', a: 5661, z: 2343, g: 1 }
    ];
    const U = [{ n: '越西 2020 年', v: 31.6 }, { n: '越西 2025 年', v: 39.2 }, { n: '凉山州 2025 年', v: 44.1 }];
    const pct = q => { const v = Math.round((q.z / q.a - 1) * 100); return (v > 0 ? '+' : '−') + Math.abs(v) + '%'; };
    let s = ``, W, H;
    const popPanel = (x0, x1, y0, rh, lab, big) => {
      const k = (x1 - x0) / 70000, X = v => x0 + v * k, L = lab - (big ? 150 : 96);
      let t = T(L, y0 - 40, '常住人口', { s: 13.5, w: 700, f: INK }) + `<circle cx="${L + 80}" cy="${y0 - 44.5}" r="4.5" fill="#ece4d2" stroke="${GREY2}" stroke-width="1.6"/>` + T(L + 90, y0 - 40, '2010 年', { s: 12.5, f: MUTED }) + `<circle cx="${L + 150}" cy="${y0 - 44.5}" r="5" fill="${INK}"/>` + T(L + 160, y0 - 40, '2020 年', { s: 12.5, f: MUTED });
      [0, 20000, 40000, 60000].forEach(v => { t += ln(X(v), y0 - 12, X(v), y0 + P.length * rh + 26, INK, .5, ` opacity="${v ? .16 : .5}"`) + T(X(v), y0 - 16, v ? v / 10000 + ' 万' : '0', { a: 'middle', s: 12.5, f: MUTED }); });
      P.forEach((q, i) => {
        const y = y0 + i * rh + (q.g ? 26 : 0) + rh / 2, up = q.z > q.a, c = up ? INK : RED;
        t += T(lab, y + 5, q.n, { a: 'end', s: big ? 15 : 13.5, w: 700, f: c });
        if (!q.g) t += T(lab - q.n.length * (big ? 15 : 13.5) - 6, y + 5, q.s, { a: 'end', s: 12, f: MUTED });
        t += `<g class="f17-r" style="--d:${i}">` + ln(X(q.a), y, X(q.z), y, c, 2.4) + `<circle cx="${f1(X(q.a))}" cy="${f1(y)}" r="4.5" fill="#ece4d2" stroke="${GREY2}" stroke-width="1.6"/><circle cx="${f1(X(q.z))}" cy="${f1(y)}" r="5" fill="${c}"/></g>`;
        t += T(Math.max(X(q.a), X(q.z)) + 11, y + 5, pct(q), { s: big ? 15 : 13.5, w: 800, f: c, c: 'f17-v' });
      });
      t += T(L, y0 + rh * 2 + 17, '和车站同名的乡镇', { s: 12.5, w: 700, f: MUTED });
      return t;
    };
    const urbPanel = (x0, x1, y0, rh) => {
      const k = (x1 - x0) / 60, X = v => x0 + v * k;
      let t = T(x0, y0 - 34, '城镇化率', { s: 13.5, w: 700, f: INK });
      [0, 20, 40, 60].forEach(v => { t += ln(X(v), y0 - 14, X(v), y0 + U.length * rh, INK, .5, ` opacity="${v ? .16 : .5}"`) + T(X(v), y0 - 18, v + '%', { a: 'middle', s: 12.5, f: MUTED }); });
      t += ln(X(50), y0 - 14, X(50), y0 + U.length * rh + 6, RED, 1.2, ' stroke-dasharray="4 4"') + T(X(50), y0 + U.length * rh + 22, '“十五五”目标 约 50%', { a: 'middle', s: 12.5, w: 700, f: RED });
      U.forEach((q, i) => {
        const y = y0 + i * rh;
        t += T(x0, y + 13, q.n, { s: 13, f: INK }) + `<rect class="f17-u" style="--d:${i}" x="${x0}" y="${y + 19}" width="${f1(q.v * k)}" height="14" fill="${i === 1 ? INK : GREY2}"/>` + T(X(q.v) - 6, y + 30.5, q.v + '%', { a: 'end', s: 13, w: 800, f: '#fff' });
      });
      return t;
    };
    if (!N) { W = 1000; H = 350; s += popPanel(170, 560, 66, 34, 160, true) + urbPanel(680, 930, 66, 64); }
    else { W = 360; H = 580; s += popPanel(104, 300, 56, 36, 96, false) + urbPanel(16, 330, 404, 50); }
    const root = div('f-town' + (N ? ' narrow' : ''), svg(W, H, s));
    const on = once(root, v => v > .25);
    return { el: root, w: N ? 1000 : 960, update(p, vis) { on(vis); } };
  };
})();
