/* 竖向版滚动舞台：STAGE[名](容器, 宽, 高, 是否窄屏) → update(p)
   p 从 0 到步数 n，整数部分是第几步；画面跟着滚动走，往回滚就倒回去。 */
(function () {
  'use strict';
  const { D, C, clamp, lerp, sm, hm, dur, T, V, img, svg, P, train, hit } = window.KIT;
  const ST = window.STAGE = {};
  const S = D.stops, S15 = S.slice(0, 15), by = n => S.find(s => s.n === n);
  const seg = (p, a, b) => sm((p - a) / (b - a));

  /* ---------- 同一个早上：动车和慢车 ---------- */
  ST.hour = (g, W, H, N) => {
    const cw = Math.min(W, 1240), ox = (W - cw) / 2, L = ox + (N ? 66 : 190), R = ox + cw - (N ? 22 : 60), x = km => L + km / 161 * (R - L);
    const yS = H - (N ? 96 : 109), yE = yS - clamp(H * .2, 54, 120), eh = N ? 25 : 46, ew = eh * 700 / 150, sh = N ? 18 : 34, sw = N ? 78 : 250;
    const km = t => { let k = 0; for (let i = 0; i < 15; i++) { const a = S15[i], b = S15[i + 1], d = a.sd; if (t <= d || !b) return a.km; if (t < b.sa) return lerp(a.km, b.km, (t - d) / (b.sa - d)); k = b.km; } return k; };
    // 上面一条：新成昆的高架桥（插画平铺，桥面落在动车车轮处，桥墩落到地面）；下面一条：老成昆的路基
    const vk = (yS + 2 - (yE + 3)) / 300, vt = yE + 3 - 172 * vk;
    let s = `<defs><pattern id="vdp" patternUnits="userSpaceOnUse" x="${L - 261 * vk}" y="${vt}" width="${1278 * vk}" height="${473 * vk}"><image href="img/gm/viaduct.webp" width="${1800 * vk}" height="${473 * vk}"/></pattern></defs><rect x="0" y="${vt}" width="${W}" height="${473 * vk}" fill="url(#vdp)"/>`;
    s += `<path d="M0 ${yS + 4}H${W}V${yS + 13}H0Z" fill="#8a6b4a"/>`; for (let q = 0; q < W; q += N ? 9 : 14) s += `<rect x="${q}" y="${yS + 2}" width="${N ? 4 : 6}" height="4" fill="#55402d"/>`;
    s += `<path d="M0 ${yS + 1.5}H${W}" stroke="#4a4038" stroke-width="2"/>`;
    s += `<path id="hE" d="M${L} ${yE + 1}H${L}" stroke="${C.blue}" stroke-width="6"/><path id="hS" d="M${L} ${yS + 1}H${L}" stroke="${C.red}" stroke-width="4"/>`;
    const show = N ? ['普雄', '乐武', '沙马拉达', '喜德', '冕宁', '月华', '西昌'] : S15.map(a => a.n);
    S15.forEach(a => { s += `<circle class="hst" cx="${x(a.km)}" cy="${yS + 1}" r="${N ? 3.2 : 4.6}" fill="${C.hi}" stroke="${C.ink}" stroke-width="1.6"/>`; if (show.includes(a.n)) s += V(x(a.km), yS + (N ? 29 : 32), a.n, { s: N ? 12 : 14, w: 600 }); });
    s += `<g id="gE"><g>${img('gm/emu1.webp', -ew, -eh, ew, eh)}</g>${T(0, -eh - 9, '', { s: N ? 13 : 17, w: 700, f: '#2f5069', h: 5, c: 'lb' })}</g><g id="gS">${train(0, 0, sh, sw)}${T(0, -sh - 8, '', { s: N ? 13 : 17, w: 700, f: C.red, h: 5, c: 'lb' })}</g>`;
    s += T(W / 2, yE - eh - 32, '匀速假设 · 无此班车', { s: N ? 12 : 14, f: C.muted, h: 4, a: 'middle' });
    g.innerHTML = `<div class="h-sky"><img src="img/scenes/niuri-far.webp" alt=""><img src="img/scenes/anning-far.webp" alt=""></div><div class="h-clock"><b>07:15</b><span></span></div>` + svg(W, H, s);
    g.querySelector('.h-sky').style.height = yS + 4 + 'px';
    const q = k => g.querySelector(k), E = q('#gE'), Sl = q('#gS'), pE = q('#hE'), pS = q('#hS'), ck = q('.h-clock b'), cs = q('.h-clock span'), im = g.querySelectorAll('.h-sky img'), dots = g.querySelectorAll('.hst');
    const lab = (el, X, width, label) => {
      const t = el.querySelector('.lb');
      t.textContent = label;
      const half = t.getComputedTextLength() / 2 + 4;
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('x', clamp(X - width / 2, half, W - half) - X);
    };
    return p => {
      const t = p < 2 ? 60 * seg(p, .45, 1.35) : 60 + 175 * seg(p, 2.05, 2.75), e = Math.min(160 * t / 60, 161), k = km(435 + t), xe = x(e), xs = x(k);
      E.setAttribute('transform', `translate(${xe},${yE + 3})`); Sl.setAttribute('transform', `translate(${xs},${yS + 2})`);
      pE.setAttribute('d', `M${L} ${yE + 1}H${xe - 4}`); pS.setAttribute('d', `M${L} ${yS + 1}H${xs - 4}`);
      lab(E, xe, ew, t < 1 ? '动车' : t > 64 ? '动车早已到了' : `动车 ${Math.round(Math.min(e, 160))} 公里`); lab(Sl, xs, sw, t < 1 ? '慢车' : `慢车 ${Math.round(k)} 公里`);
      ck.textContent = hm(435 + t); cs.textContent = t < 1 ? '从普雄出发' : `出发后 ${dur(Math.round(t))}`;
      im[1].style.opacity = seg(p, 2.1, 2.8); dots.forEach((d, i) => d.setAttribute('fill', S15[i].km <= k + .01 ? C.red : C.hi));
    };
  };

  /* ---------- 地图 ---------- */
  // 舞台接近视口才加载；独立脚本也能在 file:// 本地预览。
  let roadsReady, showRoads = true;
  const assetVersion = new URL(document.currentScript.src).search;
  const loadRoads = () => roadsReady ||= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'js/roads.js' + assetVersion;
    script.onload = () => resolve(window.ROAD_MAP);
    script.onerror = reject;
    document.head.appendChild(script);
  });
  ST.map = (g, W, H) => {
    const N = W < 900;
    const [Nn, Ss, Ww, Ee] = D.geo.box, IW = D.geo.px[0], IH = D.geo.px[1], me = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)), m0 = me(Nn), m1 = me(Ss);
    const X = lo => (lo - Ww) / (Ee - Ww) * IW, Y = la => (m0 - me(la)) / (m0 - m1) * IH, pr = l => l.map(q => [X(q[1]), Y(q[0])]);
    const cum = l => { const a = [0]; for (let i = 1; i < l.length; i++) a.push(a[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); return a; };
    const line = l => ({ l, c: cum(l) }), LN = line(pr(D.geo.N)), LS = line(pr(D.geo.S)), NEU = D.geo.neu.map(p => line(pr(p))), RIV = Object.values(D.geo.riv).flat().map(pr);
    const cv = document.createElement('canvas'), dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr; cv.style.cssText = `width:${W}px;height:${H}px`; g.innerHTML = ''; g.appendChild(cv);
    const c = cv.getContext('2d'), im = new Image(); let last = -1; im.onload = () => { const p = last; last = -1; upd(p < 0 ? 0 : p); }; im.src = 'img/ui/relief2.webp';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'road-switch';
    const legend = document.createElement('span');
    legend.className = 'road-key';
    legend.hidden = true;
    legend.textContent = '棕线为道路示意 · 红虚线为换乘方向';
    g.append(legend);
    button.textContent = showRoads ? '隐藏道路' : '显示道路';
    button.setAttribute('aria-pressed', String(showRoads));
    button.hidden = true;
    // 置于 role=img 之外，避免读屏软件忽略按钮。
    g.parentNode.querySelector('.road-switch')?.remove();
    g.after(button);
    button.style.setProperty('--map-top', (g.offsetTop + 8) + 'px');
    button.onclick = () => {
      showRoads = !showRoads;
      button.textContent = showRoads ? '隐藏道路' : '显示道路';
      button.setAttribute('aria-pressed', String(showRoads));
      im.onload();
    };
    let roadPaths;
    loadRoads().then(({ origin, layers }) => {
      if (!cv.isConnected) return;
      roadPaths = Object.entries(layers).map(([name, lines]) => {
        const path = new Path2D();
        for (const line of lines) {
          let [lon, lat] = origin;
          for (let i = 0; i < line.length; i += 2) {
            lon += line[i] / 10000;
            lat += line[i + 1] / 10000;
            if (i) path.lineTo(X(lon), Y(lat));
            else path.moveTo(X(lon), Y(lat));
          }
        }
        return { path, name };
      });
      im.onload();
    }).catch(() => {
      button.disabled = true;
      button.textContent = '山路底图暂未加载';
      im.onload();
    });
    // 放大后叠一层约 30 米精度的地形（_tools/v2_relief_hi.py），范围 N,S,W,E
    const HB = [28.84467, 27.68353, 101.95312, 103.00781], hiIm = new Image(); hiIm.onload = im.onload; hiIm.src = 'img/ui/relief-hi.webp';
    // 取景框：把一块经纬度范围放进画面右侧（窄屏放满）
    const area = N ? [8, 10, W - 16, H - 20] : [Math.max(W * .36, 440), 40, W - Math.max(W * .36, 440) - 120, H - 80];
    const cam = (n, s, w, e) => { const z = Math.min(area[2] / (X(e) - X(w)), area[3] / (Y(s) - Y(n))); return { z, x: (X(w) + X(e)) / 2, y: (Y(n) + Y(s)) / 2 }; };
    const A = cam(29.66, 26.42, 101.6, 103.6), B = cam(28.70, 27.84, 102.05, 102.78);
    const part = (o, a, b) => { const t = o.c[o.c.length - 1], p = a * t, q = b * t, r = []; for (let i = 0; i < o.l.length; i++) { if (o.c[i] >= p && o.c[i] <= q) r.push(o.l[i]); else if (o.c[i] > q) { if (i) { const f = (q - o.c[i - 1]) / (o.c[i] - o.c[i - 1]); r.push([lerp(o.l[i - 1][0], o.l[i][0], f), lerp(o.l[i - 1][1], o.l[i][1], f)]); } break; } } return r; };
    const F = Object.fromEntries(D.geo.fast.map(f => [f[0], f]));
    const kpiEl = g.closest('.pin')?.querySelector('.live-kpi');
    const MAP_KPI = [
      ['15 站', '老成昆北段顺山盘绕（1970 通车）'],
      ['4 站 vs 15 站', '新成昆仅落河谷大站 · 越西 12 趟 / 喜德西 4 趟'],
      ['53.7 公里', '7 座海拔 2000 米+ 小站 · 红峰绕去越西站']
    ];
    let lastK = -1;
    const upd = p => {
      if (kpiEl) {
        const ki = clamp(Math.floor(p), 0, 2);
        if (ki !== lastK) { lastK = ki; kpiEl.innerHTML = `<b>${MAP_KPI[ki][0]}</b><span>${MAP_KPI[ki][1]}</span>`; }
      }
      if (Math.abs(p - last) < .002) return; last = p;
      const k = seg(p, .95, 1.55), z = Math.exp(lerp(Math.log(A.z), Math.log(B.z), k)), kk = (1 / A.z - 1 / z) / (1 / A.z - 1 / B.z) || 0, cx = lerp(A.x, B.x, kk), cy = lerp(A.y, B.y, kk);
      const ax = area[0] + area[2] / 2, ay = area[1] + area[3] / 2, sx = u => ax + (u - cx) * z, sy = v => ay + (v - cy) * z;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.lineJoin = c.lineCap = 'round';
      if (im.complete && im.naturalWidth) { c.globalAlpha = 1; c.drawImage(im, sx(0), sy(0), IW * z, IH * z); }
      if (k > .01 && hiIm.complete && hiIm.naturalWidth) { c.globalAlpha = Math.min(1, k * 4); c.drawImage(hiIm, sx(X(HB[2])), sy(Y(HB[0])), (X(HB[3]) - X(HB[2])) * z, (Y(HB[1]) - Y(HB[0])) * z); c.globalAlpha = 1; }
      const st = (l, w, col, d) => { if (l.length < 2) return; c.beginPath(); l.forEach((q, i) => i ? c.lineTo(sx(q[0]), sy(q[1])) : c.moveTo(sx(q[0]), sy(q[1]))); c.lineWidth = w; c.strokeStyle = col; c.setLineDash(d || []); c.stroke(); c.setLineDash([]); };
      button.hidden = k <= .35 || (!roadPaths && !button.disabled);
      legend.hidden = button.hidden || !showRoads || !roadPaths;
      if (roadPaths && k > .35 && showRoads) {
        c.save();
        c.translate(sx(0), sy(0));
        c.scale(z, z);
        for (const { path, name } of roadPaths) {
          const numbered = name === 'numbered', rural = name === 'rural';
          c.lineWidth = (numbered ? 1.45 : rural ? .8 : .95) / z;
          c.globalAlpha = seg(k, .35, .95) * (numbered ? .9 : rural ? .7 : .64);
          c.strokeStyle = numbered ? C.road : C.earth;
          c.stroke(path);
        }
        c.restore();
      }
      RIV.forEach(r => st(r, lerp(1.6, 3, k), '#7fa3ad'));
      const a1 = seg(p, 0, .28), a2 = seg(p, .2, .52), a3 = seg(p, .5, .88), w = N ? 3.4 : 4.4;
      const n1 = part(LN, 0, a1), n2 = part(LS, 0, a2);
      st(n1, w + 3, C.hi); st(n1, w, '#6d8f7c'); st(n2, w + 3, C.hi); st(n2, w, C.green2);
      if (a3 > 0) NEU.forEach(o => { const l = part(o, 0, a3); st(l, w + 2.4, C.hi); st(l, w - .4, C.red); });
      const lab = (t, lo, la, o = {}) => { const u = sx(X(lo)) + (o.dx || 0), v = sy(Y(la)) + (o.dy || 0); c.globalAlpha = o.al === undefined ? 1 : o.al; c.font = `${o.w || 600} ${o.s || 14}px "PingFang SC","Noto Sans SC",sans-serif`; c.textAlign = o.a || 'left'; c.textBaseline = 'middle'; c.lineWidth = 4; c.strokeStyle = 'rgba(250,243,224,.92)'; c.strokeText(t, u, v); c.fillStyle = o.f || C.ink; c.fillText(t, u, v); c.globalAlpha = 1; };
      const dot = (lo, la, r, fill, ring, sq) => { c.beginPath(); const u = sx(X(lo)), v = sy(Y(la)); sq ? c.rect(u - r, v - r, r * 2, r * 2) : c.arc(u, v, r, 0, 7); c.fillStyle = fill; c.fill(); c.lineWidth = 1.8; c.strokeStyle = ring; c.stroke(); };
      const hi = seg(p, 1.95, 2.3), out = 1 - seg(p, .92, 1.25), zin = seg(p, 1.3, 1.6);
      if (a1 > .9) D.geo.nst.forEach(s => dot(s[2], s[1], lerp(2.4, 4.5, k), C.hi, '#6d8f7c'));
      if (a2 > .9) S.forEach(s => { const h = hi * (s.e >= 2000 ? 1 : 0); dot(s.ll[1], s.ll[0], lerp(2.4, N ? 4.2 : 5.5, k) + h * (N ? 1.6 : 3), h > .5 ? C.red : C.hi, h > .5 ? C.hi : C.green2); });
      if (a3 > .9) D.geo.fast.forEach(f => dot(f[2], f[1], lerp(3, N ? 5 : 6.5, k), C.hi, C.red, 1));
      const big = N ? 14 : 17;
      if (out > 0) {
        lab('峨眉', 103.5203, 29.5873, { dx: -10, a: 'right', s: big, al: out }); lab('普雄', 102.6485, 28.5182, { dx: 12, s: big, al: out }); lab('西昌', 102.2223, 27.8804, { dx: 12, s: big, al: out }); lab('攀枝花南', 101.7464, 26.4714, { dx: 12, s: big, al: out });
        const f1 = out * a1 * (1 - .0 * a3); lab('峨眉—普雄慢车', 102.86, 29.02, { dx: N ? 16 : 34, s: big - 2, f: '#33604a', al: f1 }); lab('普雄—攀枝花南慢车', 102.32, 27.28, { dx: 14, s: big - 2, f: C.green2, al: out * a2 });
        lab('新成昆', 102.16, 28.02, { dx: -14, a: 'right', s: big - 2, f: C.red, al: out * seg(p, .62, .85) });
      }
      if (zin > 0) {
        const left = ['瓦祖', '新凉', '联合乡', '月华', '冕宁'];
        S15.forEach(s => { const l = left.includes(s.n), h = s.e >= 2000 && hi > .5, o = { al: zin, s: N ? 12.5 : 15, w: h ? 700 : 500, f: h ? C.red : C.ink, dx: l ? -12 : 12, a: l ? 'right' : 'left' }; if (s.n === '联合乡') { o.a = 'center'; o.dx = 8; o.dy = -17; } if (s.n === '喜德') { o.a = 'center'; o.dx = 2; o.dy = -17; } if (s.n === '冕山') { o.a = 'center'; o.dx = 6; o.dy = 18; } if (s.n === '冕宁') { o.dy = 4; o.f = C.red; o.w = 700; } if (s.n === '乐武') o.dy = -5; if (s.n === '红峰') o.dy = 6; if (s.n === '瓦祖') { o.a = 'left'; o.dx = -4; o.dy = 18; } lab(h && !N ? `${s.n} ${Math.round(s.e)} 米` : s.n === '冕宁' ? (W < 1250 ? '冕宁站' : '冕宁站（两线共用）') : s.n, s.ll[1], s.ll[0], o); });
        [['越西', 12, 0, 0, '12趟/日'], ['喜德西', -12, -8, 1, '4趟/日'], ['西昌西', -12, 0, 1, '']].forEach(q => lab(q[0] + '站' + (!N && q[4] ? ' · ' + q[4] : ''), F[q[0]][2], F[q[0]][1], { al: zin, s: N ? 13 : 15, w: 700, f: C.red, dx: q[1], dy: q[2], a: q[3] ? 'right' : 'left' }));
      }
      if (hi > 0) ['尼波', '乐武', '红峰'].forEach((n, i) => { // 弧线只表示去哪个站，不是公路走向
        const s = by(n), u = sx(X(s.ll[1])), v = sy(Y(s.ll[0])), u2 = sx(X(F['越西'][2])), v2 = sy(Y(F['越西'][1])), b = -(N ? 24 : 54) - i * (N ? 18 : 40); c.globalAlpha = hi; c.beginPath(); c.moveTo(u, v); c.quadraticCurveTo((u + u2) / 2 + b, (v + v2) / 2, u2, v2); c.lineWidth = 2; c.strokeStyle = C.red; c.setLineDash([3, 6]); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
        if (n === '红峰') ['红峰去越西站', `${s.rk} 公里，开车 ${dur(s.rm)}`].forEach((t, j) => lab(t, s.ll[1], s.ll[0], {
          dx: Math.min(W - (N ? 12 : 110), u + 210) - u, dy: (N ? 92 : 122) + j * 21,
          a: 'right', s: N ? 13 : 14.5, w: 700, f: C.red, al: hi
        }));
      });
      // 1970/2026 两枚年代刻度 + 右上区位小地图示意（避开右上角“隐藏道路”按钮与右侧悬浮站牌条）
      if (!N) {
        const bx = W - 294, by0 = 64;
        c.fillStyle = 'rgba(243,236,219,.88)'; c.strokeStyle = '#c9b896'; c.lineWidth = 1;
        c.fillRect(bx, by0, 148, 54); c.strokeRect(bx, by0, 148, 54);
        c.fillStyle = C.muted; c.font = '600 11px "PingFang SC",sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top';
        c.fillText('区位示意 · 四川凉山', bx + 8, by0 + 7);
        c.fillStyle = C.green2; c.font = '700 11.5px "PingFang SC",sans-serif';
        c.fillText('1970 老成昆通车', bx + 8, by0 + 23);
        c.fillStyle = C.red;
        c.fillText('2026 改名 V6533', bx + 8, by0 + 38);
      }
      if (!N) { const f = c.createLinearGradient(0, H - 90, 0, H); f.addColorStop(0, C.paper + '00'); f.addColorStop(1, C.paper); c.fillStyle = f; c.fillRect(0, H - 90, W, 91); }
      { const kmpx = 1 / (111.32 * Math.cos(28.2 * Math.PI / 180) / (IW / (Ee - Ww)) / z), L = k > .5 ? 10 : 50, bw = L * kmpx, bx = N ? W - 14 - bw : W - 120 - bw, yy = H - (N ? 22 : 60); c.fillStyle = C.ink; c.fillRect(bx, yy, bw, 2); c.fillRect(bx, yy - 5, 2, 7); c.fillRect(bx + bw - 2, yy - 5, 2, 7); c.font = '500 13px "PingFang SC",sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(250,243,224,.9)'; c.strokeText(`${L} 公里`, bx + bw / 2, yy - 10); c.fillText(`${L} 公里`, bx + bw / 2, yy - 10); }
    };
    return upd;
  };

  /* ---------- 门到门 ---------- */
  ST.door = (g, W, H) => {
    const N = W < 900;
    const cw = Math.min(W - (N ? 28 : 80), W > 1700 ? 1260 : 1060), ox = (W - cw) / 2, L = ox + (N ? 0 : 84), R = ox + cw - (N ? 4 : 158), x = m => L + m / 280 * (R - L);
    const bh = N ? 32 : 46, sh = clamp((H - 2 * bh - (N ? 133 : 86)) / 2, 34, W > 1700 ? 236 : 176), y1 = (N ? 24 : 8) + sh, y2 = y1 + bh + (N ? 58 : 46) + sh;
    const px = D.d2d.find(r => r.n === '普雄'), hf = D.d2d.find(r => r.n === '红峰');
    const names = ['驾车', '进站', '候车', '动车', '进城'], cols = [C.drive, C.wait, C.gold, C.blue, C.drive], ih = N ? 50 : 92;
    // 两条路都长在画里：地面就是时间轴，走多久画多长
    const land = (id, src, y) => `<linearGradient id="${id}g"><stop offset=".9" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${id}m"><rect id="${id}r" x="${L}" y="${y - sh}" width="0" height="${sh + 2}" fill="url(#${id}g)"/></mask><image id="${id}" mask="url(#${id}m)" href="img/scenes/${src}" x="${L}" y="${y - sh}" width="${R - L}" height="${sh + 1}" preserveAspectRatio="xMinYMax slice"/>`;
    const who = (id, y, X) => `<g id="${id}" opacity="0">${img('icons/goat.webp', X, y - ih + 4, ih * .94, ih)}${img('icons/chicken.webp', X + ih * 1.02, y - ih * .7 + 4, ih * .58, ih * .7)}</g>`;
    let s = `<g id="dA">` + land('l1', 'sunshui-mid.webp', y1) + land('l2', 'pass-mid.webp', y2);
    s += T(N ? ox : L - 16, N ? y1 - sh - 7 : y1 + bh / 2 + 6, '坐慢车', { a: N ? 'start' : 'end', s: N ? 16 : 18, w: 700, f: C.green2 }) + T(N ? ox : L - 16, N ? y2 - sh - 7 : y2 + bh / 2 + 6, '换动车', { a: N ? 'start' : 'end', s: N ? 16 : 18, w: 700, f: C.blue });
    s += `<rect id="a0" y="${y1}" height="${bh}" fill="${C.wait}"/><rect id="a1" y="${y1}" height="${bh}" fill="${C.green}"/><g id="aT">${train(0, 0, N ? 22 : 38, N ? 108 : 226)}</g>`;
    s += T(0, y1 + bh / 2 + 5, '进站', { s: 14, a: 'middle', c: 'a0t' }) + T(0, y1 + bh / 2 + 6, '', { s: N ? 13 : 16, f: '#fff', a: 'middle', w: 600, c: 'a1t' }) + T(0, 0, '', { s: N ? 15 : 20, w: 700, f: C.green2, c: 'aS' });
    cols.forEach((c, i) => { s += `<rect id="b${i}" y="${y2}" height="${bh}" fill="${c}"/>` + T(0, y2 + bh / 2 + 5, '', { s: N ? 12 : 15, f: i === 1 || i === 2 ? C.ink : '#fff', a: 'middle', w: 600, c: 'bt' + i }); });
    s += `<g id="bB">${img('icons/bus.webp', -(N ? 50 : 86), -(N ? 26 : 45), N ? 50 : 86, N ? 26 : 45)}</g><g id="bE">${img('gm/emu1.webp', -(N ? 84 : 150), -(N ? 18 : 32), N ? 84 : 150, N ? 18 : 32)}</g>` + T(0, 0, '', { s: N ? 15 : 20, w: 700, f: C.blue, c: 'bS' });
    s += who('dY', y1, L + (N ? 8 : 40)) + who('dN', y2, L + (N ? 8 : 40)) + `<path id="dX" stroke="${C.red}" stroke-width="${N ? 4 : 6}" stroke-linecap="round" opacity="0"/>`;
    // 14 个站排在一起：往右是换动车省下的时间，往左是慢车更快
    const yt = H < 340 ? 74 : 96, rh = Math.min((H - yt - 4) / D.d2d.length, 48);
    const nearColor = '#b5a689', legend = W / 2 - 126, end = yt + rh * D.d2d.length;
    function chart(ideal) {
      const values = D.d2d.map(r => ideal ? r.save : r.sync_save);
      const left = -Math.min(...values), right = Math.max(60, ...values);
      // 横轴两侧同尺。站名、读数与柱端留足独立空间。
      const u = (cw - (N ? 193 : 296)) / (left + right);
      const x0 = ox + (N ? 145 : 184) + left * u, nx = ox + (N ? 10 : 22);
      const y = yt - (H < 340 ? 29 : 36), size = rh < 16.5 ? 11 : rh < 19 ? 12 : N ? 14 : 16;
      let out = `<circle cx="${legend}" cy="${y - 4}" r="4.8" fill="${C.red}"/>
        <rect x="${legend + 121}" y="${y - 9}" width="16" height="10" fill="${nearColor}"/>`
        + T(legend + 10, y, '海拔 2000 米以上', { s: 13, f: C.muted })
        + T(legend + 144, y, '相差不足 10 分钟', { s: 13, f: C.muted })
        + T(x0 - 8, yt - 7, '慢车更快', { a: 'end', s: 13, f: C.green2, w: 600 })
        + T(x0 + 8, yt - 7, '换动车更快', { s: 13, f: C.blue, w: 600 })
        + `<path d="M${x0} ${yt}V${end}" stroke="${C.ink}"/>
           <path d="M${x0 + 60*u} ${yt}V${end}" stroke="#9e8d70" stroke-width="1.2" stroke-dasharray="4 5"/>`;
      if (60 * u > 115) out += T(x0 + 60 * u, yt - 7, '省 1 小时', { a: 'middle', s: 13, f: C.muted });
      else out += T(ox, yt - 7, '虚线 · 省 1 小时', { s: 12, f: C.muted });
      D.d2d.forEach((r, i) => {
        const Y = yt + rh * (i + .5), v = values[i], w = Math.abs(v) * u, near = Math.abs(v) < 10, e = by(r.n).e;
        const trip = ideal ? `假设无缝衔接，动车样本车程 ${r.seg[2]} 分钟`
          : `${hm(r.sync_start)} 出发，进站后候车 ${r.sync_wait} 分钟<br>${r.sync_train}　${hm(r.sync_dep)} 开，${hm(r.sync_arr)} 到西昌西，${hm(r.sync_end)} 到西昌站`;
        const tip = `<b>${r.n}站</b>　海拔 ${Math.round(e)} 米<br>${r.seg[0] ? `开车去${r.fast}站 ${r.km} 公里，${dur(r.seg[0])}` : '新老同站，无需公路接驳'}<br>${trip}<br>换动车一共 ${dur(ideal ? r.alt : r.sync_alt)}，坐慢车一共 ${dur(r.slow)}<br>${v > 0 ? `换动车省 ${dur(v)}` : v < 0 ? `坐慢车快 ${dur(-v)}` : '两种走法一样'}`;
        if (e >= 2000) out += `<circle cx="${nx - 10}" cy="${Y}" r="4.2" fill="${C.red}"/>`;
        out += T(nx, Y + size * .35, r.n, { s: size, w: v >= 60 ? 700 : 500, f: e >= 2000 ? C.red : C.ink, c: 'station' })
          + `<rect x="${v >= 0 ? x0 : x0 - w}" y="${Y - rh * .31}" width="${w}" height="${rh * .62}" fill="${near ? nearColor : v > 0 ? C.blue : C.green}"/>`
          + T(v >= 0 ? x0 + w + 6 : x0 - w - 6, Y + size * .33, !v ? '一样' : `${Math.abs(v)} 分钟`, { s: rh < 16.5 ? 11 : N ? 12 : 15, w: v >= 60 ? 700 : 500, a: v >= 0 ? 'start' : 'end', f: near ? C.muted : v > 0 ? C.blue : C.green2, h: 3, c: 'minutes' })
          + hit(ox, Y - rh / 2, cw, rh, tip);
      });
      return out;
    }
    s += T(L, y2 + bh + (N ? 43 : 26), '', { s: N ? 12 : 15, w: 600, c: 'breakdown' });
    g.innerHTML = svg(W, H, s + `</g><g id="dC" style="display:none">${chart(false)}</g>`)
      + `<div class="door-toggle" hidden><button aria-pressed="true">同时出发（含候车）</button><button aria-pressed="false">假设无缝衔接（对照）</button></div>`;
    const toggle = g.querySelector('.door-toggle');
    [...toggle.children].forEach((button, i) => {
      button.onclick = () => {
        [...toggle.children].forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        g.querySelector('#dC').innerHTML = chart(i === 1);
      };
    });
    const q = k => g.querySelector(k), set = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); };
    // 合计写在条子右边；窄屏写在条子下面
    const total = (e, y, X, t) => { e.textContent = t; set(e, N ? { x: L, y: y + bh + 21 } : { x: X + 14, y: y + bh / 2 + 7 }); };
    return p => {
      const compare = p >= 2 && p < 3;
      toggle.hidden = !compare;
      q('#dA').style.display = compare ? 'none' : '';
      q('#dC').style.display = compare ? '' : 'none';
      if (compare) return;
      const k = seg(p, 1, 1.4), grow = seg(p, -.1, .5), gr2 = seg(p, .08, .68), d = seg(p, 3, 3.25);
      set(q('#dY'), { opacity: d }); set(q('#dN'), { opacity: d });
      const row = k < .5 ? px : hf;
      const ride = lerp(px.ride, hf.ride, k) * grow, a = px.seg[1] * Math.min(grow * 3, 1), sg = px.sync_seg.map((v, i) => lerp(v, hf.sync_seg[i], k) * gr2), e1 = x(a + ride), e2 = x(sg.reduce((m, v) => m + v, 0));
      set(q('#a0'), { x: L, width: x(a) - L }); set(q('#a1'), { x: x(a), width: e1 - x(a) }); set(q('#aT'), { transform: `translate(${e1 - 6},${y1 + 1})` }); set(q('#l1r'), { width: e1 - L }); set(q('#l2r'), { width: e2 - L }); set(q('#l2'), { opacity: 1 - d * .72 });
      const t0 = q('.a0t'), t1 = q('.a1t'); t0.setAttribute('x', x(a / 2)); t0.style.opacity = grow > .6 && x(a) - L >= 32 ? 1 : 0; t1.setAttribute('x', x(a + ride / 2)); t1.textContent = grow > .92 && (k === 0 || k === 1) ? `${k < .5 ? '普雄' : '红峰'}到西昌，${dur(Math.round(ride))}` : '';
      const aS = q('.aS'), bS = q('.bS'); total(aS, y1, e1, d > .5 ? '按规定乘专厢' : grow > .98 ? '共 ' + dur(Math.round(lerp(px.slow, hf.slow, k))) : '');
      let o = 0;
      const stable = gr2 === 1 && (k === 0 || k === 1) && d < .2;
      sg.forEach((v, i) => {
        const w = x(o + v) - x(o), t = q('.bt' + i);
        set(q('#b' + i), { x: x(o), width: Math.max(w - 1, 0), opacity: 1 - d * .6 });
        t.setAttribute('x', x(o + v / 2));
        t.textContent = !stable ? '' : w > 102 ? `${names[i]} ${v} 分钟` : w > 55 ? `${names[i]} ${v}` : w > 18 ? v : '';
        o += v;
      });
      set(q('#bB'), { transform: `translate(${x(sg[0]) - 4},${y2 + 1})`, opacity: 1 - d });
      set(q('#bE'), { transform: `translate(${x(o - sg[4])},${y2 + 1})`, opacity: 1 - d * .55 });
      const diff = row.sync_save > 0 ? `早到 ${row.sync_save} 分钟` : `晚到 ${-row.sync_save} 分钟`;
      total(bS, y2, e2, d > .5 ? '不能随身带上车' : stable ? '共 ' + dur(row.sync_alt) + (N ? ' · ' + diff : '') : '');
      bS.setAttribute('fill', d > .5 ? C.red : C.blue);
      const [drive, enter, wait, fast, finish] = row.sync_seg;
      q('.breakdown').textContent = !stable ? '' : N
        ? `驾车${drive}＋进站${enter}＋等${row.sync_train} ${wait}＋乘车${fast}＋进城${finish} 分`
        : `${hm(row.sync_start)} 从${row.n}出发 · 候车 ${wait} 分钟，${hm(row.sync_dep)} 乘 ${row.sync_train} · ${hm(row.sync_end)} 到西昌站，${diff}`;
      set(q('#dX'), { d: `M${L} ${y2 + bh / 2}H${lerp(L, e2, d)} M${e2 - bh} ${y2}l${bh} ${bh}m0 -${bh}l-${bh} ${bh}`, opacity: d > 0 ? 1 : 0 });
    };
  };

  /* ---------- 走进慢车：剖开的三节车厢 ---------- */
  ST.cars = (g, W, H, N) => {
    // 三节剖面车厢是 Gemini 画的插画（v3/v4 按跟车照片校准过），同一比例缩放，首尾挨着成一列；车轮落在 y=422 的轨面上
    const CH = 430, GAP = 10, K = 410 / 467;
    const CARS = [
      ['car1', 1328, 467, .143, .105, .700, .730],
      ['car2', 1195, 468, 186 / 1195, 46 / 468, 823 / 1195, 335 / 468],
      ['car3', 1344, 467, .150, .105, .695, .732]
    ], CW = 1344 * K;
    const car = ([n, w, h, sx, sy, sw, sh]) => {
      const iw = w * K, ih = h * K, x0 = (CW - iw) / 2, y0 = 422 - ih;
      return { s: img(`gm/${n}.webp`, x0, y0, iw, ih), x0, y0, iw, ih, sx, sy, sw, sh };
    };
    // 车外的一层：剖开的那一段先用车厢壁和一排车窗盖上。第三程开场从车外看整列车，镜头推近，车厢壁退掉
    const skin = c => {
      const bx = c.x0 + c.sx * c.iw, by = c.y0 + c.sy * c.ih, bw = c.sw * c.iw, bh = c.sh * c.ih, n = 6, ww = bw / n * .64, wh = bh * .36, wy = by + bh * .2;
      let s = `<g class="skin"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#41594c"/><path d="M${bx} ${by + 1}H${bx + bw}M${bx} ${by + bh - 1}H${bx + bw}" stroke="#25302a" stroke-width="2"/>`;
      s += `<path d="M${bx} ${c.y0 + .6 * c.ih}H${bx + bw}" stroke="#c9a24a" stroke-width="5"/>`;
      for (let i = 0; i < n; i++) { const x = bx + (i + .5) * bw / n - ww / 2; s += `<rect x="${x}" y="${wy}" width="${ww}" height="${wh}" rx="7" fill="#dcdccf" stroke="#a7aba3" stroke-width="5"/><path d="M${x} ${wy + wh * .42}h${ww}" stroke="#a7aba3" stroke-width="3"/>`; }
      return s + '</g>';
    };
    const cs = CARS.map(car);
    // 车体宽度不一，按实际车钩位置拼接，并让镜头跟随各自的中心。
    let tot = 0;
    cs.forEach((c,i) => {
      if (i) tot += GAP;
      c.left = tot - c.x0;
      tot += c.iw;
    });
    const PINS = N ? [
      [[.22, .56, '① 背篓与红桶'], [.50, .36, '② 集市通菜价'], [.78, .50, '③ 彝绣展馆']],
      [[.22, .50, '① 贴窗学习桌'], [.50, .36, '② 8800册图书'], [.78, .54, '③ 通学专座']],
      [[.22, .62, '① 防滑排泄沟'], [.50, .48, '② 拴畜栏杆'], [.78, .36, '③ 牲口免费']]
    ] : [
      [[.26, .58, '① 竹背篓与年肉红桶'], [.51, .35, '② 集市通滚动菜价屏'], [.75, .52, '③ 13号彝绣移动展馆']],
      [[.26, .50, '① 贴窗浅木学习长桌'], [.51, .36, '② 累计8800册图书柜'], [.76, .54, '③ 周五周日通学专座']],
      [[.26, .64, '① 排泄沟与防滑地板'], [.51, .50, '② 鸡鸭牛羊拴畜栏杆'], [.76, .34, '③ 通风口·牲口免费']]
    ];
    const callouts = (c, k) => {
      const list = PINS[k] || [];
      const fs = N ? 25 : 14.5, ph = N ? 42 : 28, ty = N ? -26 : -20;
      return `<g class="car-pins">` + list.map(([rx, ry, txt]) => {
        const px = c.x0 + rx * c.iw, py = c.y0 + ry * c.ih;
        const bw = txt.length * (N ? 26 : 15.2) + (N ? 28 : 18);
        return `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${px.toFixed(1)}" y2="${(ty + ph / 2).toFixed(1)}" stroke="#a92c22" stroke-width="${N ? 3 : 1.8}" stroke-dasharray="${N ? '6 5' : '3 3'}"/>`
          + `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${N ? 9 : 5.5}" fill="#a92c22" stroke="#fffaf0" stroke-width="${N ? 3.5 : 2.2}"/>`
          + `<rect x="${(px - bw / 2).toFixed(1)}" y="${(ty - ph / 2).toFixed(1)}" width="${bw.toFixed(1)}" height="${ph}" rx="${ph / 2}" fill="#fffaf0" stroke="#b9842a" stroke-width="${N ? 2.4 : 1.4}"/>`
          + `<text x="${px.toFixed(1)}" y="${(ty + fs * .35).toFixed(1)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#1f4436" font-family="PingFang SC,Noto Sans SC,sans-serif">${txt}</text>`;
      }).join('') + `</g>`;
    };
    const topPad = N ? 64 : 52;
    const sc = N
      ? Math.min((W - 18) / CW, (H - 42) / (CH + topPad))
      : clamp(Math.min((W - 80) / CW, (H - 44) / (CH + topPad)), .38, .82);
    const svgH = (CH + topPad) * sc;
    const top = Math.max(36, Math.round((H - svgH) / 2 + 12));
    const y0 = top + topPad * sc;
    const ground = `<defs><pattern id="cslp" width="24" height="14" patternUnits="userSpaceOnUse"><rect width="12" height="14" fill="#5b4634"/><rect x="12" width="12" height="14" fill="#a08561"/></pattern><linearGradient id="cgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c8762"/><stop offset=".45" stop-color="#b8a47c" stop-opacity=".8"/><stop offset="1" stop-color="#f3ecdb" stop-opacity="0"/></linearGradient></defs><rect x="-6000" y="436" width="${tot + 12000}" height="560" fill="url(#cgr)"/><rect x="-6000" y="423" width="${tot + 12000}" height="14" fill="url(#cslp)"/><path d="M-6000 422H${tot + 6000}" stroke="#3b342d" stroke-width="4"/>`;
    g.innerHTML = `<div class="c-sky"><img src="img/scenes/anning-far.webp" alt=""></div><div class="c-tag" style="top:${Math.max(4, top - 32)}px"></div><div class="c-train"><svg viewBox="0 -${topPad} ${tot} ${CH + topPad}" width="${tot * sc}" height="${svgH}" aria-hidden="true">${ground}${cs.map((c, k) => `<g transform="translate(${c.left},0)">${c.s}${skin(c)}${callouts(c, k)}</g>`).join('')}</svg></div>`;
    const tr = g.querySelector('.c-train'), skyb = g.querySelector('.c-sky'), sky = g.querySelector('.c-sky img'), tag = g.querySelector('.c-tag'), sk = g.querySelectorAll('.skin'), TAG = ['普通车厢 · 集市通与彝绣展馆', '1–3 号学习车厢 · 移动的教室', '14 号活畜专厢 · 人畜分离'];
    const stg = g.closest('.stage'), pre = stg && stg.querySelector('.steps li.pre') ? 1 : 0, ft = stg && stg.querySelector('.ft'), opn = stg && stg.querySelector('.open-in');
    const fit = CW * sc < W, f0 = fit ? .5 : clamp(W / 2 / sc / CW, 0, .5) + .01, f1 = 1 - f0;
    // 推镜头：对准第一节车厢中间，从看见整列车推到车厢占满画面
    const FU = cs[0].iw * .5, FV = 205, z0 = N ? Math.min(1, W * 1.1 / (1.3 * CW * sc)) : Math.min(1, W * 1.04 / (tot * sc));
    const S1x = W / 2 - f0 * cs[0].iw * sc + FU * sc, S1y = top + (FV + 26) * sc, S0x = N ? W / 2 : W / 2 + (FU - tot / 2) * sc * z0, S0y = H * (N ? .74 : .78);
    const kpiEl = g.closest('.pin')?.querySelector('.live-kpi');
    const CAR_KPI = [
      ['普通车厢', '“集市通”菜价屏 ＋ 13 号彝绣移动展馆'],
      ['8,800 册', '1–3 号学习车厢图书 · 喜德每周 700+ 学生'],
      ['14 号专厢 · ¥0', '鸡鸭牛羊免费入住 · 排泄沟与拴栏人畜分离']
    ];
    let lastK = -1;
    return p => {
      let X, Y, z = 1; const q = p - pre;
      if (kpiEl) {
        const ki = clamp(Math.floor(Math.max(0, q)), 0, 2);
        if (ki !== lastK) { lastK = ki; kpiEl.innerHTML = `<b>${CAR_KPI[ki][0]}</b><span>${CAR_KPI[ki][1]}</span>`; }
      }
      if (q < 0) {
        const t = sm(clamp((p - .1) / .8, 0, 1)); z = Math.exp(lerp(Math.log(z0), 0, t)); const tt = z0 < 1 ? (z - z0) / (1 - z0) : 1;
        X = lerp(S0x, S1x, tt) - FU * sc * z; Y = lerp(S0y, S1y, tt) - (FV + 26) * sc * z;
      } else {
        const k = Math.min(Math.floor(q), 2), u = q - k, mv = k < 2 ? seg(u, .78, 1) : 0, f = lerp(f0, f1, clamp((u - .1) / .66, 0, 1)), a = cs[k].left + cs[k].x0 + f * cs[k].iw;
        const next = cs[Math.min(2,k+1)], b = next.left + next.x0 + f0 * next.iw;
        X = W / 2 - lerp(a, b, mv) * sc; Y = top; tag.textContent = TAG[mv > .5 ? k + 1 : k]; tag.style.opacity = mv ? Math.abs(mv - .5) * 2 : 1;
      }
      tr.style.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) scale(${z.toFixed(4)})`; skyb.style.height = (Y + 447 * sc * z).toFixed(1) + 'px';
      const sko = pre ? 1 - seg(p, N ? .29 : .55, N ? .68 : .92) : 0; sk.forEach(e => { e.style.opacity = sko; e.style.display = sko > 0 ? '' : 'none'; });
      if (pre) { if (q < 0) tag.style.opacity = 0; if (opn) opn.style.opacity = 1 - seg(p, .16, .42); if (ft) ft.style.opacity = seg(p, N ? .26 : .82, N ? .45 : 1); }
      sky.style.transform = `translateX(${(-Math.max(q, 0) / 3 * 24).toFixed(2)}%) scale(${(1 + .06 * (1 - seg(p, 0, pre))).toFixed(3)})`;
    };
  };

  /* ---------- 图 6 滚动舞台：Marey 双向列车运行图（三步渐进绘制） ---------- */
  ST.marey = (g, W, H, N) => {
    const cw = Math.min(W, N ? W : 1020), ox = (W - cw) / 2;
    const L = ox + (N ? 58 : 108), R = ox + cw - (N ? 16 : 62);
    const top = N ? 46 : 54, bot = H - (N ? 34 : 46);
    const t0 = 420, t1 = 1080;
    const x = m => L + (m - t0) / (t1 - t0) * (R - L);
    const y = km => top + km / 376 * (bot - top);
    const stops = D.stops;
    const byName = n => stops.find(s => s.n === n);
    let s = '';
    // 图例
    s += `<line x1="${L}" y1="16" x2="${L + 22}" y2="16" stroke="${C.green2}" stroke-width="3.2"/>`
      + T(L + 28, 20, '南下 V6533（07:15 普雄发）', { s: N ? 10.5 : 12.5, w: 700, f: C.green2 });
    const l2x = N ? L + 168 : L + 222;
    s += `<line x1="${l2x}" y1="16" x2="${l2x + 22}" y2="16" stroke="${C.red}" stroke-width="2.8"/>`
      + T(l2x + 28, 20, '北上 V6534', { s: N ? 10.5 : 12.5, w: 700, f: C.red });
    if (!N) {
      s += `<rect x="${L + 332}" y="9" width="18" height="12" fill="#e6b451" opacity=".4" stroke="#b9842a" stroke-width="1"/>`
        + T(L + 356, 20, '当天可往返赶集时间窗（交会点以北）', { s: 12, f: C.earth, w: 600 });
    }
    // 纵网格（时刻）
    const hrs = N ? [7, 9, 11, 13, 15, 17] : [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
    hrs.forEach(h => {
      const X = x(h * 60);
      s += `<path d="M${X.toFixed(1)} ${top}V${bot}" stroke="${C.line}" stroke-dasharray="2 3" opacity=".82"/>`;
      s += T(X, top - 11, `${String(h).padStart(2, '0')}:00`, { a: 'middle', s: N ? 10.5 : 11.5, f: C.muted, w: 500 });
    });
    // 横网格（主要车站）
    const keyNames = N
      ? ['普雄', '尼波', '喜德', '冕宁', '西昌', '德昌', '米易', '攀枝花南']
      : ['普雄', '尼波', '红峰', '喜德', '冕宁', '西昌', '德昌', '米易', '攀枝花南'];
    keyNames.forEach(n => {
      const st = byName(n);
      if (!st) return;
      const Y = y(st.km), isMkt = ['喜德', '冕宁', '西昌'].includes(n);
      s += `<path d="M${L} ${Y.toFixed(1)}H${R}" stroke="${isMkt ? '#cba65d' : C.line}" stroke-width="${isMkt ? 1.15 : 0.7}" opacity="${isMkt ? .92 : .55}"/>`;
      const lbl = n === '冕宁' ? (N ? '冕宁·泸沽' : '冕宁（泸沽）') : n;
      s += T(L - 8, Y + 4, lbl, { a: 'end', s: N ? 10.5 : 12.5, w: isMkt ? 700 : 500, f: isMkt ? C.ink : C.muted });
      if (!N && ['普雄', '喜德', '西昌', '德昌', '攀枝花南'].includes(n)) {
        s += T(R + 6, Y + 4, `${st.km}km`, { a: 'start', s: 10.5, f: C.muted });
      }
    });
    const southPts = [], northPts = [];
    stops.forEach(st => {
      if (st.sa != null) southPts.push([x(st.sa), y(st.km)]);
      if (st.sd != null) southPts.push([x(st.sd), y(st.km)]);
    });
    [...stops].reverse().forEach(st => {
      if (st.na != null) northPts.push([x(st.na), y(st.km)]);
      if (st.nd != null) northPts.push([x(st.nd), y(st.km)]);
    });
    // Step 3: 黄金往返时间窗层
    const northSeg = stops.slice(0, 16);
    const poly = [
      ...northSeg.map(st => [x(st.sa ?? st.sd), y(st.km)]),
      ...[...northSeg].reverse().map(st => [x(st.nd ?? st.na), y(st.km)])
    ];
    let winG = `<path d="${P(poly)}Z" fill="#e6b451" opacity=".28"/>`;
    [['喜德', '305 分 · 喜德小集', C.green2], ['冕宁', '235 分 · 泸沽大集', C.green2], ['西昌', '132 分钟间隔', C.red]].forEach(([n, txt, col]) => {
      const st = byName(n), x1 = x(st.sa), x2 = x(st.nd), Y = y(st.km);
      winG += `<line x1="${x1.toFixed(1)}" y1="${Y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${Y.toFixed(1)}" stroke="${col}" stroke-width="${n === '西昌' ? 7 : 5}" opacity=".38"/>`;
      winG += `<circle cx="${x1.toFixed(1)}" cy="${Y.toFixed(1)}" r="3.8" fill="${C.green2}" stroke="#fffaf0" stroke-width="1.1"/>`;
      winG += `<circle cx="${x2.toFixed(1)}" cy="${Y.toFixed(1)}" r="3.8" fill="${C.red}" stroke="#fffaf0" stroke-width="1.1"/>`;
      winG += T((x1 + x2) / 2, Y - 8, N && n !== '西昌' ? `${st.nd - st.sa}分` : txt, { a: 'middle', s: N ? 10 : 12.5, w: 700, f: col, h: 5 });
    });
    s += `<g id="mrWin" opacity="0">${winG}</g>`;
    // Step 1: 南下绿线 + 西昌南长停标注
    s += `<path id="mrS" d="${P(southPts)}" fill="none" stroke="${C.green2}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>`;
    const xcn = byName('西昌南');
    s += `<g id="mrDwell" opacity="0"><circle cx="${x(xcn.sa).toFixed(1)}" cy="${y(xcn.km).toFixed(1)}" r="4.5" fill="${C.green2}" stroke="#fffaf0" stroke-width="1.5"/>`
      + T(x(xcn.sa) - 8, y(xcn.km) + 15, '西昌南停 24 分', { a: 'end', s: N ? 10.5 : 12, w: 700, f: C.green2, h: 4 }) + `</g>`;
    // Step 2: 北上红线 + 澎湃风白框交会标注
    s += `<path id="mrN" d="${P(northPts)}" fill="none" stroke="${C.red}" stroke-width="2.9" stroke-linejoin="round" stroke-linecap="round"/>`;
    const crossX = x(748), crossY = y(198);
    let crG = `<circle cx="${crossX.toFixed(1)}" cy="${crossY.toFixed(1)}" r="6" fill="#fffaf0" stroke="${C.ink}" stroke-width="2.4"/>`;
    if (!N) {
      const bx = Math.min(R - 252, crossX + 32), by0 = crossY - 12;
      crG += `<line x1="${(crossX + 7).toFixed(1)}" y1="${crossY.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${(by0 + 18).toFixed(1)}" stroke="${C.ink}" stroke-width="1.2"/>`;
      crG += `<rect x="${bx.toFixed(1)}" y="${by0.toFixed(1)}" width="248" height="46" rx="3" fill="#fffaf0" stroke="#241c16" stroke-width="1.2"/>`;
      crG += T(bx + 10, by0 + 18, '▶ 两车在西昌南—德昌间交会', { s: 12, w: 700, f: C.red });
      crG += T(bx + 10, by0 + 35, '以南各站北上车先开走，当天难返', { s: 11.2, f: C.ink });
    } else {
      crG += `<line x1="${(crossX + 6).toFixed(1)}" y1="${crossY.toFixed(1)}" x2="${(crossX + 20).toFixed(1)}" y2="${(crossY + 14).toFixed(1)}" stroke="${C.ink}" stroke-width="1"/>`;
      crG += T(crossX + 23, crossY + 14, '两车交会 · 以南当天难返', { s: 10.5, w: 700, f: C.ink, h: 4 });
    }
    s += `<g id="mrCross" opacity="0">${crG}</g>`;
    s += `<path d="M${L} ${top}H${R}M${L} ${bot}H${R}" stroke="${C.ink}" stroke-width="1.3"/>`;
    s += T(L, H - 10, N ? '悬停/点击站点行查精确到发时刻 · 向下继续滑看车长手账' : '悬停或点击任意站点行查看南下 V6533 / 北上 V6534 精确时刻 · 继续下滑进入列车长手账长卷', { s: N ? 10 : 11.5, f: C.muted });
    stops.forEach(st => {
      const Y = y(st.km);
      const stay = st.sa != null && st.nd != null ? st.nd - st.sa : null;
      const stayTxt = stay == null ? '始发/终到站' : stay > 0 ? `当天往返时刻表间隔：<b>${dur(stay)}（${stay} 分钟）</b>` : '位于交会点以南，从普雄当天无法往返';
      s += hit(L, Y - 7, R - L, 14, `<b>${st.n}站</b>（${st.km} 公里 · 海拔 ${Math.round(st.e)} 米）<br>南下 V6533：${st.sa == null ? hm(st.sd) + ' 始发' : hm(st.sa) + ' 到' + (st.sd ? ' / ' + hm(st.sd) + ' 开' : ' 终到')}<br>北上 V6534：${st.na == null ? hm(st.nd) + ' 始发' : hm(st.na) + ' 到' + (st.nd ? ' / ' + hm(st.nd) + ' 开' : ' 终到')}<br>${stayTxt}`);
    });
    g.innerHTML = svg(W, H, s);
    const pS = g.querySelector('#mrS'), pN = g.querySelector('#mrN'), dw = g.querySelector('#mrDwell'), cr = g.querySelector('#mrCross'), wn = g.querySelector('#mrWin');
    const lenS = pS.getTotalLength() || 1000, lenN = pN.getTotalLength() || 1000;
    pS.style.strokeDasharray = lenS; pN.style.strokeDasharray = lenN;
    const kpiEl = g.closest('.pin')?.querySelector('.live-kpi');
    const MR_KPI = [
      ['07:15 → 16:33', '南下 V6533 停 25 站 · 西昌南长停 24 分'],
      ['12:25 交会', '西昌南—德昌区间对开 · 以南当天难返'],
      ['132 分钟窗', '喜德 305 分 / 泸沽 235 分 / 西昌 132 分']
    ];
    let lastK = -1;
    return p => {
      const a1 = seg(p, 0, .72), a2 = seg(p, .85, 1.65), a3 = seg(p, 1.85, 2.45);
      pS.style.strokeDashoffset = (lenS * (1 - Math.max(.06, a1))).toFixed(1);
      dw.setAttribute('opacity', seg(p, .45, .78).toFixed(2));
      pN.style.strokeDashoffset = (lenN * (1 - a2)).toFixed(1);
      cr.setAttribute('opacity', seg(p, 1.32, 1.72).toFixed(2));
      wn.setAttribute('opacity', a3.toFixed(2));
      if (kpiEl) {
        const ki = clamp(Math.floor(p), 0, 2);
        if (ki !== lastK) { lastK = ki; kpiEl.innerHTML = `<b>${MR_KPI[ki][0]}</b><span>${MR_KPI[ki][1]}</span>`; }
      }
    };
  };
})();
