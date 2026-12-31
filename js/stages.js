/* 人文数据新闻滚动舞台：苦荞宣纸 × 老铁路松烟绿 × 彝族漆器（朱砂/暖姜金/漆墨） · 零边框 · 零碰撞 */
(function () {
  'use strict';
  const { D, C, clamp, lerp, sm, hm, dur, T, img, svg, P, hit } = window.KIT;
  const ST = window.STAGE = {};
  const S = D.stops, S15 = S.slice(0, 15), by = n => S.find(s => s.n === n);
  const seg = (p, a, b) => sm((p - a) / (b - a));

  /* ---------- 图 2：针眼与褶皱水彩地形地图 ---------- */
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
    const [Nn, Ss, Ww, Ee] = D.geo.box, IW = D.geo.px[0], IH = D.geo.px[1];
    const me = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)), m0 = me(Nn), m1 = me(Ss);
    const X = lo => (lo - Ww) / (Ee - Ww) * IW, Y = la => (m0 - me(la)) / (m0 - m1) * IH, pr = l => l.map(q => [X(q[1]), Y(q[0])]);
    const cum = l => { const a = [0]; for (let i = 1; i < l.length; i++) a.push(a[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); return a; };
    const line = l => ({ l, c: cum(l) }), LN = line(pr(D.geo.N)), LS = line(pr(D.geo.S)), NEU = D.geo.neu.map(p => line(pr(p))), RIV = Object.values(D.geo.riv).flat().map(pr);
    const cv = document.createElement('canvas'), dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.cssText = `width:${W}px;height:${H}px`;
    g.innerHTML = ''; g.appendChild(cv);
    const c = cv.getContext('2d'), im = new Image();
    let last = -1;
    im.onload = () => { const p = last; last = -1; upd(p < 0 ? 0 : p); };
    im.src = 'img/ui/relief-atlas.webp';

    const legend = document.createElement('span');
    legend.className = 'road-key';
    legend.hidden = true;
    legend.textContent = '棕线为盘山公路 · 朱红虚线为换乘指向';
    g.append(legend);
    g.parentNode.querySelector('.road-switch')?.remove();

    let roadPaths;
    loadRoads().then(({ origin, layers }) => {
      if (!cv.isConnected) return;
      roadPaths = Object.entries(layers).map(([name, lines]) => {
        const path = new Path2D();
        for (const l of lines) {
          let [lon, lat] = origin;
          for (let i = 0; i < l.length; i += 2) {
            lon += l[i] / 10000;
            lat += l[i + 1] / 10000;
            if (i) path.lineTo(X(lon), Y(lat));
            else path.moveTo(X(lon), Y(lat));
          }
        }
        return { path, name };
      });
      im.onload();
    }).catch(() => {
      im.onload();
    });

    const HB = [28.84467, 27.68353, 101.95312, 103.00781], hiIm = new Image();
    hiIm.onload = im.onload; hiIm.src = 'img/ui/relief-atlas-hi.webp';
    const area = N ? [8, 8, W - 16, H * .72] : [Math.max(W * .36, 440), 40, W - Math.max(W * .36, 440) - 116, H - 80];
    const cam = (n, s, w, e) => { const z = Math.min(area[2] / (X(e) - X(w)), area[3] / (Y(s) - Y(n))); return { z, x: (X(w) + X(e)) / 2, y: (Y(n) + Y(s)) / 2 }; };
    const A = cam(29.66, 26.42, 101.6, 103.6), B = cam(28.70, 27.84, 102.05, 102.78);
    const part = (o, a, b) => {
      const t = o.c[o.c.length - 1], p = a * t, q = b * t, r = [];
      for (let i = 0; i < o.l.length; i++) {
        if (o.c[i] >= p && o.c[i] <= q) r.push(o.l[i]);
        else if (o.c[i] > q) {
          if (i) {
            const f = (q - o.c[i - 1]) / (o.c[i] - o.c[i - 1]);
            r.push([lerp(o.l[i - 1][0], o.l[i][0], f), lerp(o.l[i - 1][1], o.l[i][1], f)]);
          }
          break;
        }
      }
      return r;
    };
    const F = Object.fromEntries(D.geo.fast.map(f => [f[0], f]));
    const kpiEl = g.closest('.pin')?.querySelector('.live-kpi');
    const MAP_KPI = [
      ['15 站', '老成昆北段顺山盘绕（1970 通车）'],
      ['新线 4 站', '新线选取 4 座动车站 · 冕宁两线共站'],
      ['7 座 ≥2,000m 小站', '全留在老成昆北段 · 去动车站平均 43.4 公里']
    ];
    let lastK = -1;

    const upd = p => {
      if (kpiEl) {
        const ki = clamp(Math.floor(p), 0, 2);
        if (ki !== lastK) { lastK = ki; kpiEl.innerHTML = `<b>${MAP_KPI[ki][0]}</b><span>${MAP_KPI[ki][1]}</span>`; }
      }
      if (Math.abs(p - last) < .002) return;
      last = p;
      const k = seg(p, .95, 1.55), z = Math.exp(lerp(Math.log(A.z), Math.log(B.z), k));
      const kk = (1 / A.z - 1 / z) / (1 / A.z - 1 / B.z) || 0;
      const cx = lerp(A.x, B.x, kk), cy = lerp(A.y, B.y, kk);
      const ax = area[0] + area[2] / 2, ay = area[1] + area[3] / 2;
      const sx = u => ax + (u - cx) * z, sy = v => ay + (v - cy) * z;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.lineJoin = c.lineCap = 'round';
      if (im.complete && im.naturalWidth) { c.globalAlpha = .88; c.drawImage(im, sx(0), sy(0), IW * z, IH * z); }
      if (k > .01 && hiIm.complete && hiIm.naturalWidth) { c.globalAlpha = Math.min(.92, k * 3.6); c.drawImage(hiIm, sx(X(HB[2])), sy(Y(HB[0])), (X(HB[3]) - X(HB[2])) * z, (Y(HB[1]) - Y(HB[0])) * z); }
      c.globalAlpha = 1;

      const st = (l, w, col, d, al = 1) => {
        if (l.length < 2) return;
        c.save(); c.globalAlpha = al; c.beginPath();
        l.forEach((q, i) => i ? c.lineTo(sx(q[0]), sy(q[1])) : c.moveTo(sx(q[0]), sy(q[1])));
        c.lineWidth = w; c.strokeStyle = col; c.setLineDash(d || []); c.stroke(); c.restore();
      };
      legend.hidden = k <= .35 || !roadPaths;
      if (roadPaths && k > .35) {
        c.save(); c.translate(sx(0), sy(0)); c.scale(z, z);
        for (const { path, name } of roadPaths) {
          const numbered = name === 'numbered', rural = name === 'rural';
          c.lineWidth = (numbered ? 1.3 : rural ? .75 : .85) / z;
          c.globalAlpha = seg(k, .35, .95) * (numbered ? .65 : rural ? .45 : .44);
          c.strokeStyle = '#7d6e5b';
          c.stroke(path);
        }
        c.restore();
      }
      RIV.forEach(r => st(r, lerp(1.6, 2.6, k), '#6e9cae', null, .82));
      const a1 = seg(p, 0, .28), a2 = seg(p, .2, .52), a3 = seg(p, .5, .88), w = N ? 3.6 : 4.8;
      const n1 = part(LN, 0, a1), n2 = part(LS, 0, a2);
      st(n1, w + 3, C.paper); st(n1, w, '#6e8c7b');
      st(n2, w + 3.2, C.paper); st(n2, w, C.green2);
      if (a3 > 0) NEU.forEach(o => { const l = part(o, 0, a3); st(l, w + 2.6, C.paper); st(l, w - .4, C.fast); });

      const lab = (t, lo, la, o = {}) => {
        const u = sx(X(lo)) + (o.dx || 0), v = sy(Y(la)) + (o.dy || 0);
        c.save();
        c.globalAlpha = o.al === undefined ? 1 : o.al;
        c.font = `${o.w || 600} ${o.s || 14}px "PingFang SC","Noto Sans SC",sans-serif`;
        c.textAlign = o.a || 'left'; c.textBaseline = 'middle';
        c.lineWidth = 4.6; c.strokeStyle = 'rgba(247,242,231,.95)'; c.strokeText(t, u, v);
        c.fillStyle = o.f || C.ink; c.fillText(t, u, v);
        c.restore();
      };
      const dot = (lo, la, r, fill, ring, sq, al = 1) => {
        c.save(); c.globalAlpha = al; c.beginPath();
        const u = sx(X(lo)), v = sy(Y(la));
        sq ? c.rect(u - r, v - r, r * 2, r * 2) : c.arc(u, v, r, 0, 7);
        c.fillStyle = fill; c.fill(); c.lineWidth = 2; c.strokeStyle = ring; c.stroke();
        c.restore();
      };
      const hi = seg(p, 1.88, 2.25), out = 1 - seg(p, .92, 1.25), zin = seg(p, 1.3, 1.6);
      const dimOthers = 1 - hi * .66;
      if (a1 > .9) D.geo.nst.forEach(s => dot(s[2], s[1], lerp(2.4, 4.2, k), C.paper, '#6e8c7b', 0, dimOthers));
      if (a2 > .9) S.forEach(s => {
        const isHi = s.e >= 2000;
        const h = hi * (isHi ? 1 : 0);
        dot(s.ll[1], s.ll[0], lerp(2.4, N ? 4.2 : 5.6, k) + h * (N ? 1.8 : 3.2), h > .5 ? C.red : C.paper, h > .5 ? C.paper : C.green2, 0, isHi ? 1 : dimOthers);
      });
      if (a3 > .9) D.geo.fast.forEach(f => dot(f[2], f[1], lerp(3.2, N ? 5.2 : 6.6, k), C.paper, C.fast, 1, 1));

      const big = N ? 14 : 17;
      if (out > 0) {
        lab('峨眉', 103.5203, 29.5873, { dx: -10, a: 'right', s: big, al: out });
        lab('普雄', 102.6485, 28.5182, { dx: 12, s: big, al: out });
        lab('西昌', 102.2223, 27.8804, { dx: 12, s: big, al: out });
        lab('攀枝花南', 101.7464, 26.4714, { dx: 12, s: big, al: out });
        lab('峨眉—普雄慢车', 102.86, 29.02, { dx: N ? 14 : 34, s: big - 2, f: '#33604a', al: out * a1 });
        lab('普雄—攀枝花南慢车', 102.32, 27.28, { dx: 14, s: big - 2, f: C.green2, al: out * a2 });
        lab('新成昆动车', 102.16, 28.02, { dx: -14, a: 'right', s: big - 2, f: C.fast, al: out * seg(p, .62, .85) });
      }
      if (zin > 0) {
        const left = ['瓦祖', '新凉', '联合乡', '月华', '冕宁'];
        const mobileKeep = ['普雄', '尼波', '乐武', '红峰', '沙马拉达', '喜德', '冕宁', '西昌'];
        S15.forEach(s => {
          if (N && !mobileKeep.includes(s.n)) return;
          const isHi = s.e >= 2000;
          const l = left.includes(s.n), h = isHi && hi > .5;
          const o = { al: zin * (isHi || s.n === '普雄' || s.n === '西昌' || s.n === '冕宁' ? 1 : dimOthers), s: h ? (N ? 13 : 16) : (N ? 12 : 14.5), w: h ? 700 : 500, f: h ? C.red : C.ink, dx: l ? -12 : 12, a: l ? 'right' : 'left' };
          if (s.n === '联合乡') { o.a = 'center'; o.dx = 8; o.dy = -17; }
          if (s.n === '喜德') { o.a = 'center'; o.dx = 2; o.dy = -17; }
          if (s.n === '冕山') { o.a = 'center'; o.dx = 6; o.dy = 18; }
          if (s.n === '冕宁') { o.dy = 4; o.f = C.fast; o.w = 700; }
          if (s.n === '乐武') o.dy = -6;
          if (s.n === '红峰') o.dy = 6;
          if (s.n === '瓦祖') { o.a = 'left'; o.dx = -4; o.dy = 18; }
          lab(h && !N ? `${s.n} ${Math.round(s.e)}m` : s.n === '冕宁' ? (W < 1250 ? '冕宁站' : '冕宁站（共用）') : s.n, s.ll[1], s.ll[0], o);
        });
        [['越西', 12, 0, 0, '12趟/日'], ['喜德西', -10, 16, 1, '4趟/日'], ['西昌西', -12, 0, 1, '']].forEach(q =>
          lab(q[0] + '站' + (!N && q[4] ? ' · ' + q[4] : ''), F[q[0]][2], F[q[0]][1], { al: zin, s: N ? 13 : 15.5, w: 700, f: C.fast, dx: q[1], dy: q[2], a: q[3] ? 'right' : 'left' }));
        // 地貌特征轻标：河谷平坝 vs 2000m+ 深山褶皱带（避开第 3 步红峰接驳引线）
        if (!N) {
          lab('安宁河谷平坝 · ≈1,500m', 102.07, 28.04, { al: zin * .84, s: 12, w: 600, f: '#4a6b5d', a: 'right' });
          lab('大凉山深山褶皱 · 2,000–3,600m', 102.71, 28.56, { al: zin * (1 - hi * .55) * .86, s: 12, w: 600, f: '#8a5534', a: 'left' });
        }
      }
      if (hi > 0) ['尼波', '乐武', '红峰'].forEach((n, i) => {
        const s = by(n), u = sx(X(s.ll[1])), v = sy(Y(s.ll[0])), u2 = sx(X(F['越西'][2])), v2 = sy(Y(F['越西'][1]));
        const b = -(N ? 22 : 54) - i * (N ? 16 : 40);
        c.save(); c.globalAlpha = hi; c.beginPath(); c.moveTo(u, v); c.quadraticCurveTo((u + u2) / 2 + b, (v + v2) / 2, u2, v2);
        c.lineWidth = 2.2; c.strokeStyle = C.red; c.setLineDash([4, 5]); c.stroke(); c.restore();
        if (n === '红峰') ['红峰 → 越西动车站', `${s.rk} 公里 · 开车 ${dur(s.rm)}`].forEach((t, j) => lab(t, s.ll[1], s.ll[0], {
          dx: Math.min(W - (N ? 12 : 112), u + 204) - u, dy: (N ? 76 : 118) + j * 21,
          a: 'right', s: N ? 12.5 : 14.5, w: 700, f: C.red, al: hi
        }));
      });
      // 专业分层设色图例（置于地图区左上空旷山地，完全避开西昌西站）＋指北针
      if (!N) {
        const bx = area[0] + 10, by0 = area[1] + 12, bw0 = 196, bh0 = 100;
        c.save();
        c.fillStyle = 'rgba(248,244,234,.93)';
        c.fillRect(bx, by0, bw0, bh0);
        c.strokeStyle = '#b9b0a0'; c.lineWidth = .9;
        c.strokeRect(bx, by0, bw0, bh0);
        c.fillStyle = C.ink; c.font = '700 11px "PingFang SC",sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top';
        c.fillText('图例 · SRTM 分层设色地形', bx + 10, by0 + 8);
        const gx0 = bx + 10, gy0 = by0 + 26, gw = bw0 - 20;
        const ramp = c.createLinearGradient(gx0, 0, gx0 + gw, 0);
        ramp.addColorStop(0, '#d6e4c8'); ramp.addColorStop(.35, '#f1e9d1'); ramp.addColorStop(.68, '#ecd8b8'); ramp.addColorStop(1, '#e1c5a8');
        c.fillStyle = ramp; c.fillRect(gx0, gy0, gw, 7);
        c.strokeStyle = '#b4a998'; c.lineWidth = .6; c.strokeRect(gx0, gy0, gw, 7);
        c.font = '600 8.5px "SF Mono",Menlo,monospace'; c.fillStyle = '#6f6559';
        c.fillText('1,000m', gx0, gy0 + 9);
        c.textAlign = 'center'; c.fillText('2,000m+', gx0 + gw * .54, gy0 + 9);
        c.textAlign = 'right'; c.fillText('3,600m', gx0 + gw, gy0 + 9);
        c.textAlign = 'left';
        c.fillStyle = C.green2; c.font = '700 11px "PingFang SC",sans-serif';
        c.fillText('━ 老成昆慢车（1970）', bx + 10, by0 + 56);
        c.fillStyle = C.fast;
        c.fillText('━ 新成昆动车（2022）', bx + 10, by0 + 75);
        // 指北针（地图区右上）
        const nx = area[0] + area[2] - 18, ny = area[1] + 24;
        c.fillStyle = '#3a332b';
        c.beginPath(); c.moveTo(nx, ny - 10); c.lineTo(nx + 4.5, ny + 4); c.lineTo(nx, ny + 1); c.closePath(); c.fill();
        c.strokeStyle = '#3a332b'; c.lineWidth = .9;
        c.beginPath(); c.moveTo(nx, ny - 10); c.lineTo(nx - 4.5, ny + 4); c.lineTo(nx, ny + 1); c.closePath(); c.stroke();
        c.font = '700 9.5px "SF Mono",Menlo,monospace'; c.textAlign = 'center'; c.textBaseline = 'bottom';
        c.fillText('N', nx, ny - 11);
        c.restore();
      }
      if (!N) { const f = c.createLinearGradient(0, H - 90, 0, H); f.addColorStop(0, C.paper + '00'); f.addColorStop(1, C.paper); c.fillStyle = f; c.fillRect(0, H - 90, W, 91); }
      {
        const kmpx = 1 / (111.32 * Math.cos(28.2 * Math.PI / 180) / (IW / (Ee - Ww)) / z);
        const L = k > .5 ? 10 : 50, bw = L * kmpx, bx = N ? W - 14 - bw : W - 120 - bw, yy = H - (N ? 18 : 26);
        c.fillStyle = C.ink; c.fillRect(bx, yy, bw, 2); c.fillRect(bx, yy - 5, 2, 7); c.fillRect(bx + bw - 2, yy - 5, 2, 7);
        c.font = '600 12px "PingFang SC",sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(247,242,231,.94)';
        c.strokeText(`${L} 公里`, bx + bw / 2, yy - 9); c.fillText(`${L} 公里`, bx + bw / 2, yy - 9);
      }
    };
    return upd;
  };

  /* ---------- 图 5：三种车厢剖面（无方框圆点引线＋仅当前激活节显示＋手机端无框浅砂标签） ---------- */
  ST.cars = (g, W, H, N) => {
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
    const cs = CARS.map(car);
    let tot = 0;
    cs.forEach((c, i) => { if (i) tot += GAP; c.left = tot - c.x0; tot += c.iw; });

    const PINS_DESK = [
      [[.26, .58, '① 拆座大件区（普速 ≤160cm）'], [.51, .35, '② “集市通”信息屏'], [.76, .52, '③ 13 号流动集市车厢']],
      [[.25, .52, '① 靠窗浅木学习长桌'], [.51, .35, '② 两对车轮换 8,800 册'], [.76, .54, '③ 喜德每周 700+ 学生']],
      [[.26, .64, '① 防滑地沟与排泄口'], [.51, .48, '② 拴畜栏杆（一趟可运 50+ 只）'], [.76, .35, '③ 14 号专厢 · 免收运费']]
    ];
    const PINS_MOB = [
      ['① 拆座大件区 ≤160cm', '② 集市通信息屏', '③ 13 号流动集市'],
      ['① 贴窗学习长桌', '② 两对车 8,800 册', '③ 喜德每周 700+ 学生'],
      ['① 防滑地沟', '② 拴栏可运 50+ 只', '③ 14 号厢 · 免运费']
    ];
    const callouts = (c, k) => {
      if (N) return '';
      const list = PINS_DESK[k] || [];
      const fs = 14, ph = 28, ty = -18;
      return `<g class="car-pins" data-ci="${k}" style="transition:opacity .25s ease">` + list.map(([rx, ry, txt]) => {
        const px = c.x0 + rx * c.iw, py = c.y0 + ry * c.ih;
        const bw = txt.length * 14.2 + 22;
        return `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${px.toFixed(1)}" y2="${(ty + ph / 2).toFixed(1)}" stroke="${C.red}" stroke-width="1.4" stroke-dasharray="3 3" opacity=".8"/>`
          + `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" fill="${C.red}" stroke="#f7f2e7" stroke-width="2"/>`
          + `<rect x="${(px - bw / 2).toFixed(1)}" y="${(ty - ph / 2).toFixed(1)}" width="${bw.toFixed(1)}" height="${ph}" rx="14" fill="#eee6d6"/>`
          + `<text x="${px.toFixed(1)}" y="${(ty + fs * .35).toFixed(1)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${C.green2}" font-family="PingFang SC,Noto Sans SC,sans-serif">${txt}</text>`;
      }).join('') + `</g>`;
    };

    const topPad = N ? 12 : 46;
    const sc = N
      ? Math.min((W - 10) / CW, (H - 72) / (CH + topPad))
      : clamp(Math.min((W - 44) / CW, (H - 28) / (CH + topPad)), .46, .92);
    const svgH = (CH + topPad) * sc;
    const top = N ? 34 : Math.max(28, Math.round((H - svgH) / 2 + 8));
    const ground = `<defs><pattern id="cslp" width="24" height="14" patternUnits="userSpaceOnUse"><rect width="12" height="14" fill="#5b4634"/><rect x="12" width="12" height="14" fill="#a08561"/></pattern><linearGradient id="cgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c8762"/><stop offset=".45" stop-color="#b8a47c" stop-opacity=".65"/><stop offset="1" stop-color="#f7f2e7" stop-opacity="0"/></linearGradient></defs><rect x="-6000" y="436" width="${tot + 12000}" height="560" fill="url(#cgr)"/><rect x="-6000" y="423" width="${tot + 12000}" height="14" fill="url(#cslp)"/><path d="M-6000 422H${tot + 6000}" stroke="#3b342d" stroke-width="4"/>`;
    g.innerHTML = `<div class="c-sky"><img src="img/scenes/anning-far.webp" alt=""></div><div class="c-tag" style="top:${N ? 4 : Math.max(4, top - 28)}px"></div><div class="c-train"><svg viewBox="0 -${topPad} ${tot} ${CH + topPad}" width="${tot * sc}" height="${svgH}" aria-hidden="true">${ground}${cs.map((c, k) => `<g transform="translate(${c.left},0)">${c.s}${callouts(c, k)}</g>`).join('')}</svg></div>${N ? `<div class="c-mob-pins" style="top:${Math.round(top + svgH + 10)}px"></div>` : ''}`;
    const tr = g.querySelector('.c-train'), skyb = g.querySelector('.c-sky'), sky = g.querySelector('.c-sky img'), tag = g.querySelector('.c-tag');
    const pinGroups = [...g.querySelectorAll('.car-pins')];
    const mobPins = g.querySelector('.c-mob-pins');
    const TAG = ['普通车厢与流动集市 · 车上卖彝绣', '1–3 号学习车厢 · 移动的教室', '14 号活畜专厢 · 人畜分离'];
    const fit = CW * sc < W, f0 = fit ? .5 : clamp(W / 2 / sc / CW, 0, .5) + .01, f1 = 1 - f0;
    const kpiEl = g.closest('.pin')?.querySelector('.live-kpi');
    const CAR_KPI = [
      ['普通与集市车厢', '2018 改装 7 节大件区 · 2023 升级 13 号流动集市'],
      ['8,800 册', '两对慢车累计投放并轮换图书 · 喜德每周 700+ 学生'],
      ['14 号专厢 · 免运费', '鸡鸭牛羊单独安放 · 排泄沟与拴栏人畜分离']
    ];
    let lastK = -1;
    return p => {
      const q = Math.max(0, p);
      const k = Math.min(Math.floor(q), 2), u = q - k, mv = k < 2 ? seg(u, .78, 1) : 0;
      const activeIdx = mv > .5 ? k + 1 : k;
      if (activeIdx !== lastK) {
        lastK = activeIdx;
        if (kpiEl) kpiEl.innerHTML = `<b>${CAR_KPI[activeIdx][0]}</b><span>${CAR_KPI[activeIdx][1]}</span>`;
        pinGroups.forEach(pg => { pg.style.opacity = (+pg.dataset.ci === activeIdx ? '1' : '0'); });
        if (mobPins) mobPins.innerHTML = PINS_MOB[activeIdx].map(t => `<span>${t}</span>`).join('');
      }
      const f = lerp(f0, f1, clamp((u - .1) / .66, 0, 1));
      const a = cs[k].left + cs[k].x0 + f * cs[k].iw;
      const next = cs[Math.min(2, k + 1)], b = next.left + next.x0 + f0 * next.iw;
      const X = W / 2 - lerp(a, b, mv) * sc;
      tr.style.transform = `translate3d(${X.toFixed(1)}px,${top.toFixed(1)}px,0)`;
      skyb.style.height = (top + 447 * sc).toFixed(1) + 'px';
      tag.textContent = TAG[activeIdx];
      tag.style.opacity = mv ? Math.abs(mv - .5) * 2 : 1;
      sky.style.transform = `translateX(${(-q / 3 * 24).toFixed(2)}%)`;
    };
  };

  /* ---------- 图 6：Marey 双向运行图（无框极简线＋暖姜金赶集光带＋约 12:30 交会＋0 碰撞） ---------- */
  ST.marey = (g, W, H, N) => {
    const cw = Math.min(W, N ? W : 1020), ox = (W - cw) / 2;
    const barH = N ? 90 : 68;
    const svgH = Math.max(216, H - barH);
    const L = ox + (N ? 52 : 106), R = ox + cw - (N ? 14 : 60);
    const top = N ? 46 : 52, bot = svgH - (N ? 22 : 28);
    const t0 = 420, t1 = 1080;
    const x = m => L + (m - t0) / (t1 - t0) * (R - L);
    const y = km => top + km / 376 * (bot - top);
    const stops = D.stops, byName = n => stops.find(s => s.n === n);

    let s = '';
    s += `<line x1="${L}" y1="14" x2="${L + 20}" y2="14" stroke="${C.green2}" stroke-width="3.2"/>`
      + T(L + 26, 18, '南下 V6533', { s: N ? 10.5 : 12.5, w: 700, f: C.green2 });
    const l2x = N ? L + 98 : L + 124;
    s += `<line x1="${l2x}" y1="14" x2="${l2x + 20}" y2="14" stroke="${C.red}" stroke-width="2.6"/>`
      + T(l2x + 26, 18, '北上 V6534', { s: N ? 10.5 : 12.5, w: 700, f: C.red });
    if (!N) {
      s += `<rect x="${L + 236}" y="7" width="18" height="12" rx="2" fill="${C.gold}" opacity=".35"/>`
        + T(L + 260, 18, '当天可往返赶集时间窗（交会点以北）', { s: 12, f: C.earth, w: 600 });
    }
    const hrs = N ? [7, 9, 11, 13, 15, 17] : [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
    hrs.forEach(h => {
      const X = x(h * 60);
      s += `<path d="M${X.toFixed(1)} ${top}V${bot}" stroke="${C.line}" stroke-dasharray="2 4" opacity=".75"/>`;
      const anchor = h === 7 ? 'start' : h === 18 ? 'end' : 'middle';
      s += T(X + (h === 7 ? 2 : h === 18 ? -2 : 0), top - 14, `${String(h).padStart(2, '0')}:00`, { a: anchor, s: N ? 10 : 11.5, f: C.muted, w: 500 });
    });
    const keyNames = N
      ? ['普雄', '红峰', '喜德', '西昌', '德昌', '攀枝花南']
      : ['普雄', '红峰', '喜德', '冕宁', '西昌', '德昌', '米易', '攀枝花南'];
    keyNames.forEach(n => {
      const st = byName(n);
      if (!st) return;
      const Y = y(st.km), isMkt = ['喜德', '冕宁', '西昌'].includes(n);
      s += `<path d="M${L} ${Y.toFixed(1)}H${R}" stroke="${isMkt ? C.gold : C.line}" stroke-width="${isMkt ? 1.05 : 0.7}" opacity="${isMkt ? .65 : .45}"/>`;
      const lbl = n === '冕宁' ? '冕宁·泸沽' : n;
      const dy = !N ? (n === '普雄' ? 1 : n === '红峰' ? 4 : n === '喜德' ? 0 : n === '冕宁' ? 7 : 4) : (n === '红峰' ? 5 : 4);
      s += T(L - 8, Y + dy, lbl, { a: 'end', s: N ? 10.5 : 12, w: isMkt ? 700 : 500, f: isMkt ? C.ink : C.muted });
      if (!N && ['喜德', '西昌', '德昌', '攀枝花南'].includes(n)) {
        s += T(R + 6, Y + 4, `${st.km}km`, { a: 'start', s: 10.5, f: C.muted });
      }
    });
    const southPts = [], northPts = [];
    stops.forEach(st => { if (st.sa != null) southPts.push([x(st.sa), y(st.km)]); if (st.sd != null) southPts.push([x(st.sd), y(st.km)]); });
    [...stops].reverse().forEach(st => { if (st.na != null) northPts.push([x(st.na), y(st.km)]); if (st.nd != null) northPts.push([x(st.nd), y(st.km)]); });

    const northSeg = stops.slice(0, 16);
    const poly = [
      ...northSeg.map(st => [x(st.sa ?? st.sd), y(st.km)]),
      ...[...northSeg].reverse().map(st => [x(st.nd ?? st.na), y(st.km)])
    ];
    let winG = `<path d="${P(poly)}Z" fill="${C.gold}" opacity=".22"/>`;
    [
      ['喜德', '305 分', C.green2, -9, 'mid'],
      ['冕宁', '235 分', C.green2, 4, 'right'],
      ['西昌', '132 分', C.green2, -8, 'mid'],
      ['西昌南', N ? '99 分' : '西昌南 99 分（末站）', C.red, N ? 14 : 16, 'mid']
    ].forEach(([n, txt, col, yOff, pos]) => {
      const st = byName(n), x1 = x(st.sa), x2 = x(st.nd), Y = y(st.km);
      winG += `<line x1="${x1.toFixed(1)}" y1="${Y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${Y.toFixed(1)}" stroke="${col}" stroke-width="${n === '西昌南' ? 6 : 4.2}" opacity=".45"/>`;
      winG += `<circle cx="${x1.toFixed(1)}" cy="${Y.toFixed(1)}" r="3.4" fill="${C.green2}" stroke="${C.paper}" stroke-width="1.1"/>`;
      winG += `<circle cx="${x2.toFixed(1)}" cy="${Y.toFixed(1)}" r="3.4" fill="${C.red}" stroke="${C.paper}" stroke-width="1.1"/>`;
      const tx = pos === 'right' ? x2 + 9 : (x1 + x2) / 2;
      const anchor = pos === 'right' ? 'start' : 'middle';
      winG += T(tx, Y + yOff, txt, { a: anchor, s: N ? 9.8 : 11.5, w: 700, f: col, h: 5 });
    });
    s += `<g id="mrWin" opacity="0">${winG}</g>`;
    s += `<path id="mrS" d="${P(southPts)}" fill="none" stroke="${C.green2}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>`;
    const xcn = byName('西昌南');
    s += `<g id="mrDwell" opacity="0"><circle cx="${x(xcn.sa).toFixed(1)}" cy="${y(xcn.km).toFixed(1)}" r="4.2" fill="${C.green2}" stroke="${C.paper}" stroke-width="1.5"/>`
      + T(x(xcn.sa) - 8, y(xcn.km) + 16, '西昌南停 24 分', { a: 'end', s: N ? 10 : 11.5, w: 700, f: C.green2, h: 4 }) + `</g>`;
    s += `<path id="mrN" d="${P(northPts)}" fill="none" stroke="${C.red}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
    const crossX = x(750), crossY = y(204);
    let crG = `<circle cx="${crossX.toFixed(1)}" cy="${crossY.toFixed(1)}" r="5.6" fill="${C.paper}" stroke="${C.ink}" stroke-width="2.2"/>`;
    if (!N) {
      const bx = Math.min(R - 236, crossX + 26), by0 = crossY - 12;
      crG += `<line x1="${(crossX + 7).toFixed(1)}" y1="${crossY.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${(by0 + 18).toFixed(1)}" stroke="${C.ink}" stroke-width="1.1" opacity=".55"/>`;
      crG += `<rect x="${bx.toFixed(1)}" y="${by0.toFixed(1)}" width="226" height="42" rx="3" fill="rgba(247,242,231,.94)"/>`;
      crG += T(bx + 10, by0 + 16, '西昌南—德昌区间交会（近似）', { s: 12, w: 700, f: C.red });
      crG += T(bx + 10, by0 + 33, '南下过西昌南难返 · 北上过德昌难返', { s: 10.8, f: C.ink });
    } else {
      crG += T(crossX + 12, crossY + 4, '交会近似 · 过站难当天返', { s: 10.5, w: 700, f: C.red, h: 4 });
    }
    s += `<g id="mrCross" opacity="0">${crG}</g>`;
    stops.forEach(st => {
      const Y = y(st.km);
      const stay = st.sa != null && st.nd != null ? st.nd - st.sa : null;
      const stayTxt = stay == null ? '始发/终到站' : stay > 0 ? `当天往返时刻表间隔：<b>${dur(stay)}（${stay} 分钟）</b>` : '位于交会点以南，从普雄当天无法往返';
      s += hit(L, Y - 7, R - L, 14, `<b>${st.n}站</b>（${st.km} 公里 · 海拔 ${Math.round(st.e)} 米）<br>南下 V6533：${st.sa == null ? hm(st.sd) + ' 始发' : hm(st.sa) + ' 到' + (st.sd ? ' / ' + hm(st.sd) + ' 开' : ' 终到')}<br>北上 V6534：${st.na == null ? hm(st.nd) + ' 始发' : hm(st.na) + ' 到' + (st.nd ? ' / ' + hm(st.nd) + ' 开' : ' 终到')}<br>${stayTxt}`);
    });

    const mk3 = (D.t29 && D.t29.markets3) || [];
    const barsHtml = `<div class="mr-bars" id="mrBars" aria-label="三层集市当天往返时间窗">${mk3.map(m => `
      <div class="mr-b${m.tight ? ' is-tight' : ''}">
        <div class="mr-b-head"><b>${m.n}</b><em>${m.arr}–${m.dep}</em></div>
        <div class="mr-b-track"><i style="width:${(m.mins / 305 * 100).toFixed(1)}%"></i></div>
        <strong>${m.mins} 分钟</strong>
      </div>`).join('')}</div>`;

    g.innerHTML = `<div class="mr-svg">${svg(W, svgH, s)}</div>${barsHtml}`;
    const pS = g.querySelector('#mrS'), pN = g.querySelector('#mrN'), dw = g.querySelector('#mrDwell'), cr = g.querySelector('#mrCross'), wn = g.querySelector('#mrWin'), mb = g.querySelector('#mrBars');
    const lenS = pS.getTotalLength() || 1000, lenN = pN.getTotalLength() || 1000;
    pS.style.strokeDasharray = lenS; pN.style.strokeDasharray = lenN;
    const kpiEl = g.closest('.pin')?.querySelector('.live-kpi');
    const MR_KPI = [
      ['07:15 → 16:33', 'V6533 途中停 23 站，共停 92 分钟'],
      ['仅 26% 可当日往返', '先往南到西昌南为止，先往北到德昌为止'],
      ['305 / 235 / 132 / 99 分', '喜德 5时05分 · 泸沽 3时55分 · 西昌 132分 · 西昌南 99分']
    ];
    let lastK = -1;
    return p => {
      const a1 = seg(p, 0, .72), a2 = seg(p, .85, 1.65), a3 = seg(p, 1.82, 2.42);
      pS.style.strokeDashoffset = (lenS * (1 - Math.max(.06, a1))).toFixed(1);
      dw.setAttribute('opacity', seg(p, .45, .78).toFixed(2));
      pN.style.strokeDashoffset = (lenN * (1 - a2)).toFixed(1);
      cr.setAttribute('opacity', seg(p, 1.32, 1.72).toFixed(2));
      wn.setAttribute('opacity', a3.toFixed(2));
      if (mb) mb.classList.toggle('is-on', a3 > .35);
      if (kpiEl) {
        const ki = clamp(Math.floor(p), 0, 2);
        if (ki !== lastK) { lastK = ki; kpiEl.innerHTML = `<b>${MR_KPI[ki][0]}</b><span>${MR_KPI[ki][1]}</span>`; }
      }
    };
  };
})();
