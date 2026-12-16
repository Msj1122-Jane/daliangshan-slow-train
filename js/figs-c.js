/* 图 13–17 */
(function () {
  'use strict';
  const { C, clamp, sm, div, svg, T, trig, pop, ref, I, train } = window.FIGKIT;
  const FIGS = window.FIGS;

  /* ===== 图 13：小票叠在大票前面（面积按金额） ===== */
  FIGS[13] = (b, o = {}) => {
    const N = o.narrow;
    const W = N ? 360 : 1000, H = N ? 330 : 400;
    const w0 = N ? 128 : 210, h0 = w0 * .562;
    const k34 = Math.sqrt(34 / 12.5), k39 = Math.sqrt(39 / 12.5);
    const big = N ? [96, 26] : [340, 40], sm0 = N ? [18, 176] : [230, 236];
    const pc = (x, y, w, h) => `left:${(x / W * 100).toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%;width:${(w / W * 100).toFixed(2)}%;height:${(h / H * 100).toFixed(2)}%`;
    const root = div('f-sub' + (N ? ' narrow' : ''), `
      <div class="f13-stage" style="aspect-ratio:${W}/${H}">
        <div class="f13-max" style="${pc(big[0], big[1], w0 * k39, h0 * k39)}"><span>39 元</span></div>
        <button type="button" class="f13-big" style="${pc(big[0], big[1], w0 * k34, h0 * k34)}" aria-label="翻过来看算法">
          <span class="in"><span class="fr"><i>铁路要贴</i><b>约 34—39 元</b><em>每坐一次 · 点我翻面看算法</em></span>
          <span class="bk"><i>背面 · 怎么算的</i><b>1000 万元以上 ÷（700—800 人 × 365 天）</b><em>2025 年一篇评论说的年亏损 ÷ 2021 年车务段说的每天客流 ≈ 每人每次 34—39 元。年份不同，周五、周日多出来的学生也没算，只看量级。</em></span></span>
        </button>
        <div class="f13-small" style="${pc(sm0[0], sm0[1], w0, h0)}"><i>普雄 → 西昌</i><b>12.5 元</b><em>你付</em></div>
        ${N ? '' : `<div class="f13-side" style="left:76%;top:16%;width:23%"><p><b>面积约 3 倍</b>大票按金额等比放大，面积约是小票的 3 倍。</p><p>相当于每坐一次，铁路再送你差不多三张普雄到西昌的票。</p></div>`}
      </div>${N ? '<p class="say">大票面积约是小票的 3 倍：每坐一次，铁路再贴差不多三张票的钱。点大票看算法。</p>' : ''}`);
    root.addEventListener('click', e => { if (e.target.closest('.f13-big')) root.classList.toggle('flip'); });
    return { el: root, w: 1000, update(p, vis) { trig(root, vis); } };
  };

  /* ===== 图 14：晾衣绳上的 50 块站牌 ===== */
  FIGS[14] = (b, o = {}) => {
    const N = o.narrow;
    const SS = window.DATA.stations.stations;
    const TT = window.APP ? window.APP.TT : [];
    const seg = q => q.segment.startsWith('北段') ? 0 : q.segment.includes('普雄') ? 1 : 2;
    const SUM = window.DATA.stations.summary, sk = Object.keys(SUM);
    const segInfo = [
      { name: '峨眉—普雄', col: '#8a6a44' },
      { name: '普雄—西昌', col: C.green },
      { name: '西昌南—攀枝花南', col: '#3b546b' }
    ].map((g, j) => { const m = SUM[sk.find(k => seg({ segment: k }) === j)]; return Object.assign(g, { n: m.n, med: m.median_road_km, over: m.over30 }); });
    const NS = SS.length;
    const CTY = { 甘洛: '甘洛县', 越西: '越西县', 喜德: '喜德县', 冕宁: '冕宁县', 西昌: '西昌市', 德昌: '德昌县', 米易: '米易县', 盐边: '盐边县', 攀枝花: '攀枝花市', 汉源: '雅安市汉源县', '': '乐山市境内' };
    const MK = { 普雄: '农历逢三、八', 喜德: '每周三、周日（按原拉克乡集期）', 冕山: '天天有集', 冕宁: '泸沽镇天天有集', 月华: '每周日', 乐跃: '农历双日', 永郎: '农历双日' };
    const W = N ? 360 : 1000, H = N ? 822 : 500;
    const k = N ? 3.0 : 3.8;
    let s = `<defs><pattern id="f14h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#f1e2c2"/><line x1="0" y1="0" x2="0" y2="6" stroke="#8a5a2b" stroke-width="2.2"/></pattern></defs>`;
    const RS = 14.5, pos = i => N ? [0, 46 + i * RS] : [30 + i * (940 / (NS - 1)), 0];
    const base = N ? 104 : 132;
    if (!N) {
      s += `<line x1="14" y1="64" x2="986" y2="64" stroke="#6b5a48" stroke-width="2"/><circle cx="14" cy="64" r="5" fill="#6b5a48"/><circle cx="986" cy="64" r="5" fill="#6b5a48"/>`;
      [0, 30, 60].forEach(v => { s += `<line x1="4" y1="${base + v * k}" x2="12" y2="${base + v * k}" stroke="#8a7a66" stroke-width="1.2"/>` + T(4, base + v * k - 4, v ? v + (v === 60 ? ' 公里' : '') : '0', { s: 12, f: C.muted }); });
      s += `<g class="f14-30"><line x1="20" y1="${base + 30 * k}" x2="980" y2="${base + 30 * k}" stroke="${C.red}" stroke-width="1.6" stroke-dasharray="7 5"/>` + T(980, base + 30 * k - 6, '离动车站 30 公里', { a: 'end', s: 13.5, w: 800, f: C.red }) + `</g>`;
    } else {
      const yb = 46 + NS * RS;
      s += `<line x1="${base - 6}" y1="34" x2="${base - 6}" y2="${yb}" stroke="#6b5a48" stroke-width="2"/>`;
      // 上下两条刻度：0 / 30 / 60 公里
      [0, 60].forEach(v => { s += T(base + v * k, 26, v ? '60 公里' : '0', { a: 'middle', s: 12, f: C.muted }) + T(base + v * k, yb + 16, v ? '60 公里' : '0', { a: 'middle', s: 12, f: C.muted }) + `<line x1="${base + v * k}" y1="30" x2="${base + v * k}" y2="36" stroke="#8a7a66"/><line x1="${base + v * k}" y1="${yb - 2}" x2="${base + v * k}" y2="${yb + 4}" stroke="#8a7a66"/>`; });
      s += `<g class="f14-30"><line x1="${base + 30 * k}" y1="30" x2="${base + 30 * k}" y2="${yb + 4}" stroke="${C.red}" stroke-width="1.4" stroke-dasharray="6 4"/>` + T(base + 30 * k, 26, '30 公里', { a: 'middle', s: 12, w: 800, f: C.red }) + T(base + 30 * k, yb + 16, '30', { a: 'middle', s: 12, w: 800, f: C.red }) + `</g>`;
      s += `<rect x="4" y="${yb + 26}" width="6" height="12" fill="url(#f14h)"/>` + T(14, yb + 36, '斜线条 = 国家乡村振兴重点帮扶县', { s: 12, f: '#7a4a1a', w: 700 });
    }
    // 段落底色 + 中位数小旗
    segInfo.forEach((g, j) => {
      const idx = SS.map((q, i) => seg(q) === j ? i : -1).filter(i => i >= 0), a = idx[0], z = idx[idx.length - 1];
      if (!N) {
        const x0 = pos(a)[0] - 8, x1 = pos(z)[0] + 8;
        s += `<g class="f14-seg" data-j="${j}"><rect x="${x0}" y="${base - 4}" width="${x1 - x0}" height="${68 * k + 8}" rx="6" fill="${g.col}" opacity=".07"/>` +
          `<line class="f14-med" x1="${x0}" y1="${base + g.med * k}" x2="${x1}" y2="${base + g.med * k}" stroke="${g.col}" stroke-width="3"/><path d="M${x1},${base + g.med * k} v-22 l16,7 -16,7" fill="${g.col}"/>` +
          T((x0 + x1) / 2, base + 68 * k + 30, g.name + ` · ${g.n} 站`, { a: 'middle', s: 15, w: 900, f: g.col }) +
          T((x0 + x1) / 2, base + 68 * k + 50, `中位数 ${g.med} 公里 · 超过 30 公里 ${g.over} 个`, { a: 'middle', s: 13.5, f: C.ink }) + `</g>`;
      } else {
        const y0 = pos(a)[1] - 7, y1 = pos(z)[1] + 7;
        s += `<g class="f14-seg" data-j="${j}"><rect x="2" y="${y0}" width="${W - 4}" height="${y1 - y0}" rx="5" fill="${g.col}" opacity=".07"/>` +
          `<line class="f14-med" x1="${base + g.med * k}" y1="${y0}" x2="${base + g.med * k}" y2="${y1}" stroke="${g.col}" stroke-width="2.4"/>` +
          T(W - 6, y0 + 14, g.name, { a: 'end', s: 12, w: 900, f: g.col }) + T(W - 6, y0 + 29, `中位数 ${g.med}`, { a: 'end', s: 12, f: C.ink }) + `</g>`;
      }
    });
    // 县带（宽版）
    if (!N) {
      let i = 0;
      while (i < SS.length) {
        const c = SS[i].county; let j = i; while (j + 1 < SS.length && SS[j + 1].county === c) j++;
        const x0 = pos(i)[0] - 9, x1 = pos(j)[0] + 9, help = SS[i].helpCounty;
        s += `<g class="f14-cty${help ? ' help' : ''}"><rect x="${x0}" y="${H - 38}" width="${x1 - x0}" height="16" fill="${help ? 'url(#f14h)' : '#e9dfca'}" stroke="#fffaf0" stroke-width="2"/>` + (x1 - x0 > 40 ? T((x0 + x1) / 2, H - 6, CTY[c], { a: 'middle', s: 12, w: help ? 800 : 600, f: help ? '#7a4a1a' : '#7a6656' }) : '') + `</g>`;
        i = j + 1;
      }
      s += T(14, H - 44, '木刻斜线 = 国家乡村振兴重点帮扶县', { s: 12, f: '#7a4a1a', w: 700 });
    }
    // 站牌和垂线
    SS.forEach((q, i) => {
      const [px, py] = pos(i), j = seg(q), over = q.road_km > 30;
      const L = q.road_km * k;
      let g = `<g class="f14-st hot" data-i="${i}" data-n="${q.name}" data-j="${j}"${over ? ' data-over="1"' : ''}>`;
      if (!N) {
        g += `<line x1="${px - 4}" y1="64" x2="${px - 4}" y2="70" stroke="#6b5a48"/><line x1="${px + 4}" y1="64" x2="${px + 4}" y2="70" stroke="#6b5a48"/>`;
        g += `<rect class="f14-sign" x="${px - 8.5}" y="70" width="17" height="${base - 72}" rx="2" fill="#fdfbf3" stroke="${C.navy}" stroke-width="1.4"/>`;
        const ch = q.name.split(''), fz = ch.length > 3 ? 12 : 13;
        g += `<text x="${px}" y="${70 + (base - 72 - ch.length * (fz + 1)) / 2 + fz - 1}" text-anchor="middle" font-size="${fz}" font-weight="700" fill="${C.lac}">${ch.map((c, m) => `<tspan x="${px}" dy="${m ? fz + 1 : 0}">${c}</tspan>`).join('')}</text>`;
        g += `<line class="f14-drop" x1="${px}" y1="${base}" x2="${px}" y2="${base + Math.max(L, .5)}" stroke-width="3" stroke-linecap="round" style="--L:${L.toFixed(1)}"/>`;
        g += `<circle class="f14-wt" cx="${px}" cy="${base + L}" r="3.4"/>`;
      } else {
        g += `<rect x="0" y="${py - 6}" width="${W}" height="12" fill="transparent"/>`;
        g += T(base - 12, py + 4.5, q.name, { a: 'end', s: 12.5, w: 700, f: C.lac, c: 'f14-nm' });
        if (q.helpCounty) g += `<rect x="6" y="${py - 7}" width="6" height="${RS}" fill="url(#f14h)"/>`;
        g += `<line class="f14-drop" x1="${base}" y1="${py}" x2="${base + Math.max(L, .5)}" y2="${py}" stroke-width="5" stroke-linecap="round" style="--L:${L.toFixed(1)}"/>`;
      }
      g += `</g>`;
      s += g;
    });
    // 直接标注
    const lab = (n, txt, dx = 0, dy = 0) => {
      const i = SS.findIndex(q => q.name === n), q = SS[i], [px, py] = pos(i);
      return N ? `<g class="f14-lab" data-n="${n}">` + T(base + q.road_km * k + 6 + dx, py + 4.5 + dy, txt, { s: 12, w: 900, f: C.red }) + `</g>`
        : `<g class="f14-lab" data-n="${n}">` + T(px + 6 + dx, base + q.road_km * k + 16 + dy, txt, { s: 13.5, w: 900, f: C.red }) + `</g>`;
    };
    s += N ? lab('红峰', '53.4 公里') + lab('尼波', '46.0') + lab('德昌', '4.8 公里')
      : lab('红峰', '红峰 53.4 公里') + lab('尼波', '尼波 46.0', -56, 18) + lab('德昌', '德昌 4.8 公里', 0, 6);
    const root = div('f-line' + (N ? ' narrow' : ''), svg(W, H, s) + `
      <div class="ctrl f14-ctrl"><button type="button" data-s="0">尼波 vs 德昌</button><button type="button" data-s="1">全部 ${NS} 站</button><button type="button" data-s="4">峨眉—普雄</button><button type="button" data-s="3">西昌南—攀枝花南</button><button type="button" data-s="5">帮扶县</button><button type="button" data-s="2">普雄—西昌</button></div>
      <p class="say f14-say"></p>`);
    const SAY = [
      '先看两个站：喜德县的尼波站，到最近的动车站（越西）要走 46 公里公路；德昌站到德昌西站不到 5 公里。',
      `老成昆从峨眉到攀枝花南，慢车停靠的 ${NS} 个站全挂上去。每根线的长度，就是这个站到最近动车站的公路距离。`,
      '普雄到西昌这 15 个站里，9 根线垂过了 30 公里；排在正中间的那个站要走 34.8 公里。',
      '西昌以南的 10 个站，只有 3 根垂过 30 公里，中位数 17.4 公里，是普雄到西昌段（34.8 公里）的一半。',
      `北段峨眉到普雄，慢车停 ${segInfo[0].n} 个站（不算普雄），中位数 ${segInfo[0].med} 公里，${segInfo[0].over} 个超过 30 公里。`,
      `普雄到冕山的 12 个慢车站，全在越西、喜德两个国家乡村振兴重点帮扶县里；北段超过 30 公里的 ${segInfo[0].over} 个站，有 6 个在甘洛、越西。`
    ];
    const say = root.querySelector('.f14-say'), btns = root.querySelectorAll('.f14-ctrl button');
    let step = -1, manual = false;
    const set = n => {
      if (n === step) return; step = n;
      root.dataset.step = n; say.textContent = SAY[n];
      btns.forEach(bt => {
        const on = +bt.dataset.s === n; bt.classList.toggle('on', on);
        const bar = bt.parentNode; // 手机上按钮是一条横滑的，把选中的那个带进来
        if (on && bar.scrollWidth > bar.clientWidth + 4) bar.scrollTo({ left: bt.offsetLeft - bar.offsetLeft - (bar.clientWidth - bt.offsetWidth) / 2, behavior: 'smooth' });
      });
    };
    set(0);
    root.addEventListener('click', e => {
      const bt = e.target.closest('.f14-ctrl button');
      if (bt) { manual = true; set(+bt.dataset.s); return; }
      const g = e.target.closest('.f14-st');
      if (g) {
        e.stopPropagation();
        const q = SS[+g.dataset.i], tt = TT.find(r => r.name === q.name), cty = CTY[q.county] || '';
        const fmt = window.APP.fmt;
        pop(`<b>${q.name}站</b> · ${cty}${q.helpCounty ? '（国家乡村振兴重点帮扶县）' : ''}<br>最近的动车站：${q.nearestFast}${q.sharedWithFast ? '（新老线共用）' : `，公路约 ${q.road_km} 公里`}` +
          (tt ? `<br>V6533 南下：${tt.arr ? fmt(tt.arr) + ' 到' : fmt(tt.dep) + ' 开'}` : q.segment.startsWith('北段') ? '<br>北段慢车（原 5619/5620 次）停靠' : '') + (MK[q.name] ? `<br>赶集：${MK[q.name]}` : '') + `<br><small>公路距离按 OpenStreetMap 路网计算，只看量级</small>`, e);
      }
    });
    return {
      el: root, w: 1000,
      update(p, vis) {
        if (vis < .02) { manual = false; root.classList.remove('on'); return; }
        root.classList.add('on');
        if (manual) return;
        // 最后停在标题说的普雄—西昌段
        set(p < .3 ? 0 : 2);
      }
    };
  };

  /* ===== 图 15：路书 · 帮老乡选路 ===== */
  FIGS[15] = (b, o = {}) => {
    const N = o.narrow;
    const W = N ? 360 : 1000, H = N ? 540 : 360;
    let s = `<defs><marker id="f15ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="${C.red}"/></marker></defs>`;
    if (!N) {
      // 上路：慢车
      s += `<g class="f15-a"><rect x="10" y="14" width="980" height="120" rx="12" class="f15-bg"/>` + T(30, 50, '坐慢车', { s: 22, w: 900, f: C.green2 }) + T(30, 74, '一趟到底', { s: 14, f: C.muted });
      s += `<line x1="170" y1="66" x2="900" y2="66" stroke="${C.green}" stroke-width="10" stroke-linecap="round"/>`;
      for (let k = 1; k < 14; k++) s += `<line x1="${170 + k * 730 / 14}" y1="58" x2="${170 + k * 730 / 14}" y2="74" stroke="#fff" stroke-width="2.4"/>`;
      s += `<circle cx="170" cy="66" r="11" fill="#fff" stroke="${C.green2}" stroke-width="4"/><circle cx="900" cy="66" r="11" fill="#fff" stroke="${C.green2}" stroke-width="4"/>` + T(170, 44, '普雄', { a: 'middle', s: 16, w: 800 }) + T(900, 44, '西昌', { a: 'middle', s: 16, w: 800 });
      s += T(535, 108, '3 小时 55 分　｜　12.5 元　｜　鸡和羊都能带', { a: 'middle', s: 18, w: 900, f: C.green2 }) + `</g>`;
      // 下路：先坐车到越西站，再换动车
      s += `<g class="f15-b"><rect x="10" y="150" width="980" height="196" rx="12" class="f15-bg"/>` + T(30, 186, '换动车', { s: 22, w: 900, f: C.blue2 }) + T(30, 210, '倒两次车', { s: 14, f: C.muted });
      // 线长按所需时间画：慢车 235 分钟占 730 像素；换动车按居中的 60 + 53 + 20 分钟
      const PX = 730 / 235, X = [170, 170 + 60 * PX, 170 + 113 * PX, 170 + 133 * PX].map(v => Math.round(v)), Y = 222;
      s += `<path d="M${X[0]},${Y} q${(X[1] - X[0]) / 4},-22 ${(X[1] - X[0]) / 2},0 t${(X[1] - X[0]) / 2},0" fill="none" stroke="#a0784a" stroke-width="7" stroke-dasharray="12 7" stroke-linecap="round"/>`;
      s += `<line x1="${X[1]}" y1="${Y}" x2="${X[2]}" y2="${Y}" stroke="${C.blue}" stroke-width="10" stroke-linecap="round"/><line x1="${X[2]}" y1="${Y}" x2="${X[3]}" y2="${Y}" stroke="#a9a192" stroke-width="6" stroke-linecap="round"/>`;
      ['普雄', '越西站', '西昌西', '西昌'].forEach((n, i) => { s += `<circle cx="${X[i]}" cy="${Y}" r="10" fill="#fff" stroke="${i === 1 || i === 2 ? C.blue2 : C.ink}" stroke-width="3.6"/>` + T(X[i], Y - 22, n, { a: 'middle', s: 16, w: 800 }); });
      s += T((X[0] + X[1]) / 2, Y + 34, '公路 35 公里，半小时到 1 小时', { a: 'middle', s: 14.5, w: 700, f: '#7a5326' }) + T((X[0] + X[1]) / 2, Y + 54, '另付班车费', { a: 'middle', s: 13, f: C.muted });
      s += T((X[1] + X[2]) / 2, Y + 34, '动车 46—60 分钟', { a: 'middle', s: 14.5, w: 700, f: C.blue2 }) + T((X[1] + X[2]) / 2, Y + 54, '车票 32 元起', { a: 'middle', s: 13, w: 700, f: C.blue2 });
      s += T(X[3] + 16, Y + 5, '进城约 20 分钟', { s: 14.5, w: 700, f: C.muted });
      s += `<line x1="900" y1="${Y - 34}" x2="900" y2="${Y + 40}" stroke="${C.green}" stroke-width="2" stroke-dasharray="4 4"/>` + T(900, Y + 58, '慢车这时才到西昌', { a: 'middle', s: 13, w: 700, f: C.green2 });
      s += `<path d="M${X[3] + 4},${Y - 40} H896" stroke="${C.red}" stroke-width="1.6" fill="none" marker-end="url(#f15ar)"/>` + T((X[3] + 900) / 2 + 40, Y - 48, '早到一两个小时', { a: 'middle', s: 13.5, w: 800, f: C.red });
      s += T(30, 232, '线长按所需时间画', { s: 12.5, f: C.muted });
      s += `<g class="f15-chick">${I.chicken(X[1] + 70, Y - 8, 1.1)}${I.cross(X[1] + 98, Y - 42, .8)}</g>`;
      s += T(535, 326, '约 1 个半到 2 个多小时（估算，不含候车）｜ 车票 32 元起，另付班车费 ｜ 鸡和羊不能随身带上动车', { a: 'middle', s: 15.5, w: 800, f: C.blue2 }) + `</g>`;
    } else {
      s += `<g class="f15-a"><rect x="4" y="6" width="352" height="148" rx="10" class="f15-bg"/>` + T(16, 34, '坐慢车 · 一趟到底', { s: 17, w: 900, f: C.green2 });
      s += `<line x1="40" y1="78" x2="320" y2="78" stroke="${C.green}" stroke-width="9" stroke-linecap="round"/>`;
      for (let k = 1; k < 14; k++) s += `<line x1="${40 + k * 20}" y1="71" x2="${40 + k * 20}" y2="85" stroke="#fff" stroke-width="2"/>`;
      s += `<circle cx="40" cy="78" r="9" fill="#fff" stroke="${C.green2}" stroke-width="3.4"/><circle cx="320" cy="78" r="9" fill="#fff" stroke="${C.green2}" stroke-width="3.4"/>` + T(40, 108, '普雄', { a: 'middle', s: 13.5, w: 800 }) + T(320, 108, '西昌', { a: 'middle', s: 13.5, w: 800 });
      s += T(180, 140, '3 小时 55 分 ｜ 12.5 元 ｜ 鸡羊能带', { a: 'middle', s: 14, w: 900, f: C.green2 }) + `</g>`;
      s += `<g class="f15-b"><rect x="4" y="166" width="352" height="366" rx="10" class="f15-bg"/>` + T(16, 194, '换动车 · 倒两次车', { s: 17, w: 900, f: C.blue2 });
      const rows = [['普雄', ''], ['越西站', '公路 35 公里，半小时到 1 小时，另付班车费'], ['西昌西', '动车 46—60 分钟 · 32 元起'], ['西昌', '进城约 20 分钟']];
      rows.forEach(([n, d], i) => {
        const y = 222 + i * 58;
        if (i) s += `<line x1="40" y1="${y - 58 + 10}" x2="40" y2="${y - 10}" stroke="${i === 1 ? '#a0784a' : i === 2 ? C.blue : '#a9a192'}" stroke-width="${i === 2 ? 8 : 6}" ${i === 1 ? 'stroke-dasharray="8 5"' : ''}/>` + T(58, y - 25, d, { s: 12.5, w: 700, f: i === 2 ? C.blue2 : '#7a5326' });
        s += `<circle cx="40" cy="${y}" r="8" fill="#fff" stroke="${C.blue2}" stroke-width="3"/>` + T(58, y + 5, n, { s: 14.5, w: 800 });
      });
      s += `<g class="f15-chick">${I.chicken(300, 300, .95)}${I.cross(322, 268, .7)}</g>`;
      const PXn = 300 / 235;
      s += T(16, 430, '按时间画：', { s: 12, f: C.muted }) + T(82, 430, '慢车 3 小时 55 分', { s: 12, w: 800, f: C.green2 });
      s += `<rect x="16" y="438" width="300" height="9" rx="4.5" fill="${C.green}"/><rect x="16" y="458" width="${(133 * PXn).toFixed(1)}" height="9" rx="4.5" fill="${C.blue}"/>` + T(16 + 133 * PXn + 8, 467, '换动车约 2 小时 13 分', { s: 12, w: 800, f: C.blue2 });
      s += T(16, 496, '约 1 个半到 2 个多小时（估算）', { s: 13, w: 800, f: C.blue2 }) + T(16, 516, '车票 32 元起，另付班车费 · 鸡和羊不能随身带上动车', { s: 13, w: 800, f: C.blue2 }) + `</g>`;
    }
    const root = div('f-route' + (N ? ' narrow' : ''), `
      <div class="ctrl f15-ctrl"><span>这位老乡（示意）带着：</span><button type="button" data-l="0">空着手</button><button type="button" data-l="1">背一篓菜</button><button type="button" data-l="2">牵一只羊</button>
      <span>赶时间吗？</span><button type="button" data-h="1">赶时间</button><button type="button" data-h="0">不赶</button></div>` + svg(W, H, s) + `<p class="say f15-say">先替他选一选：带什么出门？赶不赶时间？</p>`);
    const say = root.querySelector('.f15-say');
    let L = -1, Hh = -1;
    const upd = () => {
      root.querySelectorAll('[data-l]').forEach(bt => bt.classList.toggle('on', +bt.dataset.l === L));
      root.querySelectorAll('[data-h]').forEach(bt => bt.classList.toggle('on', +bt.dataset.h === Hh));
      let a = 1, bb = 1, t = '';
      if (L === 2) { a = 1; bb = 0; t = '牵着羊，只能走上面这条：动车上不能随身带活的家禽家畜。'; }
      else if (L < 0 || Hh < 0) { t = L < 0 ? '先选他带什么出门。' : '再选他赶不赶时间。'; }
      else if (Hh === 0) { a = 1; bb = 0; t = '不赶时间：慢车一趟到底，12.5 元，不用换车。'; }
      else if (L === 0) { a = 0; bb = 1; t = '空着手又赶时间：换动车能快一两个小时，但车票要多花将近 20 元，另付班车费，还要多倒两次车。'; }
      else { a = 1; bb = 1; t = '背一篓菜又赶时间：两条路都能走。换动车能快一两个小时，但要多倒两次车，车票多花将近 20 元，另付班车费。'; }
      root.classList.toggle('pa', a && !bb); root.classList.toggle('pb', bb && !a);
      say.textContent = t;
    };
    root.addEventListener('click', e => {
      const bt = e.target.closest('button'); if (!bt) return;
      if (bt.dataset.l) L = +bt.dataset.l; if (bt.dataset.h) Hh = +bt.dataset.h; upd();
    });
    return { el: root, w: 1000, update(p, vis) { trig(root, vis); } };
  };

  /* ===== 图 16：一天里的直达车，按开点和到点画在时间轴上 ===== */
  // 铁路 12306，2026.12.09 查询 12 月 10 日（周四）车次；动车从西昌西开，V6533 从西昌站开，都到攀枝花南
  const RUN16 = [['D263', '07:38', '09:06', '41 元'], ['D251', '10:56', '12:36', '42 元起'], ['V6533', '11:20', '16:33', '16.5 元'], ['D271', '11:29', '13:17', '42 元起'], ['D239', '11:41', '13:00', '42 元起'], ['D235', '12:35', '13:54', '42 元起'], ['C77', '12:43', '14:08', '42 元起'], ['D275', '13:51', '15:15', '42 元起'], ['C791', '14:08', '15:25', '42 元起'], ['D117', '14:31', '16:05', '50 元'], ['D255', '15:25', '16:57', '42 元起'], ['D245', '16:28', '17:53', '42 元起'], ['C45', '16:40', '18:11', '42 元起'], ['D279', '17:52', '19:11', '42 元起'], ['C31', '18:25', '20:01', '42 元起'], ['D243', '19:01', '20:22', '42 元起'], ['C751', '19:26', '20:58', '42 元起'], ['D261', '19:45', '21:04', '42 元起'], ['C781', '20:48', '22:08', '42 元起'], ['C49', '21:00', '22:37', '42 元起'], ['D175', '21:23', '22:42', '42 元起']];
  FIGS[16] = (b, o = {}) => {
    const N = o.narrow, M = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
    const W = N ? 360 : 1000, rh = N ? 21 : 21, y0 = N ? 92 : 80, ex = N ? 8 : 12, H = y0 + RUN16.length * rh + ex + (N ? 10 : 34);
    const x0 = N ? 12 : 30, x1 = N ? 348 : 970, X = m => x0 + (m - 420) / 960 * (x1 - x0);
    const yOf = i => y0 + i * rh + (i > 2 ? ex : 0) + (i === 2 ? ex / 2 : 0) + rh / 2;
    let s = N ? T(12, 24, '从西昌到攀枝花南，直达车', { s: 14, w: 700 }) + T(12, 50, '动车 至少 20 趟', { s: 17, f: C.blue2, w: 900 }) + T(170, 50, '慢车 1 趟', { s: 17, f: C.green2, w: 900 })
      : T(30, 32, '从西昌到攀枝花南，2026 年 12 月 10 日的直达车', { s: 18, w: 700 }) + T(790, 33, '动车 至少 20 趟', { a: 'end', s: 22, f: C.blue2, w: 900 }) + T(970, 33, '慢车 1 趟', { a: 'end', s: 22, f: C.green2, w: 900 });
    for (let h = 7; h <= 23; h += N ? 4 : 2) s += `<line x1="${X(h * 60)}" y1="${y0 - 8}" x2="${X(h * 60)}" y2="${y0 + RUN16.length * rh + ex + 4}" stroke="#d9c7a3" stroke-width="1.2" stroke-dasharray="3 4"/>` + T(X(h * 60), y0 - 14, h + (N ? ' 时' : ':00'), { a: h === 7 ? 'start' : h === 23 ? 'end' : 'middle', s: N ? 12 : 14, f: C.muted });
    RUN16.forEach(([n, d, a, pr], i) => {
      const slow = n[0] === 'V', xa = X(M(d)), xb = X(M(a)), y = yOf(i), bh = slow ? rh + ex - 5 : rh - 9, w = xb - xa;
      const late = M(d) > 900;
      s += `<g class="f16-r${slow ? ' slow' : ''}" data-i="${i}" style="--k:${i}"><rect x="0" y="${y - rh / 2}" width="${W}" height="${rh}" fill="transparent"/><g class="f16-b">`;
      if (slow) { // 五节绿皮车厢
        const cw = w / 5;
        for (let k = 0; k < 5; k++) s += `<rect x="${(xa + k * cw + .8).toFixed(1)}" y="${(y - bh / 2).toFixed(1)}" width="${(cw - 1.6).toFixed(1)}" height="${bh}" rx="3" fill="${C.green}" stroke="${C.green2}" stroke-width="1"/>`;
        s += `<rect x="${xa}" y="${(y + bh / 2 - 5).toFixed(1)}" width="${w.toFixed(1)}" height="2.4" fill="${C.gold}"/>`;
        for (let k = 0; k < 5; k++) for (let j = 0; j < (N ? 2 : 4); j++) { const g = (cw - 1.6) / (N ? 2 : 4); s += `<rect x="${(xa + k * cw + .8 + g * (j + .5) - g * .28).toFixed(1)}" y="${(y - bh / 2 + 4).toFixed(1)}" width="${(g * .56).toFixed(1)}" height="${(bh * .36).toFixed(1)}" rx="1" fill="#f6e6bd"/>`; } // 车窗
      } else s += `<path d="M${xa.toFixed(1)},${(y - bh / 2).toFixed(1)} h${(w - 9).toFixed(1)} q8,1 9,${bh} h${(-w).toFixed(1)}z" fill="#7d9cc0" stroke="${C.blue2}" stroke-width=".8"/>`;
      s += `</g>`;
      s += slow ? (N ? T(xa - 6, y + 4.5, 'V6533 11:20', { a: 'end', s: 12.5, w: 900, f: C.green2 }) + T(xb + 6, y + 4.5, '走 5 小时 13 分', { s: 12.5, w: 900, f: C.green2 }) : T(xb + 10, y + 5, 'V6533　11:20 开，16:33 到，走 5 小时 13 分，16.5 元', { s: 15, w: 900, f: C.green2 }))
        : T(late ? xa - 8 : xb + 8, y + (N ? 4.5 : 5), N ? `${n} ${d}` : `${n}　${d} 开，${a} 到`, { a: late ? 'end' : 'start', s: N ? 12 : 14, f: '#4c5c70', w: 600 });
      s += `</g>`;
    });
    if (!N) s += T(30, H - 12, '横条的左端是开点，右端是到点。动车走一个多小时，票价 41—50 元；点一趟车看详情。', { s: 14, f: C.muted });
    const root = div('f-day' + (N ? ' narrow' : ''), svg(W, H, s) + (N ? '<p class="say">横条左端是开点，右端是到点。动车走一个多小时，票价 41—50 元；点一趟车看详情。</p>' : ''));
    root.addEventListener('click', e => {
      const g = e.target.closest('.f16-r'); if (!g) return; e.stopPropagation();
      const [n, d, a, pr] = RUN16[+g.dataset.i], m = M(a) - M(d);
      pop(`<b>${n}</b> · ${n[0] === 'V' ? '慢车，从西昌站开' : '动车，从西昌西站开'}<br>${d} 开，${a} 到攀枝花南，走 ${Math.floor(m / 60)} 小时 ${m % 60} 分<br>${pr}<br><small>铁路 12306，2026 年 12 月 10 日车次</small>`, e);
    });
    return { el: root, w: 1000, update(p, vis) { trig(root, vis); } };
  };

  /* ===== 图 17：路越修越快 + 城镇化温度计 ===== */
  FIGS[17] = (b, o = {}) => {
    const N = o.narrow;
    const W = N ? 360 : 1000, H = N ? 836 : 600;
    let s = '';
    const yr = v => N ? 56 + (v - 2016) / 14 * 470 : 40 + (v - 2016) / 14 * 920;
    if (!N) {
      const ay = 214;
      s += `<rect x="${yr(2016)}" y="20" width="${yr(2020.99) - yr(2016)}" height="176" rx="8" fill="#f3e3c0" opacity=".28"/><rect x="${yr(2021)}" y="20" width="${yr(2025.99) - yr(2021)}" height="176" rx="8" fill="#e4ecd9" opacity=".28"/><rect x="${yr(2026)}" y="20" width="${yr(2030) - yr(2026)}" height="176" rx="8" fill="none" stroke="#9a8f80" stroke-dasharray="5 4"/>`;
      s += T(yr(2016) + 12, 46, '脱贫攻坚那几年：先求出得去', { s: 16, w: 900, f: '#8a5a1a' });
      ['新改建农村公路 1.39 万公里', '97.4% 的建制村通了客车', '直升机把挖掘机吊进阿布洛哈村修路'].forEach((t, i) => { s += T(yr(2016) + 12, 76 + i * 24, '· ' + t, { s: 14, f: C.ink }); });
      s += T(yr(2021) + 12, 46, '这几年：再求出得快', { s: 16, w: 900, f: C.green2 });
      ['冷链班列开进西昌', '金口河至西昌高速在建，', '　2025 年越西境内完成投资 18.08 亿元'].forEach((t, i) => { s += T(yr(2021) + 12, 76 + i * 24, (t[0] === '　' ? '' : '· ') + t, { s: 14, f: C.ink }); });
      s += T(yr(2026) + 12, 46, '“十五五”规划（还没建成）', { s: 16, w: 900, f: '#6b6257', c: 't-kai' });
      ['规划研究宜西攀高铁', '县县通高速', '乡村客运“金通工程”'].forEach((t, i) => { s += T(yr(2026) + 12, 76 + i * 24, '· ' + t, { s: 14, f: '#6b6257', c: 't-kai' }); });
      s += `<line x1="${yr(2016)}" y1="${ay}" x2="${yr(2030)}" y2="${ay}" stroke="${C.ink}" stroke-width="2"/>`;
      for (let v = 2016; v <= 2030; v++) s += `<line x1="${yr(v)}" y1="${ay - 4}" x2="${yr(v)}" y2="${ay + 4}" stroke="${C.ink}"/>` + (v % 2 === 0 || v === 2030 ? T(yr(v), ay + 22, v, { a: 'middle', s: 13, f: C.muted }) : '');
      // 事件点
      const ev = [[2022.95, '新成昆全线通车', 6], [2025.99, '乐西高速马边至昭觉段通车', 33]];
      ev.forEach(([v, t, n], i) => { s += `<line x1="${yr(v)}" y1="${ay - 26}" x2="${yr(v)}" y2="${ay - 7}" stroke="${C.red}" stroke-width="1.4"/><circle cx="${yr(v)}" cy="${ay}" r="7" fill="${C.red}"/>` + T(yr(v), ay - 32, t, { a: 'middle', s: 14, w: 800, f: C.red }); });
      s += `<path d="M${yr(2016)},${ay + 36} H${yr(2026.95)}" stroke="${C.green}" stroke-width="4"/><path d="M${yr(2026.95)},${ay + 36} H${yr(2029.6)}" stroke="${C.green}" stroke-width="4" stroke-dasharray="6 7"/>` + T(yr(2016), ay + 56, '慢车：按时刻表一天一趟', { s: 13.5, w: 800, f: C.green2 }) + T(yr(2030), ay + 43, '？', { a: 'middle', s: 24, w: 900, f: C.green2 });
    } else {
      const ax = 54;
      s += `<rect x="6" y="${yr(2016) - 10}" width="${W - 12}" height="${yr(2020.99) - yr(2016) + 10}" rx="8" fill="#f3e3c0" opacity=".28"/><rect x="6" y="${yr(2021)}" width="${W - 12}" height="${yr(2025.99) - yr(2021)}" rx="8" fill="#e4ecd9" opacity=".28"/><rect x="6" y="${yr(2026)}" width="${W - 12}" height="${yr(2030) - yr(2026) + 10}" rx="8" fill="none" stroke="#9a8f80" stroke-dasharray="5 4"/>`;
      s += `<line x1="${ax}" y1="${yr(2016)}" x2="${ax}" y2="${yr(2030)}" stroke="${C.ink}" stroke-width="2"/>`;
      [2016, 2021, 2026, 2030].forEach(v => { s += T(ax - 6, yr(v) + (v === 2016 || v === 2030 ? 4 : 14), v, { a: 'end', s: 12, f: C.muted }); });
      [[2022.95, '2022.12'], [2025.99, '2025.12']].forEach(([v, t]) => { s += `<circle cx="${ax}" cy="${yr(v) - (v > 2025 ? 6 : 0)}" r="5" fill="${C.red}"/>` + T(ax - 8, yr(v) + (v > 2025 ? -6 : 4), t, { a: 'end', s: 12, w: 800, f: C.red }); });
      s += `<line x1="${ax + 12}" y1="${yr(2016)}" x2="${ax + 12}" y2="${yr(2026.95)}" stroke="${C.green}" stroke-width="4"/><line x1="${ax + 12}" y1="${yr(2026.95)}" x2="${ax + 12}" y2="${yr(2029.6)}" stroke="${C.green}" stroke-width="4" stroke-dasharray="6 7"/>` + T(ax + 12, yr(2030) + 10, '？', { a: 'middle', s: 20, w: 900, f: C.green2 });
      const tx = ax + 26;
      const blk = (y, head, list, col, kai) => T(tx, y, head, { s: 14, w: 900, f: col, c: kai ? 't-kai' : '' }) + list.map((t, i) => T(tx, y + 20 + i * 18, '· ' + t, { s: 12.5, f: kai ? '#6b6257' : C.ink, c: kai ? 't-kai' : '' })).join('');
      s += blk(yr(2016) + 10, '脱贫攻坚那几年：先求出得去', ['新改建农村公路 1.39 万公里', '97.4% 的建制村通了客车', '直升机吊挖掘机进阿布洛哈村修路'], '#8a5a1a');
      s += blk(yr(2021) + 18, '这几年：再求出得快', ['2022 年 12 月 新成昆全线通车', '冷链班列开进西昌', '2025 年 金西高速越西境内投资 18.08 亿元', '乐西高速马边至昭觉段通车'], C.green2);
      s += blk(yr(2026) + 18, '“十五五”规划（还没建成）', ['规划研究宜西攀高铁', '县县通高速', '乡村客运“金通工程”'], '#6b6257', true);
      s += T(ax + 20, yr(2016) - 16, '绿线：慢车，按时刻表一天一趟', { s: 12, w: 800, f: C.green2 });
    }
    // 温度计：水银里是一个个往城里走的小人
    const th = (y, name, v, ghost, goal, note) => {
      const x0 = N ? 46 : 138, x1 = N ? 336 : 930, X = v2 => x0 + v2 / 100 * (x1 - x0), tube = N ? 22 : 26;
      let g = `<g class="f17-th">` + T(N ? 12 : 30, y - (N ? 22 : -8), name, { s: N ? 16 : 20, w: 900 });
      g += `<circle cx="${x0 - (N ? 6 : 10)}" cy="${y}" r="${tube * .9}" fill="#8a7a66"/><rect x="${x0 - 4}" y="${y - tube / 2}" width="${x1 - x0 + 8}" height="${tube}" rx="${tube / 2}" fill="#fff" stroke="#8a7a66" stroke-width="1.6"/>`;
      g += `<clipPath id="f17c${y}"><rect class="f17-hg" x="${x0}" y="${y - tube / 2 + 3}" width="${X(v) - x0}" height="${tube - 6}" rx="${tube / 2 - 3}"/></clipPath><rect class="f17-hg" x="${x0}" y="${y - tube / 2 + 3}" width="${X(v) - x0}" height="${tube - 6}" rx="${tube / 2 - 3}" fill="${C.red}"/>`;
      let ppl = ''; for (let k = 0; k < 40; k++) ppl += `<g transform="translate(${x0 + 8 + k * 20},${y + tube / 2 - 4}) scale(${N ? .42 : .5})"><circle cx="0" cy="-27" r="5" fill="#ffe0c8"/><path d="M-6,-21 L6,-21 L8,0 L-8,0Z" fill="#ffe0c8"/></g>`;
      g += `<g clip-path="url(#f17c${y})"><g class="f17-walk">${ppl}</g></g>`;
      for (let t = 0; t <= 100; t += N ? 20 : 10) g += `<line x1="${X(t)}" y1="${y + tube / 2 + 2}" x2="${X(t)}" y2="${y + tube / 2 + 8}" stroke="#8a7a66"/>` + T(X(t), y + tube / 2 + (N ? 20 : 24), t + '%', { a: 'middle', s: N ? 12 : 12.5, f: C.muted });
      if (ghost) g += `<line x1="${X(ghost[0])}" y1="${y - tube / 2 - 10}" x2="${X(ghost[0])}" y2="${y + tube / 2}" stroke="${C.ink}" stroke-width="1.6" stroke-dasharray="3 2"/>` + T(X(ghost[0]), y - tube / 2 - 14, ghost[1], { a: 'end', s: N ? 12 : 14, f: C.ink });
      g += T(X(v) + 4, y - tube / 2 - 14, note, { s: N ? 12.5 : 15, w: 900, f: C.red, a: 'start' });
      if (goal) g += `<line x1="${X(goal)}" y1="${y - tube / 2 - 8}" x2="${X(goal)}" y2="${y + tube / 2 + 8}" stroke="${C.green2}" stroke-width="2.4" stroke-dasharray="4 3"/>` + (N ? T(W - 8, y + tube / 2 + 38, '虚线：“十五五”目标 约 50%', { a: 'end', s: 12, w: 800, f: C.green2 }) : T(X(goal) + 6, y + tube / 2 + 44, '“十五五”目标 约 50%', { s: 14, w: 800, f: C.green2 }));
      return g + `</g>`;
    };
    const ty = N ? 640 : 380;
    s += T(N ? 12 : 30, ty - (N ? 52 : 44), '城镇化率：住在城镇里的人，占全部常住人口的比例', { s: N ? 12.5 : 15, w: 800, f: C.muted });
    s += th(ty + (N ? 10 : 0), '越西', 39.21, [31.64, N ? '2020 年 31.6%' : '2020 年 31.6% '], 0, '2025 年 39.2%');
    s += th(ty + (N ? 130 : 110), '凉山州', 44.08, null, 50, '2025 年 44.1%');
    const root = div('f-road', svg(W, H, s));
    return { el: root, w: 1000, update(p, vis) { trig(root, vis); } };
  };
})();
