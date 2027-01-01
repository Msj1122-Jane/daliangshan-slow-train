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
  const roadTip = a => `<b>${a.n}站</b>　估算海拔 ${Math.round(a.e)} 米<br>${a.rm ? `去选定对照动车站${a.f}站：${a.rk} 公里，默认驾车 ${dur(a.rm)}` : '老站和动车站是同一个站'}`;

  /* ---------- 图 1：上下双口径分离（上：2026版车次分类最高时速同口径；下：大凉山两类列车实测运行对照） ---------- */
  FIG.dual = (g, W, N) => {
    const TIERS = [
      { code: 'G', name: '高速动车组（含京沪首开一站直达）', speed: 350, label: '最高 350 km/h', badge: '2026.12 新图京沪最快 4 时 08 分', type: 'emu', col: '#4a453f' },
      { code: 'T', name: '高速动车组（12.28 启用 T 字头）', speed: 300, label: '最高 300 km/h', badge: '2026 版重编 · 4,271 列', type: 'emu', col: '#c48e32', hi: 'tk' },
      { code: 'K', name: '高速动车组（12.28 启用 K 字头）', speed: 225, label: '最高 200–250 km/h', badge: '2026 版重编 · 2,766 列（画面取 225）', type: 'emu', col: '#c48e32', hi: 'tk' },
      { code: 'D / C', name: '动力集中动车组 / 城际动车组', speed: 180, label: '最高 ≤200 km/h', badge: '新成昆铁路设计时速 160（画面取 180）', type: 'emu', col: '#595249' },
      { code: 'Z', name: '普速直达旅客列车', speed: 160, label: '最高 160 km/h', badge: '既有普速类别 · 开行基本不变', type: 'std', col: '#7a7165' },
      { code: 'N', name: '普速快速旅客列车', speed: 140, label: '最高 140 km/h', badge: '既有普速类别 · 开行基本不变', type: 'std', col: '#8d8477' },
      { code: 'V', name: '普速慢车 · 大凉山 V6533 所属级别', speed: 120, label: '分类 ≤120 km/h', badge: '统一按分类最高时速口径 · 实际大凉山全程均速见下栏', type: 'slow', col: '#1e4637', hi: 'v' }
    ];

    const emuSvg = col => `<svg viewBox="0 0 88 18" width="88" height="18" aria-hidden="true">
      <path d="M2 14 H76 Q85 14 87 10 Q82 4 68 4 H4 Q2 4 2 6 Z" fill="${col}"/>
      <path d="M68 6.5 L80 9.5 H66 Z" fill="#f7f2e7" opacity=".9"/>
      <rect x="8" y="6.8" width="52" height="2.4" rx="1" fill="#f7f2e7" opacity=".75"/>
      <rect x="2" y="11.5" width="76" height="1.4" fill="#c48e32" opacity=".85"/>
    </svg>`;
    const stdSvg = col => `<svg viewBox="0 0 74 18" width="74" height="18" aria-hidden="true">
      <rect x="2" y="4" width="68" height="10.5" rx="2" fill="${col}"/>
      <rect x="6" y="6.5" width="8" height="3.2" rx=".6" fill="#f7f2e7"/>
      <rect x="17" y="6.5" width="8" height="3.2" rx=".6" fill="#f7f2e7"/>
      <rect x="28" y="6.5" width="8" height="3.2" rx=".6" fill="#f7f2e7"/>
      <rect x="39" y="6.5" width="8" height="3.2" rx=".6" fill="#f7f2e7"/>
      <rect x="50" y="6.5" width="8" height="3.2" rx=".6" fill="#f7f2e7"/>
      <rect x="61" y="6.5" width="6" height="3.5" rx=".6" fill="#f7f2e7"/>
    </svg>`;
    const slowSvg = () => `<svg viewBox="0 0 78 19" width="78" height="19" aria-hidden="true">
      <rect x="2" y="3.5" width="72" height="11.5" rx="2" fill="#1e4637"/>
      <rect x="2" y="11.2" width="72" height="2.2" fill="#c48e32"/>
      <rect x="7" y="6" width="7" height="3.6" rx=".6" fill="#f7f2e7"/>
      <rect x="17" y="6" width="7" height="3.6" rx=".6" fill="#f7f2e7"/>
      <rect x="27" y="6" width="7" height="3.6" rx=".6" fill="#f7f2e7"/>
      <rect x="37" y="6" width="7" height="3.6" rx=".6" fill="#f7f2e7"/>
      <rect x="47" y="6" width="7" height="3.6" rx=".6" fill="#f7f2e7"/>
      <rect x="57" y="6" width="12" height="3.8" rx=".6" fill="#a62c22"/>
      <circle cx="14" cy="16.5" r="1.7" fill="#1f1a17"/><circle cx="62" cy="16.5" r="1.7" fill="#1f1a17"/>
    </svg>`;

    const rowsHtml = TIERS.map((t, i) => {
      const durSec = (760 / t.speed).toFixed(2);
      const delaySec = (-i * 0.45).toFixed(2);
      const icon = t.type === 'emu' ? emuSvg(t.col) : t.type === 'slow' ? slowSvg() : stdSvg(t.col);
      return `<div class="sr-row${t.hi ? ' is-' + t.hi : ''}">
        <div class="sr-head">
          <span class="sr-code" style="color:${t.hi === 'v' ? '#a62c22' : t.col}">${t.code}</span>
          <div class="sr-meta">
            <b>${t.name}</b>
            <em>${t.badge}</em>
          </div>
          <span class="sr-spd">${t.label}</span>
        </div>
        <div class="sr-lane" aria-hidden="true">
          <div class="sr-rail"></div>
          ${t.hi === 'v' ? '<div class="sr-stops"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' : ''}
          <div class="sr-runner" style="--dur:${durSec}s;--del:${delaySec}s">${icon}</div>
        </div>
      </div>`;
    }).join('');

    g.innerHTML = `<div class="sr-wrap">
      <div class="sr-news-bar">
        <div class="sr-ev">
          <span>上栏口径 · 2026 版车次分类最高时速</span>
          <b>京沪首开 4 时 08 分一站直达，T / K 划归高速动车组</b>
          <em>7 条轨道统一按“类别最高运行时速”并排呈现，避免拿高铁最高时速直接除慢车含停站均速。</em>
        </div>
        <button type="button" class="sr-toggle" aria-pressed="false">暂停动态</button>
      </div>
      <div class="sr-tracks" aria-label="2026版列车车次 7 级分类最高时速动态对比">${rowsHtml}</div>
      <div class="sr-real-cmp" aria-label="下栏口径：大凉山新旧两类列车实际运行对照">
        <div class="sr-real-hd">下栏口径 · 回到大凉山：两类列车的实际运行对照</div>
        <div class="sr-real-grid">
          <div class="sr-real-item">
            <span class="sr-real-k">新成昆动车（越西 → 西昌西）</span>
            <b>46 分钟<i>设计时速 160 km/h</i></b>
            <p>该段仅停越西、喜德西、冕宁、西昌西 4 站，穿隧道沿河谷直达。</p>
          </div>
          <div class="sr-real-item is-v">
            <span class="sr-real-k">V6533 公益慢车（普雄 → 攀枝花南）</span>
            <b>40.4 km/h<i>376 公里 · 558 分钟</i></b>
            <p>含 23 座中间站停靠 92 分钟（尼波仅停 2 分钟）；扣去停站，运行均速约 48.4 km/h。</p>
          </div>
        </div>
      </div>
    </div>`;

    const wrap = g.querySelector('.sr-wrap'), btn = g.querySelector('.sr-toggle');
    btn.addEventListener('click', () => {
      const paused = wrap.classList.toggle('is-paused');
      btn.setAttribute('aria-pressed', String(paused));
      btn.textContent = paused ? '恢复运行' : '暂停动态';
    });
  };

  /* ---------- 图 3：15 站海拔水墨山脊 × 盘山公路（无框 2.4 倍摘要 ＋ 零马拉松线劈字） ---------- */
  FIG.road = (g, W, N) => {
    const hiStops = S15.filter(a => a.e >= 2000);
    const loStops = S15.filter(a => a.e < 2000);
    const avgHi = hiStops.reduce((acc, a) => acc + a.rk, 0) / hiStops.length;
    const avgLo = loStops.reduce((acc, a) => acc + a.rk, 0) / loStops.length;
    const ratio = (avgHi / avgLo).toFixed(1);

    const summaryHtml = `<div class="f3-hero" aria-label="高海拔车站与其余车站前往选定对照动车站公路距离统计对比">
      <b class="f3-big">${ratio}<i>倍</i></b>
      <p>海拔两千米以上的 7 座深山小站平均 <strong>${avgHi.toFixed(1)} 公里</strong>，其余 8 座河谷站平均 ${avgLo.toFixed(1)} 公里（不含同站冕宁为 20.4 公里，约 2.1 倍）。悬停或轻点车站可看明细。</p>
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
    s += T(ex(2000), top - 14, '2000m', { a: 'middle', s: 10.5, f: C.red, w: 600 }) + T(0, 14, '海拔', { s: 11.5, f: C.muted }) + T(bx, 14, '去选定对照动车站公路里程（公里）', { s: 11.5, f: C.muted });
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
