/* 图 1–6 与图表公用小工具
   约定：FIGS[n](block, {narrow}) → { el, w, update(p, vis, st)? }
   w 是设计宽度（桌面），narrow 时图会铺满手机一栏，SVG 按窄版另排。 */
(function () {
  'use strict';
  const C = {
    lac: '#1b1210', red: '#c8281e', red2: '#9e1d15', gold: '#f2b630', gold2: '#ffd76a', cream: '#fff7e6', paper: '#fbf0d9',
    green: '#1f7a4c', green2: '#145a36', ink: '#2b1d17', muted: '#7a6656', blue: '#5b7fa6', blue2: '#35577d',
    navy: '#1d4f9a', water: '#3b86c4', line: '#d9c7a3', grey: '#b9b0a2', wood: '#9a6634'
  };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const sm = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const div = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; };
  const svg = (W, H, inner, cls = '') => `<svg class="fsvg ${cls}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img">${inner}</svg>`;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.s ? ` font-size="${o.s < 13 ? 13 : o.s}"` : ''}${o.w ? ` font-weight="${o.w}"` : ''}${o.f ? ` fill="${o.f}"` : ''}${o.c ? ` class="${o.c}"` : ''}${o.op !== undefined ? ` opacity="${o.op}"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.id ? ` id="${o.id}"` : ''}${o.extra || ''}>${s}</text>`;
  // 进入视野时加 .on，离开后去掉，回来再播一次
  const trig = (root, vis, th = .4) => {
    if (vis > th && !root.classList.contains('on')) root.classList.add('on');
    else if (vis < .02 && root.classList.contains('on')) root.classList.remove('on');
  };
  const pop = (html, ev) => window.APP && window.APP.showPop(html, ev.clientX, ev.clientY);
  const ref = n => `<sup class="ref"><a href="#ref-${n}" data-ref="${n}">${n}</a></sup>`;

  /* ---------- 小物件 ---------- */
  const I = {
    basket: (x, y, s = 1, fill = '#5fa04a') => `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="-5" cy="-35" rx="9" ry="6" fill="${fill}"/><ellipse cx="6" cy="-36" rx="8" ry="6" fill="${fill}" opacity=".85"/><path d="M-16,-34 L16,-34 L11,0 L-11,0 Z" fill="#c8924a" stroke="#6e4719" stroke-width="2" stroke-linejoin="round"/><path d="M-15,-25 H15 M-13,-16 H13 M-12,-7 H12" stroke="#6e4719" stroke-width="1.6"/><path d="M-5,-34 L-4,0 M5,-34 L4,0" stroke="#6e4719" stroke-width="1.1" opacity=".6"/></g>`,
    chicken: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-6,-2 L-8,0 M4,-2 L6,0" stroke="#d58a1c" stroke-width="2"/><path d="M-6,-4 V-1 M4,-4 V-1" stroke="#d58a1c" stroke-width="2"/><path d="M-16,-20 Q-22,-30 -12,-28 Q-2,-30 6,-22 Q14,-16 8,-8 Q0,-2 -10,-5 Q-18,-9 -16,-20Z" fill="#fff5e2" stroke="#6b4b2a" stroke-width="1.6"/><path d="M-20,-24 Q-28,-30 -24,-18 Q-22,-14 -16,-16" fill="#c0742d"/><circle cx="8" cy="-26" r="6.5" fill="#fff5e2" stroke="#6b4b2a" stroke-width="1.6"/><path d="M5,-33 q2,-5 4,0 q2,-5 4,1" fill="${C.red}"/><path d="M14,-26 l6,2 -6,2z" fill="#e8a020"/><circle cx="9.5" cy="-27" r="1.2" fill="#222"/><path d="M12,-21 q1,4 -1,5" stroke="${C.red}" stroke-width="2.4" fill="none"/></g>`,
    goat: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-16,-10 V0 M-9,-10 V0 M8,-10 V0 M14,-10 V0" stroke="#5b4636" stroke-width="3" stroke-linecap="round"/><ellipse cx="-1" cy="-17" rx="20" ry="10" fill="#f4ecdc" stroke="#5b4636" stroke-width="1.6"/><path d="M15,-22 Q22,-34 28,-28 Q31,-22 24,-16 Q19,-14 15,-18Z" fill="#f4ecdc" stroke="#5b4636" stroke-width="1.6"/><path d="M20,-30 Q16,-40 10,-38 M23,-31 Q22,-42 15,-42" stroke="#8a6a44" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M26,-16 q0,6 -3,8" stroke="#5b4636" stroke-width="1.6" fill="none"/><circle cx="24" cy="-25" r="1.3" fill="#222"/><path d="M-21,-19 q-6,-3 -5,4" stroke="#5b4636" stroke-width="2" fill="none"/></g>`,
    person: (x, y, s = 1, cape = '#3b2a4a', bag = true) => `<g transform="translate(${x},${y}) scale(${s})">${bag ? '<path d="M-2,-30 L12,-30 L10,-12 L0,-12Z" fill="#c8924a" stroke="#6e4719" stroke-width="1.2"/>' : ''}<path d="M-7,-22 L7,-22 L9,0 L-9,0Z" fill="${cape}"/><circle cx="0" cy="-27" r="5" fill="#c68e5e"/><path d="M-6,-30 q6,-7 12,0" fill="#2a1d17"/></g>`,
    student: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="3" y="-21" width="8" height="11" rx="2" fill="${C.red}"/><path d="M-6,-20 L6,-20 L7,0 L-7,0Z" fill="#2f5d8a"/><circle cx="0" cy="-25" r="4.6" fill="#e0b48a"/><path d="M-5,-28 q5,-6 10,0" fill="#1b1210"/></g>`,
    check: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" class="ck"><circle r="13" fill="${C.green}"/><path d="M-6,0 l4,5 8,-10" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`,
    cross: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" class="cx"><circle r="13" fill="${C.red}"/><path d="M-5.5,-5.5 l11,11 M5.5,-5.5 l-11,11" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></g>`
  };

  // 侧视小火车：车头朝右，(0,0) 是车鼻和轨面
  function train(kind, sc = 1) {
    const g = (b) => `<g transform="scale(${sc})">${b}<circle cx="-70" cy="1" r="4" fill="#222"/><circle cx="-20" cy="1" r="4" fill="#222"/></g>`;
    if (kind === 'G') return g(`<path d="M-100,-3 V-24 Q-100,-28 -96,-28 H-34 Q-6,-27 2,-7 Q4,-3 -1,-3Z" fill="#fbfbf8" stroke="#8e98a3" stroke-width="1.4"/><path d="M-100,-11 H-6" stroke="${C.red}" stroke-width="3"/><path d="M-94,-23 H-30 Q-18,-23 -13,-18 H-94Z" fill="#2c3e50"/>`);
    if (kind === 'D') return g(`<path d="M-100,-3 V-25 Q-100,-29 -96,-29 H-26 Q-6,-28 0,-8 Q2,-3 -3,-3Z" fill="#fbfbf8" stroke="#8e98a3" stroke-width="1.4"/><path d="M-100,-11 H-4" stroke="${C.blue}" stroke-width="3.4"/><path d="M-94,-24 H-24 Q-14,-24 -10,-19 H-94Z" fill="#2c3e50"/>`);
    if (kind === 'V') return g(`<rect x="-100" y="-30" width="96" height="27" rx="4" fill="#4d8f6a" stroke="#2b5a40" stroke-width="1.4"/><path d="M-100,-12 H-4" stroke="#e9f2ea" stroke-width="2.4"/><rect x="-92" y="-25" width="12" height="9" rx="1.5" fill="#dfe8e0"/><rect x="-74" y="-25" width="12" height="9" rx="1.5" fill="#dfe8e0"/><rect x="-56" y="-25" width="12" height="9" rx="1.5" fill="#dfe8e0"/><rect x="-38" y="-25" width="12" height="9" rx="1.5" fill="#dfe8e0"/>`);
    // V6533：墨绿车身黄腰线，车窗可点亮
    return g(`<rect x="-100" y="-31" width="98" height="28" rx="4" fill="${C.green}" stroke="${C.green2}" stroke-width="1.6"/><path d="M-100,-11 H-2" stroke="${C.gold}" stroke-width="3"/><g class="win"><rect x="-92" y="-26" width="12" height="10" rx="1.5"/><rect x="-74" y="-26" width="12" height="10" rx="1.5"/><rect x="-56" y="-26" width="12" height="10" rx="1.5"/><rect x="-38" y="-26" width="12" height="10" rx="1.5"/><rect x="-20" y="-26" width="12" height="10" rx="1.5"/></g>`);
  }

  // 沿两点来回跑的小车（SMIL，坐标用 SVG 自身单位）
  const runner = (pts, dur, vert) => `<g class="runner"><rect x="${vert ? -6 : -11}" y="${vert ? -11 : -6}" width="${vert ? 12 : 22}" height="${vert ? 22 : 12}" rx="3" fill="${C.gold}" stroke="${C.lac}" stroke-width="1.5"/><animateTransform attributeName="transform" type="translate" values="${pts[0].join(',')};${pts[1].join(',')};${pts[0].join(',')}" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/></g>`;

  window.FIGKIT = { C, clamp, sm, esc, div, svg, T, trig, pop, ref, I, train, runner };
  const FIGS = window.FIGS = {};

  /* ===== 图 1：同样跑一个小时 ===== */
  FIGS[1] = (b, o = {}) => {
    const N = o.narrow;
    const W = N ? 360 : 1000, H = N ? 560 : 440;
    const x0 = N ? 50 : 210, x1 = N ? 338 : 960, kmx = (x1 - x0) / 376;
    const lanes = [
      { k: 'G', v: 350, name: 'G 字头复兴号', sub: '最高时速 350 公里', col: C.red, plate: '#1d4f9a' },
      { k: 'D', v: 160, name: '新成昆动车', sub: '设计时速 160 公里', col: C.blue, plate: '#c9d8e8', ink: '#1d3a5f' },
      { k: 'V', v: 120, name: 'V 字头列车', sub: '最高时速 120 公里', col: '#4d8f6a', plate: '#2f6a4a' },
      { k: '6533', v: 40.4, name: 'V6533', sub: '全程平均约 40 公里', col: C.green, wood: true }
    ];
    const ly = N ? [172, 272, 372, 472] : [118, 202, 286, 370];
    let s = `<defs><linearGradient id="f1wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c08a4e"/><stop offset="1" stop-color="#8a5726"/></linearGradient></defs>`;
    // 标尺
    const ry = N ? 74 : 52;
    s += `<line x1="${x0}" y1="${ry}" x2="${x1}" y2="${ry}" stroke="${C.ink}" stroke-width="1.6"/>`;
    for (let k = 0; k <= 350; k += 50) s += `<line x1="${x0 + k * kmx}" y1="${ry - 5}" x2="${x0 + k * kmx}" y2="${ry + 5}" stroke="${C.ink}" stroke-width="1.2"/>` + ((N && k % 100) ? '' : T(x0 + k * kmx, ry + 20, k, { a: 'middle', s: N ? 12 : 14, f: C.muted }));
    s += `<line x1="${x1}" y1="${ry - 8}" x2="${x1}" y2="${ry + 8}" stroke="${C.ink}" stroke-width="2"/>`;
    s += T(x0, ry - 12, '普雄', { s: N ? 14 : 16, w: 700 }) + T(x1, ry - 12, '攀枝花南 · 376 公里', { a: 'end', s: N ? 14 : 16, w: 700 });
    s += T(N ? 16 : 10, N ? 24 : 30, '出发后 <tspan class="f1-min" font-weight="900" fill="' + C.red + '">0</tspan> 分钟', { s: N ? 17 : 20, w: 700 });
    lanes.forEach((l, i) => {
      const y = ly[i];
      s += `<line x1="${x0}" y1="${y + 3}" x2="${x1}" y2="${y + 3}" stroke="#cdb894" stroke-width="7" stroke-dasharray="2 7"/><line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#7a6656" stroke-width="2"/>`;
      s += `<line class="f1-trail" data-i="${i}" x1="${x0}" y1="${y - 2}" x2="${x0}" y2="${y - 2}" stroke="${l.col}" stroke-width="5" stroke-linecap="round" opacity=".28"/>`;
      // 车次牌：前三块印刷牌，V6533 一块手写木牌
      const bx = N ? 16 : 10, by = N ? y - 60 : y - 44, bw = N ? (l.wood ? 92 : 128) : 186, bh = N ? 26 : 40;
      if (l.wood) {
        s += `<g transform="rotate(-2.5 ${bx + bw / 2} ${by + bh / 2})"><path d="M${bx},${by + 4} q0,-4 4,-4 h${bw - 8} q4,0 4,4 v${bh - 8} q0,4 -4,4 h${-bw + 8} q-4,0 -4,-4z" fill="url(#f1wood)" stroke="#5e3a14" stroke-width="1.5"/><circle cx="${bx + 10}" cy="${by + bh / 2}" r="3" fill="#3a2410"/>` +
          T(bx + (N ? 20 : 22), by + (N ? 19 : 26), 'V6533', { s: N ? 17 : 22, c: 't-kai', f: '#fff6df', w: 700 }) + `</g>`;
        s += T(N ? bx + bw + 8 : bx, N ? by + 18 : by + bh + 20, l.sub, { s: N ? 13 : 14, f: C.green2, w: 700 });
      } else {
        s += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="3" fill="${l.plate}"/>` + T(bx + 10, by + (N ? 18 : 26), l.name, { s: N ? 14 : 17, f: l.ink || '#fff', w: 700 });
        s += T(N ? bx + bw + 8 : bx, N ? by + 18 : by + bh + 20, l.sub, { s: N ? 13 : 14, f: C.muted });
      }
      s += `<g class="f1-train" data-i="${i}" transform="translate(${x0},${y})">${train(l.k, N ? .62 : .82)}</g>`;
      s += T(x0, y - (N ? 22 : 30), '', { s: N ? 14 : 16, w: 800, f: l.col === C.green ? C.green2 : l.col, c: 'f1-km', extra: ` data-i="${i}"` });
    });
    const cy = N ? 522 : 418;
    s += `<g class="f1-real" opacity="0">` + (N ? T(16, cy, '真实的 V6533：7:15 从普雄开出，一个小时后', { s: 13.5, c: 't-kai', f: C.green2 }) + T(16, cy + 20, '刚到第 5 站乐武，还在喜德县的山里。', { s: 13.5, c: 't-kai', f: C.green2 })
      : T(x0, cy, '真实的 V6533：7:15 从普雄开出，一个小时后刚到第 5 站乐武，还在喜德县的山里。', { s: 17, c: 't-kai', f: C.green2 })) + `</g>`;
    const root = div('f-race', svg(W, H, s));
    const trains = root.querySelectorAll('.f1-train'), trails = root.querySelectorAll('.f1-trail'), kms = root.querySelectorAll('.f1-km');
    const minEl = root.querySelector('.f1-min'), real = root.querySelector('.f1-real');
    let last = -1;
    return {
      el: root, w: 1000,
      update(p) {
        const t = sm((p - .16) / .30);
        if (Math.abs(t - last) < .002) return; last = t;
        minEl.textContent = Math.round(t * 60);
        lanes.forEach((l, i) => {
          const km = l.v * t, x = x0 + Math.min(km, 376) * kmx;
          trains[i].setAttribute('transform', `translate(${x.toFixed(1)},${ly[i]})`);
          trails[i].setAttribute('x2', x.toFixed(1));
          const k = kms[i];
          k.textContent = t < .02 ? '' : (l.wood ? '约 ' + Math.round(km) : Math.round(km)) + ' 公里';
          const right = x > W - (N ? 80 : 110);
          k.setAttribute('x', (right ? x - 4 : x + 6).toFixed(1)); k.setAttribute('text-anchor', right ? 'end' : 'start');
        });
        root.classList.toggle('done', t > .97);
        real.setAttribute('opacity', sm((t - .8) / .2).toFixed(2));
      }
    };
  };

  /* ===== 图 2：成昆线路牌 ===== */
  FIGS[2] = (b, o = {}) => {
    const N = o.narrow;
    let s = `<defs><linearGradient id="f2en" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfcf7"/><stop offset="1" stop-color="#e9e6db"/></linearGradient>
      <linearGradient id="f2wa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b9bd6" stop-opacity=".92"/><stop offset="1" stop-color="#1f5f99" stop-opacity=".95"/></linearGradient></defs>`;
    let W, H;
    if (!N) {
      W = 1000; H = 420;
      const Y = 150, X = { 成都: 80, 峨眉: 225, 普雄: 480, 西昌: 655, 攀枝花: 815, 元谋: 935 };
      s += `<rect x="8" y="8" width="984" height="262" rx="24" fill="url(#f2en)" stroke="${C.navy}" stroke-width="7"/><rect x="22" y="22" width="956" height="234" rx="15" fill="none" stroke="${C.navy}" stroke-width="1.6"/>`;
      s += T(500, 56, '成 昆 线　·　慢 车 还 在 跑 哪 几 段', { a: 'middle', s: 17, f: C.navy, w: 700, ls: 2 });
      s += `<line x1="${X.成都}" y1="${Y}" x2="${X.峨眉}" y2="${Y}" stroke="${C.grey}" stroke-width="5"/>`;
      s += `<line class="f2-seg" pathLength="1" x1="${X.峨眉}" y1="${Y}" x2="${X.普雄}" y2="${Y}" stroke="${C.green}" stroke-width="15" stroke-linecap="round"/>`;
      s += `<line class="f2-seg f2-seg2" pathLength="1" x1="${X.普雄}" y1="${Y}" x2="${X.攀枝花}" y2="${Y}" stroke="${C.green}" stroke-width="15" stroke-linecap="round"/>`;
      s += `<line x1="${X.攀枝花}" y1="${Y}" x2="${X.元谋}" y2="${Y}" stroke="${C.grey}" stroke-width="5" stroke-dasharray="8 6"/>`;
      s += `<clipPath id="f2clip"><rect x="22" y="22" width="956" height="234" rx="15"/></clipPath><g clip-path="url(#f2clip)"><g class="f2-water"><path d="M836,${Y - 18} q15,-6 30,0 t30,0 t30,0 t30,0 t30,0 V258 H836Z" fill="url(#f2wa)"/></g></g>`;
      s += runner([[X.峨眉 + 16, Y], [X.普雄 - 18, Y]], 7) + runner([[X.普雄 + 18, Y], [X.攀枝花 - 16, Y]], 11);
      Object.entries(X).forEach(([n, x]) => { s += `<circle cx="${x}" cy="${Y}" r="${n === '普雄' ? 13 : 10}" fill="#fff" stroke="${n === '普雄' ? C.red : C.lac}" stroke-width="${n === '普雄' ? 4.5 : 3}"/>` + T(x, Y + 40, n, { a: 'middle', s: 19, w: 800, f: n === '元谋' ? '#fff' : C.lac }); });
      s += T((X.峨眉 + X.普雄) / 2, Y - 24, '北段慢车（原 5619/5620 次）', { a: 'middle', s: 18, w: 800, f: C.green2 });
      s += T((X.普雄 + X.攀枝花) / 2, Y - 24, 'V6533/V6534 次（原 5633/5634）', { a: 'middle', s: 18, w: 800, f: C.green2 });
      s += T((X.成都 + X.峨眉) / 2, Y - 18, '无慢车', { a: 'middle', s: 14, f: C.muted });
      s += `<g class="f2-pop f2-p1">` + T(X.普雄, Y + 72, '两对慢车在普雄接力', { a: 'middle', s: 15, f: C.red, w: 700 }) + T(X.普雄, Y + 92, '1989 年 2 月在这里拆成两段（据维基百科引州志，原书待核）', { a: 'middle', s: 13.5, f: '#7a6656' }) + `</g>`;
      s += `<g class="f2-pop f2-p2">` + T(X.元谋 - 38, 92, '老线改线', { a: 'middle', s: 16, w: 800, f: '#1f5f99' }) + T(X.元谋 - 38, 112, '给乌东德水电站水库让路', { a: 'middle', s: 13, f: '#1f5f99' }) + `</g>`;
      // 新成昆
      s += `<g class="f2-pop f2-p3"><line x1="${X.成都}" y1="330" x2="${X.攀枝花 + 60}" y2="330" stroke="${C.blue}" stroke-width="8" stroke-linecap="round"/><path d="M${X.攀枝花 + 60},322 l14,8 -14,8z" fill="${C.blue}"/>` +
        [X.成都, X.峨眉, X.西昌, X.攀枝花].map(x => `<circle cx="${x}" cy="330" r="6" fill="#fff" stroke="${C.blue2}" stroke-width="2.4"/>`).join('') +
        T(X.成都, 366, '2022 年 12 月，新成昆全线通车：动车从成都直通攀枝花，大部分路段在隧道和桥上', { s: 16, f: C.blue2, w: 700 }) + T(X.攀枝花 + 82, 336, '昆明', { s: 14, f: C.blue2 }) + `</g>`;
    } else {
      W = 360; H = 640;
      const x = 150, Y = { 成都: 70, 峨眉: 125, 普雄: 250, 西昌: 330, 攀枝花: 400, 元谋: 455 };
      s += `<rect x="6" y="6" width="348" height="504" rx="20" fill="url(#f2en)" stroke="${C.navy}" stroke-width="6"/><rect x="17" y="17" width="326" height="482" rx="12" fill="none" stroke="${C.navy}" stroke-width="1.4"/>`;
      s += T(180, 44, '成 昆 线 · 慢 车 还 在 跑 哪 几 段', { a: 'middle', s: 14, f: C.navy, w: 700 });
      s += `<line x1="${x}" y1="${Y.成都}" x2="${x}" y2="${Y.峨眉}" stroke="${C.grey}" stroke-width="4"/>`;
      s += `<line class="f2-seg" pathLength="1" x1="${x}" y1="${Y.峨眉}" x2="${x}" y2="${Y.普雄}" stroke="${C.green}" stroke-width="13" stroke-linecap="round"/>`;
      s += `<line class="f2-seg f2-seg2" pathLength="1" x1="${x}" y1="${Y.普雄}" x2="${x}" y2="${Y.攀枝花}" stroke="${C.green}" stroke-width="13" stroke-linecap="round"/>`;
      s += `<line x1="${x}" y1="${Y.攀枝花}" x2="${x}" y2="${Y.元谋}" stroke="${C.grey}" stroke-width="4" stroke-dasharray="7 5"/>`;
      s += `<clipPath id="f2clip"><rect x="17" y="17" width="326" height="482" rx="12"/></clipPath><g clip-path="url(#f2clip)"><g class="f2-water"><path d="M17,${Y.攀枝花 + 24} q14,-6 28,0 t28,0 t28,0 t28,0 t28,0 t28,0 t28,0 t28,0 t28,0 t28,0 t28,0 t28,0 V500 H17Z" fill="url(#f2wa)"/></g></g>`;
      s += runner([[x, Y.峨眉 + 14], [x, Y.普雄 - 16]], 7, true) + runner([[x, Y.普雄 + 16], [x, Y.攀枝花 - 14]], 9, true);
      Object.entries(Y).forEach(([n, y]) => { s += `<circle cx="${x}" cy="${y}" r="${n === '普雄' ? 11 : 8}" fill="#fff" stroke="${n === '普雄' ? C.red : C.lac}" stroke-width="${n === '普雄' ? 4 : 2.6}"/>` + T(x - 22, y + 6, n, { a: 'end', s: 17, w: 800, f: n === '元谋' ? '#fff' : C.lac }); });
      s += T(x + 20, (Y.峨眉 + Y.普雄) / 2, '北段慢车', { s: 15, w: 800, f: C.green2 }) + T(x + 20, (Y.峨眉 + Y.普雄) / 2 + 18, '（原 5619/5620 次）', { s: 12.5, f: C.green2 });
      s += T(x + 20, Y.成都 + 34, '无慢车', { s: 12.5, f: C.muted });
      s += T(x + 20, (Y.普雄 + Y.攀枝花) / 2 + 6, 'V6533/V6534 次', { s: 15, w: 800, f: C.green2 }) + T(x + 20, (Y.普雄 + Y.攀枝花) / 2 + 24, '（原 5633/5634）', { s: 12.5, f: C.green2 });
      s += `<g class="f2-pop f2-p1">` + T(x + 20, Y.普雄 - 4, '两对慢车在普雄接力', { s: 13.5, f: C.red, w: 700 }) + T(x + 20, Y.普雄 + 14, '1989 年 2 月在此拆段（待核）', { s: 12, f: '#7a6656' }) + `</g>`;
      s += `<g class="f2-pop f2-p2">` + T(x + 20, Y.元谋 + 2, '老线改线：给乌东德', { s: 13.5, w: 800, f: '#fff' }) + T(x + 20, Y.元谋 + 20, '水电站水库让路', { s: 12.5, f: '#fff' }) + `</g>`;
      s += `<g class="f2-pop f2-p3"><line x1="24" y1="556" x2="300" y2="556" stroke="${C.blue}" stroke-width="7" stroke-linecap="round"/><path d="M300,549 l12,7 -12,7z" fill="${C.blue}"/>` + T(24, 542, '成都', { s: 13, f: C.blue2, w: 700 }) + T(296, 542, '攀枝花 → 昆明', { a: 'end', s: 13, f: C.blue2, w: 700 }) +
        T(24, 584, '2022 年 12 月新成昆全线通车：动车', { s: 13.5, f: C.blue2, w: 700 }) + T(24, 603, '从成都直通攀枝花，多在隧道和桥上', { s: 13.5, f: C.blue2, w: 700 }) + `</g>`;
    }
    const root = div('f-plate', svg(W, H, s));
    return { el: root, w: 1000, update(p, vis) { trig(root, vis, .35); } };
  };

  /* ===== 图 3：同一段山路，15 站 vs 4 站 ===== */
  FIGS[3] = (b, o = {}) => {
    const N = o.narrow;
    const D = window.DATA.stations.stations;
    const names = ['普雄', '上普雄', '尔赛河', '尼波', '乐武', '红峰', '沙马拉达', '瓦祖', '新凉', '联合乡', '喜德', '冕山', '冕宁', '月华', '西昌'];
    const st = names.map(n => D.find(q => q.name === n));
    // 用站点坐标量出沿线累计直线距离，只用来排横向位置
    const hv = (a, b) => { const R = 6371, r = Math.PI / 180, dl = (b.lat - a.lat) * r, dg = (b.lon - a.lon) * r; const h = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dg / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
    const cum = [0]; for (let i = 1; i < st.length; i++) cum.push(cum[i - 1] + hv(st[i - 1], st[i]));
    const Dt = cum[cum.length - 1], ip = cum[6] / Dt;
    // 示意山形：从普雄一路爬到沙马拉达，再下到西昌
    const EL = [1881, 1953, 2051, 2141, 2190, 2222, 2244, 2153, 2010, 1936, 1845, 1774, 1653, 1595, 1518]; // 各站海拔大概（SRTM），红峰和乐武略压低：最高处是沙马拉达隧道
    const raw = u => { let i = 1; while (i < cum.length - 1 && u * Dt > cum[i]) i++; return EL[i - 1] + (EL[i] - EL[i - 1]) * Math.max(0, Math.min(1, (u * Dt - cum[i - 1]) / (cum[i] - cum[i - 1]))); };
    const prof = u => (raw(u - .016) + 2 * raw(u) + raw(u + .016)) / 4;
    const W = N ? 360 : 1000, H = N ? 760 : 470;
    // 坐标：宽版 u→x、海拔→y；窄版 u→y、海拔→x
    const P = (u, e, wig = 0) => N ? [110 + (e - 1450) / 830 * 165 + wig, 70 + u * 620] : [46 + u * 900, 420 - (e - 1450) / 830 * 280 + wig];
    const wig = u => Math.sin(u * 46) * 4 * Math.sin(Math.PI * u) * Math.min(1, Math.abs(u - ip) / .16);
    const pts = []; for (let k = 0; k <= 240; k++) { const u = k / 240; pts.push(P(u, prof(u), wig(u))); }
    const path = 'M' + pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' L');
    const sp = st.map((q, i) => { const u = cum[i] / Dt; return { n: names[i], u, xy: P(u, prof(u), wig(u)) }; });
    let s = `<defs><linearGradient id="f3m" x1="0" y1="0" x2="${N ? 1 : 0}" y2="${N ? 0 : 1}"><stop offset="0" stop-color="#6f9a55"/><stop offset=".55" stop-color="#4d7a45"/><stop offset="1" stop-color="#2f5a3a"/></linearGradient>
      <linearGradient id="f3b" x1="0" y1="0" x2="${N ? 1 : 0}" y2="${N ? 0 : 1}"><stop offset="0" stop-color="#9fb7c9"/><stop offset="1" stop-color="#7b93a8"/></linearGradient></defs>`;
    // 远山
    const far = []; for (let k = 0; k <= 60; k++) { const u = k / 60; const e = 2500 + Math.sin(u * 9) * 180 + Math.sin(u * 23 + 1) * 90 - u * 380; far.push(P(u, e)); }
    if (!N) s += `<path d="M46,470 L${far.map(q => q.map(v => v.toFixed(1)).join(',')).join(' L')} L946,470Z" fill="url(#f3b)" opacity=".55"/>`;
    else s += `<path d="M0,70 L${far.map(q => q.map(v => v.toFixed(1)).join(',')).join(' L')} L0,690Z" fill="url(#f3b)" opacity=".5"/>`;
    s += N ? `<path d="${path} L0,690 L0,70Z" fill="url(#f3m)"/>` : `<path d="${path} L946,470 L46,470Z" fill="url(#f3m)"/>`;
    // 新线：一根直线，大部分埋在山体里；冕宁是新老线共用的站，用短线连起来
    const NP = u => P(u, 1771 - 303 * u);
    const A = NP(0), B = NP(1);
    s += `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#dfe9f3" stroke-width="${N ? 4 : 5}" stroke-dasharray="10 8" opacity=".95"/>`;
    s += `<line class="f3-flash" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#bfe0ff" stroke-width="${N ? 6 : 7}" stroke-linecap="round" pathLength="1" stroke-dasharray=".08 1.2" stroke-dashoffset=".08"/>`;
    const um = sp[12].u, mOld = sp[12].xy, mNew = NP(um);
    s += `<line x1="${mOld[0].toFixed(1)}" y1="${mOld[1].toFixed(1)}" x2="${mNew[0].toFixed(1)}" y2="${mNew[1].toFixed(1)}" stroke="#dfe9f3" stroke-width="3" stroke-dasharray="3 3"/>`;
    const newSt = [[N ? '越西' : '越西（离普雄约 35 公里公路）', A], ['喜德西', NP(sp[10].u + .015)], [N ? '冕宁（共用）' : '冕宁 · 新老线共用', mNew], ['西昌西', NP(sp[14].u - .02)]];
    newSt.forEach(([n, q]) => {
      s += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${N ? 7 : 8}" fill="${C.blue}" stroke="#fff" stroke-width="2.5"/>`;
      const lw = n.length * (N ? 12.5 : 14) + 14;
      const lx = N ? q[0] - 12 - lw : Math.max(4, Math.min(q[0] - lw / 2, 946 - lw)), lyy = N ? q[1] - 10 : q[1] + 16;
      s += `<rect x="${lx.toFixed(1)}" y="${lyy.toFixed(1)}" width="${lw}" height="${N ? 20 : 22}" rx="11" fill="${C.blue2}"/>` + T(lx + lw / 2, lyy + (N ? 14.5 : 16), n, { a: 'middle', s: N ? 12.5 : 14, w: 800, f: '#fff' });
    });
    s += `<path d="${path}" fill="none" stroke="#fff8e6" stroke-width="${N ? 7 : 8}" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><path class="f3-old" d="${path}" fill="none" stroke="${C.green2}" stroke-width="${N ? 4 : 4.5}" stroke-linecap="round" stroke-linejoin="round"/>`;
    // 站牌：宽版挂在线上方，分三层避让；窄版写在右边
    const lv = [];
    sp.forEach((q, i) => {
      const [x, y] = q.xy, nm = q.n, wN = nm.length * (N ? 13.5 : 15) + 12;
      let sx, sy;
      if (!N) {
        let L = 0; while (lv.some(o2 => Math.abs(o2.x - x) < (o2.w + wN) / 2 + 4 && Math.abs(o2.top - (y - 34 - L * 32)) < 27)) L++;
        sy = y - 34 - L * 32; sx = x - wN / 2;
        lv.push({ x, w: wN, top: sy });
        s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${sy + 22}" stroke="#4b3b2c" stroke-width="1.4"/>`;
        s += `<g class="f3-sign" data-i="${i}"><rect x="${sx.toFixed(1)}" y="${sy}" width="${wN}" height="23" rx="2.5" fill="#fdfbf3" stroke="${C.navy}" stroke-width="2"/>` + T(x, sy + 17, nm, { a: 'middle', s: 15, w: 800, f: C.lac }) + `</g>`;
      } else {
        // 窄版：站挨得近时往下错开，用细线连回站点
        sx = x + 16; sy = Math.max(y - 11, (lv.bot ?? -99) + 3); lv.bot = sy + 22;
        if (sy > y - 9) s += `<path d="M${(x + 5).toFixed(1)},${y.toFixed(1)} L${(sx - 2).toFixed(1)},${(sy + 11).toFixed(1)}" stroke="#fdfbf3" stroke-width="1.3" fill="none" opacity=".9"/>`;
        s += `<g class="f3-sign" data-i="${i}"><rect x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" width="${wN}" height="22" rx="2.5" fill="#fdfbf3" stroke="${C.navy}" stroke-width="1.8"/>` + T(sx + wN / 2, sy + 16, nm, { a: 'middle', s: 13.5, w: 800, f: C.lac }) + `</g>`;
      }
      s += `<circle class="f3-dot" data-i="${i}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${N ? 5 : 6}" fill="#fff" stroke="${C.green2}" stroke-width="2.6"/>`;
    });
    const pk = sp[6].xy;
    s += N ? `<line x1="122" y1="${(pk[1] - 1).toFixed(1)}" x2="${(pk[0] - 9).toFixed(1)}" y2="${(pk[1] - 1).toFixed(1)}" stroke="#fff" stroke-width="1.2" opacity=".8"/>` + T(116, pk[1] + 4, '海拔 2200 多米', { a: 'end', s: 13.5, w: 800, f: '#fff' }) + T(116, pk[1] + 21, '成昆铁路最高处', { a: 'end', s: 12, f: '#fff' })
      : T(pk[0] - 6, 22, '▼ 沙马拉达 · 这一带海拔 2200 多米 · 成昆铁路最高处', { s: 15, w: 800, f: C.red });
    s += `<g class="f3-train" transform="translate(${sp[0].xy[0]},${sp[0].xy[1]})"><rect x="-11" y="-7" width="22" height="14" rx="3" fill="${C.green}" stroke="${C.gold}" stroke-width="2"/></g>`;
    // 计数
    s += N ? T(16, 26, '慢车已停 <tspan class="f3-n" fill="' + C.green2 + '" font-size="22">1</tspan> / 15 站', { s: 15, w: 800 }) + T(16, 50, '动车 4 站（越西、喜德西、冕宁、西昌西）', { s: 13.5, w: 700, f: C.blue2, c: 'f3-fast' })
      : T(946, 62, '慢车已停 <tspan class="f3-n" fill="' + C.green2 + '" font-size="28">1</tspan> / 15 站', { a: 'end', s: 19, w: 800 }) + T(946, 88, '新线只设 4 个客运站：越西、喜德西、冕宁、西昌西', { a: 'end', s: 16, w: 700, f: C.blue2, c: 'f3-fast' });
    s += N ? T(16, 726, '墨绿实线：老成昆　虚线：新成昆（多在隧道里）', { s: 12, f: C.muted }) + T(16, 744, '山形为示意，不按真实海拔比例', { s: 12, f: C.muted })
      : T(946, 462, '墨绿实线：老成昆　虚线：新成昆，多在隧道里　山形为示意，不按真实海拔比例', { a: 'end', s: 13, f: '#eef4e8' });
    const root = div('f-climb', svg(W, H, s));
    const tr = root.querySelector('.f3-train'), old = root.querySelector('.f3-old'), nEl = root.querySelector('.f3-n');
    const signs = root.querySelectorAll('.f3-sign'), dots = root.querySelectorAll('.f3-dot'), flash = root.querySelector('.f3-flash');
    let last = -1;
    return {
      el: root, w: 1000,
      update(p, vis) {
        const t = sm((p - .16) / .30);
        if (Math.abs(t - last) < .001) return; last = t;
        // 车沿老线走：按横向（窄版按纵向）位置找到 u
        const k = Math.min(240, Math.round(t * 240)), q = pts[k];
        tr.setAttribute('transform', `translate(${q[0].toFixed(1)},${q[1].toFixed(1)})`);
        let n = 0; sp.forEach((z, i) => { const on = t >= z.u - .002; signs[i].classList.toggle('lit', on); dots[i].classList.toggle('lit', on); if (on) n++; });
        nEl.textContent = Math.max(1, n);
        flash.setAttribute('stroke-dashoffset', (.08 - sm((t - .3) / .25) * 1.15).toFixed(3));
        root.classList.toggle('on', vis > .3);
      }
    };
  };

  /* ===== 图 4：两笔账，等大硬币方阵 ===== */
  FIGS[4] = (b, o = {}) => {
    const N = o.narrow;
    const rows = [
      { y: 2019, who: '沙马拉达乡的翁古木且', what: '去买种羊', two: 1, icon: 'goat', car: '雇车来回 500—600 元', slow: '慢车 10 元', n: 50, n2: 60, ratio: '汽车至少是慢车的 25 倍', sub: '报道没说 10 元是单程还是来回。若是单程，来回要 2 枚，差 25—30 倍；若是来回，差 50—60 倍', unit: '1 枚 = 10 元', src: 13 },
      { y: 2019, who: '瓦尔学校初三学生', what: '往返家和学校，单程', icon: 'bag', car: '没赶上火车，坐大巴 26 元', slow: '慢车 5 元', n: 5.2, ratio: '汽车约是慢车的 5 倍', unit: '1 枚 = 5 元', src: 13 }
    ];
    const W = N ? 360 : 1000, H = N ? 410 : 372;
    const R = N ? 7 : 9, P = N ? 17.5 : 22, COLS = N ? 16 : 20;
    let s = `<defs><radialGradient id="f4c" cx=".38" cy=".34" r=".7"><stop offset="0" stop-color="#ffe08a"/><stop offset=".6" stop-color="#e0a93a"/><stop offset="1" stop-color="#b9821b"/></radialGradient></defs>`;
    const icon = (k, x, y, sc) => k === 'goat' ? I.goat(x, y, sc)
      : `<g transform="translate(${x},${y}) scale(${sc})"><rect x="-16" y="-32" width="32" height="32" rx="6" fill="${C.red}" stroke="${C.red2}" stroke-width="1.6"/><rect x="-10" y="-20" width="20" height="10" rx="2" fill="#e65a4b"/><path d="M-9,-32 q9,-12 18,0" fill="none" stroke="${C.red2}" stroke-width="3"/></g>`;
    const coin = (x, y, cls = '', faint = false) => `<g class="f4-coin ${cls}"><circle cx="${x}" cy="${y}" r="${R}" fill="${faint ? 'none' : 'url(#f4c)'}" stroke="${faint ? '#b07a18' : '#8a5f12'}" stroke-width="${faint ? 1.3 : 1.1}" ${faint ? 'stroke-dasharray="3 2"' : ''}/>${faint ? '' : `<circle cx="${x}" cy="${y}" r="${R * .58}" fill="none" stroke="#a8761a" stroke-width=".9" opacity=".7"/>`}</g>`;
    const sx = N ? 26 : 300, gx = N ? 64 : 380;
    if (!N) {
      s += T(sx, 22, '坐慢车', { a: 'middle', s: 13.5, f: C.muted, w: 700 }) + T(gx - R, 22, '走汽车', { s: 13.5, f: C.muted, w: 700 });
      s += `<line x1="340" y1="34" x2="340" y2="${H - 62}" stroke="${C.line}" stroke-width="1.4"/>`;
    }
    const Y0 = N ? [18, 250] : [44, 228];
    rows.forEach((r, i) => {
      const y0 = Y0[i], nn = r.n2 || r.n, gr = Math.ceil(nn / COLS);
      const top = N ? y0 + 48 : y0 + 12;
      if (!N) {
        s += icon(r.icon, 40, y0 + 58, 1.15);
        s += T(80, y0 + 22, r.y + ' 年', { s: 15, f: C.muted, w: 700 }) + T(80, y0 + 46, r.who, { s: 18, w: 800 }) + T(80, y0 + 68, r.what, { s: 15, f: C.muted });
      } else {
        s += icon(r.icon, 26, y0 + 32, .8);
        s += T(56, y0 + 14, `${r.y} 年 · ${r.who}`, { s: 15, w: 800 }) + T(56, y0 + 34, r.what, { s: 13, f: C.muted });
      }
      // 慢车：1 枚
      s += coin(sx, top + R, 'slow') + (r.two ? coin(sx + (N ? P : 0), top + R + (N ? 0 : P), 'slow', true) : '');
      // 汽车：同样大小的硬币平铺成方阵
      for (let k = 0; k < nn; k++) {
        const cx = gx + (k % COLS) * P, cy = top + R + Math.floor(k / COLS) * P, part = !r.n2 && r.n - k < 1;
        if (part) { const id = 'f4p' + i + (N ? 'n' : ''); s += `<clipPath id="${id}"><rect x="${cx - R}" y="${cy - R}" width="${2 * R * (r.n - k)}" height="${2 * R}"/></clipPath>` + coin(cx, cy, 'extra', true) + `<g clip-path="url(#${id})">${coin(cx, cy)}</g>`; }
        else s += coin(cx, cy, k >= r.n ? 'extra' : '', k >= r.n);
      }
      const by = top + (gr - 1) * P + 2 * R;
      if (!N) {
        s += T(sx, top + 2 * R + 22 + (r.two ? P : 0), r.slow, { a: 'middle', s: 14.5, w: 700, f: C.green2 });
        s += T(gx - R, by + 22, r.car, { s: 14.5, w: 700, f: C.red });
        s += `<g class="f4-ratio">` + T(gx - R + 210, by + 23, r.ratio, { s: 19, w: 900, f: C.red }) + (r.sub ? r.sub.split('。').map((q, m) => T(gx - R, by + 46 + m * 20, q + (m ? '' : '。'), { s: 14, f: C.muted })).join('') : '') + `</g>`;
        s += T(gx - R, top - 6, r.unit, { s: 12.5, f: C.muted, w: 700 });
      } else {
        s += T(16, by + 18, r.slow, { s: 12.5, w: 700, f: C.green2 }) + T(96, by + 18, r.car, { s: 12.5, w: 700, f: C.red });
        s += `<g class="f4-ratio">` + T(16, by + 38, r.ratio, { s: 14.5, w: 900, f: C.red }) + (r.sub ? T(16, by + 56, '报道没说 10 元是单程还是来回；若是来回，差 50—60 倍', { s: 12, f: C.muted }) : '') + `</g>`;
        s += T(W - 16, y0 + 34, r.unit, { a: 'end', s: 12, f: C.muted, w: 700 });
      }
      if (r.n2) {
        s += N ? T(16, by + 74, '虚线：慢车若要买两张、雇车若按 600 元算', { s: 12, f: C.muted })
          : T(gx + COLS * P - R + 6, top + R + 2 * P + 4, '虚线：按 600 元算', { s: 12.5, f: C.muted });
      }
      if (i === 0) s += `<line x1="${N ? 16 : 20}" y1="${N ? Y0[1] - 10 : Y0[1] - 14}" x2="${W - 20}" y2="${N ? Y0[1] - 10 : Y0[1] - 14}" stroke="${C.line}" stroke-width="1" stroke-dasharray="2 4"/>`;
    });
    const foot = N ? ['每枚硬币 = 这一行的慢车票钱，大小都一样；', '两行路段不同，只比同一行的左右。']
      : ['每枚硬币 = 这一行的慢车票钱，大小都一样、不叠压；两行路段不同，只比同一行的左右。'];
    foot.forEach((f, k) => { s += T(N ? 16 : 20, H - (foot.length - k) * (N ? 17 : 20) + 6, f, { s: N ? 12 : 13.5, f: C.muted }); });
    const root = div('f-coins', svg(W, H, s));
    root.querySelectorAll('.f4-coin').forEach((c, k) => c.style.setProperty('--d', (k % 61) * 18 + 'ms'));
    return { el: root, w: 1000, update(p, vis) { trig(root, vis); } };
  };;

  /* ===== 图 5：两扇车门 ===== */
  FIGS[5] = (b, o = {}) => {
    const N = o.narrow;
    const W = N ? 360 : 1000, H = N ? 664 : 410;
    let s = '';
    const panel = (ox, oy, kind) => {
      const emu = kind === 'emu';
      let g = `<g transform="translate(${ox},${oy})">`;
      // 车身
      if (emu) {
        g += `<path d="M0,40 H300 Q350,42 372,110 L380,190 H0Z" fill="#fbfbf8" stroke="#9aa3ad" stroke-width="2"/><path d="M0,150 H378" stroke="${C.blue}" stroke-width="8"/><path d="M0,62 H330 Q352,66 362,96 H0Z" fill="#2c3e50" opacity=".92"/>`;
        g += `<rect x="150" y="78" width="70" height="112" rx="4" fill="#e9edf1" stroke="#9aa3ad" stroke-width="2"/><rect x="160" y="90" width="22" height="40" rx="3" fill="#2c3e50" opacity=".8"/><rect x="188" y="90" width="22" height="40" rx="3" fill="#2c3e50" opacity=".8"/>`;
        g += T(14, 28, '动车门口', { s: N ? 17 : 20, w: 900, f: C.blue2 });
      } else {
        g += `<rect x="0" y="40" width="380" height="150" rx="10" fill="${C.green}" stroke="${C.green2}" stroke-width="2"/><path d="M0,150 H380" stroke="${C.gold}" stroke-width="7"/>`;
        for (let k = 0; k < 4; k++) if (k !== 2) g += `<rect x="${20 + k * 90}" y="62" width="58" height="44" rx="5" fill="#ffe8a8" stroke="#0f4a2c" stroke-width="2"/>`;
        g += `<rect x="198" y="58" width="62" height="132" rx="4" fill="#176640" stroke="#0f4a2c" stroke-width="2"/><rect x="208" y="70" width="42" height="40" rx="3" fill="#ffe8a8"/>`;
        g += `<path d="M196,190 h66 v10 h-66z M186,200 h86 v8 h-86z" fill="#8a7a66"/>`;
        g += T(14, 28, '绿皮慢车门口', { s: N ? 17 : 20, w: 900, f: C.green2 });
      }
      g += `<line x1="-10" y1="${emu ? 192 : 210}" x2="400" y2="${emu ? 192 : 210}" stroke="#8a7a66" stroke-width="3"/>`;
      // 三样东西
      const items = [['basket', 70], ['chicken', 158], ['goat', 262]];
      items.forEach(([k, x], j) => {
        const ok = !emu || k === 'basket';
        const gy = 280;
        g += `<g class="f5-item ${ok ? 'ok' : 'no'}" style="--j:${j}">` + (k === 'basket' ? I.basket(x, gy, 1.5) : k === 'chicken' ? I.chicken(x, gy, 1.7) : I.goat(x, gy, 1.45)) + `</g>`;
        g += `<g class="f5-mark" style="--j:${j}">` + (ok ? I.check(x + (k === 'goat' ? 28 : 18), gy - 62, 1.1) : I.cross(x + (k === 'goat' ? 28 : 18), gy - 62, 1.1)) + `</g>`;
        if (!emu && k !== 'basket') g += T(x + 2, gy + 24, '少量', { a: 'middle', s: 14, f: C.green2, w: 700 });
        if (emu && k !== 'basket') g += T(x + 2, gy + 24, '不能上车', { a: 'middle', s: 14, f: C.red, w: 700 });
        if (k === 'basket') g += T(x, gy + 24, '背篓', { a: 'middle', s: 14, f: C.muted });
      });
      g += `</g>`;
      return g;
    };
    if (!N) {
      s += panel(20, 20, 'emu');
      s += panel(560, 20, 'green');
      // 慢车后面多一节：家禽家畜车厢
      s += `<g class="f5-extra" transform="translate(946,60)"><rect x="0" y="0" width="50" height="150" rx="8" fill="${C.green}" stroke="${C.green2}" stroke-width="2"/><path d="M0,110 H50" stroke="${C.gold}" stroke-width="7"/></g>`;
      s += `<g class="f5-tag">` + T(986, 30, '这趟车还专设一节家禽家畜车厢', { a: 'end', s: 15, w: 800, f: C.red }) + `</g>`;
      s += `<line x1="500" y1="40" x2="500" y2="330" stroke="${C.line}" stroke-width="1.5" stroke-dasharray="3 5"/>`;
      s += T(20, 395, '依据 12306《铁路旅客禁止、限制携带和托运物品目录》：活的动物不能随身带上普通列车，公益性慢火车可以允许旅客带少量家禽家畜。', { s: 13.5, f: C.muted });
    } else {
      s += `<g transform="scale(.86)">` + panel(12, 6, 'emu') + panel(12, 360, 'green') + `</g>`;
      s += `<g class="f5-tag"><rect x="14" y="586" width="332" height="30" rx="4" fill="#fff8e1" stroke="${C.red}" stroke-width="1.8"/>` + T(180, 606, '这趟车还专设一节家禽家畜车厢', { a: 'middle', s: 14, w: 800, f: C.red }) + `</g>`;
      s += T(14, 636, '依据 12306 携带物品目录：公益性慢火车', { s: 13, f: C.muted }) + T(14, 655, '可以允许旅客带少量家禽家畜。', { s: 13, f: C.muted });
    }
    const root = div('f-doors', svg(W, H, s));
    return { el: root, w: 1000, update(p, vis) { trig(root, vis); } };
  };

  /* ===== 图 6：学习车厢书架，88 本书脊 ===== */
  FIGS[6] = (b, o = {}) => {
    const N = o.narrow;
    const W = N ? 360 : 1000, H = N ? 752 : 470;
    const cols = N ? 11 : 22, rowsN = N ? 8 : 4;
    const color = new Set([5, 17, 26, 38, 49, 60, 71, 83]);
    const pal = ['#c8281e', '#f2b630', '#2f6fae', '#8e44ad', '#e67e22', '#16a085', '#d35400', '#c0392b'];
    let s = `<defs><linearGradient id="f6w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a2b"/><stop offset="1" stop-color="#5e3a17"/></linearGradient>
      <linearGradient id="f6sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc3ea"/><stop offset="1" stop-color="#e8f1d8"/></linearGradient><clipPath id="f6win"><rect x="${N ? 20 : 690}" y="${N ? 54 : 70}" width="${N ? 320 : 270}" height="${N ? 120 : 250}" rx="14"/></clipPath></defs>`;
    // 车厢墙
    s += `<rect x="0" y="0" width="${W}" height="${H}" rx="10" fill="#e8dcc0"/><rect x="0" y="0" width="${W}" height="${N ? 40 : 46}" rx="10" fill="${C.green}"/><rect x="0" y="${N ? 36 : 42}" width="${W}" height="6" fill="${C.gold}"/>`;
    s += T(16, N ? 27 : 31, '3 号车厢 · 学习车厢', { s: N ? 15 : 18, w: 900, f: '#fff6df' });
    // 窗：喜德、冕宁、月华站牌各挂一个小书包
    const wx = N ? 20 : 690, wy = N ? 54 : 70, ww = N ? 320 : 270, wh = N ? 120 : 250;
    s += `<g clip-path="url(#f6win)"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="url(#f6sky)"/><g class="f6-scroll">`;
    for (let k = 0; k < 2; k++) {
      const off = k * ww;
      s += `<path d="M${wx + off},${wy + wh * .62} q${ww * .2},${-wh * .3} ${ww * .4},${-wh * .1} t${ww * .6 + 1},${wh * .1} V${wy + wh} H${wx + off}Z" fill="#6f9a55"/><path d="M${wx + off},${wy + wh * .8} q${ww * .3},${-wh * .15} ${ww * .5},0 t${ww * .5 + 1},0 V${wy + wh} H${wx + off}Z" fill="#4d7a45"/>`;
      ['喜德', '冕宁', '月华'].forEach((n, j) => {
        const x = wx + off + ww * (.17 + j * .32), y = wy + wh * (N ? .5 : .58);
        s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + (N ? 34 : 60)}" stroke="#555" stroke-width="2"/><rect x="${x - 26}" y="${y - 20}" width="52" height="20" fill="#fdfbf3" stroke="${C.navy}" stroke-width="1.6"/>` + T(x, y - 5, n, { a: 'middle', s: 13, w: 800, f: C.lac }) + I.student(x + 30, y + (N ? 34 : 60), N ? .8 : 1);
      });
    }
    s += `</g></g><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="14" fill="none" stroke="#f4efe2" stroke-width="7"/>`;
    // 书架
    const sx = N ? 22 : 30, sy = N ? 196 : 76, bw = N ? 26 : 26, shelfH = N ? 44 : 64;
    const sw = cols * bw + 16;
    s += `<rect x="${sx - 10}" y="${sy - 10}" width="${sw + 4}" height="${rowsN * (shelfH + 12) + 12}" rx="6" fill="url(#f6w)"/>`;
    let k = 0;
    for (let r = 0; r < rowsN; r++) {
      const by = sy + r * (shelfH + 12);
      s += `<rect x="${sx - 4}" y="${by}" width="${sw - 8}" height="${shelfH}" fill="#3e2611"/><rect x="${sx - 6}" y="${by + shelfH}" width="${sw - 4}" height="8" fill="#a9763d"/>`;
      for (let c = 0; c < cols; c++, k++) {
        const isC = color.has(k), h = shelfH - (isC ? 4 + (k % 3) * 3 : 8 + (k % 2) * 2), x = sx + c * bw;
        const fill = isC ? pal[[...color].indexOf(k)] : (k % 2 ? '#7f9c86' : '#8aa892');
        s += `<g class="f6-book${isC ? ' hot col' : ''}" style="--k:${k}"><rect x="${x + 1}" y="${by + shelfH - h}" width="${bw - 3}" height="${h}" rx="1.5" fill="${fill}" stroke="rgba(0,0,0,.25)" stroke-width="1"/>` +
          (isC ? `<rect x="${x + 4}" y="${by + shelfH - h + 6}" width="${bw - 9}" height="3" fill="#fff" opacity=".7"/><rect x="${x + 4}" y="${by + shelfH - 12}" width="${bw - 9}" height="3" fill="#fff" opacity=".5"/>` : `<rect x="${x + 5}" y="${by + shelfH - h + 8}" width="${bw - 11}" height="${N ? 10 : 14}" fill="#e9efe6" opacity=".75"/>`) + `</g>`;
      }
    }
    // 图例
    const lx = N ? 22 : 30, ly = N ? 196 + rowsN * 56 + 30 : 76 + rowsN * 76 + 34;
    s += `<rect x="${lx}" y="${ly - 14}" width="14" height="20" rx="1.5" fill="#8aa892"/>` + T(lx + 22, ly + 2, '中小学教辅（约九成）', { s: N ? 13.5 : 16, w: 700 });
    s += [0, 1, 2].map(j => `<rect x="${lx + (N ? 186 : 226) + j * 6}" y="${ly - 14}" width="5" height="20" rx="1" fill="${pal[j]}"/>`).join('') + T(lx + (N ? 212 : 252), ly + 2, '彩色：文学、科普等', { s: N ? 13.5 : 16, w: 700 });
    if (!N) s += T(690, 342, '窗外：喜德、冕宁、月华，学生常在这几站上下车', { s: 13, f: C.muted });
    s += T(N ? lx : 690, N ? ly + 24 : 368, '每本书脊 = 100 册，共 88 本 = 8800 册', { s: N ? 13.5 : 15.5, w: 900, f: C.red });
    s += T(N ? lx : 690, N ? ly + 44 : 394, '两对慢火车这些年累计放过的总数', { s: N ? 12.5 : 15, f: C.muted });
    s += T(N ? lx : 690, N ? ly + 62 : 416, '点书架上一本彩色的书看看', { s: N ? 12.5 : 15, f: C.green2, w: 700, c: 't-kai' });
    const root = div('f-shelf', svg(W, H, s));
    root.addEventListener('click', e => { if (e.target.closest('.f6-book.col')) { e.stopPropagation(); pop('每辆车的书架上同时放着约 200 册，定期轮换；这些年累计投放了 8800 册，约九成是中小学教辅。' + ref(18), e); } });
    return { el: root, w: 1000, update(p, vis) { trig(root, vis); } };
  };
})();
