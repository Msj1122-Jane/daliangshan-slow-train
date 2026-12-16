/* 时速40公里的承诺 · 主程序
   竖向滚动 → 镜头沿长卷横移；文字卡片、图表、站牌按稿子顺序排进世界坐标；
   每个车站按 V6533 时刻表落在长卷上，天色跟着时刻走；章节之间钻隧道。 */
(function () {
  'use strict';
  const S = window.STORY, D = window.DATA, P = window.PAINT, FIGS = window.FIGS || {};
  const FIGNO = {}; { let k = 0; S.blocks.forEach(b => { if (b.type === 'fig') FIGNO[b.n] = ++k; }); } // 图号按出现顺序排，代码里仍用原编号
  const H = 900;
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => Array.from(r.querySelectorAll(q));
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const sm = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
  const toMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  const fmt = m => { m = Math.round(m); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const strip = h => h.replace(/<sup[\s\S]*?<\/sup>/g, '').replace(/<[^>]+>/g, '');
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

  const PY = { 普雄: 'PUXIONG', 上普雄: 'SHANGPUXIONG', 尔赛河: "ERSAIHE", 尼波: 'NIBO', 乐武: 'LEWU', 红峰: 'HONGFENG', 沙马拉达: 'SHAMALADA', 瓦祖: 'WAZU', 新凉: 'XINLIANG', 联合乡: 'LIANHEXIANG', 喜德: 'XIDE', 冕山: 'MIANSHAN', 冕宁: 'MIANNING', 月华: 'YUEHUA', 西昌: 'XICHANG', 西昌南: 'XICHANGNAN', 德昌: 'DECHANG', 乐跃: 'LEYUE', 蒲坝: 'PUBA', 永郎: 'YONGLANG', 弯坵: 'WANQIU', 米易: 'MIYI', 枣子林: 'ZAOZILIN', 桐子林: 'TONGZILIN', 攀枝花南: 'PANZHIHUANAN' };
  const BIG = new Set(['普雄', '喜德', '冕宁', '西昌', '西昌南', '德昌', '米易', '攀枝花南']);
  const CROWD = { 普雄: 16, 尼波: 5, 沙马拉达: 3, 喜德: 10, 冕宁: 8, 月华: 3, 西昌: 6, 西昌南: 5, 德昌: 3, 米易: 2, 攀枝花南: 4 };
  const TT = D.timetable.rows.map(r => ({ name: r.站名, arr: r.南下V6533到 ? toMin(r.南下V6533到) : null, dep: r.南下V6533开 ? toMin(r.南下V6533开) : null }));
  const ttOf = n => TT.find(r => r.name === n);
  const STN = Object.fromEntries(D.stations.stations.map(s => [s.name, s]));
  const GLOSS = Object.fromEntries((S.glossary || []).map(g => [g.term, g.def]));
  const REFS = Object.fromEntries((S.refs || []).map(r => [r.n, r]));
  window.APP = { REFS, GLOSS, PY, STN, TT, fmt };

  /* ---------- 舞台 ---------- */
  const stage = $('#stage'), cvs = $('#world'), ctx = cvs.getContext('2d'), layer = $('#layer');
  const tunnelFx = $('#tunnel'), insideFx = $('#inside');
  let s = 1, Wd = 1600, Wpx = 1600, Hpx = 900, rotated = false, dpr = 1, L = 20000;
  let COL = false, colMap = [], colBuilt = null; // 手机：内容竖排一栏，长卷画面固定在背后
  const st = { cx: 0, camY: 0, Wd, now: 0, min: 410, wet: 0, trainX: 1000, dist: 0, tunnel: 0 };
  let target = 0, items = [], world = null, ready = false, lastT = performance.now();

  function measure() {
    const vw = window.innerWidth, vh = window.innerHeight;
    rotated = false;
    COL = vw < 760 || vh < 500;
    Wpx = vw; Hpx = vh;
    s = Hpx / H; Wd = Wpx / s; dpr = Math.min(window.devicePixelRatio || 1, Wpx > 1800 ? 1.5 : 2);
    document.documentElement.classList.toggle('rot', false);
    document.documentElement.classList.toggle('col', COL);
    stage.style.width = Wpx + 'px'; stage.style.height = Hpx + 'px';
    document.documentElement.style.setProperty('--s', s.toFixed(4));
    document.documentElement.style.setProperty('--fs', COL ? '1' : Math.max(.62, Math.min(1.25, s)).toFixed(4));
    cvs.width = Math.round(Wpx * dpr); cvs.height = Math.round(Hpx * dpr);
    cvs.style.width = Wpx + 'px'; cvs.style.height = Hpx + 'px';
    st.Wd = Wd; st.trainX = Wd * (COL && Wd < 900 ? .8 : .6);
  }

  /* ---------- 文字处理 ---------- */
  const glossUsed = new Set();
  function gloss(html) {
    for (const term of Object.keys(GLOSS)) {
      if (glossUsed.has(term)) continue;
      const k = html.indexOf(term);
      if (k < 0) continue;
      const before = html.slice(0, k);
      if ((before.match(/</g) || []).length !== (before.match(/>/g) || []).length) continue;
      html = before + `<abbr class="gl" tabindex="0" data-def="${GLOSS[term].replace(/<[^>]+>/g, '').replace(/"/g, '&quot;')}">${term}</abbr>` + html.slice(k + term.length);
      glossUsed.add(term);
    }
    return html;
  }
  function voice(html) { return html.replace(/：“([^”]{8,}?)”/g, '：<span class="voice">“$1”</span>'); }
  function chunks(html, max) {
    const parts = html.match(/[^。！？；]*?[。！？；]+[”’）)]*(?:\s*<sup[^>]*>[\s\S]*?<\/sup>)*|[\s\S]+$/g) || [html];
    const out = []; let cur = '';
    for (const p of parts) {
      if (cur && strip(cur + p).length > max && strip(cur).length > max * .35) { out.push(cur.trim()); cur = ''; }
      cur += p;
    }
    if (cur.trim()) { if (out.length && strip(cur).length < 26) out[out.length - 1] += cur; else out.push(cur.trim()); }
    return out;
  }

  /* ---------- 组装 DOM ---------- */
  function add(kind, node, opt = {}) {
    node.classList.add('it', 'it-' + kind);
    if (kind === 'card' && (!items.length || items[items.length - 1].kind !== 'card')) node.classList.add('run0');
    layer.appendChild(node);
    const it = Object.assign({ kind, el: node, x: 0, y: 0, w: 0, h: 0, gapB: 140, gapA: 0 }, opt);
    items.push(it); return it;
  }

  function build() {
    layer.innerHTML = ''; items = []; glossUsed.clear();
    $$('.cabin', stage).forEach(n => n.remove());
    // 推镜头进车厢的两段：赶场的人、上学的孩子
    const CAB = S.blocks.map((b, i) => b.type === 'p' && /收鸡蛋|另一群熟客是学生/.test(b.html) ? i : -1).filter(i => i >= 0);
    let cabList = [];
    if (window.PICS) window.PICS._usedFirst = false;
    placeDom();
    const small = Hpx < 560;
    const MAX = small ? 110 : 150, LONG = 300; // LONG：一张纸的文字栏最多放多少字
    let lastPlaque = null, hold = [];          // hold：等着和下一张图合成一张纸的段落
    const take = () => { // 从后往前取，取到文字栏放得下为止；更早的段落单独成卡
      let n = 0, k = hold.length;
      while (k > 0 && (k === hold.length || n + hold[k - 1].text.length <= LONG)) n += hold[--k].text.length;
      const mine = hold.slice(k); hold = hold.slice(0, k); flush(); return mine;
    };
    const deco = h => voice(gloss(h)); // 先分段再加名词注释：注释里有句号，反过来会把标签切断
    const paras = list => list.map(q => `<p>${deco(q.html)}</p>`).join('');
    const sheet = (list, media, kind, opt) => {
      const node = el('section', 'sheet' + (list.length ? '' : ' solo'), list.length ? `<div class="sh-t">${paras(list)}</div>` : '');
      node.appendChild(media);
      return add(kind, node, Object.assign({ fx: media, text: list.map(q => q.text).join(''), gapA: 190, gapB: 230, tilt: true }, opt));
    };
    const flush = () => {
      if (!hold.length) return;
      const list = hold; hold = [];
      const mate = window.PICS && window.PICS.mate && window.PICS.mate(list.map(q => q.text).join(''));
      if (mate) { sheet(list, mate.el, 'pic', { api: mate, wD: mate.w }); return; }
      list.forEach(q => { const cs = COL ? [q.html] : chunks(q.html, MAX); cs.forEach(c => add('card', el('div', 'card', `<p>${deco(c)}</p>`), { text: strip(c), gapB: 76 })); });
    };
    S.blocks.forEach((b, bi) => {
      if (CAB.includes(bi)) {
        flush(); cabList.push({ html: b.html, text: strip(b.html) });
        if (bi === CAB[CAB.length - 1] && window.YI) {
          const api = YI.cabin(cabList, deco, COL);
          const it = add('cabin', api.el, { api, cabin: !COL, text: cabList.map(q => q.text).join(''), gapA: 160, gapB: 200 });
          if (!COL) { layer.after(api.el); it.on = true; }
        }
        return;
      }
      if (b.type === 'p' && !b.lead) { const html = b.html + (b.list ? '<ul>' + b.list.map(li => `<li>${li}</li>`).join('') + '</ul>' : ''); hold.push({ html, text: strip(html) }); return; }
      if (b.type !== 'fig' && b.type !== 'pic') flush();
      if (b.type === 'p') { // 导语：几行大字压在夜色上，不放底框
        const q = /？$/.test(strip(b.html).trim());
        add('line', el('div', 'line' + (q ? ' ask' : ''), `<p>${deco(b.html.replace(/\d[\d.]* (?:公里|小时|分钟|元|个站)/g, m => `<span class="nw">${m}</span>`))}</p>`), { block: bi, text: strip(b.html), gapB: q ? 260 : 110 });
      } else if (b.type === 'quiz') {
        add('quiz', quizCard(b), { gapA: 120, gapB: 260 });
      } else if (b.type === 'chapter') {
        const nx = S.blocks[bi + 1], sts = nx && nx.type === 'station' ? nx.stops.map(q => q.name) : [];
        if (b.kind && window.YI) {
          const pl = YI.frame(b.kind, b.title, [], true);
          lastPlaque = add('plaque', pl, { chapter: b, gapA: 160, gapB: 140, title: b.kind + '·' + b.title });
        } else if (window.YI) {
          const pl = YI.frame('第' + b.num + '程', b.title, sts);
          lastPlaque = add('tunnel', pl, { chapter: b, title: b.num + '、' + b.title });
        } else if (b.kind) {
          const pl = el('div', 'plaque small', `<span class="pk">${b.kind}</span><b>${b.title}</b>`);
          lastPlaque = add('plaque', pl, { chapter: b, gapA: 160, gapB: 140, title: b.kind + '·' + b.title });
        } else {
          const pl = el('div', 'plaque', `<span class="pk">第${b.num}程</span><b>${b.title}</b><i class="orn"></i>`);
          lastPlaque = add('tunnel', pl, { chapter: b, title: b.num + '、' + b.title });
        }
      } else if (b.type === 'station') {
        b.stops.forEach((stp, k) => {
          const board = stationBoard(stp);
          add('station', board, { stop: stp, multi: k > 0, block: bi, gapA: 60, gapB: 160 });
        });
      } else if (b.type === 'fig') {
        const f = FIGS[b.n] ? FIGS[b.n](b, { narrow: COL }) : null;
        sheet(take(), figWrap(b, f), 'fig', { fig: b.n, api: f, wD: f ? f.w : 1000 });
      } else if (b.type === 'pic') {
        const pic = (window.PICS && window.PICS[b.kind]) ? window.PICS[b.kind](b, bi, COL) : null;
        if (pic) sheet(take(), pic.el, 'pic', { api: pic, wD: pic.w });
      }
    });
    flush();
    { const k0 = items.findIndex(i => i.kind === 'station'); items.forEach((it, k) => { if (k < k0) it.el.classList.add('night'); }); }
    // 一行里写了几站的站牌：沙马拉达立在图 3 前面，喜德立在写到“9 时 48 分”的那张纸前面；终点站留给结尾
    for (const it of items.filter(i => i.kind === 'station' && i.multi)) {
      const m = toMin(it.stop.t), hm = `${Math.floor(m / 60)} 时 ${String(m % 60).padStart(2, '0')} 分`;
      items.splice(items.indexOf(it), 1);
      const anchor = it.stop.name === '攀枝花南' ? null : it.stop.name === '沙马拉达' ? items.find(i => i.fig === 3) : items.find(i => i.text && i.text.includes(hm));
      if (!anchor) { it.el.remove(); continue; }
      items.splice(items.indexOf(anchor), 0, it); layer.insertBefore(it.el, anchor.el);
    }
  }

  function stationBoard(stp) {
    const prevNext = (() => { const i = TT.findIndex(r => r.name === stp.name); return [TT[i - 1] ? TT[i - 1].name : '', TT[i + 1] ? TT[i + 1].name : '']; })();
    if (window.YI) return YI.board(stp, prevNext[0], prevNext[1], PY[stp.name]);
    const node = el('div', 'board', `
      <div class="b-time">${stp.t}</div>
      <div class="b-main"><b>${stp.name.split('').join('<i></i>')}</b><span>${PY[stp.name] || ''}</span></div>
      <div class="b-bar"><em>${prevNext[0] ? '◀ ' + prevNext[0] : '始发'}</em><strong>${stp.extra || 'V6533'}</strong><em>${prevNext[1] ? prevNext[1] + ' ▶' : '终点'}</em></div><i class="b-foot"></i>`);
    return node;
  }

  function quizCard(b) {
    const node = el('div', 'quiz', '<div class="q-h">猜一猜</div>' + b.items.map((q, i) => `
      <div class="q" data-a="${q.a}"><p class="q-q"><span>${i + 1}</span>${q.q}</p>
      <div class="q-o">${q.opts.map((o, k) => `<button type="button" data-k="${k}">${'ABC'[k]}. ${o}</button>`).join('')}</div>
      <p class="q-r">${q.reveal}</p></div>`).join(''));
    node.addEventListener('click', e => {
      const bt = e.target.closest('button'); if (!bt) return;
      const q = bt.closest('.q'); const a = +q.dataset.a;
      $$('button', q).forEach((x, k) => x.classList.add(k === a ? 'ok' : (x === bt ? 'no' : 'dim')));
      q.classList.add('open');
    });
    return node;
  }

  function figWrap(b, f) {
    const node = el('figure', 'fig');
    node.innerHTML = `<div class="fig-head"><span class="fig-n">图 ${FIGNO[b.n]}</span><h3>${b.title.replace(/\d[\d.]* (?:公里|小时|分钟|分|趟|个站|元|月|米)/g, m => `<span class="nw">${m}</span>`)}</h3>${b.unit ? `<p class="unit">${b.unit}</p>` : ''}</div>
      <div class="fig-body"></div>
      <figcaption><p class="src">来源：${b.source.replace(/<sup[\s\S]*?<\/sup>/g, '').replace(/[；;]\s*$/, '')}</p></figcaption>`;
    if (f) { $('.fig-body', node).appendChild(f.el); if (f.cls) node.classList.add(f.cls); }
    else $('.fig-body', node).innerHTML = '<div class="todo">（图稍后补上）</div>';
    node.addEventListener('click', e => { if (e.target.closest('.fig-head') && Wpx < 900) node.classList.toggle('zoom'); });
    return node;
  }

  /* ---------- 纸：每张纸现画一块，边缘像水彩洇开，边上积一圈颜色 ---------- */
  const PAD = 30; // 纸比内容四周多出来的像素
  function paper(node, seed) {
    const w = node.offsetWidth + PAD * 2, h = node.offsetHeight + PAD * 2;
    let c = node.querySelector(':scope > .paper');
    if (!c) { c = el('canvas', 'paper'); c.setAttribute('aria-hidden', 'true'); node.prepend(c); }
    if (c._k === w + 'x' + h) return; c._k = w + 'x' + h;
    const q = w * h > 1.2e6 ? .4 : .6, W = Math.round(w * q), Hh = Math.round(h * q);
    c.width = W; c.height = Hh;
    const dark = node.classList.contains('lead'), fill = dark ? [24, 17, 56] : [242, 233, 214], rim = dark ? [24, 17, 56] : [150, 118, 84], top = dark ? .76 : .99;
    const g = c.getContext('2d'), im = g.createImageData(W, Hh), D = im.data;
    const edge = (n, k) => Float32Array.from({ length: n }, (_, i) => { const u = i / q; return (P.fbm(u / 150, seed * 7 + k, 2) - .5) * 6 + (P.fbm(u / 9, seed * 7 + k + 3, 2) - .5) * 3.2; }); // 土纸毛边：只留细碎的纤维边，不要水彩洇开
    const T = edge(W, 0), B = edge(W, 11), Lf = edge(Hh, 23), R = edge(Hh, 37), r = 8, m = 17;
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
      const dx = Math.min(x / q - m - Lf[y], (W - 1 - x) / q - m - R[y]), dy = Math.min(y / q - m - T[x], (Hh - 1 - y) / q - m - B[x]);
      const d = dx < r && dy < r ? r - Math.hypot(r - dx, r - dy) : Math.min(dx, dy);
      if (d < -2) continue;
      const a = sm((d + 2) / 4), k = (y * W + x) * 4, z = d > 30 ? 0 : Math.exp(-(((d - 2) / 3) ** 2)) * .16 + Math.max(0, 1 - d / 30) * .05;
      D[k] = lerp(fill[0], rim[0], z); D[k + 1] = lerp(fill[1], rim[1], z); D[k + 2] = lerp(fill[2], rim[2], z); D[k + 3] = 255 * a * top;
    }
    g.putImageData(im, 0, 0);
  }
  const papers = () => {}; // 不再垫纸：字和图直接写在长卷上（paper() 留着备用）

  /* ---------- 排版：把所有东西放进世界坐标 ---------- */
  function layout() {
    measure();
    const fs = Math.max(.62, Math.min(1.25, s));
    // 先设尺寸再量（手机一栏时宽度交给 CSS）
    for (const it of items) {
      const box = it.fx || it.el;
      if (COL) { for (const e of [it.el, box]) e.style.width = ''; it.el.style.transform = it.el.style.visibility = it.el.style.opacity = ''; it.on = undefined; it.w = vwOf(it); it.h = 300; continue; }
      if (it.wD) box.style.width = Math.min(it.wD * fs, Wpx * .94) + 'px';
    }
    if (!COL) for (const it of items) {
      const box = it.fx || it.el;
      if (it.fx) { // 图太高就缩窄
        const hh = box.offsetHeight, maxH = Hpx * .8;
        if (hh > maxH) box.style.width = Math.max(260, box.offsetWidth * (maxH / hh) * .98) + 'px';
      }
      it.w = it.el.offsetWidth / s; it.h = it.el.offsetHeight / s;
      it.fw = box.offsetWidth / s; it.fo = it.fx ? box.offsetLeft / s : 0;
      if (it.cabin) { it.w = Wd * 4; it.h = H; it.fw = it.w; it.fo = 0; it.api.size(Wpx, Hpx, dpr); }
    }
    if (!COL) papers();
    // 横向排
    const stops = []; // [x, minute]
    let x = 0;
    const cover = $('#cover');
    // 手机一栏时按一块虚拟的桌面宽度排长卷，镜头再按滚动位置对上
    const VW = COL ? 1600 : Wd, VTX = COL ? 960 : st.trainX;
    x = VW * 1.02;
    const tunnels = [], plaques = [];
    const trainX = VTX;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      x += it.gapA || 0;
      if (it.kind === 'tunnel') {
        const TL = Math.max(VW * 1.2 + 500, 2200);
        const x0 = x + 200, x1 = x0 + TL;
        const frontMid = (x0 + x1) / 2 + 60;
        const pc = frontMid - trainX + VW / 2;
        it.x = pc - it.w / 2; it.y = (H - it.h) / 2 - 30; it.ax = frontMid;
        tunnels.push({ x0, x1, label: it.chapter.num ? '第' + it.chapter.num + '程' : '隧道', it });
        plaques.push(it);
        x = x1 + 260;
        continue;
      }
      it.x = x;
      if (it.kind === 'plaque') plaques.push(it);
      if (it.kind === 'station') {
        const m = toMin(it.stop.t);
        stops.push([x + it.w / 2, m, it.stop.name]);
      }
      x += it.w + (it.gapB || 140);
    }
    // 结尾留一屏给胶片墙
    const endX = x + VW * .25;
    L = endX + VW;
    stops.sort((a, b) => a[0] - b[0]);
    // 去重（结尾的攀枝花南放到最后列车停靠处）
    const keys = [[0, 410]];
    for (const sp of stops) { if (sp[1] > keys[keys.length - 1][1] && sp[0] > keys[keys.length - 1][0]) keys.push([sp[0], sp[1]]); }
    const finalFront = L - VW + trainX;
    if (keys[keys.length - 1][1] < 993) keys.push([finalFront - 200, 993]);
    else keys[keys.length - 1] = [Math.min(keys[keys.length - 1][0], finalFront - 200), keys[keys.length - 1][1]];
    keys.push([L + 10, 1004]);
    const xAt = m => { for (let k = 1; k < keys.length; k++) if (m <= keys[k][1]) { const a = keys[k - 1], b = keys[k]; return lerp(a[0], b[0], (m - a[1]) / Math.max(1, b[1] - a[1])); } return L; };
    const minAt = xx => { for (let k = 1; k < keys.length; k++) if (xx <= keys[k][0]) { const a = keys[k - 1], b = keys[k]; return lerp(a[1], b[1], (xx - a[0]) / Math.max(1, b[0] - a[0])); } return keys[keys.length - 1][1]; };

    // 车站
    const stations = TT.map(r => {
      let sx = xAt(r.arr || r.dep);
      if (r.name === '普雄') sx = st.trainX - 40;
      if (r.name === '攀枝花南') sx = finalFront - 20;
      return { name: r.name, x: sx, big: BIG.has(r.name), py: PY[r.name], crowd: CROWD[r.name] || 0, elev: (STN[r.name] || {}).elev_m || 1500, min: r.arr || r.dep };
    });
    const sx = n => (stations.find(q => q.name === n) || {}).x;
    // 轨道高度：按站点海拔
    const step = 10, N = Math.ceil((L + 400) / step);
    const track = new Float32Array(N), dip = new Float32Array(N);
    const elevY = e => 770 - (e - 1030) / (2290 - 1030) * 165;
    for (let k = 0; k < N; k++) {
      const xx = k * step;
      let j = stations.findIndex(q => q.x > xx);
      let y;
      if (j <= 0) y = elevY(j === 0 ? stations[0].elev : stations[stations.length - 1].elev);
      else { const a = stations[j - 1], b = stations[j]; const t = (xx - a.x) / Math.max(1, b.x - a.x); y = lerp(elevY(a.elev), elevY(b.elev), (1 - Math.cos(Math.PI * t)) / 2); }
      track[k] = y + (P.fbm(xx / 700, 3, 3) - .5) * 18;
    }
    // 站台附近拉平
    for (const q of stations) { for (let k = Math.floor((q.x - 300) / step); k < (q.x + 300) / step; k++) if (k >= 0 && k < N) track[k] = lerp(track[k], elevY(q.elev), sm(1 - Math.abs(k * step - q.x) / 300)); }
    // 桥
    const bridges = [];
    const nearStation = xx => stations.some(q => Math.abs(q.x - xx) < 520);
    const inTun = (a, b) => tunnels.some(t => b > t.x0 - 500 && a < t.x1 + 500);
    let bx = 2600, seed = 1;
    while (bx < L - 1500) {
      const r = P.h1(seed++, 7), len = 300 + r * 280;
      const a = bx, b = bx + len;
      if (!nearStation(a) && !nearStation(b) && !inTun(a, b) && !nearStation((a + b) / 2)) {
        const m = minAt((a + b) / 2);
        const depth = (m > 620 && m < 760) ? 70 + r * 40 : 130 + r * 110;
        bridges.push({ x0: a, x1: b, depth });
        for (let k = Math.floor(a / step); k < b / step; k++) { const t = (k * step - a) / len; dip[k] = Math.max(dip[k], depth * Math.pow(Math.sin(Math.PI * clamp(t, 0, 1)), .6)); }
        bx = b + 1900 + P.h1(seed++, 8) * 1500;
      } else bx += 400;
    }
    // 隧道里拉平
    for (const t of tunnels) for (let k = Math.floor((t.x0 - 200) / step); k < (t.x1 + 200) / step; k++) if (k >= 0 && k < N) { const xa = Math.floor((t.x0 - 200) / step), xb = Math.floor((t.x1 + 200) / step); track[k] = lerp(track[xa] || track[k], track[xb] || track[k], (k - xa) / Math.max(1, xb - xa)); }

    const X = n => sx(n) || 0;
    const wetCard = items.find(i => /暴雨/.test(i.text || ''));
    const fig16 = items.find(i => i.fig === 16);
    world = {
      step, track, dip, L, stations, bridges, tunnels,
      rugged: [[X('普雄'), 1], [X('冕山'), .9], [X('冕宁'), .3], [X('德昌'), .3], [X('乐跃'), .75], [L, .6]],
      valley: [[X('冕山') - 400, 0], [X('冕宁'), 1], [X('德昌'), 1], [X('乐跃'), 0]],
      city: [[X('西昌') - 1800, 0], [X('西昌') - 500, 1], [X('西昌南') + 700, 1], [X('西昌南') + 1900, 0], [finalFront - 3200, 0], [finalFront - 1300, 1], [L, 1]],
      cloudsea: [[xAt(452), 0], [xAt(470), 1], [xAt(540), 1], [xAt(565), 0]],
      birds: [[xAt(436), 0], [xAt(450), 1], [xAt(500), 1], [xAt(520), 0], [xAt(690), 0], [xAt(700), 1], [xAt(730), 0], [finalFront - 2000, 0], [finalFront - 1200, 1]],
      wet: wetCard && fig16 ? [[wetCard.x - 900, 0], [wetCard.x, 1], [fig16.x + fig16.w, 1], [fig16.x + fig16.w + 1200, 0]] : [],
      rivers: [['牛日河', X('普雄') + 500, X('尼波')], ['孙水河', X('瓦祖'), X('冕宁') - 100], ['安宁河', X('冕宁') + 500, X('西昌') - 1900], ['安宁河', X('西昌南') + 1900, X('枣子林')], ['雅砻江', X('枣子林') + 900, X('桐子林') + 900]]
        .filter(r => r[2] - r[1] > 600).map(([name, x0, x1]) => ({ name, x0, x1 })),
      scenes: Object.fromEntries((window.SCENES || []).map(q => [q.id, [X(q.from), X(q.to)]])),
      markets: [{ x0: X('冕宁') + 420, x1: X('冕宁') + 1700 }],
      keys, minAt, xAt, finalFront
    };
    for (const it of items) if (it.ax === undefined || it.kind !== 'tunnel') it.ax = it.x + it.w / 2 - VW / 2 + VTX;
    P.setWorld(world);
    // 纵向位置
    // 章法：正文一律从同一条顶线排起；图的标题也对齐这条线，放不下才居中
    const Y0 = 96;
    for (const it of items) {
      if (COL || it.kind === 'tunnel' || it.skip || it.cabin) continue;
      if (it.kind === 'station') { it.y = 52; continue; }
      if (it.kind === 'fig' || it.tilt) { it.y = Math.max(20, Math.min(Y0 - 6, 690 - it.h)); continue; }
      if (it.kind === 'plaque') { it.y = 120; continue; }
      let minTrack = 9999;
      for (let xx = it.x; xx <= it.x + it.w; xx += 40) minTrack = Math.min(minTrack, P.trackY(xx));
      const room = minTrack - 150;
      let y = it.kind === 'line' ? 170 : Y0;
      if (y + it.h > room) y = Math.max(28, room - it.h);
      it.y = y;
      it.need = Math.max(0, it.y + it.h + 20 - (minTrack - 140));
    }
    // 封面
    cover.style.left = '0px';
    document.body.style.height = COL ? '' : ((L - Wd) * s + window.innerHeight) + 'px';
    buildRail(stations);
    buildMenu(plaques);
    if (COL) buildColMap();
    target = COL ? colCx(window.scrollY) : window.scrollY / s;
    if (!ready) st.cx = target;
    for (const it of items) if (it.api && it.api.layout) it.api.layout(it, world);
  }

  /* ---------- 底栏：时刻 + 全线车站 ---------- */
  function buildRail(stations) {
    const rail = $('#rail'); rail.innerHTML = '<i class="r-line"></i><i class="r-done"></i>';
    const t0 = 435, t1 = 993;
    stations.forEach(q => {
      const f = (q.min - t0) / (t1 - t0);
      const d = el('button', 'r-st' + (q.big ? ' big' : ''), `<span>${q.name}</span>`);
      d.style.left = (f * 100).toFixed(2) + '%'; d.title = fmt(q.min) + ' ' + q.name;
      d.addEventListener('click', () => jumpTo(q.x - st.trainX + 60));
      rail.appendChild(d);
    });
    rail.appendChild(el('i', 'r-train'));
  }
  function buildMenu(plaques) {
    const m = $('#menu-list'); m.innerHTML = '';
    const b0 = el('button', '', '<span>封面</span>'); b0.onclick = () => { jumpTo(0); toggleMenu(false); }; m.appendChild(b0);
    plaques.forEach(p => { const b = el('button', '', `<span>${p.title}</span>`); b.onclick = () => { if (COL) jumpY(p.top + p.hp / 2 - window.innerHeight * .4); else jumpTo(p.x + p.w / 2 - Wd / 2); toggleMenu(false); }; m.appendChild(b); });
  }
  function jumpY(y) { window.scrollTo({ top: Math.max(0, y), behavior: Math.abs(y - window.scrollY) > window.innerHeight * 8 ? 'auto' : 'smooth' }); }
  function jumpTo(cx) {
    if (COL) { jumpY(colY(cx)); return; }
    window.scrollTo({ top: clamp(cx, 0, L - Wd) * s, behavior: Math.abs(cx - st.cx) > Wd * 6 ? 'auto' : 'smooth' });
  }

  /* ---------- 手机一栏：滚动位置 ↔ 镜头位置 ---------- */
  function vwOf(it) {
    if (it.kind === 'card') return 520;
    if (it.kind === 'line') return 560;
    if (it.kind === 'quiz') return 620;
    if (it.kind === 'station') return 360;
    if (it.kind === 'plaque') return 400;
    if (it.kind === 'tunnel') return 700;
    return (it.api && it.api.w) || it.wD || 900;
  }
  function buildColMap() {
    papers();
    const vh = window.innerHeight, sy = window.scrollY;
    const its = items.filter(i => !i.skip);
    for (const i of its) { const r = i.el.getBoundingClientRect(); i.top = r.top + sy; i.hp = r.height; if (i.fx) { const q = i.fx.getBoundingClientRect(); i.fot = q.top - r.top; i.fh = q.height; } }
    its.sort((a, b) => a.top - b.top);
    const pts = [[0, 0]];
    for (const i of its) {
      const y = i.top + i.hp / 2 - vh / 2, cx = i.ax - st.trainX, l = pts[pts.length - 1];
      if (y > l[0] + 1 && cx > l[1]) pts.push([y, cx]);
    }
    const end = $('#ending'), ey = end.getBoundingClientRect().top + sy, l = pts[pts.length - 1];
    pts.push([Math.max(ey, l[0] + 10), Math.max(world.finalFront - st.trainX, l[1] + 10)]);
    colMap = pts;
  }
  const interp = (arr, v, a, b) => { if (v <= arr[0][a]) return arr[0][b]; for (let k = 1; k < arr.length; k++) if (v <= arr[k][a]) { const p = arr[k - 1], q = arr[k]; return lerp(p[b], q[b], (v - p[a]) / Math.max(1e-6, q[a] - p[a])); } return arr[arr.length - 1][b]; };
  const colCx = y => colMap.length ? interp(colMap, y, 0, 1) : 0;
  const colY = cx => colMap.length ? interp(colMap, cx, 1, 0) : 0;
  function placeDom() {
    const want = COL ? 'col' : 'wide';
    if (colBuilt === want) return; colBuilt = want;
    const hud = $('#hud'), end = $('#ending');
    if (COL) { stage.after(layer); layer.after(end); document.body.appendChild(hud); }
    else { stage.appendChild(layer); stage.appendChild(end); stage.appendChild(hud); }
  }
  function toggleMenu(on) { $('#menu').classList.toggle('open', on); }

  /* ---------- 每帧 ---------- */
  function frame(t) {
    const dt = Math.min(.05, (t - lastT) / 1000); lastT = t;
    st.now += dt;
    if (!world) { requestAnimationFrame(frame); return; }
    const prev = st.cx;
    st.cx += (target - st.cx) * (1 - Math.exp(-dt * 7.5));
    if (Math.abs(target - st.cx) < .05) st.cx = target;
    st.dist += st.cx - prev;
    const front = st.cx + st.trainX;
    st.min = world.minAt(front);
    st.wet = P.field(world.wet, front);
    // 隧道
    let dark = 0, inT = null;
    for (const tn of world.tunnels) {
      const d = sm((front - tn.x0 - 20) / 330) * sm((tn.x1 + 80 - front) / 330);
      if (d > dark) { dark = d; inT = tn; }
    }
    st.tunnel = dark;
    // 镜头上摇：图表在画面中间时把地面压下去
    let need = 0, inside = 0;
    for (const it of items) {
      if (it.skip || COL) continue;
      const left = it.x - st.cx, vis = clamp(1 - Math.abs(left + it.w / 2 - Wd / 2) / (Wd / 2 + it.w / 2), 0, 1);
      it.vis = vis;
      if (vis <= 0) continue;
      if (it.tilt) { const minTrack = P.trackY(st.cx + Wd / 2); need = Math.max(need, sm(vis * 1.6) * clamp(it.y + it.h + 88 - minTrack, 0, 280)); }
      else if (it.need) need = Math.max(need, sm(vis * 1.5) * Math.min(it.need, 240));
      if (it.api && it.api.inside) inside = Math.max(inside, sm((vis - .25) * 2.2));
    }
    // 轨面最低压到底栏上方：火车始终露在画面里，图框可以挡住受电弓，但不能让整列车沉到底栏下
    if (!COL) need = Math.min(need, Math.max(0, 826 - P.trackY(st.cx + st.trainX)));
    st.camY += (need - st.camY) * (1 - Math.exp(-dt * 4));
    // 留白：屏幕上有字、有图的地方，告诉画师把天空淡成纸色
    st.veil = [];
    if (!COL) for (const it of items) {
      if (it.skip || !['fig', 'pic', 'card', 'line', 'quiz', 'plaque'].includes(it.kind)) continue;
      const left = it.x - st.cx; if (left > Wd + 300 || left + it.w < -300) continue;
      const fade = sm(clamp((Wd + 300 - left) / 300, 0, 1)) * sm(clamp((left + it.w + 300) / 300, 0, 1));
      st.veil.push({ l: left - 40, r: left + it.w + 40, b: it.y + it.h + 10, a: (it.kind === 'line' || it.kind === 'plaque' ? .8 : 1) * fade });
    }
    // 推镜头：从行驶的火车外面推近 1 号车厢的一扇窗，窗子一边放大一边移到画面中央，钻进车厢；读完两段再退出来
    let cab = null, cp = 0, ex = 0, zoom = 1, Tx = 0, Ty = 0;
    if (!COL) for (const it of items) {
      if (!it.cabin) continue;
      const p = (st.cx - (it.x - Wd)) / it.w;
      if (p > .03 && p < .99) { cab = it; cp = p; } else if (it.el.style.visibility !== 'hidden') it.el.style.visibility = 'hidden';
    }
    if (cab) {
      // q：从外面推近车窗（指数放大，看起来匀速）；ex：车窗铺到整屏后，墙从窗边往两侧展开
      const q = cp < .5 ? sm((cp - .03) / .18) : sm((.99 - cp) / .08);
      ex = cp < .5 ? sm((cp - .19) / .08) : sm((.92 - cp) / .07);
      const w = P.carWin(st, 1, 4);
      zoom = Math.pow(.92 * Hpx / (w.h * s), q);
      const wx = (w.x + w.w / 2) * s, wy = (w.y + w.h / 2) * s, m = sm(Math.min(1, q * 1.25));
      Tx = lerp(wx, Wpx / 2, m) - zoom * wx; Ty = lerp(wy, Hpx / 2, m) - zoom * wy;
      cab.tw = { x: Tx + zoom * w.x * s, y: Ty + zoom * w.y * s, w: w.w * s * zoom, h: w.h * s * zoom, r: 3 * s * zoom };
      layer.style.transformOrigin = '0 0';
      layer.style.transform = `translate(${Tx.toFixed(1)}px,${Ty.toFixed(1)}px) scale(${zoom.toFixed(4)})`;
      st.zoomed = true;
    } else if (st.zoomed) { layer.style.transform = ''; st.zoomed = false; }
    // 画：推镜头时直接在画布里放大，线条不糊（车厢铺满屏幕时外面的长卷被挡住，不用画）
    ctx.setTransform(s * dpr * zoom, 0, 0, s * dpr * zoom, Tx * dpr, Ty * dpr);
    st.zoomK = zoom;
    let pal = st.lastPal;
    if (!(cab && ex > .999) || !pal) { pal = P.paint(ctx, st); st.lastPal = pal; }
    if (cab) {
      const a = cab.api, cc = a.cv.getContext('2d');
      cc.setTransform(s * dpr, 0, 0, s * dpr, 0, 0);
      P.paint(cc, Object.assign({}, st, { hideTrain: true, veil: [], camY: 0 }));
      a.frame(ex, cab.tw, Wpx, Hpx, cp);
      if (cab.el.style.visibility !== 'visible') cab.el.style.visibility = 'visible';
    }
    // DOM 位置
    if (COL) {
      const vh = window.innerHeight, sy = window.scrollY;
      for (const it of items) {
        if (it.skip || it.top === undefined) continue;
        const top = it.top - sy;
        const vis = clamp(1 - Math.abs(top + it.hp / 2 - vh / 2) / (vh / 2 + it.hp / 2), 0, 1);
        it.vis = vis;
        if (vis > 0 && it.api && it.api.update) {
          const ft = top + (it.fot || 0), fh = it.fh || it.hp; // 进度按图自己的位置算，不算上面的文字
          it.api.update(clamp((vh - ft) / (vh + fh), 0, 1), clamp(1 - Math.abs(ft + fh / 2 - vh / 2) / (vh / 2 + fh / 2), 0, 1), st);
        }
        if (it.kind === 'station') { const r = top + it.hp / 2 < vh / 2 ? 1 : sm((vis - .1) / .4); it.el.style.transform = `translateY(${((1 - r) * 48).toFixed(1)}px)`; it.el.style.opacity = (.25 + .75 * r).toFixed(3); }
      }
    }
    for (const it of items) {
      if (it.skip || COL || it.cabin) continue;
      const left = it.x - st.cx;
      const on = left < Wd + 200 && left + it.w > -200;
      if (on !== it.on) { it.el.style.visibility = on ? 'visible' : 'hidden'; it.on = on; }
      if (!on) continue;
      let y = it.y;
      if (it.kind === 'station') { // 站牌从地面升起来：列车临近时立柱伸长，把站牌顶到半空
        const cxs = it.x + it.w / 2, gy = P.trackY(cxs) + st.camY + 16;
        const r = cxs - st.cx < Wd * .5 ? 1 : sm((it.vis - .1) / .45);
        y = lerp(gy - it.h - 4, it.y, r);
        it.el.style.setProperty('--pole', Math.max(0, (gy - y - it.h) * s).toFixed(1) + 'px');
      }
      it.el.style.transform = `translate3d(${(left * s).toFixed(1)}px,${(y * s).toFixed(1)}px,0)`;
      if (it.api && it.api.update) {
        const fl = left + (it.fo || 0), fw = it.fw || it.w;
        it.api.update(clamp((Wd - fl) / (Wd + fw), 0, 1), clamp(1 - Math.abs(fl + fw / 2 - Wd / 2) / (Wd / 2 + fw / 2), 0, 1), st);
      }
      if (it.kind === 'tunnel') it.el.style.opacity = (sm((it.vis - .35) * 3) * dark).toFixed(3);
    }
    tunnelFx.style.opacity = (dark * .96).toFixed(3);
    tunnelFx.style.backgroundPositionX = (-st.cx * s * 1.6).toFixed(0) + 'px';
    insideFx.style.opacity = (inside * .55).toFixed(3);
    // 封面淡出
    const cv = $('#cover'); const co = COL ? clamp(1 - window.scrollY / (window.innerHeight * .7), 0, 1) : clamp(1 - st.cx / (Wd * .55), 0, 1);
    cv.style.opacity = co.toFixed(3); cv.style.transform = `translate3d(${(-st.cx * s * .6).toFixed(1)}px,0,0)`; cv.style.visibility = co > 0 ? 'visible' : 'hidden';
    // 底栏
    const f = clamp((st.min - 435) / (993 - 435), 0, 1);
    $('#clock').textContent = fmt(Math.min(993, st.min)); // 16:33 到终点，钟就停在这里
    $('#rail .r-done').style.width = (f * 100).toFixed(2) + '%';
    $('#rail .r-train').style.left = `calc(13px + ${f.toFixed(4)} * (100% - 26px))`;
    document.documentElement.style.setProperty('--hud-dark', pal && pal.win > .5 ? '1' : '0');
    // 结尾胶片墙
    const film = $('#ending');
    let endF;
    if (COL) { const r = film.getBoundingClientRect(); endF = clamp((window.innerHeight - r.top) / window.innerHeight, 0, 1); film.style.opacity = ''; film.style.visibility = ''; film.classList.add('live'); }
    else { endF = clamp((st.cx - (L - Wd * 1.45)) / (Wd * .45), 0, 1); film.style.opacity = endF.toFixed(3); film.style.visibility = endF > .01 ? 'visible' : 'hidden'; film.classList.toggle('live', endF > .9); }
    $('#hud').style.opacity = (1 - endF * .12).toFixed(3);
    st.endF = endF;
    requestAnimationFrame(frame);
  }

  /* ---------- 输入 ---------- */
  window.addEventListener('scroll', () => { target = COL ? colCx(window.scrollY) : clamp(window.scrollY / s, 0, L - Wd); }, { passive: true });
  window.addEventListener('wheel', e => {
    if (COL || e.target.closest('.film, .appx, #menu')) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { window.scrollBy(0, e.deltaX); e.preventDefault(); }
  }, { passive: false });
  window.addEventListener('keydown', e => {
    if (COL && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) return;
    if (e.key === 'ArrowRight') { window.scrollBy({ top: Wd * .5 * s, behavior: 'smooth' }); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { window.scrollBy({ top: -Wd * .5 * s, behavior: 'smooth' }); e.preventDefault(); }
    if (e.key === 'Escape') { toggleMenu(false); $('#appx').classList.remove('open'); hidePop(); }
  });
  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const was = COL, cx0 = st.cx, ratio = st.cx / Math.max(1, L - Wd);
      measure();
      if (COL !== was) build();
      layout();
      if (COL) { const y = colY(cx0); window.scrollTo(0, y); target = st.cx = colCx(y); }
      else { const y = ratio * (L - Wd) * s; window.scrollTo(0, y); target = st.cx = y / s; }
    }, 160);
  });
  // 手机一栏里图片加载、手账翻页会改变高度：重算滚动与镜头的对应
  let mt = 0;
  if (window.ResizeObserver) new ResizeObserver(() => { if (!COL || !world) return; clearTimeout(mt); mt = setTimeout(() => { buildColMap(); target = colCx(window.scrollY); }, 120); }).observe(layer);

  /* ---------- 注释、参考文献弹卡 ---------- */
  const pop = $('#pop');
  function showPop(html, x, y) {
    pop.innerHTML = html; pop.classList.add('on');
    const r = pop.getBoundingClientRect();
    pop.style.left = clamp(x - r.width / 2, 8, window.innerWidth - r.width - 8) + 'px';
    pop.style.top = (y - r.height - 14 < 8 ? y + 18 : y - r.height - 14) + 'px';
  }
  function hidePop() { pop.classList.remove('on'); }
  window.APP.showPop = showPop; window.APP.hidePop = hidePop;
  document.addEventListener('click', e => {
    const a = e.target.closest('sup.ref a');
    if (a) {
      e.preventDefault();
      const r = REFS[+a.dataset.ref];
      if (r) showPop(`<b>[${r.n}]</b> ${r.text.replace(/https?:\/\/\S+/g, '')}${r.url ? `<br><a href="${r.url}" target="_blank" rel="noopener">打开原文 ↗</a>` : ''}`, e.clientX, e.clientY);
      return;
    }
    const g = e.target.closest('abbr.gl');
    if (g) { showPop(`<b>${g.textContent}</b><br>${g.dataset.def}`, e.clientX, e.clientY); return; }
    if (!e.target.closest('#pop') && !e.target.closest('[data-pop]')) hidePop();
  });
  $('#menu-btn').onclick = () => toggleMenu(!$('#menu').classList.contains('open'));
  $('#menu-close').onclick = () => toggleMenu(false);
  $$('[data-open-appx]').forEach(b => b.onclick = () => { $('#appx').classList.add('open'); toggleMenu(false); });
  $('#appx-close').onclick = () => $('#appx').classList.remove('open');
  $('#restart').onclick = () => jumpTo(0);

  /* ---------- 附录 ---------- */
  function buildAppx() {
    const a = $('#appx-body');
    const figNotes = S.blocks.filter(b => b.type === 'fig' && b.notes.length);
    a.innerHTML = `<h2>数据说明</h2>${S.notes.map(n => `<h4>${n.title}</h4><ul>${n.items.map(i => `<li>${i}</li>`).join('')}</ul>`).join('')}
      <h2>图表注释</h2>${figNotes.map(b => `<h4>图 ${FIGNO[b.n]}　${strip(b.title)}</h4><ul>${b.notes.map(i => `<li>${i}</li>`).join('')}</ul><p class="fn-src">来源：${b.source}</p>`).join('')}
      <h2>名词解释</h2><dl>${S.glossary.map(g => `<dt>${g.term}</dt><dd>${g.def}</dd>`).join('')}</dl>
      <h2>参考资料</h2><ol class="refs">${S.refs.map(r => `<li id="ref-${r.n}"><span>[${r.n}]</span> ${r.url ? r.text.replace(r.url, `<a href="${r.url}" target="_blank" rel="noopener">${r.url}</a>`) : r.text}</li>`).join('')}</ol>
      <h2>制作说明</h2><p>结尾的照片均为作者 2026 年 11 月跟车采访期间拍摄，能认出的人脸都做了模糊处理。长卷里的山水、站房、车厢内景、人物和图表里的车票图标是 AI 生成的插画（Google Gemini），作者按真实沿线和现场照片写了画面要求，再抠图拼进长卷；它们是示意图，不是照片，画中人物不对应真实个人。列车、站牌和图表由代码绘制。站名牌上的彝文用 Noto Sans Yi 字体，标题字体为思源宋体（均为 SIL Open Font License）。</p>
      <p>${S.byline}</p>`;
  }

  /* ---------- 加载 ---------- */
  function load() {
    const imgs = (window.PICS && window.PICS.preload) ? window.PICS.preload() : [];
    const tasks = imgs.map(src => new Promise(r => { const im = new Image(); im.onload = im.onerror = r; im.src = src; }));
    if (document.fonts && document.fonts.load) tasks.push(document.fonts.load('900 40px "TitleSerif"').catch(() => 0));
    let done = 0; const total = tasks.length || 1;
    tasks.forEach(t => t.then(() => { done++; if (window.LD) LD.set(done / total); }));
    const open = () => { $('#ld').classList.add('out'); document.body.classList.add('loaded'); setTimeout(() => $('#ld').remove(), 1200); };
    // 审稿直达链接（#at=…）不等动画
    Promise.all(tasks).then(() => { if (window.LD && !/at=/.test(location.hash)) LD.done(open); else open(); });
  }

  function init() {
    measure();
    if (P.preloadArt) P.preloadArt();
    build();
    buildAppx();
    if (window.PICS && window.PICS.ending) window.PICS.ending($('#film-strip'));
    layout();
    ready = true;
    window.APP.goto = h => { if (h) location.hash = h; gotoHash(); };
    window.APP.dbg = { get items() { return items; }, get world() { return world; }, st, get s() { return s; }, get Wd() { return Wd; }, go(cx) { window.scrollTo(0, cx * s); target = st.cx = cx; } };
    requestAnimationFrame(t => { lastT = t; frame(t); });
    load();
    if (/at=/.test(location.hash)) setTimeout(gotoHash, 60);
  }
  /* 链接直达：#at=fig7 / #at=item12 / #at=end，可带 &p=0.6 指定图表进度（审稿截图用） */
  function gotoHash() {
    const h = location.hash, pm = h.match(/p=([\d.]+)/);
    if (/at=end/.test(h)) { if (COL) window.scrollTo(0, $('#ending').offsetTop); else APP.dbg.go(L - Wd); return; }
    const m = h.match(/at=(fig|item)(\d+)/); if (!m) return;
    const it = m[1] === 'fig' ? items.filter(i => i.kind === 'fig')[+m[2] - 1] : items[+m[2]];
    if (!it) return;
    if (COL) { const vh = window.innerHeight, p = pm ? +pm[1] : .5; window.scrollTo(0, it.top + (it.fot || 0) - (vh - p * (vh + (it.fh || it.hp)))); }
    else { const p = pm ? +pm[1] : (Wd - 40) / (Wd + it.w); APP.dbg.go(it.x - (Wd - p * (Wd + it.w))); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
