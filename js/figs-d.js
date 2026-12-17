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
      const eX = e => 12 + e / 2400 * 104, B0 = 184, kd = 2.85, dX = km => B0 + km * kd;
      s += T(12, 20, '海拔（米）', { s: 13, w: 700, f: INK }) + T(B0, 20, '到最近动车站（公里）', { s: 13, w: 700, f: INK });
      [1000, 2000].forEach(e => { s += ln(eX(e), 30, eX(e), H - 96, e === 2000 ? RED : INK, .8, ` stroke-dasharray="3 4" opacity="${e === 2000 ? .7 : .3}"`) + T(eX(e), 44, e, { a: 'middle', s: 12, f: e === 2000 ? RED : MUTED }); });
      s += ln(dX(30), 30, dX(30), H - 96, RED, 1.2, ' stroke-dasharray="4 4"') + T(dX(30), 44, '30', { a: 'middle', s: 12, w: 700, f: RED }) + ln(B0, 30, B0, H - 96, INK, 1) + T(B0, 44, '0', { a: 'middle', s: 12, f: MUTED });
      const P = S.map((q, i) => [eX(q.elev_m), Y(i)]), pl = P.map(p => f1(p[0]) + ',' + f1(p[1])).join(' L');
      s += `<path d="M${f1(eX(0))},${f1(P[0][1])} L${pl} L${f1(eX(0))},${f1(P[n - 1][1])}Z" fill="url(#f3e)"/><path class="f3-eline" d="M${pl}" fill="none" stroke="${INK}" stroke-width="1.5" pathLength="1"/>`;
      S.forEach((q, i) => {
        s += `<circle class="f3-pt${cls(q)}${q.elev_m >= 2000 ? ' top' : ''}" cx="${f1(P[i][0])}" cy="${f1(P[i][1])}" r="2.6"/>`;
        s += `<rect class="f3-bar${cls(q)}" style="--d:${i}" x="${B0}" y="${f1(Y(i) - rh * .36)}" width="${f1(Math.max(.01, q.road_km * kd))}" height="${f1(rh * .72)}"/>`;
        if (seg(q) === 1) s += T(B0 - 6, Y(i) + 4.5, q.name, { a: 'end', s: 12, w: 700, f: INK, extra: halo });
        if (seg(q) === 1 && q.road_km > 30) s += T(dX(q.road_km) + 4, Y(i) + 4.5, Math.round(q.road_km), { s: 11.5, w: 700, f: RED, c: 'f3-v' });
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
    // 2026 年 11 月的月历：周一打头，11 月 1 日是星期日；每个点是当天开集的一个场镇
    const month = (x0, y0, cw, ch, sm) => {
      let t = '', fs = sm ? 11 : 12.5, r = sm ? 2.1 : 2.6, gp = sm ? 5.1 : 6.3;
      '一二三四五六日'.split('').forEach((w, c) => { t += T(x0 + c * cw + cw / 2, y0, w, { a: 'middle', s: fs, w: 700, f: c > 4 ? RED : MUTED }); });
      days.forEach((q, i) => {
        const ix = q.d - 1 + 6, c = ix % 7, rw = Math.floor(ix / 7), x = x0 + c * cw, y = y0 + 8 + rw * ch, hi = q.d === 22;
        t += rc(x + 1.5, y + 1.5, cw - 3, ch - 3, hi ? '#fff3d6' : '#efe7d6', ` stroke="${hi ? RED : '#d6cbb7'}" stroke-width="${hi ? 2.4 : .8}"`);
        t += T(x + (sm ? 4 : 5), y + ch / 2 + 4.5, q.d, { s: fs, w: hi ? 800 : 500, f: hi ? RED : INK });
        const dx = x + (sm ? 23.5 : 29), per = 5;
        for (let k = 0; k < q.n; k++) { const row = Math.floor(k / per), col = k % per, two = q.n > per; t += `<circle class="f8-dot" style="--d:${i}" cx="${f1(dx + col * gp)}" cy="${f1(y + ch / 2 + (two ? (row ? 3.6 : -3.6) : 0))}" r="${r}" fill="${hi ? RED : GREY2}"/>`; }
      });
      return t;
    };
    if (!N) {
      W = 1000; H = 484;
      s += T(70, 14, '2026 年 11 月，每天有几个场镇开集', { s: 13.5, w: 700, f: INK });
      s += month(70, 40, 62, 26, false);
      const ax = 540;
      s += `<circle cx="${ax + 6}" cy="48" r="2.7" fill="${GREY2}"/>` + T(ax + 16, 52, '= 一个场镇当天开集', { s: 13, f: MUTED });
      s += T(ax, 92, '每天至少有 2 处开集', { s: 17, w: 800, f: INK });
      s += T(ax, 118, '沿线 7 个有固定集期的场镇，轮着开', { s: 13.5, f: MUTED });
      s += T(ax, 158, '11 月 22 日，我们坐车这天：6 处', { s: 17, w: 800, f: RED });
      s += T(ax, 184, '冕山和泸沽天天有集', { s: 13.5, f: MUTED });
      // 下：时间尺
      const x0 = 70, gx0 = 150, gx1 = 990, X = t => gx0 + (t - 420) / 660 * (gx1 - gx0), R0 = 272, rh = 36;
      const tw = t => [...t].reduce((u, ch) => u + (ch > '\u2e7f' ? 13 : ch === ' ' ? 4 : 7.6), 0);
      s += T(x0, 226, '从普雄出发，在各站能待多久', { s: 13.5, w: 700, f: INK });
      for (let h = 7; h <= 18; h++) { const x = X(h * 60); s += ln(x, 240, x, R0 + stay.length * rh - 8, INK, .5, ' opacity=".18"') + T(x, 252, h + ' 时', { a: 'middle', s: 13, f: MUTED }); }
      stay.forEach((q, i) => {
        const y = R0 + i * rh + 8, hi = q.lab === '西昌', after = q.mk ? X(q.d) + 14 + tw(q.mk) : X(q.d);
        s += T(gx0 - 12, y + 14, q.lab, { a: 'end', s: 15, w: 800, f: hi ? RED : INK });
        s += ln(X(t0), y + 9, X(q.a), y + 9, GREY2, 1.6, ' stroke-dasharray="3 4"') + ln(after, y + 9, X(t1), y + 9, GREY2, 1.6, ' stroke-dasharray="3 4"');
        s += `<rect class="f8-stay" style="--d:${i}" x="${f1(X(q.a))}" y="${y}" width="${f1(X(q.d) - X(q.a))}" height="19" fill="${hi ? RED : '#6f655a'}"/>`;
        s += T((X(q.a) + X(q.d)) / 2, y + 14.5, hm(q.d - q.a), { a: 'middle', s: 13.5, w: 800, f: '#fff' });
        if (q.mk) s += T(X(q.d) + 8, y + 14.5, q.mk, { s: 13, w: q.mk === '天天有集' ? 800 : 500, f: q.mk === '天天有集' ? INK : MUTED, extra: halo });
        if (i === 0) s += T(X(t0), y - 6, '坐车', { s: 13, f: MUTED }) + T(X(q.a) + 4, y - 6, '下车办事，赶北上的车回来', { s: 13, f: MUTED });
      });
      s += T(X(t0), R0 + stay.length * rh + 12, '7:15 普雄开', { a: 'middle', s: 13, f: MUTED }) + T(X(t1), R0 + stay.length * rh + 12, '17:33 回到普雄', { a: 'middle', s: 13, f: MUTED });
    } else {
      W = 360; H = 556;
      s += T(4, 14, '2026 年 11 月，每天有几个场镇开集', { s: 13, w: 700, f: INK });
      s += month(12, 38, 48, 26, true);
      s += T(4, 218, '每天至少 2 处；22 日我们坐车这天 6 处', { s: 13, w: 800, f: RED });
      const gx0 = 112, gx1 = 352, X = t => gx0 + (t - 420) / 660 * (gx1 - gx0), R0 = 290, rh = 46;
      s += T(4, 252, '从普雄出发，在各站能待多久', { s: 13, w: 700, f: INK });
      [7, 10, 13, 16].forEach(h => { const x = X(h * 60); s += ln(x, 268, x, R0 + stay.length * rh - 14, INK, .5, ' opacity=".18"') + T(x, 280, h + ' 时', { a: 'middle', s: 12, f: MUTED }); });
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
    const lab = r => Math.abs(r.save) < 10 ? '差不多' : r.save > 0 ? `省 ${hm(r.save)}` : `慢车快 ${hm(r.save)}`;
    const col = r => r.save < 30 ? RED : INK;
    const wgt = r => r.save >= 60 || r.save <= -10 ? 800 : 500;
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
      s += `<g class="f15-l">` + T(LX, 46, '换动车省下多少', { s: 13, w: 700, f: MUTED }) + `</g>` + `<g class="f15-l2">` + T(LX, 46, '鸡和羊不能随身带上动车', { s: 14, w: 800, f: RED }) + `</g>`;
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
      s += `<g class="f15-l2">` + T(352, 72, '鸡和羊不能随身带上动车', { a: 'end', s: 13, w: 800, f: RED }) + `</g>`;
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
  /* ===== 图 13（显示为图 7）：一张慢车票 12.5 元为一个单位，数一数要几张票 ===== */
  FIGS[13] = (b, o = {}) => {
    const N = o.narrow, U = 12.5, TK = 'img/icons/ticket.webp', AR = 1.62; // Gemini 画的车票
    const uid = 'f13' + Math.random().toString(36).slice(2, 7);
    const rows = [
      { a: '乘客买一张慢车票', b: '普雄—西昌', v: 12.5, t: '12.5 元', tone: '' },
      { a: '铁路平均每张票贴', b: '按每年补贴和日客流粗算', v: 34, v2: 39, t: '34—39 元，约 3 张票', tone: 'red' },
      { a: '换动车的一张票', b: '越西—西昌西二等座', v: 32, t: '32 元起，约 2.6 张', tone: 'grey', extra: '还要另付到越西站的车费' }
    ];
    const inc = [11967 / 365, 16135 / 365];
    let s = `<defs><filter id="${uid}red" color-interpolation-filters="sRGB"><feColorMatrix values="0.5 0.25 0.08 0 0.08  0.12 0.22 0.06 0 0  0.1 0.16 0.08 0 0  0 0 0 1 0"/></filter><filter id="${uid}grey" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0.05"/></filter></defs>`, W, H;
    const tickets = (x0, y, step, tw, r, i) => {
      let t = ''; const th = tw / AR, top = (r.v2 || r.v) / U, n = Math.ceil(top - 1e-6), flt = r.tone ? ` filter="url(#${uid}${r.tone})"` : '';
      for (let k = 0; k < n; k++) {
        const x = x0 + k * step, full = clamp(r.v / U - k, 0, 1), ext = clamp(top - k, 0, 1), id = `${uid}c${i}${k}`;
        if (full > 0) t += `<clipPath id="${id}a"><rect x="${f1(x)}" y="${f1(y)}" width="${f1(tw * full)}" height="${f1(th)}"/></clipPath><image class="f13-u" style="--d:${i * 4 + k}" href="${TK}" x="${f1(x)}" y="${f1(y)}" width="${f1(tw)}" height="${f1(th)}" clip-path="url(#${id}a)"${flt}/>`;
        if (ext > full) t += `<clipPath id="${id}b"><rect x="${f1(x + tw * full)}" y="${f1(y)}" width="${f1(tw * (ext - full))}" height="${f1(th)}"/></clipPath><image class="f13-u" style="--d:${i * 4 + k}" href="${TK}" x="${f1(x)}" y="${f1(y)}" width="${f1(tw)}" height="${f1(th)}" clip-path="url(#${id}b)" opacity=".38"${flt}/>`;
      }
      return t;
    };
    const Xof = (x0, step, tw) => v => { const q = v / U, k = Math.floor(q); return x0 + k * step + (q - k) * tw; };
    if (!N) {
      W = 1000; H = 336; const x0 = 330, step = 104, tw = 96, th = tw / AR, X = Xof(x0, step, tw);
      s += T(x0, 22, '一张 = 一张 12.5 元的慢车票', { s: 13, f: MUTED });
      s += ln(X(inc[0]), 46, X(inc[0]), 320, INK, 1.2, ' stroke-dasharray="4 4"') + T(X(inc[0]) - 6, 42, '2020 年越西农民一天收入约 33 元', { a: 'end', s: 13.5, w: 700, f: INK, extra: halo });
      s += ln(X(inc[1]), 46, X(inc[1]), 320, INK, 1.2, ' stroke-dasharray="4 4"') + T(X(inc[1]) + 6, 42, '2025 年约 44 元', { s: 13.5, w: 700, f: INK, extra: halo });
      rows.forEach((r, i) => {
        const y = 66 + i * 90, c = r.tone === 'red' ? RED : INK;
        s += T(x0 - 18, y + th / 2 - 2, r.a, { a: 'end', s: 17, w: 800, f: c }) + T(x0 - 18, y + th / 2 + 18, r.b, { a: 'end', s: 13, f: MUTED });
        s += tickets(x0, y, step, tw, r, i);
        const xe = i ? X(inc[1]) + 14 : X(r.v) + 14; // 数值放在 44 元线的右边，虚线不穿过字
        s += T(xe, y + th / 2 + (r.extra ? -3 : 6), r.t, { s: 15.5, w: 800, f: c, extra: halo });
        if (r.extra) s += T(xe, y + th / 2 + 17, r.extra, { s: 13, f: MUTED, extra: halo });
      });
    } else {
      W = 360; H = 380; const x0 = 12, step = 74, tw = 68, th = tw / AR, X = Xof(x0, step, tw);
      s += T(4, 18, '一张 = 一张 12.5 元的慢车票', { s: 12.5, f: MUTED });
      [0, 1].forEach(q => { const x = X(inc[q]); s += ln(x, 48, x, 58, INK, 1, ' stroke-dasharray="4 4"'); rows.forEach((r, i) => { const y = 72 + i * 102; s += ln(x, y + 7, x, y + 14 + th, INK, 1, ' stroke-dasharray="4 4"'); }); }); // 虚线只在车票行里画，遇到字就断开
      s += T(X(inc[0]) - 4, 44, '2020 年农民日收入 33 元', { a: 'end', s: 12, w: 700, f: INK, extra: halo }) + T(X(inc[1]) + 4, 44, '2025 年 44 元', { s: 12, w: 700, f: INK, extra: halo });
      rows.forEach((r, i) => {
        const y = 72 + i * 102, c = r.tone === 'red' ? RED : INK;
        s += T(x0, y, r.a + ' · ' + r.b, { s: 13.5, w: 700, f: c });
        s += tickets(x0, y + 10, step, tw, r, i);
        s += T(x0, y + 10 + th + 22, r.t + (r.extra ? '，另付到越西站的车费' : ''), { s: 13.5, w: 800, f: c });
      });
    }
    const root = div('f-ledger f13-pict' + (N ? ' narrow' : ''), svg(W, H, s));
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
    // 城镇化率：越西 2020—2025 逐年（县统计公报），喜德 2023—2025，凉山州 2025，“十五五”目标约 50%
    const YX = [31.64, 33.22, 34.23, 36.32, 37.56, 39.21], XD = [[2023, 31.45], [2024, 32.69], [2025, 33.95]];
    const urbPanel = (x0, x1, y0, y1, big) => {
      const X = y => x0 + (y - 2020) / 5 * (x1 - x0), Y = v => y1 - (v - 25) / 30 * (y1 - y0), fs = big ? 13 : 12.5;
      let t = T(x0 - 6, y0 - 30, '城镇化率', { s: 13.5, w: 700, f: INK });
      [30, 40, 50].forEach(v => { t += ln(x0, Y(v), x1 + 8, Y(v), INK, .5, ' opacity=".16"') + T(x0 - 8, Y(v) + 4, v + '%', { a: 'end', s: 12, f: MUTED }); });
      t += ln(x0, y1, x1 + 8, y1, INK, .8, ' opacity=".5"');
      [2020, 2022, 2025].forEach(y => { t += T(X(y), y1 + 18, y, { a: 'middle', s: 12, f: MUTED }); });
      t += ln(x0, Y(50), x1 + 8, Y(50), RED, 1.2, ' stroke-dasharray="4 4"') + T(x0 + 2, Y(50) - 7, '凉山州“十五五”目标 约 50%', { s: fs, w: 700, f: RED });
      const pts = YX.map((v, k) => [X(2020 + k), Y(v)]);
      t += `<polyline class="f17-line" points="${pts.map(q => q.map(f1).join(',')).join(' ')}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
      pts.forEach(q => { t += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="3.6" fill="${INK}"/>`; });
      t += T(pts[0][0] + 4, pts[0][1] + 18, '31.6%', { s: fs, w: 700, f: INK, extra: halo });
      t += T(pts[5][0] - 4, pts[5][1] - 9, '越西 39.2%', { a: 'end', s: fs, w: 800, f: INK, extra: halo });
      const xp = XD.map(([y, v]) => [X(y), Y(v)]);
      t += `<polyline points="${xp.map(q => q.map(f1).join(',')).join(' ')}" fill="none" stroke="${GREY2}" stroke-width="2.2"/>` + xp.map(q => `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="3" fill="${GREY2}"/>`).join('');
      t += T(xp[2][0] - 4, xp[2][1] + 38, '喜德 34.0%', { a: 'end', s: fs, w: 700, f: GREY2, extra: halo });
      t += `<circle cx="${f1(X(2025))}" cy="${f1(Y(44.08))}" r="4.5" fill="#ece4d2" stroke="${INK}" stroke-width="1.8"/>` + T(X(2025) - 9, Y(44.08) + 4, '凉山州 44.1%', { a: 'end', s: fs, w: 700, f: INK, extra: halo });
      return t;
    };
    if (!N) { W = 1000; H = 350; s += popPanel(170, 560, 66, 34, 160, true) + urbPanel(700, 950, 70, 300, true); }
    else { W = 360; H = 620; s += popPanel(104, 300, 56, 36, 96, false) + urbPanel(46, 330, 420, 588, false); }
    const root = div('f-town' + (N ? ' narrow' : ''), svg(W, H, s));
    const on = once(root, v => v > .25);
    return { el: root, w: N ? 1000 : 960, update(p, vis) { on(vis); } };
  };
})();
