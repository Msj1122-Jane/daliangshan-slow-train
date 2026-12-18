/* 竖向版滚动舞台：STAGE[名](容器, 宽, 高, 是否窄屏) → update(p)
   p 从 0 到步数 n，整数部分是第几步；画面跟着滚动走，往回滚就倒回去。 */
(function () {
  'use strict';
  const { D, C, clamp, lerp, sm, hm, dur, T, V, img, svg, P, train } = window.KIT;
  const ST = window.STAGE = {};
  const S = D.stops, S15 = S.slice(0, 15), by = n => S.find(s => s.n === n);
  const seg = (p, a, b) => sm((p - a) / (b - a));

  /* ---------- 同一个早上：动车和慢车 ---------- */
  ST.hour = (g, W, H, N) => {
    const cw = Math.min(W, 1240), ox = (W - cw) / 2, L = ox + (N ? 66 : 190), R = ox + cw - (N ? 22 : 60), x = km => L + km / 161 * (R - L);
    const yS = H - (N ? 78 : 92), yE = yS - clamp(H * .2, 54, 120), eh = N ? 25 : 46, ew = eh * 700 / 150, sh = N ? 18 : 34, sw = N ? 78 : 250;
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
    g.innerHTML = `<div class="h-sky"><img src="img/scenes/niuri-far.webp" alt=""><img src="img/scenes/anning-far.webp" alt=""></div><div class="h-clock"><b>07:15</b><span></span></div>` + svg(W, H, s);
    g.querySelector('.h-sky').style.height = yS + 4 + 'px';
    const q = k => g.querySelector(k), E = q('#gE'), Sl = q('#gS'), pE = q('#hE'), pS = q('#hS'), ck = q('.h-clock b'), cs = q('.h-clock span'), im = g.querySelectorAll('.h-sky img'), dots = g.querySelectorAll('.hst');
    const lab = (el, X, w) => { const t = el.querySelector('.lb'); t.setAttribute('text-anchor', X > W - (N ? 90 : 160) ? 'end' : 'middle'); t.setAttribute('x', X > W - (N ? 90 : 160) ? 0 : -w / 2); return t; };
    return p => {
      const t = p < 2 ? 60 * seg(p, .45, 1.35) : 60 + 175 * seg(p, 2.05, 2.75), e = Math.min(160 * t / 60, 161), k = km(435 + t), xe = x(e), xs = x(k);
      E.setAttribute('transform', `translate(${xe},${yE + 3})`); Sl.setAttribute('transform', `translate(${xs},${yS + 2})`);
      pE.setAttribute('d', `M${L} ${yE + 1}H${xe - 4}`); pS.setAttribute('d', `M${L} ${yS + 1}H${xs - 4}`);
      lab(E, xe, ew).textContent = t < 1 ? '动车' : t > 64 ? '动车早已到了' : `动车 ${Math.round(Math.min(e, 160))} 公里`; lab(Sl, xs, sw).textContent = t < 1 ? '慢车' : `慢车 ${Math.round(k)} 公里`;
      ck.textContent = hm(435 + t); cs.textContent = t < 1 ? '从普雄出发' : `出发后 ${dur(Math.round(t))}`;
      im[1].style.opacity = seg(p, 2.1, 2.8); dots.forEach((d, i) => d.setAttribute('fill', S15[i].km <= k + .01 ? C.red : C.hi));
    };
  };

  /* ---------- 地图 ---------- */
  ST.map = (g, W, H, N) => {
    const [Nn, Ss, Ww, Ee] = D.geo.box, IW = D.geo.px[0], IH = D.geo.px[1], me = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)), m0 = me(Nn), m1 = me(Ss);
    const X = lo => (lo - Ww) / (Ee - Ww) * IW, Y = la => (m0 - me(la)) / (m0 - m1) * IH, pr = l => l.map(q => [X(q[1]), Y(q[0])]);
    const cum = l => { const a = [0]; for (let i = 1; i < l.length; i++) a.push(a[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); return a; };
    const line = l => ({ l, c: cum(l) }), LN = line(pr(D.geo.N)), LS = line(pr(D.geo.S)), NEU = D.geo.neu.map(p => line(pr(p))), RIV = Object.values(D.geo.riv).flat().map(pr);
    const cv = document.createElement('canvas'), dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr; cv.style.cssText = `width:${W}px;height:${H}px`; g.innerHTML = ''; g.appendChild(cv);
    const c = cv.getContext('2d'), im = new Image(); let last = -1; im.onload = () => { const p = last; last = -1; upd(p < 0 ? 0 : p); }; im.src = 'img/ui/relief2.webp';
    // 放大后叠一层约 30 米精度的地形（_tools/v2_relief_hi.py），范围 N,S,W,E
    const HB = [28.84467, 27.68353, 101.95312, 103.00781], hiIm = new Image(); hiIm.onload = im.onload; hiIm.src = 'img/ui/relief-hi.webp';
    // 取景框：把一块经纬度范围放进画面右侧（窄屏放满）
    const area = N ? [8, 10, W - 16, H - 20] : [Math.max(W * .36, 440), 40, W - Math.max(W * .36, 440) - 120, H - 80];
    const cam = (n, s, w, e) => { const z = Math.min(area[2] / (X(e) - X(w)), area[3] / (Y(s) - Y(n))); return { z, x: (X(w) + X(e)) / 2, y: (Y(n) + Y(s)) / 2 }; };
    const A = cam(29.66, 26.42, 101.6, 103.6), B = cam(28.70, 27.84, 102.05, 102.78);
    const part = (o, a, b) => { const t = o.c[o.c.length - 1], p = a * t, q = b * t, r = []; for (let i = 0; i < o.l.length; i++) { if (o.c[i] >= p && o.c[i] <= q) r.push(o.l[i]); else if (o.c[i] > q) { if (i) { const f = (q - o.c[i - 1]) / (o.c[i] - o.c[i - 1]); r.push([lerp(o.l[i - 1][0], o.l[i][0], f), lerp(o.l[i - 1][1], o.l[i][1], f)]); } break; } } return r; };
    const F = Object.fromEntries(D.geo.fast.map(f => [f[0], f]));
    const upd = p => {
      if (Math.abs(p - last) < .002) return; last = p;
      const k = seg(p, .95, 1.55), z = Math.exp(lerp(Math.log(A.z), Math.log(B.z), k)), kk = (1 / A.z - 1 / z) / (1 / A.z - 1 / B.z) || 0, cx = lerp(A.x, B.x, kk), cy = lerp(A.y, B.y, kk);
      const ax = area[0] + area[2] / 2, ay = area[1] + area[3] / 2, sx = u => ax + (u - cx) * z, sy = v => ay + (v - cy) * z;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.lineJoin = c.lineCap = 'round';
      if (im.complete && im.naturalWidth) { c.globalAlpha = 1; c.drawImage(im, sx(0), sy(0), IW * z, IH * z); }
      if (k > .01 && hiIm.complete && hiIm.naturalWidth) { c.globalAlpha = Math.min(1, k * 4); c.drawImage(hiIm, sx(X(HB[2])), sy(Y(HB[0])), (X(HB[3]) - X(HB[2])) * z, (Y(HB[1]) - Y(HB[0])) * z); c.globalAlpha = 1; }
      const st = (l, w, col, d) => { if (l.length < 2) return; c.beginPath(); l.forEach((q, i) => i ? c.lineTo(sx(q[0]), sy(q[1])) : c.moveTo(sx(q[0]), sy(q[1]))); c.lineWidth = w; c.strokeStyle = col; c.setLineDash(d || []); c.stroke(); c.setLineDash([]); };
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
        [['越西', 12, 0], ['喜德西', -12, -8, 1], ['西昌西', -12, 0, 1]].forEach(q => lab(q[0] + '站', F[q[0]][2], F[q[0]][1], { al: zin, s: N ? 13 : 16, w: 700, f: C.red, dx: q[1], dy: q[2], a: q[3] ? 'right' : 'left' }));
      }
      if (hi > 0) ['尼波', '乐武', '红峰'].forEach((n, i) => { // 弧线只表示去哪个站，不是公路走向
        const s = by(n), u = sx(X(s.ll[1])), v = sy(Y(s.ll[0])), u2 = sx(X(F['越西'][2])), v2 = sy(Y(F['越西'][1])), b = -(N ? 24 : 54) - i * (N ? 18 : 40); c.globalAlpha = hi; c.beginPath(); c.moveTo(u, v); c.quadraticCurveTo((u + u2) / 2 + b, (v + v2) / 2, u2, v2); c.lineWidth = 2; c.strokeStyle = C.red; c.setLineDash([3, 6]); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
        if (n === '红峰' && W >= 1250) lab(`去越西站 ${s.rk} 公里，开车 ${dur(s.rm)}`, s.ll[1], s.ll[0], { dx: 12, dy: 26, s: 14.5, w: 700, f: C.red, al: hi });
        if (n === '红峰' && W < 1250) ['红峰去越西站', `${s.rk} 公里，${dur(s.rm)}`].forEach((t, j) => lab(t, s.ll[1], s.ll[0], { dx: W - (N ? 12 : 110) - u, dy: (N ? 92 : 122) + j * 19, a: 'right', s: 13.5, w: 700, f: C.red, al: hi }));
      });
      if (!N) { const f = c.createLinearGradient(0, H - 90, 0, H); f.addColorStop(0, C.paper + '00'); f.addColorStop(1, C.paper); c.fillStyle = f; c.fillRect(0, H - 90, W, 91); }
      { const kmpx = 1 / (111.32 * Math.cos(28.2 * Math.PI / 180) / (IW / (Ee - Ww)) / z), L = k > .5 ? 10 : 50, bw = L * kmpx, bx = N ? W - 14 - bw : W - 120 - bw, yy = H - (N ? 30 : 60); c.fillStyle = C.ink; c.fillRect(bx, yy, bw, 2); c.fillRect(bx, yy - 5, 2, 7); c.fillRect(bx + bw - 2, yy - 5, 2, 7); c.font = '500 13px "PingFang SC",sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(250,243,224,.9)'; c.strokeText(`${L} 公里`, bx + bw / 2, yy - 10); c.fillText(`${L} 公里`, bx + bw / 2, yy - 10); }
    };
    return upd;
  };

  /* ---------- 门到门 ---------- */
  ST.door = (g, W, H, N) => {
    const cw = Math.min(W - (N ? 28 : 80), W > 1700 ? 1260 : 1060), ox = (W - cw) / 2, L = ox + (N ? 0 : 84), R = ox + cw - (N ? 4 : 158), x = m => L + m / 256 * (R - L);
    const bh = N ? 32 : 46, sh = clamp((H - 2 * bh - (N ? 106 : 70)) / 2, 34, W > 1700 ? 236 : 176), y1 = (N ? 24 : 8) + sh, y2 = y1 + bh + (N ? 58 : 46) + sh;
    const px = D.d2d.find(r => r.n === '普雄'), hf = D.d2d.find(r => r.n === '红峰'), road = r => r.seg[0];
    const names = ['开车去越西站', '候车', '动车', '开车进城'], cols = [C.drive, C.wait, C.blue, C.drive], ih = N ? 50 : 92;
    // 两条路都长在画里：地面就是时间轴，走多久画多长
    const land = (id, src, y) => `<linearGradient id="${id}g"><stop offset=".9" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${id}m"><rect id="${id}r" x="${L}" y="${y - sh}" width="0" height="${sh + 2}" fill="url(#${id}g)"/></mask><image id="${id}" mask="url(#${id}m)" href="img/scenes/${src}" x="${L}" y="${y - sh}" width="${R - L}" height="${sh + 1}" preserveAspectRatio="xMinYMax slice"/>`;
    const who = (id, y, X) => `<g id="${id}" opacity="0">${img('icons/goat.webp', X, y - ih + 4, ih * .94, ih)}${img('icons/chicken.webp', X + ih * 1.02, y - ih * .7 + 4, ih * .58, ih * .7)}</g>`;
    let s = `<g id="dA">` + land('l1', 'sunshui-mid.webp', y1) + land('l2', 'pass-mid.webp', y2);
    s += T(N ? ox : L - 16, N ? y1 - sh - 7 : y1 + bh / 2 + 6, '坐慢车', { a: N ? 'start' : 'end', s: N ? 16 : 18, w: 700, f: C.green2 }) + T(N ? ox : L - 16, N ? y2 - sh - 7 : y2 + bh / 2 + 6, '换动车', { a: N ? 'start' : 'end', s: N ? 16 : 18, w: 700, f: C.blue });
    s += `<rect id="a0" y="${y1}" height="${bh}" fill="${C.wait}"/><rect id="a1" y="${y1}" height="${bh}" fill="${C.green}"/><g id="aT">${train(0, 0, N ? 22 : 38, N ? 108 : 226)}</g>`;
    s += T(0, y1 + bh / 2 + 5, '候车', { s: 14, a: 'middle', c: 'a0t' }) + T(0, y1 + bh / 2 + 6, '', { s: N ? 13 : 16, f: '#fff', a: 'middle', w: 600, c: 'a1t' }) + T(0, 0, '', { s: N ? 15 : 20, w: 700, f: C.green2, c: 'aS' });
    cols.forEach((c, i) => { s += `<rect id="b${i}" y="${y2}" height="${bh}" fill="${c}"/>` + T(0, y2 + bh / 2 + 5, '', { s: N ? 12 : 15, f: i === 1 ? C.ink : '#fff', a: 'middle', w: 600, c: 'bt' + i }); });
    s += `<g id="bB">${img('icons/bus.webp', -(N ? 50 : 86), -(N ? 26 : 45), N ? 50 : 86, N ? 26 : 45)}</g><g id="bE">${img('gm/emu1.webp', -(N ? 84 : 150), -(N ? 18 : 32), N ? 84 : 150, N ? 18 : 32)}</g>` + T(0, 0, '', { s: N ? 15 : 20, w: 700, f: C.blue, c: 'bS' });
    s += who('dY', y1, L + (N ? 8 : 40)) + who('dN', y2, L + (N ? 8 : 40)) + `<path id="dX" stroke="${C.red}" stroke-width="${N ? 4 : 6}" stroke-linecap="round" opacity="0"/></g>`;
    // 14 个站排在一起：往右是换动车省下的时间，往左是慢车更快
    const rh = Math.min((H - 50) / 14, W > 1700 ? 44 : 33), yt = 42, x0 = N ? W * .5 : W / 2 - 60, u = N ? (W - x0 - 84) / 112 : (cw * .5 - 20) / 112;
    s += `<g id="dC" opacity="0">` + T(x0 - 8, 24, '慢车更快', { a: 'end', s: 14, f: C.green2, w: 600 }) + T(x0 + 8, 24, '换动车更快', { s: 14, f: C.blue, w: 600 }) + `<path d="M${x0} 32V${yt + rh * 14}" stroke="${C.ink}"/>`;
    if (!N) s += `<path d="M${x0 + 60 * u} 32V${yt + rh * 14}" stroke="${C.line}" stroke-dasharray="4 5"/>` + T(x0 + 60 * u, 24, '省 1 小时', { a: 'middle', s: 13, f: C.muted });
    const nx = N ? ox + 15 : x0 - 50 * u - 84, dxp = N ? ox + 5 : nx + 12;
    s += `<circle cx="${N ? ox + 5 : nx - 150}" cy="20" r="${N ? 4.2 : 5}" fill="${C.red}" stroke="${C.hi}" stroke-width="1.4"/>` + T(N ? ox + 13 : nx - 142, 25, N ? '2000 米以上' : '海拔 2000 米以上', { s: 13, f: C.muted });
    D.d2d.forEach((r, i) => { const Y = yt + rh * (i + .5), w = Math.max(Math.abs(r.save) * u, 1.5), big = r.save >= 60, near = Math.abs(r.save) < 10, up = r.save > 0, e = by(r.n).e;
      const tip = `<b>${r.n}站</b>　海拔 ${Math.round(e)} 米<br>${r.seg[0] ? `开车去${r.fast}站 ${r.km} 公里，${dur(r.seg[0])}` : `老站和动车站是同一个站`}<br>换动车一共 ${dur(r.alt)}，坐慢车一共 ${dur(r.slow)}<br>${r.save > 0 ? `换动车省 ${dur(r.save)}` : r.save < 0 ? `坐慢车快 ${dur(-r.save)}` : '两种走法一样'}`;
      s += `<rect class="hit" x="${N ? 0 : nx - 90}" y="${Y - rh / 2}" width="${N ? W : W - (nx - 90) - 10}" height="${rh}" fill="#000" opacity="0" data-tip="${tip.replace(/"/g, '&quot;')}"/>`;
      s += `<circle cx="${dxp}" cy="${Y}" r="${N ? 4.2 : 5}" fill="${e >= 2000 ? C.red : C.hi}" stroke="${e >= 2000 ? C.hi : C.green2}" stroke-width="1.4"/>`;
      s += T(nx, Y + 5, r.n, { s: N ? 14 : 16, w: big ? 700 : 500, a: N ? 'start' : 'end', f: e >= 2000 ? C.red : C.ink }) + `<rect x="${up ? x0 : x0 - w}" y="${Y - rh * .31}" width="${w}" height="${rh * .62}" fill="${near ? '#b5a689' : up ? C.blue : C.green}"/>` + T(up || r.save === 0 ? x0 + w + 7 : x0 - w - 7, Y + 5, r.save === 0 ? '一样' : `${Math.abs(r.save)} 分钟`, { s: N ? 12.5 : 15, w: big ? 700 : 500, a: up || r.save === 0 ? 'start' : 'end', f: near ? C.muted : up ? C.blue : C.green2 }); });
    g.innerHTML = svg(W, H, s + '</g>');
    const q = k => g.querySelector(k), set = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); };
    // 合计写在条子右边；窄屏写在条子下面
    const total = (e, y, X, t) => { e.textContent = t; set(e, N ? { x: L, y: y + bh + 21 } : { x: X + 14, y: y + bh / 2 + 7 }); };
    return p => {
      const k = seg(p, 1, 1.4), grow = seg(p, -.1, .5), gr2 = seg(p, .15, .75), c = seg(p, 1.85, 2.05) * (1 - seg(p, 2.84, 3)), d = seg(p, 3, 3.25);
      set(q('#dA'), { opacity: 1 - c }); set(q('#dC'), { opacity: c }); q('#dC').style.pointerEvents = c > .5 ? 'auto' : 'none'; set(q('#dY'), { opacity: d }); set(q('#dN'), { opacity: d });
      const ride = lerp(px.ride, hf.ride, k) * grow, a = 20 * Math.min(grow * 3, 1), sg = [lerp(road(px), road(hf), k), 20, 46, 15].map(v => v * gr2), e1 = x(a + ride), e2 = x(sg.reduce((m, v) => m + v, 0));
      set(q('#a0'), { x: L, width: x(a) - L }); set(q('#a1'), { x: x(a), width: e1 - x(a) }); set(q('#aT'), { transform: `translate(${e1 - 6},${y1 + 1})` }); set(q('#l1r'), { width: e1 - L }); set(q('#l2r'), { width: e2 - L }); set(q('#l2'), { opacity: 1 - d * .72 });
      const t0 = q('.a0t'), t1 = q('.a1t'); t0.setAttribute('x', x(10)); t0.style.opacity = grow > .6 && !N ? 1 : 0; t1.setAttribute('x', x(20 + ride / 2)); t1.textContent = grow > .7 ? `${k < .5 ? '普雄' : '红峰'}到西昌，${dur(Math.round(ride))}` : '';
      const aS = q('.aS'), bS = q('.bS'); total(aS, y1, e1, d > .5 ? '可以带上车' : grow > .98 ? '共 ' + dur(Math.round(lerp(px.slow, hf.slow, k))) : '');
      let o = 0; sg.forEach((v, i) => { const w = x(o + v) - x(o), t = q('.bt' + i); set(q('#b' + i), { x: x(o), width: Math.max(w - 1, 0), opacity: 1 - d * .6 }); t.setAttribute('x', x(o + v / 2)); const n = `${Math.round(v)} 分钟`; t.textContent = gr2 < .9 || d > .2 ? '' : w > 148 ? `${names[i]} ${n}` : w > 100 && i === 2 ? `动车 ${n}` : w > 56 && i !== 1 ? n : w > 18 ? String(Math.round(v)) : ''; o += v; });
      set(q('#bB'), { transform: `translate(${x(sg[0]) - 4},${y2 + 1})`, opacity: 1 - d }); set(q('#bE'), { transform: `translate(${x(sg[0] + sg[1] + sg[2])},${y2 + 1})`, opacity: 1 - d * .55 });
      total(bS, y2, e2, d > .5 ? '不能随身带上车' : gr2 > .98 ? '共 ' + dur(Math.round(lerp(px.alt, hf.alt, k))) : ''); bS.setAttribute('fill', d > .5 ? C.red : C.blue);
      set(q('#dX'), { d: `M${L} ${y2 + bh / 2}H${lerp(L, e2, d)}`, opacity: d > 0 ? 1 : 0 });
    };
  };

  /* ---------- 运行图 ---------- */
  ST.marey = (g, W, H, N) => {
    const cw = Math.min(W - (N ? 20 : 90), W > 1700 ? 1280 : 1060), ox = (W - cw) / 2, L = ox + (N ? 62 : 108), R = ox + cw - (N ? 8 : 30), yT = 30, yB = H - 22, x = t => L + (t - 420) / 660 * (R - L), y = km => yT + km / 376 * (yB - yT);
    const pts = (a, b, rev) => { const o = []; (rev ? [...S].reverse() : S).forEach(s => { if (s[a] !== null) o.push([x(s[a]), y(s.km)]); if (s[b] !== null) o.push([x(s[b]), y(s.km)]); }); return o; };
    const G = pts('sa', 'sd'), Rr = pts('na', 'nd', 1), tx = 748.9, kx = 166 + 56 / 54 * (tx - 712); let s = '';
    s += `<defs><pattern id="mh" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="${C.hatch}"/><path d="M0 0V9" stroke="${C.hatch2}" stroke-width="3"/></pattern></defs>`;
    s += `<path id="mz" d="${P([[x(tx), y(kx)], ...G.filter(q => q[0] > x(tx)), [R, yB], [R, y(kx)]])}Z" fill="url(#mh)" opacity="0"/>`;
    for (let h = 7; h <= 18; h++) if (!N || h % 2 === 0 || h === 7) s += `<path d="M${x(h * 60)} ${yT}V${yB}" stroke="${C.line}"/>` + T(x(h * 60), yT - 11, h + (h === 7 ? ' 时' : ''), { a: 'middle', s: 13, f: C.muted });
    [['普雄'], ['沙马拉达'], ['喜德'], ['冕宁', N ? '泸沽' : '泸沽（冕宁站）'], ['西昌'], ['德昌'], ['米易'], ['攀枝花南']].forEach(q => { const a = by(q[0]); s += `<path d="M${L} ${y(a.km)}H${R}" stroke="#bfae8c"/>` + T(L - 9, y(a.km) + 5, q[1] || q[0], { a: 'end', s: N ? 13 : 15, w: 600 }); });
    const gap = (n, id, t) => { const a = by(n), x1 = x(a.sa), x2 = x(a.nd), Y = y(a.km), h = N ? 17 : 23, sm1 = x2 - x1 < (N ? 94 : 150); return `<g class="gp" id="${id}" opacity="0"><rect x="${x1}" y="${Y - h / 2}" width="${x2 - x1}" height="${h}" fill="${C.band}"/>${sm1 && N ? T(x2 + 6, Y + 5, t, { s: 13, w: 700, h: 4 }) : T((x1 + x2) / 2, Y + 5, t, { a: 'middle', s: N ? 13 : 15, w: 700 })}</g>`; };
    { const xn = by('西昌南'), mx = x((xn.sa + xn.sd) / 2), my = y(xn.km) + 3, lx = x(xn.sa) - (N ? 26 : 40), ly = my + (N ? 30 : 36); s += `<g id="mxn" opacity="0"><path d="M${mx} ${my}L${lx} ${ly - 12}" stroke="${C.green2}" stroke-width="1.2"/>${T(lx - 3, ly, `西昌南停 ${xn.sd - xn.sa} 分钟`, { a: 'end', s: N ? 13 : 15, w: 700, f: C.green2, h: 4 })}</g>`; }
    s += gap('喜德', 'g1', dur(305)) + gap('冕宁', 'g2', dur(235)) + gap('西昌', 'g3', dur(132));
    s += `<clipPath id="mc1"><rect id="mr1" x="${L}" y="0" width="0" height="${H}"/></clipPath><clipPath id="mc2"><rect id="mr2" x="${L}" y="0" width="0" height="${H}"/></clipPath>`;
    s += `<path clip-path="url(#mc1)" d="${P(G)}" fill="none" stroke="${C.green}" stroke-width="${N ? 3.4 : 4.4}" stroke-linejoin="round"/><path clip-path="url(#mc2)" d="${P(Rr)}" fill="none" stroke="${C.red}" stroke-width="${N ? 3.4 : 4.4}" stroke-linejoin="round"/>`;
    s += `<g id="mx" opacity="0"><circle cx="${x(tx)}" cy="${y(kx)}" r="9" fill="none" stroke="${C.ink}" stroke-width="2"/>${T(x(tx) + (N ? 12 : 16), y(kx) - (N ? 10 : 8), '12 时 29 分，两车交会', { s: N ? 12.5 : 14, w: 600, h: 4 })}</g>`;
    s += `<g id="t1">${T(0, 0, 'V6533 南下', { s: N ? 13 : 16, w: 700, f: C.green2, h: 5 })}</g><g id="t2">${T(0, 0, 'V6534 北上', { s: N ? 13 : 16, w: 700, f: C.red, h: 5, a: N ? 'start' : 'end' })}</g>`;
    s += `<g id="mt" opacity="0">${T(N ? R - 3 : (x(tx) + R) / 2 + 110, y(N ? 236 : 258), N ? '北上的车已开走' : '这一片，北上的车已经先开走了', { a: N ? 'end' : 'middle', s: N ? 13 : 16, w: 700, h: 5, f: C.ink })}${N ? '' : T((x(tx) + R) / 2 + 110, y(258) + 24, '坐慢车去，当天回不来', { a: 'middle', s: 14, h: 5 })}</g><g id="d1">${train(0, 6, N ? 15 : 22, N ? 46 : 92)}</g><g id="d2"><g transform="scale(-1,1)">${train(0, 6, N ? 15 : 22, N ? 46 : 92)}</g></g>`;
    g.innerHTML = svg(W, H, s);
    const q = k => g.querySelector(k), at = (l, X) => { for (let i = 1; i < l.length; i++) if (X <= l[i][0]) { const a = l[i - 1], b = l[i]; return [X, b[0] === a[0] ? b[1] : lerp(a[1], b[1], (X - a[0]) / (b[0] - a[0]))]; } return l[l.length - 1]; };
    const pos = (e, l, a, dy) => { const X = lerp(l[0][0], l[l.length - 1][0], a), c = at(l, X); e.setAttribute('transform', `translate(${c[0].toFixed(1)},${(c[1] + (dy || 0)).toFixed(1)})`); return X; };
    q('#t1').setAttribute('transform', `translate(${x(N ? 835 : 815)},${y(N ? 246 : 232)})`); q('#t2').setAttribute('transform', `translate(${x(N ? 600 : 575)},${y(N ? 326 : 322)})`);
    return p => {
      const a = seg(p, 0, .8), b = seg(p, 1, 1.75); q('#mr1').setAttribute('width', pos(q('#d1'), G, a) - L); q('#mr2').setAttribute('width', Math.max(pos(q('#d2'), Rr, b) - L, 0));
      q('#d1').style.opacity = a >= 1 ? 1 - seg(p, .85, 1) : 1; q('#d2').style.opacity = p < .95 ? 0 : b >= 1 ? 1 - seg(p, 1.78, 1.92) : 1;
      q('#t1').style.opacity = seg(p, .6, .8) * (1 - seg(p, 2.95, 3.1)); q('#mxn').style.opacity = seg(p, .78, .95) * (1 - .6 * seg(p, 2, 2.2)); q('#t2').style.opacity = seg(p, 1.3, 1.6); q('#mx').style.opacity = seg(p, 1.6, 1.8) * (1 - seg(p, 1.95, 2.1)) + seg(p, 2.95, 3.1);
      ['#g1', '#g2', '#g3'].forEach((k, i) => { q(k).style.opacity = seg(p, 2 + i * .16, 2.2 + i * .16) * (1 - .75 * seg(p, 3, 3.2)); }); q('#mz').style.opacity = q('#mt').style.opacity = seg(p, 3.05, 3.35);
    };
  };

  /* ---------- 走进慢车：剖开的三节车厢 ---------- */
  ST.cars = (g, W, H, N) => {
    // 三节剖面车厢是 Gemini 画的插画（v3 按跟车照片校准过），同一比例缩放，首尾挨着成一列；车轮落在 y=422 的轨面上
    const CH = 430, GAP = 10, K = 410 / 467, CARS = [['car1', 1328, 467], ['car2', 1344, 468], ['car3', 1344, 467]], CW = 1344 * K;
    const car = ([n, w, h]) => { const iw = w * K, ih = h * K, x0 = (CW - iw) / 2, y0 = 422 - ih; return { s: img(`gm/${n}.webp`, x0, y0, iw, ih), x0, y0, iw, ih }; };
    // 车外的一层：剖开的那一段先用车厢壁和一排车窗盖上。第三程开场从车外看整列车，镜头推近，车厢壁退掉
    const skin = c => {
      const bx = c.x0 + .143 * c.iw, by = c.y0 + .125 * c.ih, bw = .662 * c.iw, bh = .70 * c.ih, n = 6, ww = bw / n * .64, wh = bh * .36, wy = by + bh * .2;
      let s = `<g class="skin"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#41594c"/><path d="M${bx} ${by + 1}H${bx + bw}M${bx} ${by + bh - 1}H${bx + bw}" stroke="#25302a" stroke-width="2"/>`;
      s += `<path d="M${bx} ${c.y0 + .6 * c.ih}H${bx + bw}" stroke="#c9a24a" stroke-width="5"/>`;
      for (let i = 0; i < n; i++) { const x = bx + (i + .5) * bw / n - ww / 2; s += `<rect x="${x}" y="${wy}" width="${ww}" height="${wh}" rx="7" fill="#dcdccf" stroke="#a7aba3" stroke-width="5"/><path d="M${x} ${wy + wh * .42}h${ww}" stroke="#a7aba3" stroke-width="3"/>`; }
      return s + '</g>';
    };
    const cs = CARS.map(car);
    const sc = clamp(H * .94 / (CH + 26), .4, 1.16), tot = 3 * CW + 2 * GAP, y0 = H - CH * sc + 4, top = y0 - 26 * sc;
    const ground = `<defs><pattern id="cslp" width="24" height="14" patternUnits="userSpaceOnUse"><rect width="12" height="14" fill="#5b4634"/><rect x="12" width="12" height="14" fill="#a08561"/></pattern><linearGradient id="cgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c8762"/><stop offset=".45" stop-color="#b8a47c" stop-opacity=".8"/><stop offset="1" stop-color="#f3ecdb" stop-opacity="0"/></linearGradient></defs><rect x="-6000" y="436" width="${tot + 12000}" height="560" fill="url(#cgr)"/><rect x="-6000" y="423" width="${tot + 12000}" height="14" fill="url(#cslp)"/><path d="M-6000 422H${tot + 6000}" stroke="#3b342d" stroke-width="4"/>`;
    g.innerHTML = `<div class="c-sky"><img src="img/scenes/anning-far.webp" alt=""></div><div class="c-tag" style="top:${y0 - 8 * sc - 34}px"></div><div class="c-train"><svg viewBox="0 -26 ${tot} ${CH + 26}" width="${tot * sc}" height="${(CH + 26) * sc}" aria-hidden="true">${ground}${cs.map((c, k) => `<g transform="translate(${k * (CW + GAP)},0)">${c.s}${skin(c)}</g>`).join('')}</svg></div>`;
    const tr = g.querySelector('.c-train'), skyb = g.querySelector('.c-sky'), sky = g.querySelector('.c-sky img'), tag = g.querySelector('.c-tag'), sk = g.querySelectorAll('.skin'), TAG = ['普通车厢', '3 号车厢，学习车厢', '14 号车厢，家禽家畜专厢'];
    const stg = g.closest('.stage'), pre = stg && stg.querySelector('.steps li.pre') ? 1 : 0, ft = stg && stg.querySelector('.ft'), opn = stg && stg.querySelector('.open-in');
    const fit = CW * sc < W, f0 = fit ? .5 : clamp(W / 2 / sc / CW, 0, .5) + .01, f1 = 1 - f0;
    // 推镜头：对准第一节车厢中间，从看见整列车推到车厢占满画面
    const FU = CW * .5, FV = 205, z0 = N ? Math.min(1, W * 1.1 / (1.3 * CW * sc)) : Math.min(1, W * 1.04 / (tot * sc));
    const S1x = W / 2 - f0 * CW * sc + FU * sc, S1y = top + (FV + 26) * sc, S0x = N ? W / 2 : W / 2 + (FU - tot / 2) * sc * z0, S0y = H * (N ? .74 : .78);
    return p => {
      let X, Y, z = 1; const q = p - pre;
      if (q < 0) {
        const t = sm(clamp((p - .1) / .8, 0, 1)); z = Math.exp(lerp(Math.log(z0), 0, t)); const tt = z0 < 1 ? (z - z0) / (1 - z0) : 1;
        X = lerp(S0x, S1x, tt) - FU * sc * z; Y = lerp(S0y, S1y, tt) - (FV + 26) * sc * z;
      } else {
        const k = Math.min(Math.floor(q), 2), u = q - k, mv = k < 2 ? seg(u, .78, 1) : 0, f = lerp(f0, f1, clamp((u - .1) / .66, 0, 1)), a = (k * (CW + GAP) + f * CW), b = ((k + 1) * (CW + GAP) + f0 * CW);
        X = W / 2 - lerp(a, b, mv) * sc; Y = top; tag.textContent = TAG[mv > .5 ? k + 1 : k]; tag.style.opacity = mv ? Math.abs(mv - .5) * 2 : 1;
      }
      tr.style.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) scale(${z.toFixed(4)})`; skyb.style.height = (Y + 447 * sc * z).toFixed(1) + 'px';
      const sko = pre ? 1 - seg(p, .55, .92) : 0; sk.forEach(e => { e.style.opacity = sko; e.style.display = sko > 0 ? '' : 'none'; });
      if (pre) { if (q < 0) tag.style.opacity = 0; if (opn) opn.style.opacity = 1 - seg(p, .16, .42); if (ft) ft.style.opacity = seg(p, .82, 1); }
      sky.style.transform = `translateX(${(-Math.max(q, 0) / 3 * 24).toFixed(2)}%) scale(${(1 + .06 * (1 - seg(p, 0, pre))).toFixed(3)})`;
    };
  };
})();
