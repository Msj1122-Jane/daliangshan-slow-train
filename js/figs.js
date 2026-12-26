/* 竖向版图表：FIG[名](容器, 宽, 是否窄屏)。数字全部来自 js/data.js，字号都是屏幕上的真实像素。 */
(function () {
  'use strict';
  const D = window.DATA;
  const C = { red: '#b22d22', green: '#265441', green2: '#1b4332', blue: '#4a6b82', gold: '#b9842a', earth: '#8a623c', ink: '#1e1915', muted: '#6e655c', line: '#ddd5c7', paper: '#faf7f0', pale: '#d4cab8',
        hi: '#ffffff', bar: '#b8a992', prof: '#b9842a', t1: '#537b74', t2: '#395a4f', drive: '#9a6b3d', wait: '#ded6c5', band: '#e6b451', hatch: '#efe9db', hatch2: '#d5cab6', road: '#6d4c33', relief: '#7f9f9a' };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const sm = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
  const hm = m => {
    const whole = Math.round(m);
    return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
  };
  const dur = m => m < 60 ? `${m} 分钟` : `${Math.floor(m / 60)} 小时${m % 60 ? ' ' + String(m % 60).padStart(2, '0') + ' 分' : ''}`;
  const T = (x, y, s, o = {}) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" font-size="${o.s || 13}" fill="${o.f || C.ink}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.w ? ` font-weight="${o.w}"` : ''}${o.h ? ` stroke="${o.hc || C.paper}" stroke-width="${o.h}" paint-order="stroke" stroke-linejoin="round"` : ''}${o.c ? ` class="${o.c}"` : ''}${o.x || ''}>${s}</text>`;
  // 竖排站名：一个字一行
  const V = (x, y, s, o = {}) => { const z = (o.s || 13) * 1.56; return `<g${o.c ? ` class="${o.c}"` : ''}>` + [...s].map((c, k) => T(x, y + k * z, c, { ...o, c: '', a: 'middle' })).join('') + '</g>'; };
  const img = (src, x, y, w, h, o = '') => `<image href="img/${src}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="none" ${o}/>`;
  const svg = (W, H, s) => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"${s.includes("data-tip=") ? "" : ' aria-hidden="true"'}>${s}</svg>`;
  const P = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  // 一小截绿皮车（车头朝右，右端是车鼻）：从编组图右边裁出来
  let uid = 0;
  const train = (x, y, h, w) => { const id = 'tc' + (++uid), full = h * 4278 / 204; return `<g><clipPath id="${id}"><rect x="${x - w}" y="${y - h}" width="${w}" height="${h}"/></clipPath>${img('art/train.webp', x - full, y - h, full, h, `clip-path="url(#${id})"`)}</g>`; };
  const tipAttr = t => ` tabindex="0" role="button" aria-label="${t.replace(/<[^>]+>/g, ' ').replace(/"/g, '&quot;')}" data-tip="${t.replace(/"/g, '&quot;')}"`;
  const hit = (x, y, w, h, t) => `<rect class="hit" x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" width="${(+w).toFixed(1)}" height="${(+h).toFixed(1)}" fill="#000" opacity="0"${tipAttr(t)}/>`;
  window.KIT = { D, C, clamp, lerp, sm, hm, dur, T, V, img, svg, P, train, hit };
  const FIG = window.FIG = {};
  const S15 = D.stops.slice(0, 15);
  const roadTip = a => `<b>${a.n}站</b>　海拔 ${Math.round(a.e)} 米<br>${a.rm ? `去最近的${a.f}站：${a.rk} 公里，开车 ${dur(a.rm)}` : '老站和动车站是同一个站'}`;

  /* ---------- 图 1：通栏巨幅对称双翼装备对照图 ---------- */
  FIG.dual = (g, W, N) => {
    const cx = W / 2, midW = N ? 84 : 156, gap = N ? 6 : 24;
    const wing = Math.max(70, (W - midW) / 2 - gap - (N ? 4 : 28));
    const headY = N ? 76 : 114, rowH = N ? 46 : 64;
    const rows = [
      { k: '运行速度', lv: '160 km/h', rv: '~40 km/h', lf: 10, rf: 3, tip: '新成昆线设计时速 160 公里；V6533 站站停，普雄至西昌均速约 41 公里/小时' },
      { k: '北段设站', lv: N ? '仅 4 站' : '仅落 4 站', rv: N ? '停 15 站' : '逢站停 15 站', lf: 3, rf: 10, tip: '普雄至西昌 161 公里区段：新线仅越西、喜德西、冕宁、西昌西 4 站；慢车停 15 站（含 7 座海拔 2000 米以上小站）' },
      { k: '运行耗时', lv: N ? '约46分' : '约 46 分钟', rv: N ? '3时55分' : '3 小时 55 分', lf: 2, rf: 10, tip: '动车从越西至西昌西最快 46 分钟；V6533 07:15 普雄始发、11:10 到西昌，耗时 3 小时 55 分' },
      { k: '单程票价', lv: '32 元起', rv: '12.5 元', lf: 10, rf: 4, rc: C.red, tip: '越西至西昌西二等座 32 元起（不含 35.4 公里山路接驳）；V6533 普雄至西昌硬座 12.5 元，31 年未变' },
      { k: '活畜与背篓', lv: '严禁携带', rv: N ? '14号厢免费' : '14 号专厢免费', pill: true, tip: '按铁路携带规定，动车严禁活体禽畜、大竹背篓难进过道；V6533 专设 14 号活畜专厢免费承运' }
    ];
    const footY = headY + rows.length * rowH + (N ? 26 : 36);
    const H = footY + (N ? 64 : 84);
    let s = '';
    // 顶部双翼列车侧影与标题
    const eW = N ? Math.min(112, wing + 10) : 230, eH = eW * 32 / 150;
    s += img('gm/emu1.webp', cx - midW / 2 - gap - eW, headY - eH - 36, eW, eH);
    s += T(cx - midW / 2 - gap, headY - 12, '新成昆动车', { a: 'end', s: N ? 13.5 : 20, w: 700, f: C.blue });
    if (!N) s += T(cx - midW / 2 - gap - 114, headY - 12, '穿山直走', { a: 'end', s: 13.5, f: C.muted });
    const tW = N ? Math.min(116, wing + 10) : 240, tH = N ? 24 : 44;
    s += train(cx + midW / 2 + gap + tW, headY - 34, tH, tW);
    s += T(cx + midW / 2 + gap, headY - 12, 'V6533 慢车', { a: 'start', s: N ? 13.5 : 20, w: 700, f: C.green2 });
    if (!N) s += T(cx + midW / 2 + gap + 120, headY - 12, '贴山慢行', { a: 'start', s: 13.5, f: C.muted });
    // 中央竖虚线脊
    s += `<line x1="${cx}" y1="${headY + 6}" x2="${cx}" y2="${headY + rows.length * rowH - 16}" stroke="${C.ink}" stroke-width="1.2" stroke-dasharray="3 4" opacity=".32"/>`;
    // 5 行对称分段点阵对比（大尺度象牙暖纸杂志标尺）
    const segs = 10, barMax = N ? Math.min(54, wing * .46) : Math.min(248, wing * .62);
    const stepGap = N ? 2 : 4;
    const sw = (barMax - (segs - 1) * stepGap) / segs;
    rows.forEach((r, i) => {
      const cy = headY + i * rowH + (N ? 22 : 30);
      const mh = N ? 26 : 32;
      s += `<rect x="${(cx - midW / 2).toFixed(1)}" y="${(cy - mh / 2).toFixed(1)}" width="${midW}" height="${mh}" rx="2" fill="#faf7f0" stroke="${C.line}" stroke-width="1"/>`;
      s += T(cx, cy + (N ? 4.5 : 5.5), r.k, { a: 'middle', s: N ? 11 : 14.5, w: 700, f: C.ink });
      const lx0 = cx - midW / 2 - gap, rx0 = cx + midW / 2 + gap;
      if (r.pill) {
        const pwL = N ? 72 : 148, pwR = N ? 84 : 168, ph = N ? 24 : 32;
        s += `<rect x="${(lx0 - pwL).toFixed(1)}" y="${(cy - ph / 2).toFixed(1)}" width="${pwL}" height="${ph}" rx="2" fill="none" stroke="${C.red}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
        s += T(lx0 - pwL / 2, cy + (N ? 4 : 5.5), r.lv, { a: 'middle', s: N ? 10.5 : 15, w: 700, f: C.red });
        s += `<rect x="${rx0.toFixed(1)}" y="${(cy - ph / 2).toFixed(1)}" width="${pwR}" height="${ph}" rx="2" fill="${C.green2}"/>`;
        s += T(rx0 + pwR / 2, cy + (N ? 4 : 5.5), r.rv, { a: 'middle', s: N ? 10.5 : 15, w: 700, f: '#ffffff' });
      } else {
        const bh = N ? 13 : 19;
        for (let k = 0; k < segs; k++) {
          const xk = lx0 - (k + 1) * sw - k * stepGap;
          s += `<rect x="${xk.toFixed(1)}" y="${(cy - bh / 2).toFixed(1)}" width="${sw.toFixed(1)}" height="${bh}" rx="2" fill="${k < r.lf ? C.blue : '#e5dfd3'}" opacity="${k < r.lf ? .9 : .72}"/>`;
        }
        s += T(lx0 - barMax - (N ? 5 : 14), cy + (N ? 4.5 : 6), r.lv, { a: 'end', s: N ? 10.5 : 17, w: 700, f: C.blue });
        const rcol = r.rc || C.green2;
        for (let k = 0; k < segs; k++) {
          const xk = rx0 + k * (sw + stepGap);
          s += `<rect x="${xk.toFixed(1)}" y="${(cy - bh / 2).toFixed(1)}" width="${sw.toFixed(1)}" height="${bh}" rx="2" fill="${k < r.rf ? rcol : '#e5dfd3'}" opacity="${k < r.rf ? .94 : .72}"/>`;
        }
        s += T(rx0 + barMax + (N ? 5 : 14), cy + (N ? 4.5 : 6), r.rv, { a: 'start', s: N ? 10.5 : 17, w: 700, f: rcol });
      }
      s += hit(0, cy - rowH / 2 + 4, W, rowH - 8, `<b>${r.k}对比</b><br>${r.tip}`);
    });
    // 底部 161 公里设站密度缩略轨
    const L = N ? 10 : 48, R = W - (N ? 10 : 48), x = km => L + km / 161 * (R - L);
    s += `<path d="M${L} ${footY - 12}H${R}" stroke="${C.line}" stroke-width="1"/>`;
    s += T(L, footY + 8, N ? '161km 设站密度：上新线 4 站 · 下慢车 15 站（红点≥2000m）' : '161 公里设站密度对照：上方新成昆 4 站 · 下方 V6533 慢车 15 站（朱红点为海拔 ≥2000 米深山小站）', { s: N ? 10 : 13, f: C.muted });
    const yR1 = footY + (N ? 26 : 32), yR2 = footY + (N ? 44 : 58);
    s += `<path d="M${L} ${yR1}H${R}" stroke="${C.blue}" stroke-width="${N ? 2 : 2.6}" opacity=".45"/>`;
    [26, 82, 113, 155].forEach(km => { s += `<circle cx="${x(km).toFixed(1)}" cy="${yR1}" r="${N ? 4.5 : 6}" fill="${C.hi}" stroke="${C.blue}" stroke-width="2.2"/>`; });
    s += `<path d="M${L} ${yR2}H${R}" stroke="${C.green}" stroke-width="${N ? 2.2 : 3}" opacity=".62"/>`;
    S15.forEach(a => {
      const X = x(a.km), hi = a.e >= 2000;
      s += `<circle cx="${X.toFixed(1)}" cy="${yR2}" r="${hi ? (N ? 4.8 : 6.5) : (N ? 3.5 : 4.8)}" fill="${hi ? C.red : C.hi}" stroke="${hi ? C.hi : C.green2}" stroke-width="1.8"/>`;
      s += hit(X - 10, yR2 - 12, 20, 24, `<b>${a.n}站</b>（${a.km} 公里 · 海拔 ${Math.round(a.e)} 米）<br>V6533 ${a.sa == null ? hm(a.sd) + ' 始发' : hm(a.sa) + ' 到 / ' + hm(a.sd) + ' 开'}`);
    });
    g.innerHTML = svg(W, H, s);
  };

  /* ---------- 图 4：沿线县市经济落差 ---------- */
  FIG.econ = (g, W, N) => {
    const rows = D.econ.gradient, xc = rows[rows.length - 1], ls = D.econ.liangshan, maxG = 850;
    const fmt = v => v == null ? '—' : v.toLocaleString('en-US');
    const rowTip = r => {
      const ratio = r.n === xc.n ? '全州经济核心' : `西昌 GDP 约为${r.n}的 ${(xc.gdp / r.gdp).toFixed(1)} 倍`;
      const vsLs = r.inc < ls.inc ? `低于凉山州均值（${fmt(ls.inc)} 元）` : `高于凉山州均值（${fmt(ls.inc)} 元）`;
      return `<b>${r.n}${r.n === '西昌' ? '市' : '县'}（2025 年）</b>${r.help ? ' · 国家乡村振兴重点帮扶县' : ''}<br>GDP ${r.gdp.toFixed(2)} 亿元（${ratio}）<br>农村年人均可支配收入：${fmt(r.inc)} 元（日均 ${(r.inc / 365).toFixed(1)} 元，${vsLs}）<br>第二产业占比：${r.sec.toFixed(1)}%　城镇化率：${r.urb.toFixed(2)}%`;
    };
    let s = '';
    if (!N) {
      const L = 136, colSec = W - 6, colInc = W - 98, barR = W - 216, barMax = Math.max(120, barR - L - 72);
      const top = 36, rh = 62, H = top + rh * rows.length + 34;
      s += T(0, 18, '县市', { s: 13, f: C.muted, w: 600 })
        + T(L, 18, '2025 年地区生产总值（亿元）', { s: 13, f: C.muted, w: 600 })
        + T(colInc, 18, '农村年人均收入', { a: 'end', s: 13, f: C.muted, w: 600 })
        + T(colSec, 18, '二产占比', { a: 'end', s: 13, f: C.muted, w: 600 })
        + `<path d="M0 28H${W}" stroke="${C.line}" stroke-width="1.2"/>`;
      rows.forEach((r, i) => {
        const y0 = top + i * rh, cy = y0 + rh * .5;
        const bw = Math.max(8, r.gdp / maxG * barMax);
        const col = r.help ? C.red : r.n === '西昌' ? C.green2 : C.bar;
        if (i) s += `<path d="M0 ${y0}H${W}" stroke="${C.line}" stroke-dasharray="2 3" opacity=".7"/>`;
        s += T(0, r.help ? cy - 2 : cy + 5, r.n, { s: 16, w: 700, f: r.help ? C.red : r.n === '西昌' ? C.green2 : C.ink });
        if (r.help) s += `<rect x="0" y="${cy + 6}" width="84" height="17" rx="3" fill="#a92c2218" stroke="#a92c2255"/>` + T(42, cy + 18, '重点帮扶县', { a: 'middle', s: 11, w: 600, f: C.red });
        s += `<rect x="${L}" y="${cy - 11}" width="${barMax}" height="22" rx="2" fill="#e6dcc5" opacity=".55"/>`;
        s += `<rect class="barx" x="${L}" y="${cy - 11}" width="${bw.toFixed(1)}" height="22" rx="2" fill="${col}"/>`;
        if (r.n === '西昌') s += `<rect x="${(L + bw - 5).toFixed(1)}" y="${cy - 11}" width="5" height="22" rx="1" fill="${C.gold}"/>`;
        s += T(L + bw + 8, cy + 5, `${r.gdp.toFixed(1)} 亿`, { s: 14.5, w: 700, f: r.help ? C.red : r.n === '西昌' ? C.green2 : C.ink });
        s += T(colInc, cy + 5, `${fmt(r.inc)} 元`, { a: 'end', s: 14, w: 600, f: r.inc < ls.inc ? C.red : C.ink });
        s += T(colSec, cy + 5, `${r.sec.toFixed(1)}%`, { a: 'end', s: 14, w: 600, f: r.help ? C.red : C.muted });
        s += hit(0, y0, W, rh, rowTip(r));
      });
      s += T(0, H - 10, `西昌 GDP 约为喜德的 ${(xc.gdp / rows[0].gdp).toFixed(1)} 倍、越西的 ${(xc.gdp / rows[1].gdp).toFixed(1)} 倍；红字农村收入低于凉山全州均值（${fmt(ls.inc)} 元）。`, { s: 12.5, f: C.muted });
      g.innerHTML = svg(W, H, s);
      return;
    }
    const top = 24, rh = 64, H = top + rh * rows.length + 28, barMax = Math.max(100, W - 66);
    s += T(0, 14, '2025 年 GDP（亿元）· 农村收入 · 二产占比', { s: 12, f: C.muted, w: 600 })
      + `<path d="M0 21H${W}" stroke="${C.line}"/>`;
    rows.forEach((r, i) => {
      const y0 = top + i * rh, bw = Math.max(8, r.gdp / maxG * barMax);
      const col = r.help ? C.red : r.n === '西昌' ? C.green2 : C.bar;
      if (i) s += `<path d="M0 ${y0}H${W}" stroke="${C.line}" stroke-dasharray="2 3" opacity=".7"/>`;
      s += T(0, y0 + 21, r.n, { s: 15, w: 700, f: r.help ? C.red : r.n === '西昌' ? C.green2 : C.ink });
      if (r.help) s += `<rect x="36" y="${y0 + 8}" width="64" height="16" rx="3" fill="#a92c2218" stroke="#a92c2255"/>` + T(68, y0 + 20, '重点帮扶县', { a: 'middle', s: 10.5, w: 600, f: C.red });
      const meta = `收入 ${fmt(r.inc)} · 二产 ${r.sec.toFixed(1)}%`;
      s += T(W, y0 + 20, meta, { a: 'end', s: W < 330 ? 11 : 12, f: r.inc < ls.inc ? C.red : C.muted });
      s += `<rect x="0" y="${y0 + 31}" width="${barMax}" height="18" rx="2" fill="#e6dcc5" opacity=".55"/>`;
      s += `<rect class="barx" x="0" y="${y0 + 31}" width="${bw.toFixed(1)}" height="18" rx="2" fill="${col}"/>`;
      if (r.n === '西昌') s += `<rect x="${(bw - 4).toFixed(1)}" y="${y0 + 31}" width="4" height="18" rx="1" fill="${C.gold}"/>`;
      s += T(bw + 6, y0 + 45, `${r.gdp.toFixed(1)} 亿`, { s: 13, w: 700, f: r.help ? C.red : r.n === '西昌' ? C.green2 : C.ink });
      s += hit(0, y0, W, rh, rowTip(r));
    });
    s += T(0, H - 8, `凉山全州农村收入均值 ${fmt(ls.inc)} 元；喜德、越西明显偏低`, { s: 11.5, f: C.muted });
    g.innerHTML = svg(W, H, s);
  };

  /* ---------- 车站海拔和去动车站的路 ---------- */
  FIG.road = (g, W, N) => {
    const cols = ['#c9d3cb', '#a9bdb6', '#7f9f9a', '#55807a'];
    if (!N) {
      const L = 52, R = W - 8, x = km => L + 26 + km / 161 * (R - L - 46), H = 668, yT = 24, y0 = 318, y = e => lerp(y0, yT, (e - 1300) / 2300);
      let s = '<defs><linearGradient id="rdg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><linearGradient id="rdh" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset=".05" stop-color="#fff"/><stop offset=".95" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="rdm"><rect x="' + L + '" y="0" width="' + (R - L) + '" height="' + H + '" fill="url(#rdh)"/></mask></defs>';
      s += '<g mask="url(#rdm)">' + D.ridge.L.map((l, k) => { const n = l.length - 1; return `<path d="${P(l.map((e, i) => [L + i / n * (R - L), Math.max(4, y(e))]))}L${R} ${y0}L${L} ${y0}Z" fill="${cols[k]}"/>`; }).join('') + '</g>';
      s += `<path d="${P([[L, y(1850)], ...S15.map(a => [x(a.km), y(a.e)]), [R, y(1500)]])}L${R} ${y0}L${L} ${y0}Z" fill="${C.t2}"/>`;
      [1500, 2000, 2500, 3000, 3500].forEach(e => { s += T(L - 8, y(e) + 4, e, { a: 'end', s: 13, f: C.muted }); });
      s += T(L - 8, 17, '海拔（米）', { a: 'start', s: 13, f: C.muted, x: ` dx="-42"` });
      s += `<path d="M${L} ${y(2000)}H${R}" stroke="#f6ead0" stroke-width="1.2" stroke-dasharray="5 5" opacity=".9"/>`;
      s += `<path d="${P(S15.map(a => [x(a.km), y(a.e)]))}" fill="none" stroke="#f3e2b4" stroke-width="3.4" stroke-linejoin="round"/>`;
      const lw = S15[4], hp = S15[5];
      const gradient = (y(hp.e) - y(lw.e)) / (x(hp.km) - x(lw.km));
      const nose = x(hp.km) - 5, wheels = y(hp.e) - 5 * gradient;
      s += `<g class="climb" transform="translate(${nose},${wheels}) rotate(${Math.atan(gradient) * 180 / Math.PI})">${train(0, 1, 16, 54)}</g>`;
      s += T(x(hp.km) + 6, y(hp.e) - 26, `红峰 ${hp.e} 米`, { s: 14, w: 700, h: 4 });
      S15.forEach(a => { s += `<circle cx="${x(a.km)}" cy="${y(a.e)}" r="5" fill="${a.e >= 2000 ? C.red : C.hi}" stroke="${C.hi}" stroke-width="1.6"/>`; });
      const b0 = 406, k = 3.4;
      s += `<path d="M${L} ${b0}H${R}" stroke="${C.ink}" stroke-width="1.4"/>`;
      [10, 20, 30, 40, 50].forEach(v => { s += `<path d="M${L} ${b0 + v * k}H${R}" stroke="${C.line}"/>` + T(L - 8, b0 + v * k + 4, v, { a: 'end', s: 13, f: C.muted }); });
      s += T(L - 50, b0 + 5 * k - 12, '公里', { s: 13, f: C.muted });
      s += `<path d="M${L} ${b0 + 42.195 * k}H${R}" stroke="${C.green2}" stroke-width="1.5" stroke-dasharray="2 4" opacity=".75"/>` + T(R, b0 + 42.195 * k - 7, '全程马拉松 42.2 公里', { a: 'end', s: 13, f: C.green2, w: 600, h: 5 });
      S15.forEach(a => {
        const X = x(a.km), hi = a.e >= 2000;
        s += V(X, y0 + 17, a.n, { s: 13, w: hi ? 700 : 400, f: hi ? C.red : C.ink });
        s += `<rect class="bar" style="--d:${a.km * 6}ms" x="${X - 9}" y="${b0}" width="18" height="${Math.max(a.rk * k, 1.5)}" fill="${hi ? C.red : C.bar}"/>`;
        s += T(X, b0 + a.rk * k + 17, a.rm ? a.rm : '同站', { a: 'middle', s: 14, w: 700, f: hi ? C.red : C.ink, h: 6 });
        if (a.rm) s += T(X - (a.km === 0 && W < 850 ? 7 : 0), b0 + a.rk * k + 38, '分钟', { a: 'middle', s: 13, f: C.muted, h: 6 });
      });
      S15.forEach((a, i) => { const X = x(a.km), l = i ? (X + x(S15[i - 1].km)) / 2 : X - 16, rr = i < 14 ? (X + x(S15[i + 1].km)) / 2 : X + 16; s += hit(l, 0, rr - l, H, roadTip(a)); });
      g.innerHTML = svg(W, H, s); return;
    }
    // 窄屏：往下就是往南，左边是海拔剖面，右边是去动车站的路
    const rh = 38, top = 48, H = top + rh * 15 + 16, xm = W * .24, ex = e => (e - 1400) / 950 * (xm - 6), yy = k => top + rh * (k + .5);
    const bx = W * .45, k = (W - bx - 72) / 55; let s = '';
    s += `<path d="M0 ${top}L${S15.map((a, i) => ex(a.e).toFixed(1) + ' ' + yy(i)).join('L')}L0 ${top + rh * 15}Z" fill="${C.t1}"/>`;
    s += `<path d="${P(S15.map((a, i) => [ex(a.e), yy(i)]))}" fill="none" stroke="${C.prof}" stroke-width="3"/><path d="M${ex(2000)} ${top - 8}V${H - 14}" stroke="${C.ink}" stroke-dasharray="3 4" opacity=".55"/>`;
    s += T(ex(2000), top - 14, '2000 米', { a: 'middle', s: 12, f: C.muted }) + T(0, 14, '海拔', { s: 12.5, f: C.muted }) + T(bx, 14, '去动车站的路', { s: 12.5, f: C.muted });
    s += `<path d="M${bx + 42.195 * k} ${top - 8}V${H - 14}" stroke="${C.green2}" stroke-width="1.4" stroke-dasharray="2 4" opacity=".55"/>` + T(Math.min(W - 4, bx + 42.195 * k), top - 14, '马拉松 42.2 公里', { a: 'middle', s: 11.5, f: C.green2, w: 600 });
    S15.forEach((a, i) => {
      const hi = a.e >= 2000, Y = yy(i);
      s += `<circle cx="${ex(a.e)}" cy="${Y}" r="4.4" fill="${hi ? C.red : C.hi}" stroke="${hi ? C.hi : C.green2}" stroke-width="1.4"/>` + T(bx - 7, Y + 5, a.n, { a: 'end', s: 13.5, w: hi ? 700 : 400, f: hi ? C.red : C.ink });
      s += hit(0, Y - rh / 2, W, rh, roadTip(a));
      s += `<rect class="barx" x="${bx}" y="${Y - 8}" width="${Math.max(a.rk * k, 1.5)}" height="16" fill="${hi ? C.red : C.bar}"/>`;
      const end = bx + a.rk * k + 5, label = { s: 11.5, w: 600, f: hi ? C.red : C.ink, h: 6, hc: C.paper };
      s += T(end, Y + (a.rm ? -3 : 4), a.rm ? `${a.rk} 公里` : '同站', label);
      if (a.rm) s += T(end, Y + 13, `${a.rm} 分钟`, label);
    });
    g.innerHTML = svg(W, H, s);
  };

  /* ---------- 图 6：从家门到集市 · 空间分布与当天往返时间窗 ---------- */
  FIG.market = (g, W, N) => {
    const by = n => D.stops.find(s => s.n === n);
    const items = [
      { key: '喜德', label: '喜德', short: '喜德', tier: 'small', tag: '小集', fare: '普雄出发 6 元', rule: '原拉克乡集期（周日、周三）', info: '辐射周边村寨，上午进集后可从容周转五个多小时' },
      { key: '冕山', label: '冕山', short: '冕山', tier: 'small', tag: '小集', rule: '天天集', info: '距站较近，每日逢集，方便周边乡亲就近换取日用品' },
      { key: '冕宁', label: '泸沽镇（冕宁站）', short: '泸沽镇', tier: 'hub', tag: '区域大集', fare: '普雄出发 8.5 元', rule: '天天集 · 出站步行约 10 分钟', info: '泸沽综合贸易中心，山货集散枢纽，卖出山货后顺手批回米面油' },
      { key: '月华', label: '月华', short: '月华', tier: 'small', tag: '小集', rule: '定期集（每逢周日）', info: '安宁河谷沿线场镇集市，间隔含出站、往返集市与进站时间' },
      { key: '西昌', label: '西昌', short: '西昌', tier: 'city', tag: '大城市场', fare: '普雄出发 12.5 元', rule: '全天候农贸市场 · 差价最大', info: '卖蛋、采购的时间还要扣去出站、往返市场和再次进站的时间' },
      { key: '德昌', label: '德昌', short: '德昌', tier: 'south', tag: '交会以南', rule: '县城集市', info: '两车中午在西昌南与德昌间交会，北上车已先开走，从普雄当天无法往返' },
      { key: '乐跃', label: '乐跃', short: '乐跃', tier: 'south', tag: '交会以南', rule: '双日集（逢双号）', info: '两车在西昌南与德昌之间交会，乐跃在交会点以南' },
      { key: '永郎', label: '永郎', short: '永郎', tier: 'south', tag: '交会以南', rule: '双日集（逢双号）', info: '两车在西昌南与德昌之间交会，永郎在交会点以南' }
    ].map(it => {
      const s = by(it.key);
      return { ...it, s, stay: s.nd - s.sa };
    });
    const tierCol = { small: C.earth, hub: C.green2, city: C.red, south: C.muted };
    const art = N ? 76 : 126;
    let s = '';
    // 顶部保留手绘摊位小景作温情抬头
    const A = [['m1', 900 / 675], ['m3', 900 / 522], ['m2', 900 / 511], ['m4', 897 / 662]].slice(0, N ? 3 : 4), ah = [1, .78, .8, 1];
    const tw = A.reduce((a, m, i) => a + m[1] * ah[i], 0), u = Math.min(art, (W - 24) / tw);
    let ax = (W - u * tw - (N ? 0 : 48)) / 2;
    s += `<ellipse cx="${W / 2}" cy="${art - 3}" rx="${W * .46}" ry="${N ? 4 : 8}" fill="#c9b48a" opacity=".42"/>`;
    A.forEach((m, i) => { const h = u * ah[i]; s += img(`market/${m[0]}.webp`, ax, art - h, h * m[1], h); ax += h * m[1] + (N ? 0 : 16); });

    const tipOf = it => {
      const a = it.s;
      const stayText = it.stay > 0 ? `当天往返间隔 <b>${dur(it.stay)}${it.key === '西昌' ? `（${it.stay} 分钟）` : ''}</b>` : `北上车 ${hm(a.nd)} 已先开走，从普雄当天无法往返`;
      return `<b>${it.label} · ${it.tag}${it.fare ? ' · ' + it.fare : ''}</b><br>集期：${it.rule}<br>南下 V6533 ${hm(a.sa)} 到　北上 V6534 ${hm(a.nd)} 开<br>${stayText}<br>${it.info}`;
    };

    let yCur = art + (N ? 16 : 22);
    // 上部：沿线大小集空间分布（老成昆轨线）
    if (!N) {
      const rL = 42, rR = W - 26, rY = yCur + 62;
      const routeNodes = [
        { name: '普雄', sub: '07:15 出发', tier: 'origin' },
        { name: '喜德', sub: '小集', tier: 'small', it: items[0] },
        { name: '冕山', sub: '小集·天天', tier: 'small', it: items[1] },
        { name: '泸沽镇', sub: '区域大集·步行10分', tier: 'hub', it: items[2] },
        { name: '月华', sub: '小集·定期', tier: 'small', it: items[3] },
        { name: '西昌', sub: '大城市场·132分', tier: 'city', it: items[4] },
        { name: '德昌', sub: '当天难返', tier: 'south', it: items[5] },
        { name: '乐跃', sub: '当天难返', tier: 'south', it: items[6] },
        { name: '永郎', sub: '当天难返', tier: 'south', it: items[7] }
      ];
      const pos = [0, .14, .25, .39, .51, .64, .78, .89, 1].map(t => lerp(rL, rR, t));
      const cutX = (pos[5] + pos[6]) / 2;
      s += T(0, yCur + 8, '沿线赶集空间分布（由北向南）', { s: 13.5, w: 700, f: C.green2 });
      // 分级图例
      const lg = [['小集', C.earth, 5.5], ['区域大集', C.green2, 7.5], ['大城市场', C.red, 8.5], ['交会以南（当天难返）', C.muted, 4.5]];
      let lx = W - 372;
      lg.forEach(([txt, col, rr]) => {
        s += `<circle cx="${lx}" cy="${yCur + 4}" r="${rr * .72}" fill="${col}"/>` + T(lx + 10, yCur + 8, txt, { s: 12, f: C.muted });
        lx += txt.length * 12.5 + 28;
      });
      // 铁轨主线：普雄到交会点为实线，交会点以南为灰虚线
      s += `<path d="M${pos[0]} ${rY}H${cutX}" stroke="${C.green}" stroke-width="3.2"/>`;
      s += `<path d="M${cutX} ${rY}H${pos[8]}" stroke="#b6a993" stroke-width="2.4" stroke-dasharray="5 5"/>`;
      s += `<path d="M${cutX} ${rY - 22}V${rY + 26}" stroke="${C.red}" stroke-width="1.4" stroke-dasharray="3 3"/>`;
      s += T(cutX, rY - 26, '约 12:29 交会', { a: 'middle', s: 11.5, w: 600, f: C.red });
      routeNodes.forEach((nd, i) => {
        const cx = pos[i], isOrigin = nd.tier === 'origin';
        const rad = isOrigin ? 6 : nd.tier === 'city' ? 10 : nd.tier === 'hub' ? 8.5 : nd.tier === 'small' ? 6 : 4.5;
        if (nd.tier === 'city' || nd.tier === 'hub') s += `<circle cx="${cx}" cy="${rY}" r="${rad + 3.5}" fill="none" stroke="${tierCol[nd.tier]}" stroke-width="1.4" opacity=".45"/>`;
        s += `<circle cx="${cx}" cy="${rY}" r="${rad}" fill="${isOrigin ? C.hi : tierCol[nd.tier]}" stroke="${isOrigin ? C.green : C.hi}" stroke-width="${isOrigin ? 2.4 : 1.6}"/>`;
        s += T(cx, rY + 24, nd.name, { a: 'middle', s: nd.tier === 'city' || nd.tier === 'hub' ? 14 : 13, w: nd.tier === 'south' ? 500 : 700, f: isOrigin ? C.green2 : tierCol[nd.tier] });
        s += T(cx, rY + 45, nd.sub, { a: 'middle', s: 11, f: nd.tier === 'city' ? C.red : C.muted });
        if (nd.it) s += hit(cx - 34, rY - 22, 68, 68, tipOf(nd.it));
      });
      yCur = rY + 70;
    } else {
      // 窄屏：一行简洁图例，每站行内自带集市分级轻标
      const lg = [['小集', C.earth], ['区域大集', C.green2], ['大城市场', C.red], ['交会以南', C.muted]];
      let lx = 2;
      lg.forEach(([txt, col]) => {
        s += `<circle cx="${lx + 4}" cy="${yCur + 2}" r="4" fill="${col}"/>` + T(lx + 12, yCur + 6, txt, { s: 11.5, f: C.muted });
        lx += txt.length * 12 + 24;
      });
      yCur += 22;
    }

    // 下部：水平当天往返时间窗条（07:00 → 18:00）
    const L = N ? 4 : 156, R = W - (N ? 6 : 16), xT = m => lerp(L, R, (m - 420) / 660);
    s += `<path d="M0 ${yCur - 8}H${W}" stroke="${C.line}"/>`;
    if (!N) {
      s += T(0, yCur + 10, '从普雄出发 · 当天往返时间窗', { s: 13.5, w: 700, f: C.green2 });
      s += `<circle cx="${L + 56}" cy="${yCur + 6}" r="4.5" fill="${C.green}"/>` + T(L + 65, yCur + 10, 'V6533 南下到站', { s: 12, f: C.muted })
        + `<rect x="${L + 175}" y="${yCur}" width="20" height="11" rx="2" fill="${C.band}"/>` + T(L + 201, yCur + 10, '可赶集停留时长', { s: 12, f: C.muted })
        + `<circle cx="${L + 311}" cy="${yCur + 6}" r="4.5" fill="${C.red}"/>` + T(L + 320, yCur + 10, 'V6534 北上发车回家', { s: 12, f: C.muted });
      yCur += 48;
    } else {
      s += `<circle cx="5" cy="${yCur + 8}" r="4" fill="${C.green}"/>` + T(13, yCur + 12, '南下到站', { s: 11, f: C.muted })
        + `<rect x="68" y="${yCur + 3}" width="16" height="9" rx="2" fill="${C.band}"/>` + T(88, yCur + 12, '可停留时长', { s: 11, f: C.muted })
        + `<circle cx="156" cy="${yCur + 8}" r="4" fill="${C.red}"/>` + T(164, yCur + 12, '北上返程', { s: 11, f: C.muted });
      yCur += 44;
    }

    const rh = N ? 54 : 42, gapSouth = N ? 24 : 26;
    const gridTop = yCur, gridBot = gridTop + rh * items.length + gapSouth;
    // 时间刻度线 07:00 → 18:00
    for (let h = 7; h <= 18; h++) {
      if ((N || W < 790) && ![7, 9, 11, 13, 15, 18].includes(h)) continue;
      const gx = xT(h * 60);
      s += `<path d="M${gx.toFixed(1)} ${gridTop}V${gridBot}" stroke="${C.line}" opacity=".75"/>`;
      s += T(gx, gridTop - 7, `${String(h).padStart(2, '0')}:00`, { a: h === 7 ? 'start' : h === 18 ? 'end' : 'middle', s: N ? 11 : 12, f: C.muted });
    }
    // 12:29 交会竖虚线
    const meetX = xT(749);
    s += `<path d="M${meetX.toFixed(1)} ${gridTop}V${gridBot}" stroke="${C.red}" stroke-width="1.2" stroke-dasharray="3 4" opacity=".65"/>`;

    items.forEach((it, idx) => {
      const isSouth = it.stay <= 0;
      const rowY = gridTop + idx * rh + (idx >= 5 ? gapSouth : 0);
      if (idx === 5) {
        const divY = rowY - gapSouth / 2;
        s += `<path d="M0 ${divY}H${W}" stroke="${C.red}" stroke-dasharray="4 4" opacity=".55"/>`;
        s += T(N ? 4 : L, divY - 4, N ? '约 12:29 交会，以下三站从普雄当天无法往返' : '交会点（约 12:29）以南，回程车已先开走，从普雄当天无法往返', { s: N ? 11 : 12, w: 600, f: C.red, h: 4 });
      }
      const barY = N ? rowY + 34 : rowY + rh * .5;
      // 左侧站名（桌面）或行首站名（手机）
      if (!N) {
        s += T(L - 14, barY - 4, it.label, { a: 'end', s: it.tier === 'city' || it.tier === 'hub' ? 14.5 : 13.5, w: isSouth ? 500 : 700, f: tierCol[it.tier] });
        s += T(L - 14, barY + 16, it.tag, { a: 'end', s: 11, f: C.muted });
      } else {
        s += T(4, rowY + 16, it.short, { s: 13.5, w: isSouth ? 500 : 700, f: tierCol[it.tier] });
        s += T(4 + it.short.length * 14 + 6, rowY + 16, it.tag, { s: 11, f: C.muted });
      }
      if (!isSouth) {
        const x1 = xT(it.s.sa), x2 = xT(it.s.nd), bw = x2 - x1;
        const bh = N ? 16 : 22, isXC = it.key === '西昌';
        const durTxt = dur(it.stay) + (isXC ? `（${it.stay} 分钟）` : '');
        s += `<rect class="barx" x="${x1.toFixed(1)}" y="${(barY - bh / 2).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh}" rx="3" fill="${isXC ? '#eab555' : C.band}" stroke="${isXC ? C.red : C.gold}" stroke-width="${isXC ? 1.8 : 1}"/>`;
        s += `<circle cx="${x1.toFixed(1)}" cy="${barY}" r="${N ? 4.2 : 5}" fill="${C.green}" stroke="${C.hi}" stroke-width="1.5"/>`;
        s += `<circle cx="${x2.toFixed(1)}" cy="${barY}" r="${N ? 4.2 : 5}" fill="${C.red}" stroke="${C.hi}" stroke-width="1.5"/>`;
        if (!N) {
          s += T(x1 - 8, barY + 4, hm(it.s.sa), { a: 'end', s: 11.5, f: C.green2, h: 3 });
          s += T(x2 + 8, barY + 4, hm(it.s.nd), { s: 11.5, f: C.red, h: 3 });
          if (bw > (isXC ? 155 : 95)) s += T((x1 + x2) / 2, barY + 4.5, durTxt, { a: 'middle', s: isXC ? 12.5 : 12.5, w: 700, f: isXC ? C.red : C.ink });
          else s += T(x2 + 46, barY + 4.5, durTxt, { s: 12.5, w: 700, f: isXC ? C.red : C.ink, h: 4 });
        } else {
          s += T(W - 4, rowY + 16, `${hm(it.s.sa)}–${hm(it.s.nd)} · ${durTxt}`, { a: 'end', s: W < 330 && isXC ? 10.5 : 11.5, w: 700, h: 3, f: isXC ? C.red : C.green2 });
        }
      } else {
        const xBack = xT(it.s.nd), xArr = xT(it.s.sa);
        s += `<path d="M${xArr.toFixed(1)} ${barY}H${(xBack + 6).toFixed(1)}" stroke="#9e9282" stroke-width="1.6" stroke-dasharray="3 3"/>`;
        s += `<path d="M${(xBack + 10).toFixed(1)} ${barY - 4}L${(xBack + 4).toFixed(1)} ${barY}L${(xBack + 10).toFixed(1)} ${barY + 4}" fill="none" stroke="#9e9282" stroke-width="1.5"/>`;
        s += `<circle cx="${xBack.toFixed(1)}" cy="${barY}" r="${N ? 3.8 : 4.5}" fill="#b7867f" stroke="${C.hi}" stroke-width="1.2"/>`;
        s += `<circle cx="${xArr.toFixed(1)}" cy="${barY}" r="${N ? 3.8 : 4.5}" fill="#8da196" stroke="${C.hi}" stroke-width="1.2"/>`;
        const msg = `北上 ${hm(it.s.nd)} 已先开走`;
        if (!N) s += T(xArr + 10, barY + 4, `${msg}（南下 ${hm(it.s.sa)} 才到）`, { s: 11.5, f: C.muted, h: 3 });
        else s += T(W - 4, rowY + 16, `${msg} · 南下 ${hm(it.s.sa)} 到`, { a: 'end', s: 11, f: C.muted, h: 3 });
      }
      s += hit(0, rowY, W, rh, tipOf(it));
    });
    g.innerHTML = svg(W, gridBot + 10, s);
  };

  /* ---------- 图 7：12.5 元像铁轨一样没动，越西农民收入十年翻番 ---------- */
  FIG.fare = (g, W, N) => {
    const steps = D.econ.income_steps, price = D.fares.slow.普雄, lsDaily = D.econ.liangshan.daily, xdDaily = D.econ.county_daily['喜德'];
    const gdp = D.econ.yuexi_gdp, g0 = gdp[0], g1 = gdp[gdp.length - 1];
    const gPct = ((g1[1] - g0[1]) / g0[1] * 100).toFixed(1);
    const L = N ? 39 : 58, R = W - (N ? 10 : 30), top = N ? 88 : 72, H = N ? 402 : 450, y0 = H - 62;
    const y = v => lerp(y0, top, v / 60), yf = y(price), yLs = y(lsDaily);
    const cols = [0, 1, 2].map(i => lerp(L + (N ? 46 : 112), R - (N ? 46 : 112), i / 2));
    const bw = N ? Math.min(68, (R - L) * .25) : Math.min(128, (R - L) * .21);
    let s = `<defs>
      <pattern id="fht" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="8" height="8" fill="#f2d5cd"/><path d="M0 0V8" stroke="${C.red}" stroke-width="2" opacity=".45"/>
      </pattern>
      <linearGradient id="fgr" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2f5a45"/><stop offset="1" stop-color="#699482"/>
      </linearGradient>
    </defs>`;
    // 顶部图例＋越西 GDP 附注
    if (!N) {
      s += `<rect x="${L}" y="12" width="14" height="12" rx="2" fill="url(#fht)" stroke="${C.red}"/>` + T(L + 20, 23, `${price} 元慢车票占比`, { s: 12.5, f: C.red, w: 600 })
        + `<rect x="${L + 150}" y="12" width="14" height="12" rx="2" fill="url(#fgr)"/>` + T(L + 170, 23, '留给日子的余量（元/天）', { s: 12.5, f: C.green2, w: 600 });
      s += `<rect x="${R - 306}" y="4" width="306" height="28" rx="4" fill="#fffaf0" stroke="${C.gold}" stroke-width="1"/>`
        + T(R - 153, 22, `${g0[0]}→${g1[0]} 越西 GDP：${g0[1].toFixed(1)} 亿 → ${g1[1].toFixed(1)} 亿（+${gPct}%）`, { a: 'middle', s: 12, w: 600, f: C.earth });
    } else {
      s += `<rect x="0" y="4" width="${W}" height="24" rx="4" fill="#fffaf0" stroke="${C.gold}" stroke-width="1"/>`
        + T(W / 2, 20, `${g0[0]}→${g1[0]} 越西 GDP ${g0[1].toFixed(1)}→${g1[1].toFixed(1)} 亿（+${gPct}%）`, { a: 'middle', s: 11.5, w: 600, f: C.earth });
      s += `<rect x="${L}" y="38" width="12" height="10" rx="2" fill="url(#fht)" stroke="${C.red}"/>` + T(L + 17, 47, `${price} 元车票占比`, { s: 11.5, f: C.red, w: 600 })
        + `<rect x="${L + 118}" y="38" width="12" height="10" rx="2" fill="url(#fgr)"/>` + T(L + 135, 47, '留给日子的余量', { s: 11.5, f: C.green2, w: 600 });
    }
    // 纵轴刻度（元/天）与 2025 凉山全州日均收入对照线
    [0, 15, 30, 45, 60].forEach(v => {
      s += `<path d="M${L} ${y(v).toFixed(1)}H${R}" stroke="${C.line}"/>` + T(L - 8, y(v) + 4, v, { a: 'end', s: 12, f: C.muted });
    });
    s += T(L - 8, top - 16, '元/天', { a: 'end', s: 11.5, f: C.muted });
    s += `<path d="M${L} ${yLs.toFixed(1)}H${R}" stroke="${C.gold}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
    s += T(R, yLs - 6, N ? `2025 凉山全州均线 ${lsDaily} 元` : `2025 凉山全州农村日均 ${lsDaily} 元（同属高海拔帮扶县的喜德为 ${xdDaily} 元）`, { a: 'end', s: N ? 10.5 : 12, w: 600, f: C.earth, h: 4 });

    // 三个阶梯柱：下方 12.5 元车票占比（朱红斜线），上方留给日子的余量（温暖墨绿）
    steps.forEach((st, i) => {
      const cx = cols[i], x0 = cx - bw / 2, yt = y(st.daily), rem = st.daily - price;
      const ticketH = y0 - yf, remH = yf - yt;
      s += `<rect x="${x0.toFixed(1)}" y="${yt.toFixed(1)}" width="${bw.toFixed(1)}" height="${remH.toFixed(1)}" rx="3" fill="url(#fgr)"/>`;
      s += `<rect x="${x0.toFixed(1)}" y="${yf.toFixed(1)}" width="${bw.toFixed(1)}" height="${ticketH.toFixed(1)}" fill="url(#fht)" stroke="${C.red}" stroke-width="1.2"/>`;
      // 柱顶日均收入
      s += T(cx, yt - 10, `${st.daily.toFixed(1)} 元/天`, { a: 'middle', s: N ? 14 : 17, w: 700, f: C.green2, h: 4 });
      // 绿段内标余量（空间足够时）
      if (remH > 34) s += T(cx, yt + remH / 2 + 4, `余 ${rem.toFixed(1)} 元`, { a: 'middle', s: N ? 11 : 12.5, w: 600, f: '#f7f1e3' });
      // 红段内标车票占比
      s += T(cx, yf + ticketH / 2 + 5, `占 ${st.share.toFixed(1)}%`, { a: 'middle', s: N ? 12 : 14, w: 700, f: C.red, h: 4 });
      // 底部年份与阶段标签
      s += T(cx, y0 + 22, `${st.yr} 年`, { a: 'middle', s: N ? 14 : 16, w: 700, f: C.ink });
      s += T(cx, y0 + 45, st.tag, { a: 'middle', s: N ? 11.5 : 13, f: C.muted });
      const baseAnnual = steps[0].annual;
      const growth = i === 0 ? '十年对照起点' : `较 2016 年增长 ${((st.annual / baseAnnual - 1) * 100).toFixed(1)}%`;
      const padding = Math.min(12, (cols[1] - cols[0] - bw) / 2);
      s += hit(x0 - padding, top - 16, bw + padding * 2, y0 - top + 64,
        `<b>${st.yr} 年 · ${st.tag}</b><br>越西农村年人均可支配收入：${st.annual.toLocaleString('en-US')} 元<br>折合日均：${st.daily.toFixed(1)} 元/天（${growth}）<br>${price} 元慢车票占一日收入的 <b>${st.share.toFixed(1)}%</b>，余下 ${rem.toFixed(1)} 元`);
    });

    // 贯穿三柱的 12.5 元朱红铁轨线＋小绿皮车剪影
    for (let q = L - 2; q < R + 2; q += N ? 8 : 11) s += `<rect x="${q}" y="${(yf + 1).toFixed(1)}" width="${N ? 3 : 5}" height="4.5" fill="${C.road}"/>`;
    s += `<path d="M${L - 4} ${yf.toFixed(1)}H${R + 4}" stroke="${C.red}" stroke-width="2.8"/>`;
    const midGap = (cols[0] + cols[1]) / 2;
    s += train(midGap + (N ? 18 : 42), yf, N ? 14 : 21, N ? 38 : 84);
    s += T(R, yf - 8, N ? `${price} 元车票未涨` : `${price} 元慢车票 · 普雄至西昌`, { a: 'end', s: N ? 11 : 12.5, w: 700, f: C.red, h: 4 });

    g.innerHTML = svg(W, H, s);
  };

  /* ---------- 一张票当尺子 ---------- */
  FIG.ticket = (g, W, N) => {
    const price = D.fares.slow.普雄, via = D.fares.van_px_yx + D.fares.fast.越西;
    const inc = D.inc[2025] / 365, R = [['坐慢车', '普雄到西昌', price, price + ' 元', C.ink], ['跨年粗估补贴', '2018 补贴 / 2021 客流粗估', 39, '34—39 元', C.red], ['面包车＋动车', '同样从普雄到西昌', via, '约 ' + via + ' 元', C.ink], ['越西农民的收入', '一人一天，2025 年', inc, inc.toFixed(1) + ' 元', C.green2]];
    const L = N ? 0 : 190, tw = N ? (W - 76) / 4.2 : (W - L - 110) / 4.3, th = tw * .63, rh = N ? th + 52 : th + 26, H = rh * 4; let s = '';
    R.forEach((r, k) => {
      const n = r[2] / price, Y = k * rh + (N ? 38 : 12), id = 'tk' + k;
      if (N) s += T(0, Y - 10, `${r[0]}<tspan font-size="12" font-weight="400" fill="${C.muted}" dx="8">${r[1]}</tspan>`, { s: 15, w: 700, f: r[4] });
      else s += T(L - 20, Y + th / 2 - 2, r[0], { a: 'end', s: 17, w: 700, f: r[4] }) + T(L - 20, Y + th / 2 + 18, r[1], { a: 'end', s: 13.5, f: C.muted });
      if (k === 1) {
        const lo = L + 34 / price * tw, hi = L + n * tw, mid = Y + th / 2;
        s += `<path d="M${L} ${mid}H${lo}" stroke="${C.line}" stroke-dasharray="4 4"/>
          <path class="subsidy-range" d="M${lo} ${mid}H${hi}M${lo} ${mid - 9}v18M${hi} ${mid - 9}v18" stroke="${C.red}" stroke-width="3"/>`;
      } else {
        s += `<clipPath id="${id}"><rect x="${L}" y="${Y - 4}" width="${n * tw}" height="${th + 8}"/></clipPath>`;
        // 只取票纸的实际印刷区，最后一张由整行裁切，不画未达到的部分。
        s += `<g clip-path="url(#${id})">`;
        for (let i = 0; i < Math.ceil(n); i++) {
          const left = L + i * tw, width = tw - (i + 1 < n ? 3 : 0);
          s += `<g class="tk" style="--d:${k * 160 + i * 110}ms">
            <svg x="${left}" y="${Y}" width="${width}" height="${th}" viewBox="29 101 505 317" preserveAspectRatio="none" overflow="hidden">
              <rect x="30" y="103" width="502" height="312" rx="6" fill="#fae8c1"/>${img('gm/ticket.webp', 0, 0, 600, 436)}
            </svg>${n - i >= .8 ? T(left + width / 2, Y + th / 2 + (N ? 4 : 6), N ? price : price + ' 元', { a: 'middle', s: N ? 12 : 18, w: 600, f: '#8a3a2c' }) : ''}</g>`;
        }
        s += '</g>';
      }
      s += T(L + n * tw + 10, Y + th / 2 + 6, r[3], { s: N ? 15 : 19, w: 700, f: r[4], h: 5, c: 'ticket-amount' });
      const count = k === 1 ? `${(34 / price).toFixed(2)}—${(39 / price).toFixed(2)}` : n.toFixed(2);
      const extra = ['', '<br>按 2018 年报道的年补贴 1000 多万元与 2021 年平日客流 700—800 人粗估，仅作量级参考。',
        `<br>面包车 ${D.fares.van_px_yx} 元＋动车 ${D.fares.fast.越西} 元起`, `<br>${D.inc[2025]} 元 ÷ 365 天`][k];
      s += hit(0, k * rh, W, rh, `<b>${r[0]} · ${k === 3 ? inc.toFixed(2) + ' 元' : r[3]}</b><br>约合 ${count} 张慢车票${extra}`);
    });
    g.innerHTML = svg(W, H, s);
  };

  /* ---------- 西昌到攀枝花的一天 ---------- */
  FIG.day = (g, W, N) => {
    const m = t => +t.slice(0, 2) * 60 + +t.slice(3), L = N ? 2 : 10, R = W - (N ? 2 : 10), x = t => lerp(L, R, (t - 420) / 930), rh = N ? 22 : 25, top = N ? 84 : 65, H = top + rh * D.runs.length + 12;
    let s = T(2, 17, `动车：西昌西 → 攀枝花南（${D.runs.length - 1} 趟）`, { s: 14, f: C.blue, w: 700 })
      + T(N ? 2 : 284, N ? 39 : 17, '慢车：西昌 → 攀枝花南（1 趟）', { s: 14, f: C.green2, w: 700 });
    for (let h = 7; h <= 22; h++) if (!N || h % 3 === 1) s += `<path d="M${x(h * 60)} ${top - 8}V${H}" stroke="${C.line}"/>` + T(x(h * 60), top - 15, h + (h === 7 || N ? ' 时' : ''), { a: h === 7 ? 'start' : h === 22 ? 'end' : 'middle', s: 13, f: C.muted });
    D.runs.forEach((r, k) => {
      const a = x(m(r[1])), b = x(m(r[2])), Y = top + rh * (k + .5), v = r[0][0] === 'V';
      if (v) {
        s += `<path d="M${a} ${Y + 8}H${b}" stroke="${C.road}" stroke-width="3" stroke-dasharray="3 4"/><g class="run" style="--d:${k * 60}ms">${train(b, Y + 7, N ? 15 : 19, Math.min(b - a, N ? 120 : 262))}<path d="M${a} ${Y + 7}H${b}" stroke="${C.green}" stroke-width="3"/></g>`;
        s += T(b + 8, Y + 5, N ? `慢车 ${dur(m(r[2]) - m(r[1]))}` : `慢车 ${r[0]}，${dur(m(r[2]) - m(r[1]))}，${r[3]} 元`, { s: W < 314 ? 12 : N ? 13 : 15, w: 700, f: C.green2, h: 4 });
      } else {
        const ew = N ? Math.min(34, b - a) : 50, eh = ew * 150 / 700;
        s += `<g class="run" style="--d:${k * 60}ms"><path d="M${a} ${Y + 5}H${N ? b : b - ew * .6}" stroke="${C.blue}" stroke-width="${N ? 5 : 6}"/>${img('gm/emu1.webp', b - ew, Y + 8 - eh, ew, eh)}</g>`;
        if (N && (k === 0 || k === D.runs.length - 1)) {
          s += T(k ? a - 7 : b + 7, Y + 5, `${k ? '末班' : '首班'} ${r[0]}`, { a: k ? 'end' : 'start', s: 12, f: C.blue, w: 600 });
        }
        if (!N) s += b > W * .9 ? T(a - 8, Y + 5, r[0], { s: 13, a: 'end', f: C.muted }) : T(b + 8, Y + 5, `${r[0]}`, { s: 13, f: C.muted });
      }
    });
    D.runs.forEach((r, k) => { const v = r[0][0] === 'V'; s += hit(0, top + rh * k, W, rh, `<b>${r[0]}　${v ? '慢车' : '动车'}</b><br>${v ? '西昌' : '西昌西'} ${r[1]} 开，攀枝花南 ${r[2]} 到<br>路上 ${dur(m(r[2]) - m(r[1]))}，${v ? '硬座' : '二等座'} ${r[3]} 元`); });
    const minutes = D.runs.map(r => m(r[2]) - m(r[1]));
    const f = minutes.indexOf(Math.min(...minutes)), F = D.runs[f];
    const before = N && x(m(F[2])) + 128 > W;
    s += T(before ? x(m(F[1])) - 6 : x(m(F[2])) + (N ? 6 : 50), top + rh * (f + .5) + 5, (N ? `${F[0]} 最快 ` : '最快，') + dur(minutes[f]), { a: before ? 'end' : 'start', s: N ? 12 : 13, w: 600, f: C.blue, h: 4 });
    g.innerHTML = svg(W, H, s);
  };

  /* ---------- 图 10：四县市 105 个乡镇全景 ＋ 真实站址所属乡镇（一个小人 1000 人） ---------- */
  FIG.pop = (g, W, N) => {
    const ov = D.pop_overview;
    const grp = { hi: '高海拔站址', mid: '河谷节点', seat: '县城中心' };
    const sub = { hi: N ? '6 座高海拔站实际所属乡镇' : '海拔 2000 米以上 6 座慢车站实际所属乡镇', mid: '普雄、冕山、冕宁站所在大镇', seat: '越西、喜德两县县城' };
    const L = N ? 0 : 184, R = W - (N ? 0 : 156), u = N ? (W - 2) / 24 : 13.8, per = Math.floor((R - L) / u), uh = N ? 26 : 42;
    let s = '', Y = 4, last = '';
    // 上部全景条：四县市 105 个乡镇街道的整体迁徙格局（北三县 53/80 收缩 vs 西昌 21/25 增长）
    const n3 = ov.north3, xc = ov.xichang;
    const n3Pct = Math.round(n3.dec / n3.total * 100), xcPct = Math.round(xc.inc / xc.total * 100);
    if (!N) {
      const cardH = 66, half = (W - 18) / 2;
      s += `<rect x="0" y="${Y}" width="${half}" height="${cardH}" rx="4" fill="#fffaf0" stroke="${C.line}"/>`;
      s += T(14, Y + 21, `全景 · 北段三县（越西·喜德·冕宁）全部 ${n3.total} 个乡镇`, { s: 12.5, w: 700, f: C.ink });
      const bw1 = half - 28, dw1 = bw1 * (n3.dec / n3.total);
      s += `<rect x="14" y="${Y + 30}" width="${bw1}" height="12" rx="2" fill="#d9e5de"/><rect x="14" y="${Y + 30}" width="${dw1.toFixed(1)}" height="12" rx="2" fill="${C.ink}" opacity=".78"/>`;
      s += T(14, Y + 57, `${n3.dec} 个乡镇常住人口减少（占 ${n3Pct}%）`, { s: 12, w: 700, f: C.ink })
        + T(half - 14, Y + 57, `${n3.inc} 个增长`, { a: 'end', s: 12, f: C.green2 });
      const x2 = half + 18;
      s += `<rect x="${x2}" y="${Y}" width="${half}" height="${cardH}" rx="4" fill="#fffaf0" stroke="${C.line}"/>`;
      s += T(x2 + 14, Y + 21, `对照 · 终点西昌市全部 ${xc.total} 个乡镇街道`, { s: 12.5, w: 700, f: C.red });
      const iw2 = bw1 * (xc.inc / xc.total);
      s += `<rect x="${x2 + 14}" y="${Y + 30}" width="${bw1}" height="12" rx="2" fill="#e6dcc8"/><rect x="${x2 + 14}" y="${Y + 30}" width="${iw2.toFixed(1)}" height="12" rx="2" fill="${C.red}"/>`;
      s += T(x2 + 14, Y + 57, `${xc.inc} 个乡镇街道增长（占 ${xcPct}%，全市 +${xc.pct}%）`, { s: 12, w: 700, f: C.red })
        + T(W - 14, Y + 57, `${xc.dec} 个减少`, { a: 'end', s: 12, f: C.muted });
      Y += cardH + 14;
    } else {
      const cardH = 88;
      s += `<rect x="0" y="${Y}" width="${W}" height="${cardH}" rx="4" fill="#fffaf0" stroke="${C.line}"/>`;
      const bw = W - 20;
      s += T(10, Y + 18, `北段三县 ${n3.total} 乡镇：${n3.dec} 个减少（${n3Pct}%）`, { s: 12, w: 700, f: C.ink });
      s += `<rect x="10" y="${Y + 24}" width="${bw}" height="9" rx="2" fill="#d9e5de"/><rect x="10" y="${Y + 24}" width="${(bw * n3.dec / n3.total).toFixed(1)}" height="9" rx="2" fill="${C.ink}" opacity=".78"/>`;
      s += T(10, Y + 54, W < 330 ? `西昌 ${xc.total} 乡街：${xc.inc} 个增（${xcPct}%，+${xc.pct}%）` : `终点西昌 ${xc.total} 乡街：${xc.inc} 个增长（${xcPct}%，全市 +${xc.pct}%）`, { s: 11.5, w: 700, f: C.red });
      s += `<rect x="10" y="${Y + 60}" width="${bw}" height="9" rx="2" fill="#e6dcc8"/><rect x="10" y="${Y + 60}" width="${(bw * xc.inc / xc.total).toFixed(1)}" height="9" rx="2" fill="${C.red}"/>`;
      Y += cardH + 10;
    }
    const man = (x, y, k, src, cl) => { const h = N ? 21 : 23, w = h * .585; return `<g class="${cl}">${img(`gm/${src}.webp`, x + (u - w) / 2 - 1, y, w, h)}</g>`; };
    D.pop.forEach(p => {
      if (p[3] !== last) { last = p[3]; Y += 22; s += T(0, Y, grp[last], { s: N ? 15.5 : 17, w: 700, f: last === 'seat' ? C.red : C.green2 }) + T(N ? 82 : 94, Y, sub[last], { s: N ? 11.5 : 13, f: C.muted }); Y += 12; }
      const start = Y, tag = p[4] || '';
      const a = p[1] / 1000, b = p[2] / 1000, n = Math.max(Math.round(a), Math.round(b)), keep = Math.min(Math.round(a), Math.round(b)), up = b > a, pc = Math.round((b / a - 1) * 100), rows = Math.ceil(n / per);
      const exact = `${p[1].toLocaleString('en-US')} → ${p[2].toLocaleString('en-US')} 人`;
      if (N) {
        Y += 16;
        s += T(0, Y, p[0], { s: 14, w: 700 }) + T(W, Y, exact, { a: 'end', s: 12.5, f: C.muted }) + T(p[0].length * 14 + 8, Y, (up ? '＋' : '－') + Math.abs(pc) + '%', { s: 13.5, w: 700, f: up ? C.red : C.ink });
        if (tag) { Y += 19; s += T(0, Y, tag, { s: 11, f: C.muted }); }
        Y += 7;
      }
      for (let i = 0; i < n; i++) {
        const X = L + (i % per) * u, y = Y + Math.floor(i / per) * uh + (N ? 0 : 8);
        s += i < keep ? man(X, y, i, 'i-stay', 'pm') : up ? man(X, y, i, 'i-out', 'pm up') : man(X, y, i, 'i-gone', 'pm gone');
      }
      if (!N) {
        const yc = Y + uh / 2;
        s += T(L - 14, yc - 2, p[0], { a: 'end', s: 15, w: 700 });
        if (tag) s += T(L - 14, yc + 15, tag, { a: 'end', s: 11.5, f: C.muted });
        const ex = L + Math.min(n, per) * u + 12;
        s += T(ex, yc - 6, (up ? '＋' : '－') + Math.abs(pc) + '%', { s: 17, w: 700, f: up ? C.red : C.ink }) + T(ex, yc + 16, exact, { s: 13, f: C.muted });
      }
      Y += rows * uh + (N ? 4 : 8);
      const diff = p[2] - p[1];
      s += hit(0, start, W, Y - start, `<b>${p[0]}${tag ? '（' + tag + '）' : ''}</b><br>2010 年 ${p[1].toLocaleString('en-US')} 人，2020 年 ${p[2].toLocaleString('en-US')} 人<br>${up ? '增加' : '减少'} ${Math.abs(diff).toLocaleString('en-US')} 人（${up ? '+' : ''}${(diff / p[1] * 100).toFixed(1)}%）`);
    });
    g.innerHTML = svg(W, Y + 6, s);
  };
})();
