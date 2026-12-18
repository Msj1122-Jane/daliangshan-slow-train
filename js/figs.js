/* 竖向版图表：FIG[名](容器, 宽, 是否窄屏)。数字全部来自 js/data.js，字号都是屏幕上的真实像素。 */
(function () {
  'use strict';
  const D = window.DATA;
  const C = { red: '#a92c22', green: '#2f5a45', green2: '#1f4436', blue: '#4d6f88', gold: '#b9842a', earth: '#8f6238', ink: '#241c16', muted: '#6b5e50', line: '#d3c5a8', paper: '#f3ecdb', pale: '#cbbd9f',
        hi: '#fffaf0', bar: '#a58a63', prof: '#b9842a', t1: '#55807a', t2: '#3c5f52', drive: '#9a6b3d', wait: '#d9cdb1', band: '#e6b451', hatch: '#eadfc6', hatch2: '#cdbb95', road: '#6d4c33', relief: '#7f9f9a' };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const sm = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
  const hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;
  const dur = m => m < 60 ? `${m} 分钟` : `${Math.floor(m / 60)} 小时${m % 60 ? ' ' + String(m % 60).padStart(2, '0') + ' 分' : ''}`;
  const T = (x, y, s, o = {}) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" font-size="${o.s || 13}" fill="${o.f || C.ink}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.w ? ` font-weight="${o.w}"` : ''}${o.h ? ` stroke="${o.hc || C.paper}" stroke-width="${o.h}" paint-order="stroke" stroke-linejoin="round"` : ''}${o.c ? ` class="${o.c}"` : ''}${o.x || ''}>${s}</text>`;
  // 竖排站名：一个字一行
  const V = (x, y, s, o = {}) => { const z = (o.s || 13) * 1.12; return `<g${o.c ? ` class="${o.c}"` : ''}>` + [...s].map((c, k) => T(x, y + k * z, c, { ...o, c: '', a: 'middle' })).join('') + '</g>'; };
  const img = (src, x, y, w, h, o = '') => `<image href="img/${src}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="none" ${o}/>`;
  const svg = (W, H, s) => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${s}</svg>`;
  const P = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  // 一小截绿皮车（车头朝右，右端是车鼻）：从编组图右边裁出来
  let uid = 0;
  const train = (x, y, h, w) => { const id = 'tc' + (++uid), full = h * 2812 / 204; return `<g><clipPath id="${id}"><rect x="${x - w}" y="${y - h}" width="${w}" height="${h}"/></clipPath>${img('art/train.webp', x - full, y - h, full, h, `clip-path="url(#${id})"`)}</g>`; };
  const tipAttr = t => ` data-tip="${t.replace(/"/g, '&quot;')}"`;
  const hit = (x, y, w, h, t) => `<rect class="hit" x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" width="${(+w).toFixed(1)}" height="${(+h).toFixed(1)}" fill="#000" opacity="0"${tipAttr(t)}/>`;
  window.KIT = { D, C, clamp, lerp, sm, hm, dur, T, V, img, svg, P, train, hit };
  const FIG = window.FIG = {};
  const S15 = D.stops.slice(0, 15);
  const roadTip = a => `<b>${a.n}站</b>　海拔 ${Math.round(a.e)} 米<br>${a.rm ? `去最近的${a.f}站：${a.rk} 公里，开车 ${dur(a.rm)}` : '老站和动车站是同一个站'}`;

  /* ---------- 车站海拔和去动车站的路 ---------- */
  FIG.road = (g, W, N) => {
    const cols = ['#c9d3cb', '#a9bdb6', '#7f9f9a', '#55807a'];
    if (!N) {
      const L = 52, R = W - 8, x = km => L + 26 + km / 161 * (R - L - 46), H = 640, yT = 24, y0 = 318, y = e => lerp(y0, yT, (e - 1300) / 2300);
      let s = '<defs><linearGradient id="rdg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><linearGradient id="rdh" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset=".05" stop-color="#fff"/><stop offset=".95" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="rdm"><rect x="' + L + '" y="0" width="' + (R - L) + '" height="' + H + '" fill="url(#rdh)"/></mask></defs>';
      s += '<g mask="url(#rdm)">' + D.ridge.L.map((l, k) => { const n = l.length - 1; return `<path d="${P(l.map((e, i) => [L + i / n * (R - L), Math.max(4, y(e))]))}L${R} ${y0}L${L} ${y0}Z" fill="${cols[k]}"/>`; }).join('') + '</g>';
      s += `<path d="${P([[L, y(1850)], ...S15.map(a => [x(a.km), y(a.e)]), [R, y(1500)]])}L${R} ${y0}L${L} ${y0}Z" fill="${C.t2}"/>`;
      [1500, 2000, 2500, 3000, 3500].forEach(e => { s += T(L - 8, y(e) + 4, e, { a: 'end', s: 13, f: C.muted }); });
      s += T(L - 8, 12, '海拔（米）', { a: 'start', s: 13, f: C.muted, x: ` dx="-42"` });
      s += `<path d="M${L} ${y(2000)}H${R}" stroke="#f6ead0" stroke-width="1.2" stroke-dasharray="5 5" opacity=".9"/>`;
      s += `<path d="${P(S15.map(a => [x(a.km), y(a.e)]))}" fill="none" stroke="#f3e2b4" stroke-width="3.4" stroke-linejoin="round"/>`;
      const hp = S15[5]; s += train(x(34.5), y(2266) - 1, 17, 64);
      s += T(x(hp.km) + 6, y(hp.e) - 26, `红峰 ${hp.e} 米`, { s: 14, w: 700, h: 4 });
      S15.forEach(a => { s += `<circle cx="${x(a.km)}" cy="${y(a.e)}" r="5" fill="${a.e >= 2000 ? C.red : C.hi}" stroke="${C.hi}" stroke-width="1.6"/>`; });
      const b0 = 398, k = 3.5;
      s += `<path d="M${L} ${b0}H${R}" stroke="${C.ink}" stroke-width="1.4"/>`;
      [10, 20, 30, 40, 50].forEach(v => { s += `<path d="M${L} ${b0 + v * k}H${R}" stroke="${C.line}"/>` + T(L - 8, b0 + v * k + 4, v, { a: 'end', s: 13, f: C.muted }); });
      s += T(L - 50, b0 + 5 * k - 12, '公里', { s: 13, f: C.muted });
      S15.forEach(a => {
        const X = x(a.km), hi = a.e >= 2000;
        s += V(X, y0 + 20, a.n, { s: 13, w: hi ? 700 : 400, f: hi ? C.red : C.ink });
        s += `<rect class="bar" style="--d:${a.km * 6}ms" x="${X - 9}" y="${b0}" width="18" height="${Math.max(a.rk * k, 1.5)}" fill="${hi ? C.red : C.bar}"/>`;
        s += T(X, b0 + a.rk * k + 17, a.rm ? a.rm : '同站', { a: 'middle', s: 14, w: 700, f: hi ? C.red : C.ink, h: 4 });
        if (a.rm) s += T(X, b0 + a.rk * k + 31, '分钟', { a: 'middle', s: 13, f: C.muted, h: 3 });
      });
      S15.forEach((a, i) => { const X = x(a.km), l = i ? (X + x(S15[i - 1].km)) / 2 : X - 16, rr = i < 14 ? (X + x(S15[i + 1].km)) / 2 : X + 16; s += hit(l, 0, rr - l, H, roadTip(a)); });
      s += `<path d="M${L} ${b0 + 42.195 * k}H${R}" stroke="${C.green2}" stroke-width="1.5" stroke-dasharray="2 4"/>` + T(R, b0 + 42.195 * k - 7, '全程马拉松 42.2 公里', { a: 'end', s: 13, f: C.green2, w: 600, h: 4 });
      g.innerHTML = svg(W, H, s); return;
    }
    // 窄屏：往下就是往南，左边是海拔剖面，右边是去动车站的路
    const rh = 37, top = 46, H = top + rh * 15 + 14, xm = W * .31, ex = e => (e - 1400) / 950 * (xm - 8), yy = k => top + rh * (k + .5);
    const bx = W * .55, k = (W - bx - 64) / 54; let s = '';
    s += `<path d="M0 ${top}L${S15.map((a, i) => ex(a.e).toFixed(1) + ' ' + yy(i)).join('L')}L0 ${top + rh * 15}Z" fill="${C.t1}"/><path d="M0 ${top + 14}L${S15.map((a, i) => (ex(a.e) * .72).toFixed(1) + ' ' + yy(i)).join('L')}L0 ${top + rh * 15}Z" fill="${C.t2}"/>`;
    s += `<path d="${P(S15.map((a, i) => [ex(a.e), yy(i)]))}" fill="none" stroke="${C.prof}" stroke-width="3"/><path d="M${ex(2000)} ${top - 8}V${H - 14}" stroke="${C.ink}" stroke-dasharray="3 4" opacity=".6"/>`;
    s += T(ex(2000), top - 14, '2000 米', { a: 'middle', s: 13, f: C.muted }) + T(0, 14, '海拔', { s: 13, f: C.muted }) + T(bx, 14, '去动车站的路', { s: 13, f: C.muted });
    s += `<path d="M${bx + 42.195 * k} ${top - 8}V${H - 14}" stroke="${C.green2}" stroke-width="1.4" stroke-dasharray="2 4"/>` + T(bx + 42.195 * k, top - 14, '马拉松 42.2 公里', { a: 'middle', s: 13, f: C.green2, w: 600 });
    S15.forEach((a, i) => {
      const hi = a.e >= 2000, Y = yy(i);
      s += `<circle cx="${ex(a.e)}" cy="${Y}" r="4.6" fill="${hi ? C.red : C.hi}" stroke="${hi ? C.hi : C.green2}" stroke-width="1.4"/>` + T(bx - 8, Y + 5, a.n, { a: 'end', s: 14, w: hi ? 700 : 400, f: hi ? C.red : C.ink });
      s += hit(0, Y - rh / 2, W, rh, roadTip(a));
      s += `<rect class="barx" x="${bx}" y="${Y - 8}" width="${Math.max(a.rk * k, 1.5)}" height="16" fill="${hi ? C.red : C.bar}"/>` + T(bx + a.rk * k + 5, Y + 5, a.rm ? `${a.rm}分钟` : '同站', { s: 13, w: 600, f: hi ? C.red : C.ink, h: 3 });
    });
    g.innerHTML = svg(W, H, s);
  };

  /* ---------- 11 月的集 ---------- */
  FIG.market = (g, W, N) => {
    const M = D.market, sum = M.wd.map((_, i) => M.rows.reduce((a, r) => a + r[i], 0));
    const L = N ? 0 : 74, R = W - (N ? 0 : 4), dx = (R - L) / 30, rh = N ? 40 : 37, art = N ? 96 : 168, top = art + (N ? 30 : 34), r = Math.min(dx * .42, 12.5), X = i => L + dx * (i + .5);
    const H = top + rh * 6 + 46; let s = '';
    const A = [['m1', 900 / 675], ['m3', 900 / 522], ['m2', 900 / 511], ['m4', 897 / 662]].slice(0, N ? 3 : 4), ah = [1, .78, .8, 1], tw = A.reduce((a, m, i) => a + m[1] * ah[i], 0), u = Math.min(art, (W - 30) / tw);
    let ax = (W - u * tw - (N ? 0 : 60)) / 2;
    s += `<ellipse cx="${W / 2}" cy="${art - 3}" rx="${W * .48}" ry="${N ? 5 : 9}" fill="#c9b48a" opacity=".45"/>`;
    A.forEach((m, i) => { const h = u * ah[i]; s += img(`market/${m[0]}.webp`, ax, art - h, h * m[1], h); ax += h * m[1] + (N ? 0 : 20); });
    const x22 = X(21); s += `<rect x="${x22 - dx / 2}" y="${top - 20}" width="${dx}" height="${rh * 6 + 48}" fill="#e6c98a" opacity=".6"/>`;
    for (let i = 0; i < 30; i++) if (!N || i === 0 || (i + 1) % 5 === 0 || i === 21) s += T(X(i), top - 6, i + 1, { a: 'middle', s: N ? 12 : 13, f: i === 21 ? C.red : C.muted, w: i === 21 ? 700 : 400 });
    if (!N) s += T(0, top - 6, '11 月', { s: 13, f: C.muted });
    M.names.forEach((n, k) => {
      const Y = top + rh * (k + .5) + (N ? 8 : 0);
      if (N) s += T(0, Y - 12, n, { s: 13, w: 600 }); else s += T(L - 14, Y + 5, n, { a: 'end', s: 15, w: 600 });
      s += `<path d="M${L} ${Y}H${R}" stroke="${C.line}"/>`;
      for (let i = 0; i < 30; i++) s += M.rows[k][i] ? `<g class="dot" style="--d:${i * 18 + k * 30}ms">${i === 21 ? `<circle cx="${X(i)}" cy="${Y}" r="${r * 1.16}" fill="${C.red}"/>` : ''}${N ? `<circle cx="${X(i)}" cy="${Y}" r="${r}" fill="${i === 21 ? C.red : '#b07a35'}"/>` : img('icons/beilou.webp', X(i) - r * .93, Y - r * 1.12, r * 1.86, r * 2.2)}</g>` : `<circle cx="${X(i)}" cy="${Y}" r="${N ? 1 : 1.8}" fill="#bdae90"/>`;
    });
    for (let i = 0; i < 30; i++) { const on = M.names.filter((_, k) => M.rows[k][i]); s += hit(X(i) - dx / 2, top - 20, dx, rh * 6 + 30, `<b>11 月 ${i + 1} 日，星期${'日一二三四五六'[new Date(2026, 10, i + 1).getDay()]}</b><br>${on.length} 处赶集：${on.join('、')}`); }
    const ys = top + rh * 6 + 22;
    s += N ? T(x22 + dx, ys + 14, '22 日，6 处全开', { a: 'end', s: 13, f: C.red, w: 700 }) : T(L - 14, ys, '一天几处', { a: 'end', s: 13, f: C.muted }) + sum.map((v, i) => T(X(i), ys, v, { a: 'middle', s: 13, w: i === 21 ? 700 : 400, f: i === 21 ? C.red : C.ink })).join('');
    g.innerHTML = svg(W, H, s);
  };

  /* ---------- 票价不动，收入在涨：平的是铁轨，往上走的是山坡 ---------- */
  FIG.fare = (g, W, N) => {
    const L = N ? 30 : 60, R = W - (N ? 34 : 70), H = N ? 350 : 440, y0 = H - 40, y = v => lerp(y0, 26, v / 50), x = yr => lerp(L, R, (yr - 2016) / 9), d = yr => D.inc[yr] / 365;
    const A = [2016, 2017, 2018, 2019, 2020, 2021, 2022], B = [2024, 2025]; let s = '';
    s += `<defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d8a7c"/><stop offset="1" stop-color="#b9c4a0" stop-opacity=".55"/></linearGradient></defs>`;
    [0, 10, 20, 30, 40, 50].forEach(v => { s += `<path d="M${L} ${y(v)}H${R}" stroke="${C.line}"/>` + T(L - 7, y(v) + 4, v, { a: 'end', s: 13, f: C.muted }); });
    const area = (Y, k) => `<path d="${P(Y.map(q => [x(q), y(d(q) * k)]))}L${x(Y[Y.length - 1])} ${y0}L${x(Y[0])} ${y0}Z" fill="url(#fg)"/>`;
    s += area(A, 1) + area(B, 1);
    [.82, .66, .5].forEach(k => { [A, B].forEach(Y => { s += `<path d="${P(Y.map(q => [x(q), y(d(q) * k)]))}" fill="none" stroke="#f0e3b8" stroke-width="1.2" opacity=".55"/>`; }); });
    [A, B].forEach(Y => { s += `<path class="draw" pathLength="1" d="${P(Y.map(q => [x(q), y(d(q))]))}" fill="none" stroke="${C.green2}" stroke-width="3" stroke-linejoin="round"/>`; });
    s += T((x(2022) + x(2024)) / 2, y(20), N ? '断开' : '2023 年只公布增速', { a: 'middle', s: 13, f: C.muted });
    const yf = y(12.5);
    for (let q = L - 4; q < R + 6; q += N ? 8 : 12) s += `<rect x="${q}" y="${yf + 1}" width="${N ? 3 : 5}" height="5" fill="${C.road}"/>`;
    s += `<path d="M${L - 6} ${yf}H${R + 8}" stroke="${C.red}" stroke-width="3"/>` + train(x(N ? 2019.6 : 2018.8), yf, N ? 19 : 28, N ? 84 : 168);
    [...A, ...B].forEach(q => {
      const e = q === 2016 || q === 2025; s += `<circle cx="${x(q)}" cy="${y(d(q))}" r="${e ? 5.5 : 4}" fill="${C.hi}" stroke="${C.green2}" stroke-width="2.4"/>`;
      if (!N || e || q === 2022 || q === 2019) s += T(x(q), y(d(q)) - 13, d(q).toFixed(1), { a: 'middle', s: e ? 17 : 13, w: e ? 700 : 500, f: C.green2, h: 4 });
    });
    for (let q = 2016; q <= 2025; q++) if (!N || q % 3 === 0 || q === 2022 || q === 2025) s += T(x(q), y0 + 20, q, { a: 'middle', s: 13, f: C.muted });
    s += T(x(2025) + 8, yf + 22, '12.5 元', { a: 'end', s: 15, w: 700, f: C.red, h: 4 }) + T(x(2016) - 4, yf + 22, `${N ? '占' : '占一天收入的'} ${(12.5 / d(2016) * 100).toFixed(0)}%`, { s: 13, w: 600, f: C.red, h: 4 }) + T(x(2025) + 8, yf + 41, `${N ? '占' : '占一天收入的'} ${(12.5 / d(2025) * 100).toFixed(0)}%`, { a: 'end', s: 13, w: 600, f: C.red, h: 4 });
    s += T(x(2016) - 4, 16, '越西农民一天的收入（元）', { s: 14, w: 600, f: C.green2 });
    g.innerHTML = svg(W, H, s);
  };

  /* ---------- 一张票当尺子 ---------- */
  FIG.ticket = (g, W, N) => {
    const inc = D.inc[2025] / 365, R = [['坐慢车', '普雄到西昌', 12.5, '12.5 元', C.ink], ['铁路贴的钱', '平均每张票', 36.5, '34—39 元', C.red], ['面包车＋动车', '同样从普雄到西昌', 52, '52 元起', C.ink], ['越西农民的收入', '一人一天，2025 年', inc, inc.toFixed(1) + ' 元', C.green2]];
    const L = N ? 0 : 190, tw = N ? (W - 62) / 5 : (W - L - 110) / 4.3, th = tw * .7, rh = N ? th + 52 : th + 26, H = rh * 4; let s = '';
    R.forEach((r, k) => {
      const n = r[2] / 12.5, Y = k * rh + (N ? 38 : 12), id = 'tk' + k;
      if (N) s += T(0, Y - 10, `${r[0]}<tspan font-size="12" font-weight="400" fill="${C.muted}" dx="8">${r[1]}</tspan>`, { s: 15, w: 700, f: r[4] });
      else s += T(L - 20, Y + th / 2 - 2, r[0], { a: 'end', s: 17, w: 700, f: r[4] }) + T(L - 20, Y + th / 2 + 18, r[1], { a: 'end', s: 13.5, f: C.muted });
      s += `<clipPath id="${id}"><rect x="${L}" y="${Y - 4}" width="${n * tw}" height="${th + 8}"/></clipPath>`;
      for (let i = 0; i < Math.ceil(n); i++) s += img('gm/ticket.webp', L + i * tw + 2, Y, tw - 4, th, 'opacity=".16"');
      s += `<g clip-path="url(#${id})">`;
      for (let i = 0; i < Math.ceil(n); i++) s += `<g class="tk" style="--d:${k * 160 + i * 110}ms">${img('gm/ticket.webp', L + i * tw + 2, Y, tw - 4, th)}${n - i >= .8 ? T(L + (i + .5) * tw, Y + th / 2 + (N ? 4 : 6), N ? '12.5' : '12.5 元', { a: 'middle', s: N ? 12 : 18, w: 600, f: '#8a3a2c' }) : ''}</g>`;
      s += '</g>' + T(L + n * tw + 8, Y + th / 2 + 6, r[3], { s: N ? 15 : 19, w: 700, f: r[4], h: 5 });
    });
    g.innerHTML = svg(W, H, s);
  };

  /* ---------- 西昌到攀枝花的一天 ---------- */
  FIG.day = (g, W, N) => {
    const m = t => +t.slice(0, 2) * 60 + +t.slice(3), L = N ? 2 : 10, R = W - (N ? 2 : 10), x = t => lerp(L, R, (t - 420) / 930), rh = N ? 22 : 25, top = 34, H = top + rh * D.runs.length + 12; let s = '';
    for (let h = 7; h <= 22; h++) if (!N || h % 3 === 1) s += `<path d="M${x(h * 60)} ${top - 8}V${H}" stroke="${C.line}"/>` + T(x(h * 60), top - 15, h + (h === 7 || N ? ' 时' : ''), { a: h === 7 ? 'start' : h === 22 ? 'end' : 'middle', s: 13, f: C.muted });
    D.runs.forEach((r, k) => {
      const a = x(m(r[1])), b = x(m(r[2])), Y = top + rh * (k + .5), v = r[0][0] === 'V';
      if (v) {
        s += `<path d="M${a} ${Y + 8}H${b}" stroke="${C.road}" stroke-width="3" stroke-dasharray="3 4"/><g class="run" style="--d:${k * 60}ms">${train(b, Y + 7, N ? 15 : 19, Math.min(b - a, N ? 120 : 262))}<path d="M${a} ${Y + 7}H${b}" stroke="${C.green}" stroke-width="3"/></g>`;
        s += T(b + 8, Y + 5, N ? '慢车，5 小时 13 分' : '慢车 V6533，5 小时 13 分，16.5 元', { s: N ? 13 : 15, w: 700, f: C.green2, h: 4 });
      } else {
        const ew = N ? 34 : 50, eh = ew * 150 / 700;
        s += `<g class="run" style="--d:${k * 60}ms"><path d="M${a} ${Y + 5}H${b - ew * .6}" stroke="${C.blue}" stroke-width="${N ? 5 : 6}"/>${img('gm/emu1.webp', b - ew, Y + 8 - eh, ew, eh)}</g>`;
        if (!N) s += b > W * .9 ? T(a - 8, Y + 5, r[0], { s: 13, a: 'end', f: C.muted }) : T(b + 8, Y + 5, `${r[0]}`, { s: 13, f: C.muted });
      }
    });
    D.runs.forEach((r, k) => { const v = r[0][0] === 'V'; s += hit(0, top + rh * k, W, rh, `<b>${r[0]}　${v ? '慢车' : '动车'}</b><br>${v ? '西昌' : '西昌西'} ${r[1]} 开，攀枝花南 ${r[2]} 到<br>路上 ${dur(m(r[2]) - m(r[1]))}，${v ? '硬座' : '二等座'} ${r[3]} 元`); });
    const f = D.runs.findIndex(r => r[0] === 'C791'), F = D.runs[f]; s += T(x(m(F[2])) + (N ? 6 : 50), top + rh * (f + .5) + 5, '最快，1 小时 17 分', { s: 13, w: 600, f: C.blue, h: 4 });
    g.innerHTML = svg(W, H, s);
  };

  /* ---------- 十年里的人：一个小人 1000 人 ---------- */
  FIG.pop = (g, W, N) => {
    const grp = { hi: '山上', mid: '河谷', seat: '县城' }, sub = { hi: '和海拔 2000 米以上的车站同名的乡镇', mid: '和普雄站、冕山站同名的乡镇', seat: '越西、喜德的县城' };
    const L = N ? 0 : 150, R = W - (N ? 0 : 92), u = N ? (W - 2) / 24 : 14.4, per = Math.floor((R - L) / u), uh = N ? 27 : 27; let s = '', Y = 4, last = '';
    // 小人是插画图标：留在山上的披擦尔瓦（绿）、进城的人背着包（红）、少掉的人只剩虚线轮廓
    const man = (x, y, k, src, cl) => { const h = N ? 22 : 23.5, w = h * .585; return `<g class="${cl}">${img(`gm/${src}.webp`, x + (u - w) / 2 - 1, y, w, h)}</g>`; };
    D.pop.forEach(p => {
      if (p[3] !== last) { last = p[3]; Y += 24; s += T(0, Y, grp[last], { s: 17, w: 700, f: last === 'seat' ? C.red : C.green2 }) + T(42, Y, sub[last], { s: 13.5, f: C.muted }); Y += 14; }
      const a = p[1] / 1000, b = p[2] / 1000, n = Math.max(Math.round(a), Math.round(b)), keep = Math.min(Math.round(a), Math.round(b)), up = b > a, pc = Math.round((b / a - 1) * 100), rows = Math.ceil(n / per);
      if (N) { Y += 16; s += T(0, Y, p[0], { s: 14, w: 600 }) + T(W, Y, `${(a / 10).toFixed(1)} 万 → ${(b / 10).toFixed(1)} 万人`, { a: 'end', s: 13.5, f: C.muted }) + T(64 + (p[0].length > 4 ? 14 : 0), Y, (up ? '＋' : '－') + Math.abs(pc) + '%', { s: 14, w: 700, f: up ? C.red : C.ink, x: ' dx="6"' }); Y += 8; }
      for (let i = 0; i < n; i++) {
        const X = L + (i % per) * u, y = Y + Math.floor(i / per) * uh;
        s += i < keep ? man(X, y, i, 'i-stay', 'pm') : up ? man(X, y, i, 'i-out', 'pm up') : man(X, y, i, 'i-gone', 'pm gone');
      }
      if (!N) { const yc = Y + rows * uh / 2; s += T(L - 16, yc + 3, p[0], { a: 'end', s: 15, w: 600 }); const ex = L + Math.min(n, per) * u + 12; s += T(ex, yc - 1, (up ? '＋' : '－') + Math.abs(pc) + '%', { s: 17, w: 700, f: up ? C.red : C.ink }) + T(ex, yc + 14, `${(p[1] / 1e4).toFixed(1)}→${(p[2] / 1e4).toFixed(1)} 万`, { s: 13.5, f: C.muted }); }
      Y += rows * uh + (N ? 4 : 8);
    });
    g.innerHTML = svg(W, Y + 6, s);
  };
})();
