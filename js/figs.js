/* 人文数据新闻静态图表：苦荞宣纸 × 老铁路松烟绿 × 彝族漆器（朱砂/暖姜金/漆墨） · 零边框 · 零碰撞 */
(function () {
  'use strict';
  const D = window.DATA;
  const C = {
    red: '#a62c22', green: '#295745', green2: '#1e4637',
    fast: '#595249', blue: '#595249', gold: '#c48e32', earth: '#8a6434',
    ink: '#1f1a17', muted: '#7a7165', line: '#e2d9c8', paper: '#f7f2e7', sand: '#eee6d6',
    pale: '#cec5b5', hi: '#ffffff', bar: '#c5bca9', prof: '#1e4637',
    road: '#786752', relief: '#93a59c'
  };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const sm = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
  const hm = m => {
    const whole = Math.round(m);
    return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
  };
  const dur = m => m < 60 ? `${m} 分钟` : `${Math.floor(m / 60)} 小时${m % 60 ? ' ' + String(m % 60).padStart(2, '0') + ' 分' : ''}`;
  const T = (x, y, s, o = {}) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" font-size="${o.s || 13}" fill="${o.f || C.ink}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.w ? ` font-weight="${o.w}"` : ''}${o.h ? ` stroke="${o.hc || C.paper}" stroke-width="${o.h}" paint-order="stroke" stroke-linejoin="round"` : ''}${o.c ? ` class="${o.c}"` : ''}${o.x || ''}>${s}</text>`;
  const V = (x, y, s, o = {}) => { const z = (o.s || 13) * 1.54; return `<g${o.c ? ` class="${o.c}"` : ''}>` + [...s].map((c, k) => T(x, y + k * z, c, { ...o, c: '', a: 'middle' })).join('') + '</g>'; };
  const img = (src, x, y, w, h, o = '') => `<image href="img/${src}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="none" ${o}/>`;
  const svg = (W, H, s) => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"${s.includes('data-tip=') ? '' : ' aria-hidden="true"'}>${s}</svg>`;
  const P = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  let uid = 0;
  const train = (x, y, h, w) => {
    const id = 'tc' + (++uid), full = h * 4278 / 204;
    return `<g><clipPath id="${id}"><rect x="${x - w}" y="${y - h}" width="${w}" height="${h}"/></clipPath>${img('art/train.webp', x - full, y - h, full, h, `clip-path="url(#${id})"`)}</g>`;
  };
  const tipAttr = t => ` tabindex="0" role="button" aria-label="${t.replace(/<[^>]+>/g, ' ').replace(/"/g, '&quot;')}" data-tip="${t.replace(/"/g, '&quot;')}"`;
  const hit = (x, y, w, h, t) => `<rect class="hit" x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" width="${(+w).toFixed(1)}" height="${(+h).toFixed(1)}" fill="#000" opacity="0"${tipAttr(t)}/>`;
  window.KIT = { D, C, clamp, lerp, sm, hm, dur, T, V, img, svg, P, train, hit };
  const FIG = window.FIG = {};
  const S15 = D.stops.slice(0, 15);
  const roadTip = a => `<b>${a.n}站</b>　海拔 ${Math.round(a.e)} 米<br>${a.rm ? `去最近的${a.f}站：${a.rk} 公里，开车 ${dur(a.rm)}` : '老站和动车站是同一个站'}`;

  /* ---------- 图 1：无框双轨铺纸对比 ＋ 普雄→西昌精确门到门四维对照 ---------- */
  FIG.dual = (g, W, N) => {
    const L = N ? 14 : 132, R = W - (N ? 14 : 32);
    const x = km => L + km / 161 * (R - L);
    const yFast = N ? 66 : 74;
    const ySlow = N ? 178 : 194;
    const H = N ? 252 : 264;
    let s = '';

    const xPx = x(0), xYx = x(26), xXd = x(82), xXc = x(155);
    if (!N) {
      s += T(0, yFast - 4, '新成昆动车', { s: 16, w: 700, f: C.fast });
      s += T(0, yFast + 16, '仅落 4 站 · 穿山直走', { s: 11.5, f: C.muted });
    } else {
      s += T(L, yFast - 34, '新成昆动车（北段仅落 4 站 · 普雄先接驳 35.4km）', { s: 11.5, w: 700, f: C.fast });
    }
    s += `<path d="M${xPx.toFixed(1)} ${yFast}H${xYx.toFixed(1)}" stroke="${C.gold}" stroke-width="2.6" stroke-dasharray="5 4"/>`;
    s += `<circle cx="${xPx.toFixed(1)}" cy="${yFast}" r="4" fill="${C.paper}" stroke="${C.gold}" stroke-width="2"/>`;
    s += T((xPx + xYx) / 2, yFast - 12, N ? '山路35.4km' : '公路接驳 35.4km', { a: 'middle', s: N ? 10 : 11, w: 700, f: C.earth });
    s += `<path d="M${xYx.toFixed(1)} ${yFast}H${xXc.toFixed(1)}" stroke="${C.fast}" stroke-width="${N ? 3.4 : 4}" stroke-linecap="round"/>`;
    const eW = N ? 66 : 110, eH = eW * 32 / 150;
    s += img('gm/emu1.webp', (xYx + xXd) / 2 - eW / 2, yFast - eH - 5, eW, eH);

    const fastStops = [
      { n: '越西站', km: 26, sub: '12趟/日' },
      { n: '喜德西', km: 82, sub: '4趟/日' },
      { n: '冕宁', km: 113, sub: '两线共用' },
      { n: '西昌西', km: 155, sub: '进城15分' }
    ];
    fastStops.forEach(fs => {
      const X = x(fs.km), r = N ? 5.2 : 6;
      s += `<rect x="${(X - r).toFixed(1)}" y="${(yFast - r).toFixed(1)}" width="${r * 2}" height="${r * 2}" rx="1.5" fill="${C.paper}" stroke="${C.fast}" stroke-width="2.2"/>`;
      s += T(X, yFast + 22, fs.n, { a: 'middle', s: N ? 11 : 13, w: 700, f: C.fast });
      s += T(X, yFast + 42, fs.sub, { a: 'middle', s: N ? 9.5 : 11, f: C.muted });
      s += hit(X - 24, yFast - 18, 48, 64, `<b>新成昆 · ${fs.n}</b><br>${fs.sub}，设计时速 160 公里/小时`);
    });

    const yMid = (yFast + ySlow) / 2 + 12;
    if (!N) s += T((L + R) / 2, yMid, '普雄站 → 西昌 · 同一段 161 公里大凉山北段走廊', { a: 'middle', s: 11.5, f: C.muted });

    // 下轨：V6533 公益慢车（松烟绿＋暖姜金腰线）
    if (!N) {
      s += T(0, ySlow - 4, 'V6533 慢车', { s: 16, w: 700, f: C.green2 });
      s += T(0, ySlow + 16, '逢站必停 15 站', { s: 11.5, f: C.green2 });
    } else {
      s += T(L, ySlow - 34, 'V6533 公益慢车（直达 15 站 · 朱砂点为 ≥2000m 小站）', { s: 11.5, w: 700, f: C.green2 });
    }
    s += `<path d="M${L} ${ySlow}H${R}" stroke="${C.green2}" stroke-width="${N ? 4 : 5}" stroke-linecap="round"/>`;
    s += `<path d="M${L} ${ySlow + 3.2}H${R}" stroke="${C.gold}" stroke-width="1.2" opacity=".78"/>`;
    const tW = N ? 76 : 126, tH = N ? 16 : 24;
    s += train(x(62), ySlow - 4, tH, tW);

    const showLabels = N
      ? ['普雄', '尼波', '红峰', '沙马拉达', '喜德', '冕宁', '西昌']
      : ['普雄', '尼波', '乐武', '红峰', '沙马拉达', '喜德', '冕宁', '月华', '西昌'];
    S15.forEach((a, idx) => {
      const X = x(a.km), hi = a.e >= 2000;
      const rad = hi ? (N ? 5 : 6.2) : (N ? 3.6 : 4.6);
      s += `<circle cx="${X.toFixed(1)}" cy="${ySlow}" r="${rad}" fill="${hi ? C.red : C.paper}" stroke="${hi ? C.paper : C.green2}" stroke-width="1.8"/>`;
      if (showLabels.includes(a.n)) {
        const stagger = (!N && (a.n === '乐武' || a.n === '沙马拉达')) || (N && a.n === '沙马拉达');
        const ly = ySlow + (stagger ? 39 : 22);
        if (stagger) s += `<line x1="${X.toFixed(1)}" y1="${ySlow + rad + 2}" x2="${X.toFixed(1)}" y2="${ly - 12}" stroke="${C.red}" stroke-width="1" opacity=".45"/>`;
        s += T(X, ly, a.n, { a: idx === 0 ? 'start' : idx === 14 ? 'end' : 'middle', s: N ? 10 : 12, w: hi || idx === 0 || idx === 14 ? 700 : 500, f: hi ? C.red : C.green2 });
      }
      s += hit(X - 10, ySlow - 16, 20, 48, `<b>V6533 · ${a.n}站</b>（${a.km} 公里 · 海拔 ${Math.round(a.e)} 米）<br>${a.sa == null ? hm(a.sd) + ' 始发' : hm(a.sa) + ' 到 / ' + hm(a.sd) + ' 开'}${a.rm ? `<br>距最近动车站（${a.f}）：${a.rk} 公里` : '<br>与新成昆同站'}`);
    });
    s += `<circle cx="${L + 5}" cy="${H - 10}" r="4.2" fill="${C.red}"/>`
      + T(L + 15, H - 6, '海拔 ≥2000 米深山小站（7 座，多为不售票乘降所）', { s: N ? 10.5 : 12, f: C.red, w: 600 });

    const cards = [
      { k: '门到门耗时', fast: '3 小时 34 分', fastSub: '山路 64 分＋进站候车 88 分＋动车 47 分＋进城 15 分', slow: '4 小时 15 分', slowSub: '含进站 20 分（纯车程 3 小时 55 分，早到差 41 分）', hl: 'fast' },
      { k: '单程公开票价', fast: '约 52 元起', fastSub: '普雄至越西小巴约 20 元＋动车二等座 32 元起', slow: '12.5 元', slowSub: '普雄至西昌硬座直达，仅为换乘方案的约 1/4', hl: 'slow' },
      { k: '换乘与购票', fast: '须换乘 2 次', fastSub: '先公路赴越西站，西昌西下车后再换车进城', slow: '0 换乘直达', slowSub: '沿线 14 座乘降所不售票，支持先上车后补票', hl: 'slow' },
      { k: '活畜与背篓', fast: '规则禁带 / 受限', fastSub: '动车严禁随身带活体禽畜，大竹背篓难进过道', slow: '14 号专厢免费', slowSub: '人畜分离专厢免费运羊鸡猪，大背篓直接上车', hl: 'slow' }
    ];
    const strip = `<div class="f1-strip" aria-label="普雄站至西昌站同起终点门到门对比">${cards.map(c => `
      <div class="f1-cell">
        <div class="f1-k">${c.k}</div>
        <div class="f1-row f1-fast"><em>动车方案</em><b>${c.fast}</b><span>${c.fastSub}</span></div>
        <div class="f1-row f1-slow${c.hl === 'slow' ? ' is-win' : ''}"><em>V6533 慢车</em><b>${c.slow}</b><span>${c.slowSub}</span></div>
      </div>`).join('')}</div>`;

    g.innerHTML = `<div class="f1-tracks">${svg(W, H, s)}</div>${strip}`;
  };

  /* ---------- 图 3：15 站海拔水墨山脊 × 盘山公路（无框 2.4 倍摘要 ＋ 零马拉松线劈字） ---------- */
  FIG.road = (g, W, N) => {
    const hiStops = S15.filter(a => a.e >= 2000);
    const loStops = S15.filter(a => a.e < 2000);
    const avgHi = hiStops.reduce((acc, a) => acc + a.rk, 0) / hiStops.length;
    const avgLo = loStops.reduce((acc, a) => acc + a.rk, 0) / loStops.length;
    const ratio = (avgHi / avgLo).toFixed(1);

    const summaryHtml = `<div class="f3-banner" aria-label="高海拔车站与其余车站前往动车站公路距离统计对比">
      <div class="f3-stat f3-hi"><span>7 座海拔 ≥2000 米车站平均公路距离</span><b>${avgHi.toFixed(1)}<i>公里</i></b></div>
      <div class="f3-vs"><span>其余 8 站均值 <strong>${avgLo.toFixed(1)} 公里</strong></span></div>
      <div class="f3-ratio"><b>${ratio}<i>倍</i></b><span>高海拔车站去坐动车要多走的公路距离</span></div>
    </div>`;

    const cols = ['#ece7db', '#e0dacb', '#d1cab7', '#bfb6a2'];
    if (!N) {
      const L = 54, R = W - 10, x = km => L + 26 + km / 161 * (R - L - 46), H = 648, yT = 26, y0 = 304, y = e => lerp(y0, yT, (e - 1300) / 2300);
      let s = '<defs><linearGradient id="rdh" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset=".05" stop-color="#fff"/><stop offset=".95" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="rdm"><rect x="' + L + '" y="0" width="' + (R - L) + '" height="' + H + '" fill="url(#rdh)"/></mask></defs>';
      s += '<g mask="url(#rdm)" opacity=".65">' + D.ridge.L.map((l, k) => { const n = l.length - 1; return `<path d="${P(l.map((e, i) => [L + i / n * (R - L), Math.max(6, y(e))]))}L${R} ${y0}L${L} ${y0}Z" fill="${cols[k]}"/>`; }).join('') + '</g>';
      s += `<path d="${P([[L, y(1850)], ...S15.map(a => [x(a.km), y(a.e)]), [R, y(1500)]])}L${R} ${y0}L${L} ${y0}Z" fill="${C.green2}" opacity=".14"/>`;
      [1500, 2000, 2500, 3000, 3500].forEach(e => { s += T(L - 8, y(e) + 4, e, { a: 'end', s: 12.5, f: C.muted }); });
      s += T(L - 8, 17, '海拔（米）', { a: 'start', s: 12.5, f: C.muted, x: ' dx="-44"' });
      s += `<path d="M${L} ${y(2000)}H${R}" stroke="${C.red}" stroke-width="1.2" stroke-dasharray="5 5" opacity=".65"/>`
        + T(R, y(2000) - 6, '海拔 2000 米分界线', { a: 'end', s: 12, w: 700, f: C.red, h: 4 });
      s += `<path d="${P(S15.map(a => [x(a.km), y(a.e)]))}" fill="none" stroke="${C.paper}" stroke-width="6" stroke-linejoin="round"/>`;
      s += `<path d="${P(S15.map(a => [x(a.km), y(a.e)]))}" fill="none" stroke="${C.green2}" stroke-width="3.2" stroke-linejoin="round"/>`;
      const lw = S15[4], hp = S15[5];
      const gradient = (y(hp.e) - y(lw.e)) / (x(hp.km) - x(lw.km));
      const nose = x(hp.km) - 5, wheels = y(hp.e) - 5 * gradient;
      s += `<g class="climb" transform="translate(${nose},${wheels}) rotate(${Math.atan(gradient) * 180 / Math.PI})">${train(0, 1, 16, 54)}</g>`;
      s += T(x(hp.km) + 8, y(hp.e) - 24, `红峰 ${hp.e} 米（全线最高）`, { s: 13.5, w: 700, f: C.red, h: 5 });
      S15.forEach(a => { s += `<circle cx="${x(a.km)}" cy="${y(a.e)}" r="${a.e >= 2000 ? 5.5 : 4.2}" fill="${a.e >= 2000 ? C.red : C.paper}" stroke="${a.e >= 2000 ? C.paper : C.green2}" stroke-width="1.8"/>`; });

      const b0 = 388, k = 3.35, yMar = b0 + 42.195 * k;
      s += `<path d="M${L} ${b0}H${R}" stroke="${C.ink}" stroke-width="1.2" opacity=".6"/>`;
      [10, 20, 30, 40, 50].forEach(v => { s += `<path d="M${L} ${b0 + v * k}H${R}" stroke="${C.line}" opacity=".75"/>` + T(L - 8, b0 + v * k + 4, v, { a: 'end', s: 12.5, f: C.muted }); });
      s += T(L - 52, b0 + 5 * k - 10, '公里', { s: 12.5, f: C.muted });
      s += `<path d="M${L} ${yMar.toFixed(1)}H${R}" stroke="${C.green2}" stroke-width="1.4" stroke-dasharray="3 4" opacity=".75"/>`;
      s += T(R, yMar - 8, '全程马拉松 42.2 公里', { a: 'end', s: 12.5, f: C.green2, w: 700, h: 5 });
      S15.forEach(a => {
        const X = x(a.km), hi = a.e >= 2000, bh = Math.max(a.rk * k, 1.5);
        s += V(X, y0 + 16, a.n, { s: 13, w: hi ? 700 : 400, f: hi ? C.red : C.ink });
        s += `<rect class="bar" style="--d:${a.km * 4}ms" x="${X - 9}" y="${b0}" width="18" height="${bh.toFixed(1)}" rx="3" fill="${hi ? C.red : C.pale}"/>`;
        const nearMar = a.rk >= 35.2 && a.rk <= 43.2;
        const lblY = nearMar ? yMar + 18 : b0 + bh + 16;
        if (nearMar) {
          s += `<line x1="${X.toFixed(1)}" y1="${(b0 + bh + 2).toFixed(1)}" x2="${X.toFixed(1)}" y2="${(lblY - 12).toFixed(1)}" stroke="${hi ? C.red : C.muted}" stroke-width="1" opacity=".5"/>`;
        }
        const txt = (hi || a.rk === 0 || a.n === '普雄') ? (a.rk ? `${a.rk}km` : '同站') : `${a.rk}`;
        s += T(X, lblY, txt, { a: 'middle', s: 11.5, w: hi || a.n === '普雄' ? 700 : 500, f: hi ? C.red : C.muted, h: 5 });
      });
      S15.forEach((a, i) => {
        const X = x(a.km), l = i ? (X + x(S15[i - 1].km)) / 2 : X - 16, rr = i < 14 ? (X + x(S15[i + 1].km)) / 2 : X + 16;
        s += hit(l, 0, rr - l, H, roadTip(a));
      });
      g.innerHTML = summaryHtml + svg(W, H, s);
      return;
    }

    const rh = 34, top = 46, H = top + rh * 15 + 14;
    const xm = W * .18, ex = e => (e - 1400) / 950 * (xm - 4), yy = k => top + rh * (k + .5);
    const bx = W * .35, k = (W - bx - 46) / 56;
    const xMar = bx + 42.195 * k;
    let s = '';
    s += `<path d="M0 ${top}L${S15.map((a, i) => ex(a.e).toFixed(1) + ' ' + yy(i)).join('L')}L0 ${top + rh * 15}Z" fill="${C.green2}" opacity=".14"/>`;
    s += `<path d="${P(S15.map((a, i) => [ex(a.e), yy(i)]))}" fill="none" stroke="${C.green2}" stroke-width="2.6"/>`;
    s += `<path d="M${ex(2000)} ${top - 8}V${H - 12}" stroke="${C.red}" stroke-dasharray="3 4" opacity=".6"/>`;
    s += T(ex(2000), top - 14, '2000m', { a: 'middle', s: 10.5, f: C.red, w: 600 }) + T(0, 14, '海拔', { s: 11.5, f: C.muted }) + T(bx, 14, '去最近动车站公路里程（公里）', { s: 11.5, f: C.muted });
    s += `<path d="M${xMar.toFixed(1)} ${top - 8}V${H - 12}" stroke="${C.green2}" stroke-width="1.4" stroke-dasharray="2 4" opacity=".68"/>`
      + T(Math.min(W - 2, xMar), top - 14, '马拉松 42.2km', { a: 'end', s: 10.5, f: C.green2, w: 700 });
    S15.forEach((a, i) => {
      const hi = a.e >= 2000, Y = yy(i), bw = Math.max(a.rk * k, 1.5);
      s += `<circle cx="${ex(a.e)}" cy="${Y}" r="3.8" fill="${hi ? C.red : C.paper}" stroke="${hi ? C.paper : C.green2}" stroke-width="1.4"/>`
        + T(bx - 6, Y + 4.5, a.n, { a: 'end', s: 12, w: hi ? 700 : 400, f: hi ? C.red : C.ink });
      s += hit(0, Y - rh / 2, W, rh, roadTip(a));
      s += `<rect class="barx" x="${bx}" y="${Y - 8}" width="${bw.toFixed(1)}" height="16" rx="3" fill="${hi ? C.red : C.pale}"/>`;
      if (a.rk >= 30) {
        s += T(bx + Math.min(bw - 8, (xMar - bx) - 8), Y + 4, `${a.rk}km`, { a: 'end', s: 11, w: 700, f: hi ? '#f7f2e7' : C.ink });
      } else {
        s += T(bx + bw + 5, Y + 4, a.rm ? `${a.rk}km` : '同站', { s: 11, w: hi ? 700 : 500, f: hi ? C.red : C.muted, h: 4 });
      }
    });
    g.innerHTML = summaryHtml + svg(W, H, s);
  };
})();
