/* 时速40公里的承诺 · 长卷画师
   整条长卷都用代码画在一块 canvas 上：天空随时刻从天没亮到下午偏西变色，
   群山分五层视差，村落冒炊烟，老成昆的桥和隧道，绿皮车是主角。
   设计坐标：画面高 900，宽随屏幕；世界 x 与镜头 cx 同单位。 */
(function () {
  'use strict';
  const H = 900;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const sm = t => t * t * (3 - 2 * t);
  const hex = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const rgb = (c, a) => a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const WHITE = [255, 255, 255], BLACK = [0, 0, 0];

  /* ---------- 噪声 ---------- */
  function h1(i, s) { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
  function vn(u, s) { const i = Math.floor(u), f = u - i; return lerp(h1(i, s), h1(i + 1, s), sm(f)); }
  function fbm(u, s, o) { let v = 0, a = .5, f = 1, n = 0; for (let k = 0; k < (o || 4); k++) { v += a * vn(u * f, s + k * 17); n += a; a *= .5; f *= 2.03; } return v / n; }
  function ridged(u, s, o) { let v = 0, a = .5, f = 1, n = 0; for (let k = 0; k < (o || 4); k++) { const r = 1 - Math.abs(2 * vn(u * f, s + k * 13) - 1); v += a * r * r; n += a; a *= .5; f *= 2.1; } return v / n; }

  /* ---------- 一天的色板（按分钟插值） ---------- */
  // 水墨 + 矿物色：天空近纸色，山用花青、石青、墨绿层层淡出，不用亮蓝亮绿
  const KEYS = [
    { t: 395, sky: ['#0d121b', '#151c27', '#1f2834', '#2c3540'], stars: .8, cloud: ['#1b222c', '#28313c'], m: ['#2a323d', '#222a34', '#1a212a', '#12181e'], ground: '#17181a', grass: '#1a211e', fore: '#0a0c0d', light: '#8e9aab', win: 1, rim: .12, fog: '#333d49' },
    { t: 428, sky: ['#141b28', '#1f2836', '#3b3f4c', '#5b5560'], stars: .3, cloud: ['#2a303b', '#4a4650'], m: ['#3a404c', '#323845', '#283039', '#1c2522'], ground: '#25221f', grass: '#26302b', fore: '#101211', light: '#b0a090', win: .95, rim: .2, fog: '#4a4c56' },
    { t: 438, sky: ['#8796a6', '#b2b6bc', '#dccab4', '#ead9be'], stars: 0, cloud: ['#b8b2ae', '#e6d6c2'], m: ['#9a9ca8', '#7c8492', '#5b6668', '#3e4c40'], ground: '#5a4b3c', grass: '#4f5e45', fore: '#1d231b', light: '#e8c49a', win: .55, rim: .5, fog: '#e4d9c8' },
    { t: 472, sky: ['#687e96', '#9ea4b0', '#dcc3a6', '#ecdbbd'], stars: .03, cloud: ['#bcaaa0', '#ebdac4'], m: ['#9ea0ab', '#7f8796', '#5b6a6d', '#3d5043'], ground: '#655341', grass: '#56684a', fore: '#20271e', light: '#ecc592', win: .5, rim: .7, fog: '#e9ddcb' },
    { t: 535, sky: ['#7690a8', '#a3b4c1', '#d2d7d2', '#ece5d4'], stars: 0, cloud: ['#efe9dd', '#ebe3d3'], m: ['#a6b1bb', '#8696a2', '#647b73', '#4a6248'], ground: '#857059', grass: '#6a7c52', fore: '#283124', light: '#efdfbc', win: .18, rim: .45, fog: '#eee8dc' },
    { t: 665, sky: ['#6b8fad', '#9ab3c6', '#cad7dc', '#ebe7da'], stars: 0, cloud: ['#f1ece2', '#ece6da'], m: ['#a3b3c0', '#8299a9', '#5f7d74', '#4b6648'], ground: '#93785a', grass: '#6e8350', fore: '#293223', light: '#f2e6c8', win: .12, rim: .35, fog: '#efebe2' },
    { t: 760, sky: ['#6e8fab', '#9db4c5', '#cfd9da', '#ede7d6'], stars: 0, cloud: ['#f1ece1', '#ede5d6'], m: ['#a7b4c0', '#869aa9', '#627e75', '#4e6749'], ground: '#977b5c', grass: '#728551', fore: '#2b3324', light: '#f1e3c2', win: .12, rim: .35, fog: '#efe9df' },
    { t: 880, sky: ['#7290aa', '#a2b5c2', '#d6d8d0', '#efe5cf'], stars: 0, cloud: ['#f0e9db', '#ede2cd'], m: ['#acb3bf', '#8b99a8', '#677c74', '#527047'], ground: '#977a5a', grass: '#768550', fore: '#2c3323', light: '#f0dcb4', win: .14, rim: .4, fog: '#f0e7d6' },
    { t: 960, sky: ['#7a8fa6', '#a8b0b8', '#ddd0b5', '#efdcbb'], stars: 0, cloud: ['#efe3cf', '#ead6b8'], m: ['#b0afb9', '#8f97a6', '#6a7a74', '#55693f'], ground: '#93744f', grass: '#7a8049', fore: '#2c3021', light: '#eccf9c', win: .18, rim: .5, fog: '#eee0c8' },
    { t: 1012, sky: ['#7e8ca1', '#aca7aa', '#e1c9a2', '#ecd3a8'], stars: 0, cloud: ['#ecdcc6', '#e6cba6'], m: ['#b3aab3', '#9394a6', '#6e7874', '#596638'], ground: '#8e6c4a', grass: '#7c7a45', fore: '#2c2d20', light: '#e8c286', win: .24, rim: .6, fog: '#ecdbc1' }
  ];
  const STORM = { sky: ['#353d4c', '#525c6b', '#77808c', '#959ea8'], cloud: ['#454d5a', '#6a727e'], m: ['#6b7584', '#596372', '#46515d', '#384840'], ground: '#4a4038', grass: '#3c5131', fore: '#192018', light: '#c8d0d8', rim: .08, win: .65, fog: '#9aa2aa', stars: 0 };
  // 颜料感：压掉三成饱和度，再透一点纸色，和手绘、文字纸接得上
  const pig = c => { const l = c[0] * .3 + c[1] * .59 + c[2] * .11, d = [0, 1, 2].map(i => lerp(c[i], l, .12)); return mix(d, [240, 230, 210], .05); };
  function prep(k) { const o = {}; for (const key in k) { const v = k[key]; o[key] = Array.isArray(v) ? v.map(q => pig(hex(q))) : typeof v === 'string' ? pig(hex(v)) : v; } return o; }
  const PK = KEYS.map(prep), PS = prep(STORM);
  function blend(a, b, t) {
    const o = {};
    for (const key in a) {
      const va = a[key], vb = b[key];
      if (vb === undefined) { o[key] = va; continue; }
      if (typeof va === 'number') o[key] = lerp(va, vb, t);
      else if (Array.isArray(va[0])) o[key] = va.map((c, i) => mix(c, vb[i], t));
      else o[key] = mix(va, vb, t);
    }
    return o;
  }
  function palette(min, wet) {
    let i = 0;
    while (i < PK.length - 2 && min > PK[i + 1].t) i++;
    const a = PK[i], b = PK[i + 1];
    let p = blend(a, b, sm(clamp((min - a.t) / (b.t - a.t), 0, 1)));
    if (wet > 0) p = blend(p, PS, wet * .85);
    return p;
  }

  /* ---------- 星星、云的固定样本 ---------- */
  const STARS = [], MILKY = [], CLOUDS = [];
  (function () {
    let r = 7; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) STARS.push({ x: R() * 2600, y: R() * 560, r: R() * 1.4 + .4, p: R() * 6.28, s: .6 + R() * 2 });
    for (let i = 0; i < 520; i++) { const t = R(); const w = (R() - .5) * 130 * (1 - Math.abs(t - .5)); MILKY.push({ x: t * 2400, y: 60 + t * 360 + w, r: R() * 1.1 + .2, a: R() }); }
    for (let i = 0; i < 18; i++) {
      const puffs = []; const n = 5 + (R() * 5 | 0);
      for (let k = 0; k < n; k++) puffs.push({ x: (k - n / 2) * (26 + R() * 18), y: -R() * 30 * Math.sin(Math.PI * (k + .5) / n), r: 26 + R() * 30 * Math.sin(Math.PI * (k + .5) / n) });
      CLOUDS.push({ u: i * 520 + R() * 260, y: 70 + R() * 250, sc: .55 + R() * .8, puffs, far: i % 2 });
    }
  })();

  /* ---------- 小物件 ---------- */
  function house(ctx, x, y, w, h, wall, roof, lit, glow) {
    ctx.fillStyle = rgb(wall); ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = rgb(mix(wall, BLACK, .28)); ctx.fillRect(x + w * .12, y - h, w * .38, h);
    ctx.fillStyle = rgb(roof); ctx.beginPath(); ctx.moveTo(x - w / 2 - 3, y - h); ctx.lineTo(x - w * .1, y - h - h * .55); ctx.lineTo(x + w / 2 + 3, y - h); ctx.closePath(); ctx.fill();
    if (lit > .05) { ctx.fillStyle = rgb(glow, lit); ctx.fillRect(x - w * .3, y - h * .62, w * .16, h * .26); }
  }
  function tree(ctx, x, y, s, c, kind, fruit, sway) {
    ctx.fillStyle = rgb(mix(c, BLACK, .35)); ctx.fillRect(x - s * .07, y - s * .35, s * .14, s * .38);
    ctx.fillStyle = rgb(c);
    if (kind === 0) { // 柏
      ctx.beginPath(); ctx.moveTo(x + sway, y - s * 1.35); ctx.quadraticCurveTo(x + s * .42, y - s * .5, x + s * .3, y - s * .25); ctx.lineTo(x - s * .3, y - s * .25); ctx.quadraticCurveTo(x - s * .42, y - s * .5, x + sway, y - s * 1.35); ctx.fill();
    } else {
      // 点叶法：一簇簇横点，下密上疏
      ctx.fillStyle = rgb(mix(c, BLACK, .25), .9);
      for (let k = 0; k < 16; k++) {
        const a = k * 2.39996, r = Math.sqrt(k / 16) * s * .42;
        ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * 1.15 + sway * .5, y - s * .68 + Math.sin(a) * r * .75, s * .1, s * .055, -.25, 0, 6.29); ctx.fill();
      }
      void fruit;
    }
  }
  /* 人：剪影 + 彩色衣服。kind: 0 背篓 1 抱鸡 2 学生 3 披擦尔瓦的老人 4 拎年肉 */
  function person(ctx, x, y, s, kind, hue, bob) {
    const by = y - bob;
    const cloth = ['#2a2628', '#3a2e2a', '#232a33', '#5a2622', '#2c3330', '#463626'][hue % 6];
    ctx.fillStyle = '#2a1b17';
    ctx.fillRect(x - s * .12, by - s * .32, s * .09, s * .32); ctx.fillRect(x + s * .03, by - s * .32, s * .09, s * .32);
    ctx.fillStyle = cloth;
    if (kind === 3) { ctx.beginPath(); ctx.moveTo(x - s * .32, by - s * .3); ctx.lineTo(x, by - s * .92); ctx.lineTo(x + s * .32, by - s * .3); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#b8862e'; ctx.fillRect(x - s * .3, by - s * .36, s * .6, s * .04); }
    else { ctx.beginPath(); ctx.moveTo(x - s * .2, by - s * .3); ctx.lineTo(x - s * .16, by - s * .82); ctx.lineTo(x + s * .16, by - s * .82); ctx.lineTo(x + s * .2, by - s * .3); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#4a3528'; ctx.beginPath(); ctx.arc(x, by - s * .95, s * .13, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#2a1d17'; ctx.beginPath(); ctx.arc(x, by - s * 1.0, s * .135, Math.PI, 0); ctx.fill();
    if (kind === 0) { // 背篓
      ctx.fillStyle = '#9a7646'; ctx.beginPath(); ctx.moveTo(x - s * .34, by - s * 1.02); ctx.lineTo(x - s * .12, by - s * 1.02); ctx.lineTo(x - s * .16, by - s * .42); ctx.lineTo(x - s * .3, by - s * .42); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a6430'; ctx.lineWidth = .8; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - s * .33 + k * .005 * s, by - s * (1.02 - k * .15)); ctx.lineTo(x - s * .13, by - s * (1.02 - k * .15)); ctx.stroke(); }
      ctx.fillStyle = '#5c6e3e'; ctx.beginPath(); ctx.arc(x - s * .23, by - s * 1.04, s * .09, Math.PI, 0); ctx.fill();
    } else if (kind === 1) { // 抱鸡
      ctx.fillStyle = '#e8dfcf'; ctx.beginPath(); ctx.ellipse(x + s * .2, by - s * .62, s * .14, s * .1, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#a8322a'; ctx.beginPath(); ctx.arc(x + s * .33, by - s * .72, s * .035, 0, 6.29); ctx.fill();
    } else if (kind === 2) { // 书包
      ctx.fillStyle = '#8a3a2e'; ctx.fillRect(x - s * .3, by - s * .78, s * .14, s * .3);
    } else if (kind === 4) { // 年肉
      ctx.fillStyle = '#a8322a'; ctx.fillRect(x + s * .16, by - s * .55, s * .16, s * .2); ctx.fillStyle = '#f5e2c8'; ctx.fillRect(x + s * .16, by - s * .55, s * .16, s * .05);
    }
  }
  function goat(ctx, x, y, s, c) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y - s * .5, s * .42, s * .22, 0, 0, 6.29); ctx.fill();
    ctx.fillRect(x - s * .32, y - s * .4, s * .07, s * .4); ctx.fillRect(x + s * .24, y - s * .4, s * .07, s * .4);
    ctx.beginPath(); ctx.ellipse(x + s * .48, y - s * .68, s * .13, s * .1, -.5, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#6a5a4a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + s * .45, y - s * .76); ctx.quadraticCurveTo(x + s * .38, y - s * .95, x + s * .3, y - s * .88); ctx.stroke();
  }

  /* ---------- 主绘制 ---------- */
  const P = { H, palette, clamp, lerp, mix, rgb, hex, h1, fbm, field: (a, x) => field(a, x) };
  let W = null; // 世界模型（main.js 排版后传入）
  P.setWorld = w => { W = w; };

  function trackY(x) { const i = clamp(x / W.step, 0, W.track.length - 2); const k = i | 0; return lerp(W.track[k], W.track[k + 1], i - k); }
  function dipAt(x) { const i = clamp(x / W.step, 0, W.dip.length - 2); const k = i | 0; return lerp(W.dip[k], W.dip[k + 1], i - k); }
  function field(arr, x) { // 分段线性：[[x, v], ...]
    if (!arr || !arr.length) return 0;
    if (x <= arr[0][0]) return arr[0][1];
    for (let i = 1; i < arr.length; i++) if (x <= arr[i][0]) { const a = arr[i - 1], b = arr[i]; return lerp(a[1], b[1], sm((x - a[0]) / Math.max(1, b[0] - a[0]))); }
    return arr[arr.length - 1][1];
  }
  P.trackY = x => W ? trackY(x) : 700;

  function drawSky(ctx, st, p) {
    const hz = 600 + st.camY * .15;
    const g = ctx.createLinearGradient(0, 0, 0, hz);
    g.addColorStop(0, rgb(p.sky[0])); g.addColorStop(.42, rgb(p.sky[1])); g.addColorStop(.78, rgb(p.sky[2])); g.addColorStop(1, rgb(p.sky[3]));
    ctx.fillStyle = g; ctx.fillRect(0, 0, st.Wd, hz); ctx.fillStyle = rgb(p.sky[3]); ctx.fillRect(0, hz - 1, st.Wd, H - hz + 1);
    // 星与银河
    if (p.stars > .02) {
      const off = st.cx * .01;
      for (const m of MILKY) { const x = ((m.x - off) % 2400 + 2400) % 2400 * st.Wd / 2400; ctx.fillStyle = `rgba(220,215,255,${(.18 * m.a * p.stars).toFixed(3)})`; ctx.fillRect(x, m.y, m.r, m.r); }
      for (const s of STARS) {
        const x = ((s.x - off * 2) % 2600 + 2600) % 2600 * st.Wd / 2600;
        const a = p.stars * (.55 + .45 * Math.sin(st.now * s.s + s.p));
        ctx.fillStyle = `rgba(255,250,235,${a.toFixed(3)})`; ctx.beginPath(); ctx.arc(x, s.y, s.r, 0, 6.29); ctx.fill();
      }
    }
    // 太阳 / 月亮
    const t = st.min, rise = 457, set = 1100; // 11 月 22 日普雄日出约 7:37，攀枝花日落约 18:20
    if (t < rise + 10) {
      const a = clamp((rise + 10 - t) / 40, 0, 1) * (1 - st.wet);
      const mx = st.Wd * .18, my = 150;
      const mg = ctx.createRadialGradient(mx, my, 10, mx, my, 160); mg.addColorStop(0, `rgba(210,215,255,${.35 * a})`); mg.addColorStop(1, 'rgba(210,215,255,0)');
      ctx.fillStyle = mg; ctx.fillRect(mx - 160, my - 160, 320, 320);
      ctx.fillStyle = `rgba(255,248,225,${a})`; ctx.beginPath(); ctx.arc(mx, my, 26, 0, 6.29); ctx.fill();
      // 这天是农历十月十四，月亮差一点就圆：只在一侧压一道很窄的暗边，再点几块月海
      ctx.save(); ctx.beginPath(); ctx.arc(mx, my, 26, 0, 6.29); ctx.clip();
      ctx.fillStyle = `rgba(196,190,178,${.5 * a})`; [[-8, -6, 7], [4, -10, 5], [-4, 6, 8], [9, 5, 4]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(mx + x, my + y, r, 0, 6.29); ctx.fill(); });
      ctx.strokeStyle = rgb(p.sky[0], .55 * a); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(mx - 2.5, my, 27.5, -1.2, 1.2); ctx.stroke(); ctx.restore();
    }
    if (t > rise - 25 && t < set + 15) {
      const e = Math.sin(Math.PI * clamp((t - rise) / (set - rise), -.06, 1.06));
      const sx = st.Wd * lerp(.8, .44, clamp((t - rise) / (set - rise), 0, 1));
      const sy = hz - 40 - e * 470;
      const vis = 1 - st.wet * .9;
      const low = 1 - clamp(e * 2.2, 0, 1);
      const sc = mix([246, 236, 214], [196, 72, 48], .25 + low * .65);
      const g2 = ctx.createRadialGradient(sx, sy, 30, sx, sy, 150);
      g2.addColorStop(0, rgb(sc, .22 * vis)); g2.addColorStop(1, rgb(sc, 0));
      ctx.fillStyle = g2; ctx.fillRect(sx - 150, sy - 150, 300, 300);
      ctx.fillStyle = rgb(sc, .9 * vis); ctx.beginPath(); ctx.arc(sx, sy, 34, 0, 6.29); ctx.fill();
      st.sun = { x: sx, y: sy, low, vis };
    } else st.sun = null;
  }

  function drawClouds(ctx, st, p, far) {
    const f = far ? .03 : .08, span = 18 * 520;
    for (const c of CLOUDS) {
      if (c.far !== (far ? 1 : 0)) continue;
      const x = ((c.u - st.cx * f - st.now * (far ? 3 : 7)) % span + span) % span - 400;
      if (x < -400 || x > st.Wd + 400) continue;
      const y = c.y + st.camY * (far ? .05 : .1), s = c.sc * (far ? .8 : 1.15);
      // 水墨里的云是一道道横着的雾，不是一团团棉花
      for (let k = 0; k < 3; k++) {
        const rx = (170 + c.puffs.length * 26) * s * (1 - k * .22), ry = (7 + k * 3) * s, cx = x + (k - 1) * 60 * s, cy = y + k * 9 * s;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
        g.addColorStop(0, rgb(p.cloud[k ? 0 : 1], (far ? .32 : .5) * (1 - k * .25))); g.addColorStop(1, rgb(p.cloud[0], 0));
        ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx); ctx.translate(-cx, -cy);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rx, 0, 6.29); ctx.fill(); ctx.restore();
      }
    }
  }

  /* 一层山：返回脊线点，供后面放树、房子 */
  function range(ctx, st, p, o) {
    const step = 7, off = st.cx * o.f, yo = st.camY * o.yp, pts = [];
    const rug = o.rug;
    ctx.beginPath(); ctx.moveTo(-10, H + 10);
    for (let sx = -14; sx <= st.Wd + 14; sx += step) {
      const u = (off + sx) / o.wl;
      const wx = st.cx + sx;
      const r = rug ? lerp(o.flat, 1, field(W.rugged, wx)) : 1;
      const h = (o.ridged ? ridged(u, o.seed) : fbm(u, o.seed)) * o.amp * r + o.lift * (1 - r);
      const y = o.base - h + yo;
      pts.push(sx, y); ctx.lineTo(sx, y);
    }
    ctx.lineTo(st.Wd + 10, H + 10); ctx.closePath();
    const top = o.base - o.amp + yo;
    const g = ctx.createLinearGradient(0, top, 0, o.base + 200 + yo);
    g.addColorStop(0, rgb(mix(o.col, [24, 26, 30], o.inkT || .18))); g.addColorStop(.38, rgb(o.col)); g.addColorStop(1, rgb(mix(o.col, p.fog, Math.min(.92, o.haze * 1.9))));
    ctx.fillStyle = g; ctx.fill();
    return { pts, yo, col: o.col, seed: o.seed };
  }
  // 皴：顺着山坡往下的短笔，疏密随噪声变
  function cun(ctx, st, r, f, len, alpha, ink) {
    const off = st.cx * f;
    ctx.strokeStyle = rgb(mix(r.col, [20, 22, 26], ink), alpha); ctx.lineWidth = 1.1; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 2; i < r.pts.length - 2; i += 4) {
      const sx = r.pts[i], y = r.pts[i + 1], u = (sx + off) / 9 | 0;
      const slope = (r.pts[i + 3] - r.pts[i - 1]) / 14;
      for (let k = 0; k < 3; k++) {
        const q = h1(u * 3 + k, r.seed + 7); if (q > .55) continue;
        const d = 6 + k * len * .7 + h1(u, r.seed + k) * 10, l = len * (.5 + q);
        const dx = clamp(slope, -1.2, 1.2) * l * .9;
        ctx.moveTo(sx, y + d); ctx.lineTo(sx + dx, y + d + l);
      }
    }
    ctx.stroke();
  }
  function ridgeAt(r, sx) { const i = clamp((sx + 14) / 7, 0, r.pts.length / 2 - 2); const k = i | 0; return lerp(r.pts[k * 2 + 1], r.pts[k * 2 + 3], i - k); }
  function strokeRidge(ctx, r, dy, color, w) {
    ctx.beginPath(); for (let i = 0; i < r.pts.length; i += 2) { const y = r.pts[i + 1] + dy; i ? ctx.lineTo(r.pts[i], y) : ctx.moveTo(r.pts[i], y); }
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
  }
  function clipRange(ctx, r) {
    ctx.beginPath(); ctx.moveTo(-10, H + 10); for (let i = 0; i < r.pts.length; i += 2) ctx.lineTo(r.pts[i], r.pts[i + 1]); ctx.lineTo(r.pts[r.pts.length - 2] + 10, H + 10); ctx.closePath(); ctx.clip();
  }

  function drawMountains(ctx, st, p) {
    // 最远：雪峰
    const r1 = range(ctx, st, p, { f: .05, base: 470, amp: 250, wl: 700, seed: 3, ridged: true, col: p.m[0], haze: .35, lit: .5, yp: .08, rug: true, flat: .55, lift: 40 });
    ctx.save(); clipRange(ctx, r1);
    const sg = ctx.createLinearGradient(0, 220, 0, 330); const snow = mix(WHITE, p.light, .35 + p.rim * .3);
    sg.addColorStop(0, rgb(snow, .55 - st.wet * .3)); sg.addColorStop(1, rgb(snow, 0));
    ctx.fillStyle = sg; ctx.fillRect(0, 0, st.Wd, 330 + r1.yo); ctx.restore();
    strokeRidge(ctx, r1, 0, rgb(mix(p.m[0], [20, 22, 26], .35), .45), 1.2);
    const r2 = range(ctx, st, p, { f: .11, base: 520, amp: 190, wl: 520, seed: 11, ridged: true, col: p.m[1], haze: .45, lit: .45, yp: .15, rug: true, flat: .45, lift: 30, inkT: .25 });
    cun(ctx, st, r2, .11, 16, .22, .45);
    strokeRidge(ctx, r2, 0, rgb(mix(p.m[1], [20, 22, 26], .45), .55), 1.3);
    // 云海
    const sea = field(W.cloudsea, st.cx + st.Wd / 2);
    if (sea > .01) {
      const y0 = 585 + st.camY * .2;
      ctx.beginPath(); ctx.moveTo(-10, H);
      for (let sx = -10; sx <= st.Wd + 20; sx += 10) ctx.lineTo(sx, y0 - 18 * fbm((sx + st.cx * .16 + st.now * 8) / 140, 5, 3) - 14 * Math.sin((sx + st.now * 12) / 90));
      ctx.lineTo(st.Wd + 20, H); ctx.closePath();
      const cg = ctx.createLinearGradient(0, y0 - 40, 0, y0 + 120);
      cg.addColorStop(0, rgb(mix(p.fog, WHITE, .5), .95 * sea)); cg.addColorStop(1, rgb(p.fog, .55 * sea));
      ctx.fillStyle = cg; ctx.fill();
    }
    // 中景：梯田
    const r3 = range(ctx, st, p, { f: .24, base: 590, amp: 150, wl: 420, seed: 23, ridged: false, col: p.m[2], haze: .3, lit: .4, yp: .3, rug: true, flat: .35, lift: 25 });
    ctx.save(); clipRange(ctx, r3);
    for (let k = 1; k < 9; k++) strokeRidge(ctx, r3, k * 15 + 4, rgb(mix(p.m[2], p.light, .5), .09), 2);
    ctx.restore();
    cun(ctx, st, r3, .24, 20, .28, .5);
    strokeRidge(ctx, r3, 0, rgb(mix(p.m[2], [20, 22, 26], .5), .6), 1.5);
    // 中景小屋
    const off3 = st.cx * .24;
    for (let c = Math.floor((off3 - 40) / 90); c <= (off3 + st.Wd + 40) / 90; c++) {
      if (h1(c, 41) > .22) continue;
      const sx = c * 90 + h1(c, 42) * 60 - off3, y = ridgeAt(r3, sx) + 30 + h1(c, 43) * 40;
      for (let k = 0; k < 3; k++) house(ctx, sx + k * 9, y + (k % 2) * 3, 7, 5, mix([226, 196, 150], p.m[2], .4), mix([70, 40, 32], p.m[2], .4), p.win, [255, 210, 120]);
    }
    return r3;
  }

  function drawNear(ctx, st, p) {
    const r4 = range(ctx, st, p, { f: .5, base: 660, amp: 120, wl: 330, seed: 37, ridged: false, col: p.m[3], haze: .25, lit: .35, yp: .55, rug: true, flat: .3, lift: 18 });
    ctx.save(); clipRange(ctx, r4);
    for (let k = 1; k < 6; k++) strokeRidge(ctx, r4, k * 20 + 8, rgb(mix(p.m[3], p.grass, .6), .14), 3);
    ctx.restore();
    cun(ctx, st, r4, .5, 26, .32, .55);
    strokeRidge(ctx, r4, 0, rgb(mix(p.m[3], [20, 22, 26], .55), .65), 1.7);
    const off = st.cx * .5, tc = mix(p.m[3], p.grass, .35);
    const glow = [255, 205, 110];
    for (let c = Math.floor((off - 80) / 70); c <= (off + st.Wd + 80) / 70; c++) {
      const sx = c * 70 + h1(c, 51) * 50 - off;
      const wx = st.cx + sx / .5 * .5;
      if (field(W.city, st.cx + sx) > .5) continue;
      const y = ridgeAt(r4, sx) + 6 + h1(c, 52) * 26;
      const roll = h1(c, 53);
      if (roll < .1) { // 村落 + 炊烟
        const n = 3 + (h1(c, 54) * 4 | 0);
        for (let k = 0; k < n; k++) house(ctx, sx + k * 17 - n * 8, y + 8 + (k % 2) * 6, 15, 11, mix([214, 160, 98], p.light, .15), mix([62, 36, 28], p.m[3], .2), p.win, glow);
        for (let k = 0; k < 7; k++) {
          const age = (st.now * .12 + k / 7 + h1(c, 55)) % 1;
          ctx.fillStyle = rgb(mix(p.fog, WHITE, .4), (1 - age) * .28);
          ctx.beginPath(); ctx.arc(sx - 6 + Math.sin(age * 5 + c) * 6 + age * 34, y - 10 - age * 90, 3 + age * 14, 0, 6.29); ctx.fill();
        }
      } else if (roll < .6) {
        tree(ctx, sx, y + 4, 26 + h1(c, 56) * 22, mix(tc, p.light, h1(c, 57) * .2), h1(c, 58) < .5 ? 0 : 1, h1(c, 59) < .25, Math.sin(st.now * 1.3 + c) * 1.5);
      }
    }
    return r4;
  }

  /* 安宁河谷：田块 + 河 */
  function drawValley(ctx, st, p) {
    const v = field(W.valley, st.cx + st.Wd / 2);
    if (v < .02) return;
    const y0 = 690 + st.camY * .7, off = st.cx * .72;
    ctx.globalAlpha = v;
    const cols = [mix(p.grass, p.light, .25), mix(p.grass, [230, 190, 80], .55), mix(p.grass, BLACK, .1), mix(p.grass, [180, 210, 90], .4)];
    for (let row = 0; row < 3; row++) {
      const yy = y0 + row * 16, w = 110 + row * 30;
      for (let c = Math.floor((off * (1 + row * .12) - 50) / w); c <= (off * (1 + row * .12) + st.Wd + 50) / w; c++) {
        const sx = c * w - off * (1 + row * .12);
        ctx.fillStyle = rgb(cols[(h1(c, 60 + row) * 4) | 0]);
        ctx.fillRect(sx, yy, w - 3, 15);
      }
    }
    // 河
    const ry = y0 - 10;
    ctx.beginPath();
    for (let sx = -10; sx <= st.Wd + 10; sx += 10) { const y = ry + Math.sin((sx + off) / 230) * 6; sx === -10 ? ctx.moveTo(sx, y) : ctx.lineTo(sx, y); }
    ctx.strokeStyle = rgb(mix(p.sky[2], WHITE, .3), .7); ctx.lineWidth = 3; ctx.stroke();
    for (let k = 0; k < 9; k++) {
      const sx = ((k * 97 + st.now * 30) % (st.Wd + 40)) - 20, a = .5 + .5 * Math.sin(st.now * 3 + k);
      ctx.fillStyle = `rgba(255,255,240,${(a * .8).toFixed(2)})`; ctx.fillRect(sx, ry + Math.sin((sx + off) / 230) * 6 - 1, 6, 2);
    }
    ctx.globalAlpha = 1;
  }

  /* 城市剪影（西昌、攀枝花），黄昏亮灯 */
  function drawCity(ctx, st, p) { // 城市：两排矮楼，压在中景的田和树后面，底部融进雾里
    const c = field(W.city, st.cx + st.Wd / 2);
    if (c < .02) return;
    const lit = p.win;
    for (let L = 0; L < 2; L++) {
      const f = L ? .2 : .13, off = st.cx * f, yb = (L ? 648 : 618) + st.camY * .45, gap = L ? 40 : 34;
      const base = mix(mix([168, 176, 168], p.m[1], L ? .42 : .25), p.light, L ? .1 : .22), side = mix(base, p.m[2], .4);
      for (let k = Math.floor((off - 60) / gap); k <= (off + st.Wd + 60) / gap; k++) {
        const r = h1(k, 71 + L * 9), seg = h1(Math.floor(k / 5), 75 + L * 9);
        if (r < .16) continue;                                  // 留几处空当，不排成一堵墙
        const sx = k * gap - off, w = 20 + h1(k, 72 + L) * 14, h = 26 + seg * 42 + r * (L ? 34 : 52), y = yb - h;
        ctx.globalAlpha = c * (L ? .92 : .7);
        ctx.fillStyle = rgb(base); ctx.fillRect(sx, y, w, h + 60);
        ctx.fillStyle = rgb(side); ctx.fillRect(sx + w * .68, y, w * .32, h + 60);
        ctx.fillStyle = rgb(mix(base, [196, 150, 96], .45)); ctx.fillRect(sx - 1, y - 2, w + 2, 3);
        if (r > .7) ctx.fillRect(sx + w * .3, y - 7, 6, 5);     // 楼顶水箱
        for (let yy = y + 7; yy < yb + 20; yy += 9) for (let xx = sx + 4; xx < sx + w * .62; xx += 6) {
          const on = lit > .3 && h1(k * 131 + ((yy - y) | 0), 73 + ((xx - sx) | 0)) < .35 + lit * .3;
          ctx.fillStyle = on ? rgb([240, 200, 120], (lit - .2)) : rgb(mix(side, BLACK, .12), .55);
          ctx.fillRect(xx, yy, 3, 4.5);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  /* 集市：彩色棚子、货、人 */
  function drawMarket(ctx, st, p) { // 赶场：Gemini 画的摊子（布棚杂货、鸡笼、菜摊、衣摊），没加载出来时用代码画的棚子
    for (const m of W.markets) {
      if (m.x1 < st.cx - 300 || m.x0 > st.cx + st.Wd + 300) continue;
      ctx.beginPath();
      for (let x = m.x0 - 180; x <= m.x1 + 60; x += 20) { const e = sm(clamp(Math.min(x - m.x0 + 180, m.x1 + 60 - x) / 120, 0, 1)), y = trackY(x) + st.camY + 16 - 34 * e; x === m.x0 - 180 ? ctx.moveTo(x - st.cx, y) : ctx.lineTo(x - st.cx, y); }
      ctx.lineTo(m.x1 + 60 - st.cx, trackY(m.x1) + st.camY + 18); ctx.lineTo(m.x0 - 180 - st.cx, trackY(m.x0) + st.camY + 18); ctx.closePath();
      ctx.fillStyle = rgb(mix(mix([206, 184, 146], p.ground, .25), p.light, .12)); ctx.fill();
      for (let x = m.x0; x < m.x1; x += 150) {
        const k = (x / 150) | 0, im = art('market/m' + (1 + (k % 4))), sx = x - st.cx, ty = trackY(x) + st.camY;
        if (im) { // 站在铁路后面的空地上，火车从摊子前面开过
          const h = 88 + (k % 3) * 5, w = h * im.naturalWidth / im.naturalHeight, b = ty - 1 - (k % 2) * 5;
          ctx.fillStyle = 'rgba(60,44,30,.16)'; ctx.beginPath(); ctx.ellipse(sx, b - 2, w * .52, 6, 0, 0, 6.29); ctx.fill();
          ctx.drawImage(im, sx - w / 2, b - h, w, h); continue;
        }
        const y = ty - 70;
        const cc = [['#9a3a2c', '#e3d6bb'], ['#b0843a', '#7a2a22'], ['#4f6a7f', '#e3d6bb'], ['#3f5f4a', '#b0843a']][k % 4];
        ctx.fillStyle = '#5a3a24'; ctx.fillRect(sx - 44, y - 40, 3, 46); ctx.fillRect(sx + 41, y - 40, 3, 46);
        for (let q = 0; q < 6; q++) { ctx.fillStyle = q % 2 ? cc[1] : cc[0]; ctx.beginPath(); ctx.moveTo(sx - 52 + q * 17.3, y - 40); ctx.lineTo(sx - 52 + (q + 1) * 17.3, y - 40); ctx.lineTo(sx - 46 + (q + 1) * 15.3, y - 62); ctx.lineTo(sx - 46 + q * 15.3, y - 62); ctx.fill(); }
        ctx.fillStyle = '#8a5a30'; ctx.fillRect(sx - 40, y - 6, 80, 10);
      }
    }
  }


  // Gemini 手绘站房：普雄站（米黄面砖、三块白方牌）、山里的小站（白墙、青瓦）
  const ART = {};
  const art = k => { if (!ART[k]) { const im = new Image(); im.src = `img/${k.includes('/') ? k : 'art/' + k}.webp`; ART[k] = im; } return ART[k].complete && ART[k].naturalWidth ? ART[k] : null; };
  P.preloadArt = () => { ['c1', 'woman', 'student', 'cape'].forEach(n => art('cabin/' + n)); art('puxiong'); art('station'); for (let i = 1; i <= 9; i++) art('people/p' + i); for (let i = 1; i <= 4; i++) art('market/m' + i); };
  function drawStations(ctx, st, p, front) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const s of W.stations) {
      if (s.x < st.cx - 500 || s.x > st.cx + st.Wd + 500) continue;
      const sx = s.x - st.cx, ty = trackY(s.x) + st.camY;
      const imP = s.name === '普雄' && art('puxiong'), imS = !s.big && art('station');
      if (imP) { // 普雄站房 + 三块方牌上的红字
        const bw = 330, bh = bw * imP.naturalHeight / imP.naturalWidth, bx = sx - bw / 2 - 40, by = ty - 6 - bh;
        ctx.drawImage(imP, bx, by, bw, bh);
        ctx.font = `900 ${Math.round(bw * .082 * .72)}px "Songti SC","Noto Serif SC",serif`; ctx.fillStyle = '#c8281e';
        ['普', '雄', '站'].forEach((ch, k) => ctx.fillText(ch, bx + bw * ([.325, .459, .594][k] + .041), by + bh * .069));
      } else if (imS) { // 小站：白墙青瓦，门头上写站名
        const bw = s.name.length > 2 ? 190 : 170, bh = bw * imS.naturalHeight / imS.naturalWidth, bx = sx - bw - 30, by = ty - 4 - bh;
        ctx.drawImage(imS, bx, by, bw, bh);
        ctx.font = `700 ${Math.round(bh * .062)}px "PingFang SC","Heiti SC",sans-serif`; ctx.fillStyle = '#2a2622';
        ctx.fillText(s.name.split('').join(' '), bx + bw * .5, by + bh * .42);
      }
      // 站房（在铁路后面）
      if (s.big && !imP) {
        const bw = s.name === '普雄' ? 260 : 200, bh = s.name === '普雄' ? 120 : 92, bx = sx - bw / 2 - 40;
        const wall = mix([232, 214, 178], p.light, .1), ink = rgb([74, 54, 40], .8), yt = ty - 6 - bh;
        ctx.fillStyle = rgb(wall); ctx.fillRect(bx, yt, bw, bh);
        ctx.fillStyle = rgb(mix(wall, BLACK, .16)); ctx.fillRect(bx + bw - 22, yt, 22, bh);            // 侧面
        const bays = 6, bwid = (bw - 22) / bays;
        for (let r = 0; r < 2; r++) for (let k = 0; k < bays; k++) {                                   // 两层窗，下层中间两间是门
          const door = r && (k === 2 || k === 3), wx = bx + k * bwid + 5, wy = yt + 12 + r * 44, wh = door ? bh - 56 : 24;
          ctx.fillStyle = rgb(p.win > .3 ? mix([52, 74, 78], [255, 214, 130], p.win) : [52, 74, 78]); ctx.fillRect(wx, wy, bwid - 10, wh);
          ctx.strokeStyle = rgb(mix(wall, WHITE, .3)); ctx.lineWidth = 1.4; ctx.strokeRect(wx, wy, bwid - 10, wh);
          ctx.beginPath(); ctx.moveTo(wx + (bwid - 10) / 2, wy); ctx.lineTo(wx + (bwid - 10) / 2, wy + wh); ctx.stroke();
        }
        ctx.fillStyle = rgb(mix([122, 42, 30], p.light, .06)); ctx.fillRect(bx - 4, yt + 42, bw + 4, 5);   // 雨棚
        ctx.fillRect(bx - 8, yt - 8, bw + 16, 9);
        ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.strokeRect(bx + .5, yt + .5, bw - 1, bh); ctx.strokeRect(bx - 7.5, yt - 7.5, bw + 15, 8);
        // 站房顶上的站名：一个字一块白方牌，红色粗宋体（照普雄站实拍）
        const word = (s.name + '站').split(''), T = s.name === '普雄' ? 34 : 26, g = T * .32, tw = word.length * T + (word.length - 1) * g;
        ctx.font = `900 ${Math.round(T * .74)}px "Songti SC","Noto Serif SC",serif`;
        word.forEach((ch, k) => {
          const x0 = sx - 40 - tw / 2 + k * (T + g), y0 = ty - 26 - bh - T;
          ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x0 + 2, y0 + 3, T, T);
          ctx.fillStyle = '#f4efe4'; ctx.fillRect(x0, y0, T, T);
          ctx.strokeStyle = '#b9ae9a'; ctx.lineWidth = 1; ctx.strokeRect(x0 + .5, y0 + .5, T - 1, T - 1);
          ctx.fillStyle = '#c8281e'; ctx.fillText(ch, x0 + T / 2, y0 + T / 2 + 1);
        });
      }
      // 站台、站名牌
      const pl = s.big ? 520 : 240;
      if (!s.crowd) {
        ctx.fillStyle = rgb(mix([196, 186, 170], p.light, .2)); ctx.fillRect(sx - pl / 2, ty + 6, pl, 9);
        ctx.fillStyle = rgb(mix([150, 140, 126], BLACK, .1)); ctx.fillRect(sx - pl / 2, ty + 15, pl, 5);
      }
      // 灯
      ctx.fillStyle = '#3a3a3a'; ctx.fillRect(sx - pl / 2 + 30, ty - 90, 3, 96);
      if (p.win > .25) { const lg = ctx.createRadialGradient(sx - pl / 2 + 31, ty - 92, 2, sx - pl / 2 + 31, ty - 92, 60); lg.addColorStop(0, `rgba(255,214,130,${p.win})`); lg.addColorStop(1, 'rgba(255,214,130,0)'); ctx.fillStyle = lg; ctx.fillRect(sx - pl / 2 - 30, ty - 152, 122, 122); }
      ctx.fillStyle = '#ffd98a'; ctx.fillRect(sx - pl / 2 + 26, ty - 94, 11, 5);
    }
  }

  function drawBoards(ctx, st, p, front) { // 站台上的站名牌：画在车前，火车进站时不被车身挡住
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const s of W.stations) {
      if (s.x < st.cx - 500 || s.x > st.cx + st.Wd + 500) continue;
      const sx = s.x - st.cx, ty = trackY(s.x) + st.camY, pl = s.big ? 520 : 240;
      const bx = sx + pl / 2 - 56, by = ty - 58;
      ctx.fillStyle = '#3a3a3a'; ctx.fillRect(bx - 26, by, 3, 64); ctx.fillRect(bx + 23, by, 3, 64);
      ctx.fillStyle = '#fbfaf6'; ctx.fillRect(bx - 32, by - 15, 64, 30);
      ctx.strokeStyle = '#262626'; ctx.lineWidth = 1.6; ctx.strokeRect(bx - 31, by - 14, 62, 28);
      ctx.fillStyle = '#1b1b1b'; ctx.font = `700 ${s.name.length > 3 ? 11 : 14}px "PingFang SC","Noto Sans SC",sans-serif`; ctx.fillText(s.name, bx, by - 4);
      ctx.font = '600 5.5px "PingFang SC",sans-serif'; ctx.fillText(s.py || '', bx, by + 5);
      ctx.fillRect(bx - 27, by + 9, 54, .8);
    }
  }

  function drawPeople(ctx, st, p) { // 站台上的人（在车前）
    for (const s of W.stations) {
      if (!s.crowd || s.x < st.cx - 400 || s.x > st.cx + st.Wd + 400) continue;
      const ty = trackY(s.x) + st.camY;
      const pics = art('people/p1');
      { // 有人的站台：近侧一整块台面，黄色安全线，人站在台面上
        const a = s.x - st.cx - 262, w = 524, sl = 16, top = ty + 8, bot = ty + 37;
        ctx.fillStyle = rgb(mix(mix([190, 180, 162], p.ground, .18), p.light, .2));
        ctx.beginPath(); ctx.moveTo(a, top); ctx.lineTo(a + w, top); ctx.lineTo(a + w + sl, bot); ctx.lineTo(a - sl, bot); ctx.closePath(); ctx.fill();
        ctx.fillStyle = rgb(mix([206, 160, 60], p.light, .15), .85); ctx.fillRect(a, top + 4, w, 2.4);
        ctx.strokeStyle = rgb(mix([120, 110, 96], p.ground, .3), .35); ctx.lineWidth = 1;
        for (let q = 1; q < 13; q++) { const u = q / 13; ctx.beginPath(); ctx.moveTo(a + w * u, top + 7); ctx.lineTo(a - sl + (w + 2 * sl) * u, bot); ctx.stroke(); }
        ctx.fillStyle = rgb(mix(mix([128, 116, 100], BLACK, .15), p.ground, .2)); ctx.fillRect(a - sl, bot, w + 2 * sl, 8);
      }
      for (let k = 0; k < s.crowd; k++) {
        const x = s.x - st.cx - 230 + k * (440 / s.crowd) + h1(k, 81) * 20, bob = Math.abs(Math.sin(st.now * 1.6 + k * 1.7)) * 1.2;
        // Gemini 画的乘客：背篓、红桶、编织袋、背孩子、学生、牵羊、抱鸡、提篮子（不画站务员，免得和真实工作人员混淆）
        const im = pics && art('people/p' + (1 + ((k * 5 + (s.x | 0)) % 8)));
        if (im) { const h = 58 + h1(k, 82) * 8, w = h * im.naturalWidth / im.naturalHeight; const b = ty + 33 - (k % 3) * 4; ctx.fillStyle = 'rgba(40,30,22,.22)'; ctx.beginPath(); ctx.ellipse(x, b - 1, w * .42, 3, 0, 0, 6.29); ctx.fill(); ctx.drawImage(im, x - w / 2, b - h - bob, w, h); }
        else person(ctx, x, ty + 34, 44 + h1(k, 82) * 10, (h1(k, 83) * 5) | 0, k + 1, bob);
      }
      if (s.crowd > 8 && !pics) { goat(ctx, s.x - st.cx + 200, ty + 34, 40, '#f4ead8'); goat(ctx, s.x - st.cx + 236, ty + 36, 34, '#3a2a22'); }
    }
  }

  /* 沿线真实的河（按 OpenStreetMap 量出的河段）：铁路脚下的河道，水面写着河名 */
  function riverAt(x) { for (const r of W.rivers || []) if (x > r.x0 - 400 && x < r.x1 + 400) return sm(clamp(Math.min(x - r.x0 + 400, r.x1 + 400 - x) / 700, 0, 1)); return 0; }
  const riverY = x => trackY(x) + 70 + dipAt(x) * .62 + Math.sin(x / 410) * 12 + Math.sin(x / 173 + 2) * 6;
  const riverW = x => (28 + 7 * Math.sin(x / 290 + 1)) * riverAt(x);
  function drawRiver(ctx, st, p) {
    const x0 = st.cx - 30, x1 = st.cx + st.Wd + 30;
    for (const r of W.rivers || []) {
      const a = Math.max(x0, r.x0 - 400), b = Math.min(x1, r.x1 + 400); if (b <= a) continue;
      const band = (grow, dy) => {
        ctx.beginPath();
        for (let x = a; x <= b; x += 12) { const q = riverAt(x), y = riverY(x) + st.camY + dy * q - riverW(x) / 2 - grow * q; x === a ? ctx.moveTo(x - st.cx, y) : ctx.lineTo(x - st.cx, y); }
        for (let x = b; x >= a; x -= 12) { const q = riverAt(x); ctx.lineTo(x - st.cx, riverY(x) + st.camY + dy * q + (riverW(x) / 2 + grow * q) * 1.15); } // 河头河尾收成尖，不留平头
        ctx.closePath();
      };
      const water = mix(mix(p.sky[1], [70, 128, 140], .35), WHITE, .12);
      band(9, 0); ctx.fillStyle = rgb(mix(mix([214, 196, 160], p.ground, .25), p.light, .12), .9); ctx.fill(); // 河滩
      band(0, 0); ctx.fillStyle = rgb(water); ctx.fill();
      band(-9, 5); ctx.fillStyle = rgb(mix(water, BLACK, .16), .55); ctx.fill();
      // 水纹
      ctx.lineCap = 'round'; ctx.lineWidth = 1.8; ctx.strokeStyle = rgb(mix(water, WHITE, .62), .75); ctx.beginPath();
      for (let k = Math.floor(a / 58); k <= b / 58; k++) {
        const x = k * 58 + (st.now * 16 + h1(k, 201) * 58) % 58, f = (h1(k, 202) - .5) * .62, w = riverW(x); if (w < 12 || x < a || x > b) continue;
        const y = riverY(x) + st.camY + f * w, l = 12 + h1(k, 203) * 20; ctx.moveTo(x - st.cx, y); ctx.quadraticCurveTo(x - st.cx + l / 2, y - 3, x - st.cx + l, y + 1);
      }
      ctx.stroke();
      // 河名：一字一字顺着水流写
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 24px "Kaiti SC","STKaiti","KaiTi",serif';
      for (let c = Math.ceil((a - 300) / 1150); c * 1150 <= b + 300; c++) {
        const x = c * 1150; if (x < r.x0 + 250 || x > r.x1 - 250) continue;
        [...r.name].forEach((ch, i) => {
          const xx = x + (i - (r.name.length - 1) / 2) * 56, y = riverY(xx) + st.camY, ang = Math.atan2(riverY(xx + 12) - riverY(xx - 12), 24);
          if (y > H - 66) return; // 快被底栏挡住就不写
          ctx.save(); ctx.translate(xx - st.cx, y); ctx.rotate(ang);
          ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeStyle = rgb(mix(water, BLACK, .45), .85); ctx.strokeText(ch, 0, 0); ctx.fillStyle = '#fffaf0'; ctx.fillText(ch, 0, 0); ctx.restore();
        });
      }
    }
  }

  function drawGround(ctx, st, p) {
    const x0 = st.cx - 20, step = 8;
    // 地面（带桥下的谷）
    ctx.beginPath(); ctx.moveTo(-20, H + 10);
    for (let sx = -20; sx <= st.Wd + 20; sx += step) ctx.lineTo(sx, trackY(x0 + sx + 20) + 14 + dipAt(x0 + sx + 20) + st.camY);
    ctx.lineTo(st.Wd + 20, H + 10); ctx.closePath();
    const g = ctx.createLinearGradient(0, 640 + st.camY, 0, H + st.camY);
    g.addColorStop(0, rgb(mix(p.grass, p.light, .15))); g.addColorStop(.35, rgb(p.grass)); g.addColorStop(1, rgb(mix(p.ground, BLACK, .25)));
    ctx.fillStyle = g; ctx.fill();
    // 坡上的梯田、树、房子（在铁路下方）
    ctx.save(); ctx.clip();
    const fieldC = [mix(p.grass, p.light, .22), mix(p.grass, [176, 150, 98], .45), mix(p.grass, [128, 146, 96], .3), mix(p.ground, p.light, .15)];
    for (let k = 1; k < 11; k++) {
      ctx.beginPath();
      for (let sx = -20; sx <= st.Wd + 20; sx += 16) { const wx = x0 + sx + 20; const y = trackY(wx) + 26 + dipAt(wx) * .9 + k * 19 + Math.sin(wx / 210 + k) * 5 + st.camY; sx === -20 ? ctx.moveTo(sx, y) : ctx.lineTo(sx, y); }
      ctx.strokeStyle = rgb(fieldC[k % 4], .55); ctx.lineWidth = 12; ctx.stroke();
      ctx.strokeStyle = rgb(mix(p.grass, BLACK, .3), .35); ctx.lineWidth = 1.5; ctx.stroke();
    }
    const glow = [255, 205, 110];
    for (let c = Math.floor((st.cx - 100) / 90); c <= (st.cx + st.Wd + 100) / 90; c++) {
      const wx = c * 90 + h1(c, 141) * 60, sx = wx - st.cx;
      const y = trackY(wx) + 40 + dipAt(wx) + h1(c, 142) * 90 + st.camY;
      const r = h1(c, 143);
      if (field(W.city, wx) > .6) continue;
      if (riverAt(wx) > .05 && Math.abs(y - 8 - riverY(wx) - st.camY) < 46) continue;
      if (st.painted) continue; // 有 Gemini 手绘景时，不再撒旧版的矢量小房子和树
      if (r < .08) { for (let k = 0; k < 3; k++) house(ctx, sx + k * 24, y + (k % 2) * 8, 22, 15, mix([222, 170, 104], p.light, .15), mix([70, 40, 30], p.ground, .2), p.win, glow); }
      else if (r < .5) tree(ctx, sx, y, 34 + h1(c, 144) * 30, mix(p.grass, p.light, h1(c, 145) * .2 - .05), h1(c, 146) < .4 ? 0 : 1, h1(c, 147) < .3, Math.sin(st.now * 1.2 + c) * 1.5);
    }
    drawRiver(ctx, st, p);
    ctx.restore();
    // 谷底的河
    for (const b of W.bridges) {
      if (b.x1 < st.cx - 50 || b.x0 > st.cx + st.Wd + 50 || riverAt((b.x0 + b.x1) / 2) > .3) continue;
      const mid = (b.x0 + b.x1) / 2, ry = trackY(mid) + 14 + b.depth + st.camY - 6;
      ctx.fillStyle = rgb(mix(p.sky[2], WHITE, .2)); ctx.beginPath(); ctx.ellipse(mid - st.cx, ry, (b.x1 - b.x0) * .32, 9, 0, 0, 6.29); ctx.fill();
      for (let k = 0; k < 6; k++) { ctx.fillStyle = `rgba(255,255,240,${(.4 + .4 * Math.sin(st.now * 3 + k)).toFixed(2)})`; ctx.fillRect(mid - st.cx - 60 + k * 22, ry - 2 + (k % 2) * 3, 8, 2); }
    }
    // 道砟、枕木、钢轨
    ctx.beginPath();
    for (let sx = -20; sx <= st.Wd + 20; sx += step) { const y = trackY(x0 + sx + 20) + st.camY; sx === -20 ? ctx.moveTo(sx, y + 2) : ctx.lineTo(sx, y + 2); }
    for (let sx = st.Wd + 20; sx >= -20; sx -= step) ctx.lineTo(sx, trackY(x0 + sx + 20) + st.camY + 15);
    ctx.closePath(); ctx.fillStyle = rgb(mix([120, 104, 92], p.light, .12)); ctx.fill();
    ctx.fillStyle = rgb(mix([70, 50, 40], p.light, .1));
    const s0 = Math.floor(st.cx / 13) * 13;
    for (let x = s0; x < st.cx + st.Wd + 20; x += 13) { const y = trackY(x) + st.camY; ctx.fillRect(x - st.cx, y + 1, 7, 4); }
    ctx.beginPath();
    for (let sx = -20; sx <= st.Wd + 20; sx += step) { const y = trackY(x0 + sx + 20) + st.camY; sx === -20 ? ctx.moveTo(sx, y) : ctx.lineTo(sx, y); }
    ctx.strokeStyle = rgb(mix([200, 205, 210], p.light, .5)); ctx.lineWidth = 2.4; ctx.stroke();
  }

  function drawBridges(ctx, st, p) {
    for (const b of W.bridges) {
      if (b.x1 < st.cx - 50 || b.x0 > st.cx + st.Wd + 50) continue;
      const stone = mix([206, 180, 140], p.light, .2), dark = mix(stone, BLACK, .35);
      const n = Math.max(3, Math.round((b.x1 - b.x0) / 110)), span = (b.x1 - b.x0) / n;
      ctx.beginPath();
      ctx.moveTo(b.x0 - st.cx, trackY(b.x0) + st.camY + 3);
      for (let x = b.x0; x <= b.x1; x += 10) ctx.lineTo(x - st.cx, trackY(x) + st.camY + 3);
      for (let x = b.x1; x >= b.x0; x -= 10) ctx.lineTo(x - st.cx, trackY(x) + 14 + dipAt(x) + st.camY + 4);
      ctx.closePath();
      for (let k = 0; k < n; k++) { // 拱洞（evenodd 挖空）
        const a = b.x0 + k * span + span * .14, c = b.x0 + (k + 1) * span - span * .14, mid = (a + c) / 2;
        const top = trackY(mid) + st.camY + 30, bot = trackY(mid) + 14 + dipAt(mid) + st.camY + 6;
        if (bot - top < 30) continue;
        const r = (c - a) / 2;
        ctx.moveTo(a - st.cx, bot); ctx.lineTo(a - st.cx, top + r); ctx.arc(mid - st.cx, top + r, r, Math.PI, 0); ctx.lineTo(c - st.cx, bot); ctx.closePath();
      }
      const g = ctx.createLinearGradient(0, trackY(b.x0) + st.camY, 0, trackY(b.x0) + b.depth + st.camY);
      g.addColorStop(0, rgb(stone)); g.addColorStop(1, rgb(dark));
      ctx.fillStyle = g; ctx.fill('evenodd');
      for (let k = 0; k < n; k++) { // 桥洞里是一层背光的暗部，不露出远处的画
        const a = b.x0 + k * span + span * .14, c = b.x0 + (k + 1) * span - span * .14, mid = (a + c) / 2, r = (c - a) / 2;
        const top = trackY(mid) + st.camY + 30, bot = trackY(mid) + 14 + dipAt(mid) + st.camY + 6;
        if (bot - top < 30) continue;
        const hg = ctx.createLinearGradient(0, top, 0, bot); hg.addColorStop(0, rgb(mix(dark, BLACK, .5))); hg.addColorStop(1, rgb(mix(dark, BLACK, .15)));
        ctx.save(); ctx.beginPath(); ctx.moveTo(a - st.cx, bot); ctx.lineTo(a - st.cx, top + r); ctx.arc(mid - st.cx, top + r, r, Math.PI, 0); ctx.lineTo(c - st.cx, bot); ctx.closePath(); ctx.clip();
        ctx.fillStyle = hg; ctx.fillRect(a - st.cx, top, c - a, Math.max(0, bot - top - 4)); ctx.restore();
      }
      // 护栏
      ctx.strokeStyle = rgb(dark); ctx.lineWidth = 1.5; ctx.beginPath();
      for (let x = b.x0; x <= b.x1; x += 10) { const y = trackY(x) + st.camY - 7; x === b.x0 ? ctx.moveTo(x - st.cx, y) : ctx.lineTo(x - st.cx, y); }
      ctx.stroke();
      for (let x = b.x0; x <= b.x1; x += 22) { const y = trackY(x) + st.camY; ctx.fillStyle = rgb(dark); ctx.fillRect(x - st.cx, y - 8, 2, 8); }
    }
  }

  function drawCatenary(ctx, st, p) {
    const gap = 300, s0 = Math.floor((st.cx - 100) / gap) * gap;
    ctx.strokeStyle = rgb(mix([60, 60, 66], p.light, .15)); ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let x = s0; x < st.cx + st.Wd + gap; x += 12) { const y = wireY(x) + st.camY; x === s0 ? ctx.moveTo(x - st.cx, y) : ctx.lineTo(x - st.cx, y); }
    ctx.stroke();
    for (let x = s0; x < st.cx + st.Wd + gap; x += gap) {
      if (inTunnel(x)) continue;
      const y = trackY(x) + st.camY;
      ctx.fillStyle = rgb(mix([90, 92, 96], p.light, .2)); ctx.fillRect(x - st.cx - 22, y - 128, 4, 128 + 14 + dipAt(x));
      ctx.fillRect(x - st.cx - 22, y - 124, 30, 3);
    }
  }
  function wireY(x) { const gap = 300, f = ((x % gap) + gap) % gap / gap; return trackY(x) - 112 + Math.sin(f * Math.PI) * 5; }
  function inTunnel(x) { for (const t of W.tunnels) if (x > t.x0 - 40 && x < t.x1 + 40) return true; return false; }

  /* ---------- 绿皮车 ---------- */
  const LOCO = 150, CAR = 170, GAP = 7, NCAR = 13;
  function drawTrain(ctx, st, p, front) {
    const day = 1 - p.win;
    let off = 0;
    const bob = Math.sin(st.now * 7) * .35;
    for (let i = 0; i <= NCAR; i++) {
      const len = i === 0 ? LOCO : CAR;
      const xr = front - off, xl = xr - len;
      off += len + GAP;
      if (xr < st.cx - 40 || xl > st.cx + st.Wd + 40) continue;
      const y1 = trackY(xl + 26), y2 = trackY(xr - 26);
      const ang = Math.atan2(y2 - y1, len - 52);
      ctx.save(); ctx.translate((xl + xr) / 2 - st.cx, (y1 + y2) / 2 + st.camY - 2 + bob); ctx.rotate(ang);
      const L = len / 2;
      // 车轮
      for (const bx of [-L + 26, L - 26]) {
        ctx.fillStyle = '#1e1e22'; ctx.fillRect(bx - 20, -10, 40, 6);
        for (const wx of [-11, 11]) {
          ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.arc(bx + wx, -3, 7, 0, 6.29); ctx.fill();
          ctx.strokeStyle = '#8a8a90'; ctx.lineWidth = 1; ctx.beginPath();
          const a = st.dist / 7; for (let s = 0; s < 3; s++) { const q = a + s * 2.09; ctx.moveTo(bx + wx, -3); ctx.lineTo(bx + wx + Math.cos(q) * 6, -3 + Math.sin(q) * 6); }
          ctx.stroke();
        }
      }
      if (i === 0) drawLoco(ctx, st, p, L, day);
      else drawCar(ctx, st, p, L, i, day);
      ctx.restore();
    }
  }
  function drawLoco(ctx, st, p, L, day) {
    const body = ctx.createLinearGradient(0, -58, 0, -12);
    body.addColorStop(0, '#3b6650'); body.addColorStop(1, '#22463a');
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(-L + 3, -12); ctx.lineTo(-L + 3, -56); ctx.lineTo(L - 26, -56); ctx.lineTo(L - 4, -36); ctx.lineTo(L - 2, -12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d8c9a2'; ctx.fillRect(-L + 3, -31, L * 2 - 6, 5);
    ctx.fillStyle = '#9c2f27'; ctx.fillRect(-L + 3, -26, L * 2 - 6, 2);
    ctx.fillStyle = '#123d2a'; ctx.fillRect(-L + 3, -14, L * 2 - 5, 4);
    // 驾驶室窗
    ctx.fillStyle = rgb(mix([30, 50, 70], p.sky[2], .45 * day));
    ctx.beginPath(); ctx.moveTo(L - 30, -52); ctx.lineTo(L - 12, -52); ctx.lineTo(L - 5, -38); ctx.lineTo(L - 30, -38); ctx.closePath(); ctx.fill();
    for (let k = 0; k < 4; k++) { ctx.fillStyle = 'rgba(20,40,30,.55)'; ctx.fillRect(-L + 18 + k * 22, -50, 14, 10); }
    // 路徽
    ctx.fillStyle = '#9c2f27'; ctx.beginPath(); ctx.arc(L - 18, -20, 4, 0, 6.29); ctx.fill();
    // 车顶与受电弓
    ctx.fillStyle = '#3a4742'; ctx.fillRect(-L + 8, -61, L * 2 - 40, 5);
    const wy = -112 + 2 - (-0); // 局部坐标里接触网约在 -110
    ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(-20, -61); ctx.lineTo(-4, -86); ctx.lineTo(-24, -108); ctx.moveTo(10, -61); ctx.lineTo(-4, -86); ctx.stroke();
    ctx.fillStyle = '#2b2b2b'; ctx.fillRect(-36, -110, 26, 3);
    void wy;
    // 车头灯
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(L - 6, -18, 3.2, 0, 6.29); ctx.fill();
    const dark = clamp((p.win - .25) * 1.4 + st.tunnel, 0, 1);
    if (dark > .02) {
      const g = ctx.createLinearGradient(L, 0, L + 520, 0);
      g.addColorStop(0, `rgba(255,236,170,${.55 * dark})`); g.addColorStop(1, 'rgba(255,236,170,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(L - 6, -20); ctx.lineTo(L + 520, -90); ctx.lineTo(L + 520, 40); ctx.lineTo(L - 6, -16); ctx.fill();
    }
  }
  function drawCar(ctx, st, p, L, i, day) {
    const body = ctx.createLinearGradient(0, -60, 0, -12);
    body.addColorStop(0, '#3e6b53'); body.addColorStop(.55, '#2e5743'); body.addColorStop(1, '#213f32');
    ctx.fillStyle = body; rr(ctx, -L + 3, -58, L * 2 - 6, 46, 5); ctx.fill();
    ctx.fillStyle = '#3d4b45'; rr(ctx, -L + 6, -64, L * 2 - 12, 7, 3); ctx.fill();
    ctx.fillStyle = rgb(mix([110, 130, 120], p.light, .3)); ctx.fillRect(-L + 10, -64, L * 2 - 20, 1.5);
    ctx.fillStyle = '#c3a052'; ctx.fillRect(-L + 3, -27, L * 2 - 6, 3);
    ctx.fillStyle = '#123d2a'; ctx.fillRect(-L + 3, -16, L * 2 - 6, 4);
    // 门
    ctx.fillStyle = '#26493a'; ctx.fillRect(-L + 7, -54, 13, 40); ctx.fillRect(L - 20, -54, 13, 40);
    // 窗：白天是天光反射，夜里是暖灯
    const n = 8, ww = 13, gap = (L * 2 - 48 - n * ww) / (n - 1);
    const lamp = [255, 214, 128], refl = mix(p.sky[2], WHITE, .25);
    for (let k = 0; k < n; k++) {
      const x = -L + 24 + k * (ww + gap), seed = i * 31 + k;
      ctx.fillStyle = rgb(mix(lamp, refl, day * .55)); rr(ctx, x, -51, ww, 16, 2); ctx.fill();
      // 窗里的人和东西
      const r = h1(seed, 91);
      ctx.fillStyle = rgb(mix([70, 40, 30], refl, day * .3));
      if (r < .72) { ctx.beginPath(); ctx.arc(x + 4 + h1(seed, 92) * 5, -41, 3, 0, 6.29); ctx.fill(); ctx.fillRect(x + 1 + h1(seed, 92) * 5, -38, 7, 3); }
      if (r > .55 && r < .7) { ctx.fillStyle = '#c99a52'; ctx.fillRect(x + 7, -42, 5, 7); }
      if (r > .86) { ctx.fillStyle = '#fff3dc'; ctx.beginPath(); ctx.ellipse(x + 8, -37.5, 3.2, 2.2, 0, 0, 6.29); ctx.fill(); ctx.fillStyle = '#e0301e'; ctx.fillRect(x + 10, -40.5, 1.6, 1.6); }
      if (i === 3 && k % 3 === 1) { ctx.fillStyle = '#e0301e'; ctx.fillRect(x + 2, -41, 4, 5); }
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + 1, -50, ww - 2, 2);
      // 镜头推近时，旁边的窗子换成手绘车厢：行李架、窗帘、坐着的人，放大了也看得清
      const c1 = st.zoomK > 2 && i === 1 && k !== 4 && art('cabin/c1'); // 第 5 扇由推近的真车厢顶上
      if (st.zoomK > 2 && i === 1 && k === 4) { // 推近的车厢盖在这扇窗上，圆角处垫车厢内壁的颜色
        const g = ctx.createLinearGradient(0, -51, 0, -35); g.addColorStop(0, '#e6dfcc'); g.addColorStop(.25, '#b9c2b9'); g.addColorStop(.85, '#a3b0aa'); g.addColorStop(1, '#6e7c7c');
        ctx.save(); ctx.globalAlpha *= clamp((st.zoomK - 2) / 2.5, 0, 1); ctx.fillStyle = g; rr(ctx, x, -51, ww, 16, 2); ctx.fill(); ctx.strokeStyle = '#c9b98c'; ctx.lineWidth = .45; rr(ctx, x - .2, -51.2, ww + .4, 16.4, 2.1); ctx.stroke(); ctx.restore();
      }
      if (c1) {
        const who = ['woman', 'student', 'cape'][(seed * 7) % 3], im = art('cabin/' + who), sk = 16 / 900, side = h1(seed, 95) < .5;
        ctx.save(); ctx.globalAlpha *= clamp((st.zoomK - 2) / 2.5, 0, 1); rr(ctx, x, -51, ww, 16, 2); ctx.clip();
        ctx.fillStyle = rgb(mix(refl, WHITE, .2)); ctx.fillRect(x, -51, ww, 16);
        const iw = ww / sk, kx = c1.naturalWidth / 1600; ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(c1, (800 - iw / 2) * kx, 0, iw * kx, 900 * kx, x, -51, ww, 16);
        if (im) { const h = 9.6, w = h * im.naturalWidth / im.naturalHeight, ix = side ? x + 3.6 : x + ww - 3.6; ctx.save(); ctx.translate(ix, -35.2); if ((who === 'student') === side) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore(); }
        ctx.restore();
        ctx.save(); ctx.globalAlpha *= clamp((st.zoomK - 2) / 2.5, 0, 1); ctx.strokeStyle = '#c9b98c'; ctx.lineWidth = .45; rr(ctx, x - .2, -51.2, ww + .4, 16.4, 2.1); ctx.stroke(); ctx.restore();
      }
    }
    // 车号牌
    ctx.fillStyle = '#fdf6e0'; ctx.fillRect(-L + 22, -22, 16, 7);
    ctx.fillStyle = '#1b1b1b'; ctx.font = '700 6px "PingFang SC",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i).padStart(2, '0'), -L + 30, -18.4);
    if (i === 3) { ctx.fillStyle = '#fdf6e0'; ctx.fillRect(-14, -22, 34, 7); ctx.fillStyle = '#176840'; ctx.font = '700 5.5px "PingFang SC",sans-serif'; ctx.fillText('学习车厢', 3, -18.4); }
  }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); }

  /* 隧道山体：画在车上面，把车“吞”进去 */
  function drawTunnels(ctx, st, p) {
    for (const t of W.tunnels) {
      if (t.x1 + 300 < st.cx || t.x0 - 300 > st.cx + st.Wd) continue;
      const a = t.x0 - 140, b = t.x1 + 140;
      ctx.beginPath(); ctx.moveTo(a - 210 - st.cx, H + 10); ctx.quadraticCurveTo(a - 60 - st.cx, trackY(a) + st.camY + 70, a - st.cx, trackY(a) + st.camY + 30); // 山脚往两边铺开
      for (let x = a; x <= b; x += 14) {
        const e = Math.min(x - a, b - x) / 140;
        const hgt = clamp(e, 0, 1);
        const y = trackY(x) + st.camY + 30 - sm(hgt) * (170 + 90 * fbm(x / 260, 9, 3));
        ctx.lineTo(x - st.cx, y);
      }
      ctx.quadraticCurveTo(b + 60 - st.cx, trackY(b) + st.camY + 70, b + 210 - st.cx, H + 10); ctx.closePath();
      const L = .1 + .12 * p.rim, tone = c => rgb(mix(mix(c, p.m[3], .28), p.light, L));
      const top = x => trackY(x) + st.camY + 30 - sm(clamp(Math.min(x - a, b - x) / 140, 0, 1)) * (170 + 90 * fbm(x / 260, 9, 3));
      ctx.fillStyle = tone([58, 98, 92]); ctx.fill();
      ctx.save(); ctx.clip();                                          // 和手绘远山一样分几层坡面，顶上一道受光
      const va = Math.max(a - 210, st.cx - 20), vb = Math.min(b + 210, st.cx + st.Wd + 20);
      [[34, [86, 122, 104], 24], [70, [48, 84, 76], 30], [112, [122, 132, 92], 22], [150, [52, 82, 66], 34], [206, [92, 108, 72], 20], [262, [44, 68, 54], 26]].forEach(([d, c, am], k) => {
        ctx.beginPath(); ctx.moveTo(va - st.cx, H + 10);
        for (let x = va; x <= vb + 10; x += 10) ctx.lineTo(x - st.cx, top(x) + d + am * (fbm(x / (120 + k * 26), 31 + k, 3) - .5) * 2.4);
        ctx.lineTo(vb - st.cx, H + 10); ctx.closePath(); ctx.fillStyle = tone(c); ctx.fill();
        ctx.strokeStyle = k % 2 ? rgb(mix([206, 158, 88], p.light, .15), .55) : rgb(mix([40, 60, 54], p.m[3], .3), .4); ctx.lineWidth = k % 2 ? 2.2 : 1.2; ctx.stroke();
      });
      ctx.restore();
      const ra = Math.max(a, st.cx - 20), rb = Math.min(b, st.cx + st.Wd + 20);
      ctx.beginPath(); for (let x = ra; x <= rb; x += 10) x === ra ? ctx.moveTo(x - st.cx, top(x) + 1.5) : ctx.lineTo(x - st.cx, top(x) + 1.5);
      ctx.strokeStyle = rgb(mix([214, 160, 92], p.light, .2), .75); ctx.lineWidth = 3; ctx.stroke();
      // 山上的树
      for (let x = a + 60; x < b - 60; x += 46) { const y = trackY(x) + st.camY + 30 - sm(clamp(Math.min(x - a, b - x) / 140, 0, 1)) * (170 + 90 * fbm(x / 260, 9, 3)); tree(ctx, x - st.cx, y + 10, 22 + h1(x, 3) * 16, mix(p.m[3], p.grass, .5), h1(x, 4) < .5 ? 0 : 1, false, Math.sin(st.now + x) * 1.2); }
      for (const [px, dir] of [[t.x0, 1], [t.x1, -1]]) { // 洞口
        const sx = px - st.cx, y = trackY(px) + st.camY + 16;
        const stone = mix([198, 180, 146], p.light, .14), joint = rgb(mix(stone, BLACK, .38), .7);
        ctx.fillStyle = rgb(mix(stone, BLACK, .1)); ctx.fillRect(sx - 74, y - 142, 148, 142);                    // 石砌洞门墙
        ctx.fillStyle = rgb(mix(stone, WHITE, .18)); ctx.fillRect(sx - 80, y - 150, 160, 10);
        ctx.strokeStyle = joint; ctx.lineWidth = .8; ctx.beginPath();
        for (let r = 1; r < 10; r++) { const yy = y - 142 + r * 14.2; ctx.moveTo(sx - 74, yy); ctx.lineTo(sx + 74, yy); for (let q = 0; q < 6; q++) { const xx = sx - 74 + (q + (r % 2 ? .5 : 0)) * 27; ctx.moveTo(xx, yy); ctx.lineTo(xx, yy - 14.2); } }
        ctx.stroke(); ctx.strokeStyle = joint; ctx.strokeRect(sx - 74, y - 142, 148, 142);
        ctx.fillStyle = rgb(stone); ctx.beginPath(); ctx.moveTo(sx - 50, y); ctx.lineTo(sx - 50, y - 64); ctx.arc(sx, y - 64, 50, Math.PI, 0); ctx.lineTo(sx + 50, y); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); for (let q = 0; q <= 10; q++) { const an = Math.PI + q * Math.PI / 10; ctx.moveTo(sx + Math.cos(an) * 38, y - 64 + Math.sin(an) * 38); ctx.lineTo(sx + Math.cos(an) * 50, y - 64 + Math.sin(an) * 50); } ctx.stroke();
        ctx.fillStyle = '#0c0809'; ctx.beginPath(); ctx.moveTo(sx - 38, y); ctx.lineTo(sx - 38, y - 64); ctx.arc(sx, y - 64, 38, Math.PI, 0); ctx.lineTo(sx + 38, y); ctx.fill();
        ctx.fillStyle = rgb(mix(stone, WHITE, .3)); ctx.fillRect(sx - 34, y - 138, 68, 18); ctx.strokeRect(sx - 34, y - 138, 68, 18);
        ctx.fillStyle = '#3a2418'; ctx.font = '700 11px "Songti SC",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t.label || '隧道', sx, y - 128.5);
        void dir;
      }
    }
  }

  /* 前景：草、野菊、不挡列车 */
  function drawFore(ctx, st, p) {
    const f = 1.35, off = st.cx * f, base = 858 + st.camY * 1.1;
    const c = p.fore;
    ctx.fillStyle = rgb(c);
    ctx.beginPath(); ctx.moveTo(-10, H + 20);
    for (let sx = -10; sx <= st.Wd + 10; sx += 12) ctx.lineTo(sx, base - 16 * fbm((sx + off) / 120, 77, 3));
    ctx.lineTo(st.Wd + 10, H + 20); ctx.closePath(); ctx.fill();
    for (let k = Math.floor((off - 20) / 18); k <= (off + st.Wd + 20) / 18; k++) {
      const sx = k * 18 + h1(k, 61) * 12 - off, hgt = 18 + h1(k, 62) * 30, sw = Math.sin(st.now * 1.8 + k * .7) * 4;
      ctx.strokeStyle = rgb(mix(c, p.grass, .35)); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx, base); ctx.quadraticCurveTo(sx + sw * .5, base - hgt * .6, sx + sw, base - hgt); ctx.stroke();
      if (h1(k, 63) < .07) { ctx.fillStyle = h1(k, 64) < .6 ? '#b8903e' : '#e6dccb'; ctx.beginPath(); ctx.arc(sx + sw, base - hgt, 3.4, 0, 6.29); ctx.fill(); }
    }
  }

  function drawWeather(ctx, st, p) {
    if (st.wet > .02) {
      ctx.strokeStyle = `rgba(210,220,235,${(.45 * st.wet).toFixed(2)})`; ctx.lineWidth = 1.2; ctx.beginPath();
      for (let k = 0; k < 220; k++) {
        const x = (h1(k, 101) * (st.Wd + 200) + st.now * 260 + k * 3) % (st.Wd + 200) - 100;
        const y = (h1(k, 102) * H + st.now * (900 + h1(k, 103) * 300)) % H;
        ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 22);
      }
      ctx.stroke();
      const flash = Math.max(0, Math.sin(st.now * .9) - .985) * 60 * st.wet;
      if (flash > 0) { ctx.fillStyle = `rgba(240,240,255,${Math.min(.6, flash).toFixed(2)})`; ctx.fillRect(0, 0, st.Wd, H); }
    }
    // 鸟群
    const bf = st.zoomK > 1.05 || (st.veil || []).some(v => v.a > .25) ? 0 : field(W.birds, st.cx + st.Wd / 2); // 有字有图时不飞鸟
    if (bf > .02) {
      ctx.strokeStyle = rgb(mix([40, 30, 30], p.sky[1], .3), .8 * bf); ctx.lineWidth = 1.6;
      for (let k = 0; k < 7; k++) {
        const bx = (st.Wd * .2 + k * 34 + st.now * 40 + Math.sin(k) * 20) % (st.Wd + 200) - 100, by = 200 + Math.sin(k * 1.7) * 30 + Math.sin(st.now * .7 + k) * 10;
        const w = Math.sin(st.now * 8 + k) * 5;
        ctx.beginPath(); ctx.moveTo(bx - 8, by - w); ctx.quadraticCurveTo(bx - 3, by - 3, bx, by); ctx.quadraticCurveTo(bx + 3, by - 3, bx + 8, by - w); ctx.stroke();
      }
    }
    // 暗角
    const vg = ctx.createRadialGradient(st.Wd / 2, H * .45, H * .45, st.Wd / 2, H * .5, st.Wd * .75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(20,8,10,${(.28 + p.win * .12).toFixed(2)})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, st.Wd, H);
  }

  /* 生图图层（可选）：img/scenes/ 里有图的路段，用手绘图层替掉代码画的远山和草。
     远景、中景、近景以不同速度移动；图左右镜像相接，走多远都接得上。 */
  const SC = (window.SCENES || []).map(s => ({ ...s, img: {} }));
  function loadScene(s) {
    if (s.loading) return; s.loading = true;
    for (const k of ['far', 'mid', 'near']) if (s[k]) { const im = new Image(); im.onload = () => { s.img[k] = im; }; im.src = s[k]; }
  }
  function scenesAt(st) {
    const c = st.cx + st.Wd / 2, out = [];
    for (const s of SC) {
      const r = W.scenes && W.scenes[s.id]; if (!r) continue;
      if (c > r[0] - 5000 && c < r[1] + 2500) loadScene(s);
      const w = Math.min(sm(clamp((c - r[0] + 500) / 1000, 0, 1)), sm(clamp((r[1] + 500 - c) / 1000, 0, 1)));
      if (w > .01) out.push([s, w]);
    }
    return out;
  }
  // 长卷拼接：把一张画的右端淡到它自己的左端，做成首尾相接的一段，不用镜像（镜像会出现左右对称的山）
  const TILES = new Map();
  function tileOf(im, ov) {
    if (TILES.has(im)) return TILES.get(im);
    const nw = im.naturalWidth, nh = im.naturalHeight, e = 3, o = Math.round(nw * ov), w = nw - o - e * 2;
    const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = nh; return c; };
    const T = mk(), t = T.getContext('2d'), R = mk(), r = R.getContext('2d');
    const fade = (c, from, to) => { const g = c.createLinearGradient(w - o, 0, w, 0); g.addColorStop(0, `rgba(0,0,0,${from})`); g.addColorStop(1, `rgba(0,0,0,${to})`); c.globalCompositeOperation = 'destination-in'; c.fillStyle = g; c.fillRect(0, 0, w, nh); };
    t.drawImage(im, e + o, 0, w, nh, 0, 0, w, nh); fade(t, 1, 0);
    r.drawImage(im, e, 0, o, nh, w - o, 0, o, nh); fade(r, 0, 1);
    t.globalCompositeOperation = 'lighter'; t.drawImage(R, 0, 0);
    TILES.set(im, T); return T;
  }
  function plane(ctx, st, im, w, f, h, bottom, ov = .1) {
    if (!im) return;
    const T = tileOf(im, ov), iw = h * T.width / T.height, off = st.cx * f, px = ctx.getTransform().a || 1, snap = v => Math.round(v * px) / px;
    ctx.save(); ctx.globalAlpha = w;
    for (let k = Math.floor(off / iw); k <= (off + st.Wd) / iw; k++) { const x0 = snap(k * iw - off), x1 = snap((k + 1) * iw - off); ctx.drawImage(T, x0, bottom - h, x1 - x0, h); }
    ctx.restore();
  }

  let profC = null;
  function drawMist(ctx, st, p) { // 纸雾：低分辨率算一张遮罩再放大；每一栏字按自己的下沿收，长短栏互不平均
    if (!st.veil || !st.veil.length) return;
    const V = st.veil.map(v => ({ ...v })).sort((a, b) => a.l - b.l);
    for (let i = 1; i < V.length; i++) { // 相邻两块之间的空当补上，免得露出一道竖着的亮条
      const a = V[i - 1], b = V[i], gap = b.l - a.r; if (gap <= 0 || gap > 700) continue;
      const e = gap / 2 * Math.min(1, Math.min(a.a, b.a) * 1.2); a.r += e; b.l -= e;
    }
    const N = 96, M = 60;
    if (!profC) { profC = document.createElement('canvas'); profC.width = N; profC.height = M; }
    const l = .3 * p.sky[1][0] + .59 * p.sky[1][1] + .11 * p.sky[1][2];
    const col = mix([238, 231, 215], mix(p.sky[1], p.sky[2], .3), clamp((125 - l) / 55, 0, 1));
    p.mist = col;
    const pc = profC.getContext('2d'), im = pc.createImageData(N, M), D = im.data;
    let mx = 0;
    for (const v of V) {
      const vb = clamp(v.b, 300, H - 170);
      for (let i = 0; i < N; i++) {
        const x = (i + .5) / N * st.Wd, ax = v.a * (1 - sm(clamp(Math.max(v.l - x, x - v.r, 0) / 260, 0, 1)));
        if (ax < .01) continue;
        for (let j = 0; j < M; j++) {
          const al = ax * (.92 - .92 * sm(clamp(((j + .5) / M * H - vb + 20) / 150, 0, 1))) * 255, o = (j * N + i) * 4 + 3;
          if (al > D[o]) { D[o] = al; if (al > mx) mx = al; }
        }
      }
    }
    if (mx < 3) return;
    for (let k = 0; k < N * M; k++) { D[k * 4] = col[0]; D[k * 4 + 1] = col[1]; D[k * 4 + 2] = col[2]; }
    pc.putImageData(im, 0, 0);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(profC, 0, 0, N, M, 0, 0, st.Wd, H); ctx.restore();
  }
  P.paint = function (ctx, st) {
    if (!W) return;
    const p = palette(st.min, st.wet);
    st.pal = p;
    const front = st.cx + st.trainX;
    drawSky(ctx, st, p);
    drawClouds(ctx, st, p, true);
    drawMountains(ctx, st, p);
    drawClouds(ctx, st, p, false);
    drawNear(ctx, st, p);
    // Gemini 手绘远景、中景画在“纸雾”下面：正文和图表背后始终是一层纸色，不和山抢
    const sc = SC.length ? scenesAt(st) : []; st.painted = sc.length > 0;
    for (const [q, w] of sc) { plane(ctx, st, q.img.far, w, .05, H * .96, H * .92 + st.camY * .12, .22); }
    if (!sc.length) drawCity(ctx, st, p);
    for (const [q, w] of sc) plane(ctx, st, q.img.mid, w, .24, 330, H * .9 + st.camY * .5);
    drawCatenary(ctx, st, p);
    drawMist(ctx, st, p);
    if (!sc.length) drawValley(ctx, st, p);
    drawMarket(ctx, st, p);
    drawGround(ctx, st, p);
    drawBridges(ctx, st, p);
    drawStations(ctx, st, p, front);
    if (!st.hideTrain) drawTrain(ctx, st, p, front);
    drawBoards(ctx, st, p, front);
    drawTunnels(ctx, st, p);
    drawPeople(ctx, st, p);
    let nearW = 0; for (const [q, w] of sc) if (q.img.near) { nearW = Math.max(nearW, w); plane(ctx, st, q.img.near, w, 1.35, 170, H - 22 + st.camY * 1.1); }
    if (nearW < .99) { ctx.save(); ctx.globalAlpha = 1 - nearW; drawFore(ctx, st, p); ctx.restore(); }
    drawWeather(ctx, st, p);
    return p;
  };
  // 第 i 节车厢第 k 个窗户在屏幕上的位置（世界单位，含镜头上摇）：车窗推镜用
  P.carWin = function (st, i, k) {
    const front = st.cx + st.trainX;
    const xr = front - (LOCO + GAP) - (i - 1) * (CAR + GAP), xl = xr - CAR;
    const yc = (trackY(xl + 26) + trackY(xr - 26)) / 2 + st.camY - 2;
    const L = CAR / 2, n = 8, ww = 13, gap = (L * 2 - 48 - n * ww) / (n - 1);
    return { x: (xl + xr) / 2 - st.cx - L + 24 + k * (ww + gap), y: yc - 51, w: ww, h: 16 };
  };
  P.person = person; P.goat = goat; P.tree = tree; P.house = house;
  window.PAINT = P;
})();
