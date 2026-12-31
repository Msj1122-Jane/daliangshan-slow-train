/* 报刊出版级无框信息图：直接印在苦荞宣纸上，零顶彩条白卡壳、零冗余切换按钮 */
(function () {
  'use strict';
  const { D, C, T, svg } = window.KIT;
  const INTER = window.INTER = window.INTER || {};

  /* ==========================================================================
     第一程招牌图（学财新《高铁站①》南京南 vs 建宁北）：完全相同的 56km × 56km 地理比例尺并排对照
     ========================================================================== */
  INTER.scalecmp = box => {
    const PANELS = [
      {
        id: 'mn',
        tag: '河谷大站 · 同站换车',
        title: '冕宁站（海拔 1,653 米）',
        stat: '0 公里',
        sub: '新老铁路共用站房，同站即可换车',
        center: [28.2892, 102.1927],
        oldPt: { n: '冕宁站（新老共用）', ll: [28.2892, 102.1927] },
        fastPt: null,
        col: '#1e4637'
      },
      {
        id: 'hf',
        tag: '高山小站 · 绕行超全马',
        title: '红峰站（海拔 2,290 米）',
        stat: '53.7 公里',
        sub: '直线跨山 39.8 公里 · 盘山驾车 124 分钟至越西站',
        center: [28.460, 102.571],
        oldPt: { n: '红峰站', ll: [28.2862, 102.6194] },
        fastPt: { n: '越西动车站', ll: [28.6338, 102.5226] },
        col: '#a62c22',
        hi: true
      }
    ];

    box.innerHTML = `<div class="sc-cmp-wrap">
      <div class="sc-cmp-grid">
        ${PANELS.map(p => `
          <article class="sc-cmp-panel${p.hi ? ' is-hi' : ''}">
            <div class="sc-cmp-top">
              <div>
                <span class="sc-cmp-tag" style="color:${p.col}">${p.tag}</span>
                <h4>${p.title}</h4>
              </div>
              <b class="sc-cmp-stat" style="color:${p.col}">${p.stat}</b>
            </div>
            <div class="sc-cmp-cvbox" data-pid="${p.id}"><canvas></canvas></div>
            <p class="sc-cmp-sub">${p.sub}</p>
          </article>`).join('')}
      </div>
      <div class="sc-cmp-leg" aria-label="同比例尺图例">
        <span><i class="scl-old"></i>老成昆慢车线</span>
        <span><i class="scl-new"></i>新成昆动车线</span>
        <span><i class="scl-rd"></i>2025 年道路数据</span>
        <span><i class="scl-r20"></i>圆圈半径 20 公里，红色虚线连接两站，实际驾车路线另计</span>
      </div>
    </div>`;

    const imBase = new Image(), imHi = new Image();
    imBase.src = 'img/ui/relief-atlas.webp';
    imHi.src = 'img/ui/relief-atlas-hi.webp';
    const [bN, bS, bW, bE] = D.geo.box;
    const HB = [28.84467, 27.68353, 101.95312, 103.00781];

    const drawAll = () => {
      const boxes = [...box.querySelectorAll('.sc-cmp-cvbox')];
      if (!boxes.length) return;
      const boxW = Math.round(box.getBoundingClientRect().width || window.innerWidth - 32);
      const isStack = window.innerWidth <= 720 || boxW < 620;
      const W = Math.max(240, Math.round(isStack ? boxW : (boxW - 26) / 2));
      const H = Math.round(W * 0.88);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      // 两幅地图严格锁死完全相同的地理跨度：东西 56 km（±0.286° 经度），南北 56 * 0.88 ≈ 49.3 km
      const spanKmW = 56.0;
      const kmPerDegLon = 111.32 * Math.cos(28.38 * Math.PI / 180);
      const halfLon = (spanKmW / 2) / kmPerDegLon;
      const halfLat = (spanKmW * 0.88 / 2) / 111.1;

      PANELS.forEach((p, idx) => {
        const cv = boxes[idx].querySelector('canvas');
        cv.width = W * dpr; cv.height = H * dpr;
        cv.style.width = '100%';
        cv.style.height = 'auto';
        const c = cv.getContext('2d');
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.clearRect(0, 0, W, H);
        c.fillStyle = '#f4efe2';
        c.fillRect(0, 0, W, H);

        const latN = p.center[0] + halfLat, latS = p.center[0] - halfLat;
        const lonW = p.center[1] - halfLon, lonE = p.center[1] + halfLon;
        const sx = lo => (lo - lonW) / (lonE - lonW) * W;
        const sy = la => (latN - la) / (latN - latS) * H;
        const pxPerKm = W / spanKmW;

        // 1. SRTM 真实分层设色地形
        if (imBase.complete && imBase.naturalWidth) {
          c.globalAlpha = .72;
          c.drawImage(imBase, sx(bW), sy(bN), sx(bE) - sx(bW), sy(bS) - sy(bN));
          c.globalAlpha = 1;
        }
        if (imHi.complete && imHi.naturalWidth) {
          c.globalAlpha = .86;
          c.drawImage(imHi, sx(HB[2]), sy(HB[0]), sx(HB[3]) - sx(HB[2]), sy(HB[1]) - sy(HB[0]));
          c.globalAlpha = 1;
        }

        // 2. 真实 2025 四川分级路网 GIS（直观展示河谷密路 vs 深山孤道）
        if (window.T26_ROADS) {
          const { origin, layers } = window.T26_ROADS;
          const drawRd = (segs, w, col, al) => {
            if (!segs) return;
            c.save(); c.strokeStyle = col; c.lineWidth = w; c.globalAlpha = al; c.lineCap = 'round';
            c.beginPath();
            for (const seg of segs) {
              let lo = origin[0], la = origin[1];
              for (let i = 0; i < seg.length; i += 2) {
                lo += seg[i] / 10000; la += seg[i + 1] / 10000;
                if (i === 0) c.moveTo(sx(lo), sy(la));
                else c.lineTo(sx(lo), sy(la));
              }
            }
            c.stroke(); c.restore();
          };
          drawRd(layers.rural, 0.85, '#9d8260', .52);
          drawRd(layers.arterial, 1.35, '#7a5d3e', .70);
          drawRd(layers.express, 2.2, '#c48e32', .82);
        }

        // 3. 真实新老铁路
        const drawLine = (pts, w, col, al = 1) => {
          c.save(); c.globalAlpha = al; c.beginPath();
          pts.forEach((q, i) => i ? c.lineTo(sx(q[1]), sy(q[0])) : c.moveTo(sx(q[1]), sy(q[0])));
          c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.restore();
        };
        drawLine(D.geo.S, 4.8, '#f7f2e7', .92);
        drawLine(D.geo.S, 2.6, '#1e4637', .96);
        D.geo.neu.forEach(l => { drawLine(l, 4.2, '#f7f2e7', .9); drawLine(l, 2.2, '#595249', .94); });

        // 4. 20 公里等距参考圈（学财新城市建成区参照圈）
        const ox = sx(p.oldPt.ll[1]), oy = sy(p.oldPt.ll[0]);
        const r20 = 20 * pxPerKm;
        c.save();
        c.beginPath(); c.arc(ox, oy, r20, 0, Math.PI * 2);
        c.fillStyle = p.hi ? 'rgba(166,44,34,.06)' : 'rgba(30,70,55,.07)';
        c.fill();
        c.strokeStyle = p.hi ? 'rgba(166,44,34,.55)' : 'rgba(30,70,55,.45)';
        c.lineWidth = 1.2; c.setLineDash([4, 4]); c.stroke(); c.setLineDash([]);
        c.font = '600 10px "SF Mono",Menlo,monospace';
        c.fillStyle = p.hi ? '#a62c22' : '#1e4637';
        c.textAlign = 'center'; c.textBaseline = 'bottom';
        c.lineWidth = 3.5; c.strokeStyle = 'rgba(247,242,231,.94)';
        const rLblX = p.hi ? Math.min(W - 44, ox + r20 * 0.46) : ox;
        const rLblY = p.hi ? Math.max(18, oy - r20 * 0.88 - 3) : Math.max(18, oy - r20 - 4);
        c.strokeText('20 公里半径', rLblX, rLblY); c.fillText('20 公里半径', rLblX, rLblY);
        c.restore();

        // 5. 红峰 → 越西 跨山虚线连接与标注
        const label = (txt, x, y, col, align = 'left', sz = 12) => {
          c.save();
          c.font = `700 ${sz}px "PingFang SC",sans-serif`;
          c.textAlign = align; c.textBaseline = 'middle';
          c.lineWidth = 4.2; c.strokeStyle = 'rgba(247,242,231,.96)';
          c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y);
          c.restore();
        };

        if (p.fastPt) {
          const fx = sx(p.fastPt.ll[1]), fy = sy(p.fastPt.ll[0]);
          c.save();
          c.beginPath(); c.moveTo(ox, oy);
          const mx = (ox + fx) / 2 - 22, my = (oy + fy) / 2;
          c.quadraticCurveTo(mx, my, fx, fy);
          c.strokeStyle = '#a62c22'; c.lineWidth = 2.2; c.setLineDash([5, 4]); c.stroke();
          c.restore();
          // 越西动车站方点
          c.beginPath(); c.rect(fx - 5.5, fy - 5.5, 11, 11);
          c.fillStyle = '#f7f2e7'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = '#595249'; c.stroke();
          label('越西动车站', fx + 10, fy, '#595249', 'left', 12);
          label('驾车 53.7 km', mx - 4, my, '#a62c22', 'right', 11.5);
          label('（虚线直线 39.8 km）', mx - 4, my + 15, '#6e6357', 'right', 10.5);
          // 红峰老站圆点
          c.beginPath(); c.arc(ox, oy, 6, 0, Math.PI * 2);
          c.fillStyle = '#a62c22'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#f7f2e7'; c.stroke();
          label('红峰老站', ox + 10, oy + 2, '#a62c22', 'left', 12.5);
        } else {
          // 冕宁新老同站双圈重合标识
          c.beginPath(); c.rect(ox - 6.5, oy - 6.5, 13, 13);
          c.fillStyle = '#f7f2e7'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = '#595249'; c.stroke();
          c.beginPath(); c.arc(ox, oy, 3.6, 0, Math.PI * 2);
          c.fillStyle = '#1e4637'; c.fill();
          label('冕宁站（新老同站）', ox + 11, oy - 2, '#1e4637', 'left', 12.5);
          label('同站换车 · 无需绕山', ox + 11, oy + 14, '#595249', 'left', 11);
        }

        // 6. 完全一致的 10 公里比例尺（左下角）＋极细图廓
        const barW = 10 * pxPerKm;
        const bx = 12, by = H - 14;
        c.save();
        c.fillStyle = 'rgba(247,242,231,.88)'; c.fillRect(bx - 4, by - 16, barW + 32, 22);
        c.fillStyle = '#1f1a17'; c.fillRect(bx, by, barW / 2, 3);
        c.strokeStyle = '#1f1a17'; c.lineWidth = 1; c.strokeRect(bx, by, barW, 3);
        c.font = '600 9.5px "SF Mono",Menlo,monospace'; c.fillStyle = '#3a332b';
        c.textAlign = 'left'; c.textBaseline = 'bottom';
        c.fillText('0', bx, by - 2);
        c.textAlign = 'right'; c.fillText('10 km', bx + barW + 18, by - 2);
        c.strokeStyle = '#8d8375'; c.lineWidth = 1; c.strokeRect(0.5, 0.5, W - 1, H - 1);
        c.restore();
      });
    };

    imBase.onload = drawAll;
    imHi.onload = drawAll;
    new ResizeObserver(drawAll).observe(box);
    window.addEventListener('resize', drawAll);
    drawAll();
  };

  /* ==========================================================================
     第二程王牌实测图：2022 年《甘雨随车》六节车厢五站人数实测（120→236→475→579→301）
     ========================================================================== */
  INTER.carcount = box => {
    const OBS = [
      { n: '尔塞河', sub: '论文用名', v: 120, note: '第一次计数' },
      { n: '乐武', sub: '高寒小站', v: 236, note: '较上次多 116 人' },
      { n: '铁口', sub: '旧停靠点', v: 475, note: '较上次多 239 人' },
      { n: '喜德', sub: '五站峰值', v: 579, hi: true, note: '五次中人数最多' },
      { n: '冕宁', sub: '泸沽枢纽', v: 301, drop: true, note: '较喜德净减 278 人' }
    ];
    const maxV = 600;
    const cardsHtml = OBS.map((o, idx) => {
      const pct = Math.round(o.v / maxV * 100);
      const cols = 10, rows = 6, totalDots = 60;
      const lit = Math.round(o.v / maxV * totalDots);
      const dots = Array.from({ length: totalDots }, (_, k) =>
        `<i class="${k < lit ? (o.hi ? 'is-pk' : o.drop ? 'is-dn' : 'is-on') : ''}"></i>`).join('');
      return `<div class="cc-stop${o.hi ? ' is-pk' : o.drop ? ' is-dn' : ''}">
        <div class="cc-s-top">
          <span class="cc-step">0${idx + 1}</span>
          <b>${o.n}</b>
          <em>${o.sub}</em>
        </div>
        <div class="cc-car" aria-label="${o.n}站六节车厢在车 ${o.v} 人">
          <div class="cc-roof"></div>
          <div class="cc-body">
            <div class="cc-dots">${dots}</div>
          </div>
          <div class="cc-wheels"><i></i><i></i></div>
        </div>
        <div class="cc-val"><strong>${o.v}</strong><span>人</span></div>
        <p class="cc-note">${o.note}</p>
      </div>`;
    }).join('');

    box.innerHTML = `<div class="cc-wrap ed-flat">
      <div class="cc-callout">
        <div class="cc-c-num"><b>−278<i>人</i></b><span>喜德（579 人）→ 冕宁（301 人）</span></div>
        <p>从喜德到冕宁，这六节车厢的人数减少了约 48%。到了冕宁，车里仍有 301 人，超过第一次清点时的两倍。</p>
      </div>
      <div class="cc-grid">${cardsHtml}</div>
      <p class="cc-foot-note">每格约 10 人，满格表示 600 人；五次清点并非相邻五站，其间经停多座山腰小站。278 人为两站间六节车厢净变化，含车厢间走动与沿途上下，不等同冕宁单站下车实数。</p>
    </div>`;
  };

  /* ==========================================================================
     延伸背景：2007–2024 全国与三大城市群铁路时空距离指数（ASDI）收缩幅度
     ========================================================================== */
  INTER.asdi = box => {
    const RINGS = [
      { name: '全国 367 城均值', sub: '0.243 → 0.147', pct: -39.5, keep: 0.605, col: '#8a6434', r: 146 },
      { name: '京津冀城市群', sub: '0.017 → 0.008', pct: -52.9, keep: 0.471, col: '#567867', r: 118 },
      { name: '珠三角城市群', sub: '0.011 → 0.004', pct: -63.6, keep: 0.364, col: '#2f6574', r: 90 },
      { name: '长三角城市群', sub: '0.037 → 0.008', pct: -78.4, keep: 0.216, col: '#1e4637', r: 62 }
    ];

    const cx = 200, cy = 195, startDeg = -90, maxSpan = 270;
    const polar = (r, deg) => {
      const rad = deg * Math.PI / 180;
      return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
    };
    const arcPath = (r, spanDeg) => {
      const [x0, y0] = polar(r, startDeg);
      const [x1, y1] = polar(r, startDeg + spanDeg);
      const large = spanDeg > 180 ? 1 : 0;
      return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    };

    let s = '';
    [0, 90, 180, 270].forEach((deg, idx) => {
      const [x0, y0] = polar(44, startDeg + deg);
      const [x1, y1] = polar(158, startDeg + deg);
      s += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#c9bfb0" stroke-width=".8" stroke-dasharray="2,3"/>`;
      const [tx, ty] = polar(171, startDeg + deg);
      const lbls = ['0%', '留 33%（缩67%）', '留 67%（缩33%）', '2007 基准'];
      const anc = idx === 0 ? 'middle' : idx === 1 ? 'start' : idx === 2 ? 'middle' : 'end';
      s += `<text x="${tx.toFixed(1)}" y="${(ty + 4).toFixed(1)}" text-anchor="${anc}" font-size="11.5" font-weight="600" fill="#574f45">${lbls[idx]}</text>`;
    });

    RINGS.forEach(rg => {
      s += `<path d="${arcPath(rg.r, maxSpan)}" fill="none" stroke="rgba(140,128,110,.26)" stroke-width="11" stroke-linecap="round"/>`;
      const span = maxSpan * rg.keep;
      s += `<path d="${arcPath(rg.r, span)}" fill="none" stroke="${rg.col}" stroke-width="11" stroke-linecap="round"/>`;
      const [ex, ey] = polar(rg.r, startDeg + span);
      s += `<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="4.2" fill="#f7f2e7" stroke="${rg.col}" stroke-width="2"/>`;
    });

    s += `<circle cx="${cx}" cy="${cy}" r="38" fill="#f7f2e7" stroke="#b8ae9c" stroke-width="1"/>`;
    s += `<text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="12" font-weight="700" fill="#1f1a17">2007—2024</text>`;
    s += `<text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="11" fill="#574f45">剩余比例</text>`;

    const cardsHtml = RINGS.map(rg => `
      <div class="asdi-row">
        <i class="asdi-sw" style="background:${rg.col}"></i>
        <div class="asdi-info"><b>${rg.name}</b><span>指数 ${rg.sub}，保留 ${(rg.keep * 100).toFixed(1)}%</span></div>
        <div class="asdi-pct" style="color:${rg.col}">${rg.pct.toFixed(1)}%</div>
      </div>`).join('');

    box.innerHTML = `<div class="asdi-wrap">
      <div class="asdi-dial">${svg(400, 390, s)}</div>
      <div class="asdi-list">
        <p class="ed-lead-note">圆弧越短，说明 2024 年相对 2007 年城市间铁路时空距离压缩越多。十八年间，长三角压缩近八成，全国均值压缩近四成。</p>
        ${cardsHtml}
      </div>
    </div>`;
  };

  /* ==========================================================================
     第二程三联信息图：25 站乘降结构 × 喜德 5 乡镇 0–14 岁占比 × 6 场镇月度集期
     ========================================================================== */
  INTER.society = box => {
    const HALTS = new Set(['上普雄', '尔赛河', '尼波', '乐武', '红峰', '沙马拉达', '瓦祖', '新凉', '联合乡', '冕山', '乐跃', '蒲坝', '弯坵', '枣子林']);
    const SHOW_LBL = new Set(['普雄', '尼波', '红峰', '沙马拉达', '喜德', '冕宁', '西昌', '德昌', '米易', '攀枝花南']);
    const bw = 980, bh = 96, bx0 = 32, bx1 = 948, by = 48;
    const xOfI = i => bx0 + (bx1 - bx0) * (i / (D.stops.length - 1));
    let beadSvg = `<rect x="${(xOfI(1) - 8).toFixed(1)}" y="6" width="${(xOfI(11) - xOfI(1) + 16).toFixed(1)}" height="${bh - 12}" rx="4" fill="rgba(166,44,34,.055)"/>`;
    beadSvg += `<text x="${((xOfI(1) + xOfI(11)) / 2).toFixed(1)}" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#a62c22">北段深山集中了 10 座历史口径乘降所（海拔 1,774–2,290m）</text>`;
    beadSvg += `<line x1="${bx0}" y1="${by}" x2="${bx1}" y2="${by}" stroke="#1e4637" stroke-width="2"/>`;
    D.stops.forEach((st, i) => {
      const x = xOfI(i);
      const isHalt = HALTS.has(st.n);
      beadSvg += isHalt
        ? `<circle cx="${x.toFixed(1)}" cy="${by}" r="5.2" fill="#f7f2e7" stroke="#a62c22" stroke-width="2"/>`
        : `<circle cx="${x.toFixed(1)}" cy="${by}" r="5.6" fill="#1e4637" stroke="#f7f2e7" stroke-width="1.5"/>`;
      if (SHOW_LBL.has(st.n)) {
        const up = i % 2 === 0;
        const y = up ? by - 13 : by + 23;
        const anc = i === 0 ? 'start' : i === D.stops.length - 1 ? 'end' : 'middle';
        beadSvg += `<text x="${x.toFixed(1)}" y="${y}" text-anchor="${anc}" font-size="12" font-weight="${isHalt ? 700 : 600}" fill="${isHalt ? '#a62c22' : '#1e4637'}">${st.n}</text>`;
      }
    });

    // 改用严格 0 基线水平条形图＋全国 17.95% 竖向基准线（消除极坐标半径非零基线造成的面积放大失真）
    const BARS = [
      { n: '尼波镇', v: 36.72, hi: true },
      { n: '沙马拉达乡', v: 36.64, hi: true },
      { n: '乐武乡', v: 32.31 },
      { n: '光明镇（县城）', v: 32.20 },
      { n: '冕山镇', v: 31.93 }
    ];
    const bw2 = 440, bh2 = 248, bl = 108, br = 392, bt = 30, rowGap = 38;
    const xB = v => bl + (v / 40) * (br - bl);
    let barChart = '';
    [0, 10, 20, 30, 40].forEach(lv => {
      const gx = xB(lv);
      barChart += `<line x1="${gx.toFixed(1)}" y1="${bt - 4}" x2="${gx.toFixed(1)}" y2="${bt + BARS.length * rowGap}" stroke="#c2b8a8" stroke-width=".8" stroke-dasharray="${lv === 0 ? '' : '2,3'}"/>`;
      barChart += `<text x="${gx.toFixed(1)}" y="${bt + BARS.length * rowGap + 18}" text-anchor="middle" font-size="11.5" fill="#574f45">${lv}%</text>`;
    });
    const refX = xB(17.95);
    barChart += `<line x1="${refX.toFixed(1)}" y1="${bt - 8}" x2="${refX.toFixed(1)}" y2="${bt + BARS.length * rowGap + 2}" stroke="#1f1a17" stroke-width="1.4" stroke-dasharray="4,3"/>`;
    barChart += `<text x="${refX.toFixed(1)}" y="${bt - 13}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1f1a17">全国均值 17.95%</text>`;
    BARS.forEach((b, idx) => {
      const y = bt + idx * rowGap + 10;
      const w = xB(b.v) - bl;
      barChart += `<text x="${bl - 10}" y="${y + 13}" text-anchor="end" font-size="12.5" font-weight="${b.hi ? 700 : 500}" fill="${b.hi ? '#1f1a17' : '#3a332b'}">${b.n}</text>`;
      barChart += `<rect x="${bl}" y="${y}" width="${w.toFixed(1)}" height="18" rx="2" fill="${b.hi ? '#a62c22' : '#567867'}" opacity="${b.hi ? .92 : .85}"/>`;
      barChart += `<text x="${(bl + w + 7).toFixed(1)}" y="${y + 13}" text-anchor="start" font-size="12.5" font-weight="700" fill="${b.hi ? '#a62c22' : '#1e4637'}">${b.v.toFixed(2)}%</text>`;
    });

    const MK_META = [
      { n: '喜德光明*', rule: '周三、周日', col: '#a62c22' },
      { n: '冕山镇', rule: '天天有市', col: '#1e4637' },
      { n: '冕宁泸沽', rule: '天天大集', col: '#1e4637' },
      { n: '西昌月华', rule: '逢星期天', col: '#a62c22' },
      { n: '德昌乐跃*', rule: '逢双日集', col: '#8a6434' },
      { n: '德昌永郎*', rule: '逢双日集', col: '#8a6434' }
    ];
    const mkRows = (D.market && D.market.rows) || [];
    const mkHtml = MK_META.map((m, rIdx) => {
      const row = mkRows[rIdx] || [];
      const dots = Array.from({ length: 30 }, (_, d) => {
        const on = row[d] === 1;
        return `<i class="mk-dot${on ? ' is-on' : ''}" style="${on ? `background:${m.col}` : ''}" title="${m.n} 11月${d + 1}日${on ? '集期' : ''}"></i>`;
      }).join('');
      return `<div class="mk-row">
        <div class="mk-lbl"><b>${m.n}</b><span>${m.rule}</span></div>
        <div class="mk-dots">${dots}</div>
      </div>`;
    }).join('');

    box.innerHTML = `<div class="soc-wrap ed-flat">
      <div class="soc-beads">
        <div class="soc-bh">
          <b>全线 25 站乘降结构：11 座办客站，14 座历史口径简易乘降所</b>
          <div class="soc-bleg">
            <span><i class="sb-b-tk"></i>办客站</span>
            <span><i class="sb-b-hl"></i>简易乘降所</span>
          </div>
        </div>
        <div class="soc-bscroll">${svg(bw, bh, beadSvg)}</div>
      </div>

      <div class="soc-grid">
        <div class="soc-panel">
          <div class="soc-ph">
            <b>喜德县五个乡镇，孩子占当地人口多少？（0 至 14 岁）</b>
            <span>31.9% 至 36.7%，为全国七普均值 17.95% 的 1.78 至 2.05 倍（红条超两倍）</span>
          </div>
          <div class="soc-rose">${svg(bw2, bh2, barChart)}</div>
        </div>

        <div class="soc-panel">
          <div class="soc-ph">
            <b>沿线 6 场镇 2026 年 11 月推算集期</b>
            <span>1 日至 30 日，标 * 场镇存在旧口径或公农历待核</span>
          </div>
          <div class="mk-cal-box">
            <div class="mk-axis"><span>场镇</span><em>11月1日 ───────────── 15日 ───────────── 30日</em></div>
            ${mkHtml}
          </div>
        </div>
      </div>
    </div>`;
  };

  /* ==========================================================================
     第三程：越西购票相对负担双百格华夫格（58.8%→28.3%）＋ 四县市十年农村收入斜率图
     ========================================================================== */
  INTER.econ31 = box => {
    const makeWaffle = (filled, col, yr, daily, pctTxt) => {
      const cells = Array.from({ length: 100 }, (_, i) =>
        `<i class="wf-c${i < filled ? ' is-on' : ''}" style="${i < filled ? `background:${col}` : ''}"></i>`).join('');
      return `<div class="wf-unit">
        <div class="wf-top"><b>${yr} 年</b><em style="color:${col}">${pctTxt}</em></div>
        <div class="wf-grid">${cells}</div>
        <span class="wf-cap">越西县域日均折算 ¥${daily}（非单户实收），12.5 元占 ${filled} 格</span>
      </div>`;
    };

    const COUNTIES = [
      { n: '西昌市', sn: '西昌', v16: 14937, v25: 27418, col: '#8d8477', dL: 0, dR: 0 },
      { n: '冕宁县*', sn: '冕宁*', v16: 12235, v25: 22326, col: '#8d8477', dL: 0, dR: 0 },
      { n: '越西县', sn: '越西', v16: 7757, v25: 16135, col: '#a62c22', hi: true, dL: -10, dR: -10 },
      { n: '喜德县', sn: '喜德', v16: 7031, v25: 15064, col: '#a62c22', hi: true, dL: 11, dR: 11 }
    ];

    const buildSlope = isN => {
      const sw = isN ? 356 : 880, sh = isN ? 232 : 236;
      const xL = isN ? 112 : 220, xR = isN ? 236 : 660;
      const yT = 32, yB = isN ? 196 : 198;
      const sY = v => yB - ((v - 5500) / (29500 - 5500)) * (yB - yT);
      let slope = `<line x1="${xL}" y1="${yT - 8}" x2="${xL}" y2="${yB + 14}" stroke="#c9bfb0" stroke-width="1"/>`;
      slope += `<line x1="${xR}" y1="${yT - 8}" x2="${xR}" y2="${yB + 14}" stroke="#c9bfb0" stroke-width="1"/>`;
      slope += `<text x="${xL}" y="16" text-anchor="middle" font-size="${isN ? 11.5 : 12.5}" font-weight="700" fill="#574f45">${isN ? '2016 年' : '2016 年（元/年）'}</text>`;
      slope += `<text x="${xR}" y="16" text-anchor="middle" font-size="${isN ? 11.5 : 12.5}" font-weight="700" fill="#1f1a17">${isN ? '2025 年' : '2025 年（元/年）'}</text>`;
      COUNTIES.forEach(ct => {
        const y1 = sY(ct.v16), y2 = sY(ct.v25);
        const ly1 = y1 + (isN ? ct.dL * 1.05 : ct.dL), ly2 = y2 + (isN ? ct.dR * 1.05 : ct.dR);
        const gain = ((ct.v25 - ct.v16) / ct.v16 * 100).toFixed(0);
        slope += `<line x1="${xL}" y1="${y1.toFixed(1)}" x2="${xR}" y2="${y2.toFixed(1)}" stroke="${ct.col}" stroke-width="${ct.hi ? 2.6 : 1.8}" opacity="${ct.hi ? .95 : .78}"/>`;
        slope += `<circle cx="${xL}" cy="${y1.toFixed(1)}" r="4" fill="#f7f2e7" stroke="${ct.col}" stroke-width="2"/>`;
        slope += `<circle cx="${xR}" cy="${y2.toFixed(1)}" r="4.4" fill="${ct.col}"/>`;
        if (ct.dL) slope += `<line x1="${xL - 5}" y1="${y1.toFixed(1)}" x2="${xL - (isN ? 10 : 14)}" y2="${ly1.toFixed(1)}" stroke="${ct.col}" stroke-width=".9" opacity=".7"/>`;
        if (ct.dR) slope += `<line x1="${xR + 5}" y1="${y2.toFixed(1)}" x2="${xR + (isN ? 10 : 14)}" y2="${ly2.toFixed(1)}" stroke="${ct.col}" stroke-width=".9" opacity=".7"/>`;
        const leftTxt = isN ? `${ct.sn} ${(ct.v16 / 1000).toFixed(1)}k` : `${ct.n}  ${ct.v16.toLocaleString()} 元`;
        const rightTxt = isN ? `${(ct.v25 / 1000).toFixed(1)}k (+${gain}%)` : `${ct.v25.toLocaleString()} 元（+${gain}%）`;
        slope += `<text x="${xL - (isN ? 12 : 18)}" y="${(ly1 + 4).toFixed(1)}" text-anchor="end" font-size="${isN ? 11.5 : 13}" font-weight="${ct.hi ? 700 : 600}" fill="${ct.col}">${leftTxt}</text>`;
        slope += `<text x="${xR + (isN ? 12 : 18)}" y="${(ly2 + 4).toFixed(1)}" text-anchor="start" font-size="${isN ? 11.5 : 13}" font-weight="700" fill="${ct.col}">${rightTxt}</text>`;
      });
      return svg(sw, sh, slope);
    };

    box.innerHTML = `<div class="ec-wrap ed-flat">
      <div class="ec-wf-band">
        <div class="ec-ph">
          <b>把一天收入分成 100 格，一张 12.5 元车票占多少？</b>
          <span>按越西农村居民年人均可支配收入除以 365 折算（固定票价情景，2016 到 2025 年占比减半）</span>
        </div>
        <div class="wf-pair wf-pair-wide">
          ${makeWaffle(59, '#a62c22', '2016', '21.3', '58.8%')}
          <div class="wf-arr" aria-hidden="true">→</div>
          ${makeWaffle(28, '#a62c22', '2025', '44.2', '28.3%')}
        </div>
      </div>

      <div class="ec-slope-band">
        <div class="ec-ph">
          <b>沿线四县市农村收入九年变化：越西（+108%）与喜德（+114%）增速翻倍</b>
          <span>只高亮高海拔两县，其余两县市退为中性灰作参照（*冕宁 2025 年为州级媒体披露数；手机端 k = 千元/年）</span>
        </div>
        <div class="ec-slope"></div>
      </div>
    </div>`;

    const slBox = box.querySelector('.ec-slope');
    let lastSlN = null;
    const renderSlope = () => {
      const isN = (box.clientWidth || window.innerWidth) < 620;
      if (lastSlN === isN) return;
      lastSlN = isN;
      slBox.innerHTML = buildSlope(isN);
    };
    renderSlope();
    new ResizeObserver(renderSlope).observe(box);
  };

  /* ==========================================================================
     第三程：布尔依哈 45 元运输账拆解 ＋ 三组 0 基线慢车与公路车费对照（纯粹单一主题，告别拼盘）
     ========================================================================== */
  INTER.gap = box => {
    const CASES = [
      { title: '沙马拉达运两三百斤花椒（2020 · 吉克尔正一家）', slow: 10, slowTxt: '<10 元', road: 200, roadTxt: '200 元+', max: 210, note: '慢车为家庭车票，汽车含人货包车费（两笔口径不同，各自独立参照）' },
      { title: '喜德 ↔ 月华通学（2020 · 人民网报道）', slow: 4, slowTxt: '4 元', road: 20, roadTxt: '20 元', max: 24, note: '无直达汽车须转车，单程 4 元对 20 元（5 倍）' },
      { title: '冕宁 → 喜德（公开报道单程参照）', slow: 3, slowTxt: '3 元', road: 12, roadTxt: '12 元', max: 24, note: '同区间硬座与公路汽车单程对比（4 倍）' }
    ];

    const barsHtml = CASES.map(c => {
      const wSlow = (c.slow / c.max * 100).toFixed(1);
      const wRoad = (c.road / c.max * 100).toFixed(1);
      return `<div class="gp-bar-case">
        <div class="gp-bc-h"><b>${c.title}</b><span>${c.note}</span></div>
        <div class="gp-bc-rows">
          <div class="gp-bc-r"><em>慢车</em><div class="gp-bc-tr"><i class="is-s" style="width:${wSlow}%"></i></div><b>${c.slowTxt}</b></div>
          <div class="gp-bc-r"><em>汽车</em><div class="gp-bc-tr"><i class="is-r" style="width:${wRoad}%"></i></div><b class="is-r">${c.roadTxt}</b></div>
        </div>
      </div>`;
    }).join('');

    box.innerHTML = `<div class="gp-wrap ed-flat">
      <div class="gp-left">
        <div class="gp-ph">
          <b>布尔依哈花的 45 元，最贵的一笔花在上火车之前</b>
          <span>2017 年他每隔三四天从冕宁进上千斤大米白菜回普雄，往返火车票只占 22.2%</span>
        </div>
        <div class="gp-stack-box">
          <div class="gp-stack-bar" role="img" aria-label="往返火车票10元占22.2%、请人拉货到站20元占44.4%、车站货费15元占33.3%">
            <i style="width:22.2%;background:#1e4637">车票 ¥10</i>
            <i style="width:44.4%;background:#8a6434">拉货到站 ¥20</i>
            <i style="width:33.4%;background:#a62c22">车站货费 ¥15</i>
          </div>
          <div class="gp-stack-leg">
            <span><b style="color:#1e4637">22.2%</b> 往返火车票 10 元</span>
            <span><b style="color:#8a6434">44.4%</b> 请人拉货到站 20 元</span>
            <span><b style="color:#a62c22">33.3%</b> 车站另收货费 15 元</span>
          </div>
        </div>
        <p class="gp-takeaway">低票价稳住了“人出门”的门槛，但对大宗进货的小商贩而言，接驳搬运和货费才是真正的隐性大头。</p>
      </div>

      <div class="gp-right">
        <div class="gp-ph">
          <b>同一趟出门，坐慢车和坐汽车各花多少？</b>
          <span>严格 0 基线比例绘制；各组按各自年份与货量独立对照，不跨组相加</span>
        </div>
        <div class="gp-bars-list">${barsHtml}</div>
      </div>
    </div>`;
  };

  /* ==========================================================================
     图 6 下交互升级：《一站之差》全线 25 站双向往返试算器（含 74% 失败体验 + 对调 + 时长门槛）
     ========================================================================== */
  INTER.mktcalc = box => {
    const { hm } = window.KIT;
    const S = D.stops;
    const DEMOS = [
      { f: 0, t: 15, lbl: '普雄→西昌南（99分）' },
      { f: 0, t: 16, lbl: '再坐一站到德昌（晚30分）' },
      { f: 24, t: 16, lbl: '攀枝花南→德昌（北上37分）' },
      { f: 3, t: 12, lbl: '尼波→冕宁（235分）' },
      { f: 12, t: 3, lbl: '冕宁→尼波（错过返程）' }
    ];
    const MIN_OPTS = [
      { m: 1, cnt: 156, lbl: '只要接得上（156/600）' },
      { m: 60, cnt: 148, lbl: '至少留 60 分（148/600）' },
      { m: 120, cnt: 126, lbl: '至少留 120 分（126/600）' },
      { m: 180, cnt: 101, lbl: '至少留 180 分（101/600）' }
    ];
    let fromIdx = 0, toIdx = 15, minNeed = 1;

    const optsHtml = S.map((st, i) => `<option value="${i}">${st.n}（${st.km}km）</option>`).join('');

    box.innerHTML = `<div class="mc-wrap ed-flat mc-v2">
      <div class="mc-demos" role="group" aria-label="典型双向场景">${DEMOS.map((d, i) =>
        `<button type="button" data-d="${i}" aria-pressed="${i === 0}">${d.lbl}</button>`).join('')}</div>
      <div class="mc-pick">
        <label><span>出发站</span><select class="mc-from">${optsHtml}</select></label>
        <button type="button" class="mc-swap" aria-label="对调起点和终点">⇄ 对调</button>
        <label><span>目的站</span><select class="mc-to">${optsHtml}</select></label>
      </div>
      <div class="mc-min-row" role="group" aria-label="预设办事预留时间门槛">
        <span class="mc-min-lbl">进出站与办事预留：</span>
        ${MIN_OPTS.map((o, i) => `<button type="button" data-m="${o.m}" aria-pressed="${i === 0}">${o.lbl}</button>`).join('')}
      </div>
      <div class="mc-res" aria-live="polite"></div>
      <div class="mc-svgbox"></div>
      <div class="mc-od-block">
        <div class="mc-od-head">
          <div>
            <h5>一条线，在西昌南和德昌之间切成了两段</h5>
            <p class="mc-od-change"></p>
          </div>
          <div class="mc-od-stats">
            <b class="mc-od-tot"></b>
            <span class="mc-od-ways"></span>
          </div>
        </div>
        <div class="mc-od-key" aria-label="25×25 折返矩阵图例">
          <span><i style="background:#1e4637"></i>能留够</span>
          <span><i style="background:#c48e32"></i>能接车，未留够</span>
          <span><i style="background:#ddd6c8"></i>回程已开</span>
          <span><i class="is-sel"></i>当前所选行程</span>
        </div>
        <div class="mc-od-svgbox"></div>
        <div class="mc-od-tip" aria-live="polite"></div>
        <p class="mc-od-hint">横读一行出发站不变，竖读一列下车站不变；桌面可点格子、手机可用上方菜单选站，红框同步定位。</p>
      </div>
      <p class="mc-caveat">间隔指 2026 年 12 月调图前 V6533/V6534 图定到站至反向列车开出的时刻差，尚未扣除进出站、往返市场与提前候车时间；回站不等于到家，也不代表其他交通方式。</p>
    </div>`;

    const selF = box.querySelector('.mc-from'), selT = box.querySelector('.mc-to');
    const resEl = box.querySelector('.mc-res'), svgBox = box.querySelector('.mc-svgbox');
    const odChange = box.querySelector('.mc-od-change'), odTot = box.querySelector('.mc-od-tot'), odWays = box.querySelector('.mc-od-ways');
    const odSvgBox = box.querySelector('.mc-od-svgbox'), odTip = box.querySelector('.mc-od-tip');

    const gapOf = (i, j) => {
      if (i === j) return -9999;
      return i < j ? (S[j].nd - S[j].sa) : (S[j].sd - S[j].na);
    };
    const CHANGE_NOTE = {
      1: '普雄到西昌南 16 站先南下占 120 种，德昌到攀枝花南 9 站先北上占 36 种，各自拼成一块绿三角；跨过西昌南/德昌界线的 16 × 9 = 144 对车站，换哪个方向出发都回不来。',
      60: '少掉的 8 种全在德昌这一列——从南边 8 站北上到德昌，距南下回程发车都只剩 37 分钟。',
      120: '比留 1 小时再少 22 种——南下到西昌南只剩 99 分钟（少 15 种），北上到乐跃只剩 109 分钟（少 7 种），两列同时变黄。',
      180: '比留 2 小时再少 25 种——南下到西昌只剩 132 分钟，北上到蒲坝、永郎分别只剩 141 和 179 分钟。'
    };

    const draw = () => {
      selF.value = String(fromIdx);
      selT.value = String(toIdx);
      box.querySelectorAll('.mc-demos button').forEach((b, k) => {
        b.setAttribute('aria-pressed', String(DEMOS[k].f === fromIdx && DEMOS[k].t === toIdx));
      });
      if (fromIdx === toIdx) {
        resEl.className = 'mc-res';
        resEl.innerHTML = '<strong>请选择两个不同的车站</strong><p>可点击上方预设场景，或点选下方矩阵任意一格对比。</p>';
        svgBox.innerHTML = '';
        return;
      }
      const o = S[fromIdx], t = S[toIdx], goSouth = fromIdx < toIdx;
      const firstCode = goSouth ? 'V6533 南下' : 'V6534 北上';
      const backCode = goSouth ? 'V6534 北上' : 'V6533 南下';
      const depGo = goSouth ? o.sd : o.nd;
      const arrGo = goSouth ? t.sa : t.na;
      const depBack = goSouth ? t.nd : t.sd;
      const arrBack = goSouth ? o.na : o.sa;
      const gap = depBack - arrGo;
      const ok = gap >= minNeed;
      const span = arrBack - depGo;

      resEl.className = 'mc-res' + (ok ? ' is-ok' : ' is-bad');
      if (gap > 0 && !ok) {
        resEl.innerHTML = `<strong>两车相隔 ${gap} 分钟，还差 ${minNeed - gap} 分钟才够你设定的门槛</strong>
          <p>${hm(depGo)} 从${o.n}出发（${firstCode}），${hm(arrGo)} 抵${t.n}；回程 ${hm(depBack)} 发车（${backCode}），${hm(arrBack)} 回到${o.n}站。</p>`;
      } else if (gap > 0) {
        resEl.innerHTML = `<strong>到${t.n}后，距回程发车还有 ${gap} 分钟（${Math.floor(gap / 60) ? Math.floor(gap / 60) + ' 小时 ' : ''}${gap % 60} 分）</strong>
          <p>${hm(depGo)} 从${o.n}出发（${firstCode}），${hm(arrGo)} 抵${t.n}；回程 ${hm(depBack)} 发车（${backCode}），${hm(arrBack)} 回到${o.n}站（两次经出发站相隔 ${Math.floor(span / 60)} 小时 ${span % 60} 分）。</p>`;
      } else {
        resEl.innerHTML = `<strong>到${t.n}时，回程车已开走 ${-gap} 分钟——当天赶不上返程慢车</strong>
          <p>${hm(depGo)} 从${o.n}出发（${firstCode}），${hm(arrGo)} 才抵达${t.n}；当天回${o.n}的${backCode}在 ${hm(depBack)} 就已开走，只能过夜或另找交通方式。</p>`;
      }

      const W = Math.max(300, Math.round(svgBox.clientWidth || 680));
      const isN = W < 480;
      const lft = isN ? 56 : 78, rt = W - (isN ? 20 : 32);
      const x = m => lft + (m - 420) / (1080 - 420) * (rt - lft);
      let s = '';
      (isN ? [7, 10, 13, 16, 18] : [7, 9, 11, 13, 15, 17, 18]).forEach(hr => {
        const u = x(hr * 60);
        s += `<path d="M${u.toFixed(1)} 24V128" stroke="#d5cdbf" stroke-dasharray="2,3"/>`;
        s += `<text x="${u.toFixed(1)}" y="15" text-anchor="middle" font-size="11" fill="#574f45" font-family="'SF Mono',Menlo,monospace">${String(hr).padStart(2, '0')}:00</text>`;
      });
      const gx0 = Math.min(x(arrGo), x(depBack)), gx1 = Math.max(x(arrGo), x(depBack));
      s += `<rect x="${gx0.toFixed(1)}" y="46" width="${Math.max(2, gx1 - gx0).toFixed(1)}" height="54" fill="${ok ? 'rgba(30,70,55,.15)' : 'rgba(166,44,34,.15)'}"/>`;
      s += `<text x="${((gx0 + gx1) / 2).toFixed(1)}" y="77" text-anchor="middle" font-size="11.5" font-weight="700" fill="${ok ? '#1e4637' : '#a62c22'}">${gap > 0 ? `间隔 ${gap} 分` : `错过 ${-gap} 分`}</text>`;

      [
        [firstCode.split(' ')[0], depGo, arrGo, 46, '#1e4637'],
        [backCode.split(' ')[0], depBack, arrBack, 100, '#a62c22']
      ].forEach(([lbl, tA, tB, y, col]) => {
        s += `<text x="${lft - 8}" y="${y + 4}" text-anchor="end" font-size="12" font-weight="700" fill="${col}">${lbl}</text>`;
        s += `<path d="M${x(tA).toFixed(1)} ${y}H${x(tB).toFixed(1)}" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`;
        [[tA, -9], [tB, 18]].forEach(([tm, dy]) => {
          s += `<circle cx="${x(tm).toFixed(1)}" cy="${y}" r="4" fill="#f7f2e7" stroke="${col}" stroke-width="2"/>`;
          s += `<text x="${x(tm).toFixed(1)}" y="${y + dy}" text-anchor="middle" font-size="11" font-weight="600" fill="${col}" font-family="'SF Mono',Menlo,monospace">${hm(tm)}</text>`;
        });
      });
      svgBox.innerHTML = svg(W, 138, s);

      // 25×25 全线双向折返矩阵（16 站北段 120 种 + 9 站南段 36 种 + 144 对跨段双向死区）
      let pCnt = 0, qCnt = 0, mr = '';
      const X0 = 96, Y0 = 92, Z = 20;
      const lblTxt = (tx, ty, txt, anchor = 'middle', extra = '') =>
        `<text x="${tx}" y="${ty}" text-anchor="${anchor}" font-size="13" fill="#2c2620" font-family="'PingFang SC','Noto Sans SC',sans-serif"${extra}>${txt}</text>`;
      for (let i = 0; i < S.length; i++) {
        const y = Y0 + i * Z, xPos = X0 + i * Z;
        mr += lblTxt(X0 - 8, y + 14.5, S[i].n, 'end');
        mr += lblTxt(xPos + 10, 48, S[i].n, 'middle', ' writing-mode="tb"');
        for (let j = 0; j < S.length; j++) {
          if (i === j) continue;
          const d = gapOf(i, j);
          if (d >= minNeed) { if (i < j) pCnt++; else qCnt++; }
          const fill = d >= minNeed ? '#1e4637' : d > 0 ? '#c48e32' : '#ddd6c8';
          mr += `<rect x="${X0 + j * Z + 1}" y="${y + 1}" width="${Z - 2}" height="${Z - 2}" rx="2" fill="${fill}"/>`;
        }
      }
      // 西昌南(15) 与 德昌(16) 之间的分界线
      const splitX = X0 + 16 * Z, splitY = Y0 + 16 * Z;
      mr += `<path d="M${splitX} ${Y0}V${Y0 + 25 * Z} M${X0} ${splitY}H${X0 + 25 * Z}" stroke="#595249" stroke-width="1.8" stroke-dasharray="4,3"/>`;
      mr += `<rect x="${X0 + toIdx * Z}" y="${Y0 + fromIdx * Z}" width="${Z}" height="${Z}" rx="2" fill="none" stroke="#a62c22" stroke-width="3.2"/>`;
      mr += `<text x="46" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="#574f45">到站 →</text>`;
      mr += `<text x="46" y="70" text-anchor="middle" font-size="12" font-weight="700" fill="#574f45">出发 ↓</text>`;
      odSvgBox.innerHTML = `<svg class="mc-od-svg" viewBox="0 0 606 602" role="img" aria-label="25×25全线双向折返矩阵：行表示出发站，列表示下车站">${mr}</svg>`;
      odTot.textContent = `${pCnt + qCnt} / 600 种`;
      odWays.textContent = `先南下 ${pCnt} 种 · 先北上 ${qCnt} 种 · 跨段 144 对双向不可当日返`;
      odChange.textContent = CHANGE_NOTE[minNeed] || '';

      const setOdTip = (i, j) => {
        const v = gapOf(i, j);
        odTip.textContent = `${S[i].n} → ${S[j].n}：${v < 0 ? `回程已开走 ${-v} 分钟` : `两车相隔 ${v} 分钟${v < minNeed ? `（不足 ${minNeed} 分钟）` : ''}`}`;
      };
      setOdTip(fromIdx, toIdx);

      const odSvg = odSvgBox.querySelector('svg');
      const pickCell = e => {
        const r = odSvg.getBoundingClientRect();
        const cx = (e.clientX - r.left) * 606 / r.width;
        const cy = (e.clientY - r.top) * 602 / r.height;
        const j = Math.floor((cx - X0) / Z);
        const i = Math.floor((cy - Y0) / Z);
        return (i >= 0 && j >= 0 && i < S.length && j < S.length && i !== j) ? [i, j] : null;
      };
      odSvg.addEventListener('pointermove', e => {
        const c = pickCell(e);
        if (c) setOdTip(c[0], c[1]);
      });
      odSvg.addEventListener('pointerleave', () => setOdTip(fromIdx, toIdx));
      odSvg.addEventListener('click', e => {
        const c = pickCell(e);
        if (c) { fromIdx = c[0]; toIdx = c[1]; draw(); }
      });
    };

    box.querySelector('.mc-demos').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const d = DEMOS[+b.dataset.d];
      fromIdx = d.f; toIdx = d.t; draw();
    });
    box.querySelector('.mc-swap').addEventListener('click', () => {
      [fromIdx, toIdx] = [toIdx, fromIdx]; draw();
    });
    selF.addEventListener('change', () => { fromIdx = +selF.value; draw(); });
    selT.addEventListener('change', () => { toIdx = +selT.value; draw(); });
    box.querySelector('.mc-min-row').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      minNeed = +b.dataset.m;
      box.querySelectorAll('.mc-min-row button').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.m === minNeed)));
      draw();
    });
    new ResizeObserver(draw).observe(svgBox);
    draw();
  };

  /* ==========================================================================
     第四程王牌信息图：冕宁同站时刻对照（止于 81 分钟，明示 多等102分−车上省21分=晚81分，反例改 11:40）
     ========================================================================== */
  INTER.mianning = box => {
    const hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    let lastMob = null;

    const render = () => {
      const isN = (box.clientWidth || window.innerWidth) < 620;
      if (lastMob === isN) return;
      lastMob = isN;

      const drawTimeline = (opts) => {
        const W = isN ? 350 : 860;
        const padL = isN ? 20 : 148;
        const padR = isN ? 58 : 106;
        const top = 26;
        const rowH = isN ? 96 : 52;
        const H = top + rowH * 2 + (isN ? 18 : 24);
        const xOf = m => padL + ((m - opts.t0) / (opts.t1 - opts.t0)) * (W - padL - padR);

        let s = '';
        opts.ticks.forEach(t => {
          const x = xOf(t);
          s += `<line x1="${x.toFixed(1)}" y1="${top}" x2="${x.toFixed(1)}" y2="${H - 12}" stroke="#bfb5a4" stroke-width=".85" stroke-dasharray="2,3"/>`;
          s += `<text x="${x.toFixed(1)}" y="${top - 8}" text-anchor="middle" font-size="${isN ? 11 : 12}" fill="#574f45" font-family="'SF Mono',Menlo,monospace">${hm(t)}</text>`;
        });

        opts.rows.forEach((r, idx) => {
          const yBase = top + idx * rowH + (isN ? (idx === 1 && opts.gap ? 34 : 24) : 16);
          const barH = isN ? 22 : 24;
          if (isN) {
            s += `<text x="${padL}" y="${yBase - 8}" font-size="12" font-weight="700" fill="${r.miss ? '#574f45' : '#1f1a17'}">${r.name}　<tspan fill="#574f45" font-weight="500">${r.fare} · ${r.sub}</tspan></text>`;
          } else {
            s += `<text x="${padL - 14}" y="${yBase + 10}" text-anchor="end" font-size="13.5" font-weight="700" fill="${r.miss ? '#574f45' : '#1f1a17'}">${r.name}</text>`;
            s += `<text x="${padL - 14}" y="${yBase + 25}" text-anchor="end" font-size="11.5" fill="#574f45">${r.fare} · ${r.sub}</text>`;
          }

          if (r.miss) {
            const x0 = xOf(opts.t0), x1 = xOf(opts.t1);
            const ym = yBase + barH / 2;
            s += `<line x1="${x0.toFixed(1)}" y1="${ym.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${ym.toFixed(1)}" stroke="#afa596" stroke-width="1.3" stroke-dasharray="4,4"/>`;
            s += `<text x="${((x0 + x1) / 2).toFixed(1)}" y="${(isN ? ym + 16 : ym - 6).toFixed(1)}" text-anchor="middle" font-size="11.5" fill="#574f45">${r.missTxt}</text>`;
            return;
          }

          const wx0 = xOf(r.w0), wx1 = xOf(r.w1), rx1 = xOf(r.r1);
          const ym = yBase + barH / 2;
          s += `<line x1="${wx0.toFixed(1)}" y1="${ym.toFixed(1)}" x2="${wx1.toFixed(1)}" y2="${ym.toFixed(1)}" stroke="#7a7165" stroke-width="2" stroke-dasharray="3,3"/>`;
          s += `<circle cx="${wx0.toFixed(1)}" cy="${ym.toFixed(1)}" r="3.2" fill="#f7f2e7" stroke="#574f45" stroke-width="1.6"/>`;
          if (wx1 - wx0 > (isN ? 28 : 48)) {
            s += `<text x="${((wx0 + wx1) / 2).toFixed(1)}" y="${(isN ? ym + 18 : ym - 6).toFixed(1)}" text-anchor="middle" font-size="${isN ? 10.5 : 11.5}" fill="#4d453c">等 ${r.w1 - r.w0} 分</text>`;
          }

          s += `<rect x="${wx1.toFixed(1)}" y="${yBase.toFixed(1)}" width="${Math.max(4, rx1 - wx1).toFixed(1)}" height="${barH}" rx="2" fill="${r.col}"/>`;
          if (rx1 - wx1 > (isN ? 32 : 52)) {
            s += `<text x="${((wx1 + rx1) / 2).toFixed(1)}" y="${(ym + 4).toFixed(1)}" text-anchor="middle" font-size="${isN ? 10.5 : 11.5}" font-weight="700" fill="#f7f2e7">${isN ? `${r.r1 - r.w1}分` : `车程 ${r.r1 - r.w1} 分`}</text>`;
          }
          s += `<text x="${(rx1 + 6).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-size="${isN ? 10.5 : 12}" font-weight="700" fill="${r.col}">${hm(r.r1)} ${r.dest}</text>`;
        });

        if (opts.gap) {
          const gx0 = xOf(opts.gap[0]), gx1 = xOf(opts.gap[1]), gy = isN ? (top + rowH - 8) : (top + rowH + 2);
          s += `<line x1="${gx0.toFixed(1)}" y1="${gy}" x2="${gx1.toFixed(1)}" y2="${gy}" stroke="#a62c22" stroke-width="1.3"/>`;
          s += `<line x1="${gx0.toFixed(1)}" y1="${gy - 4}" x2="${gx0.toFixed(1)}" y2="${gy + 4}" stroke="#a62c22" stroke-width="1.3"/>`;
          s += `<line x1="${gx1.toFixed(1)}" y1="${gy - 4}" x2="${gx1.toFixed(1)}" y2="${gy + 4}" stroke="#a62c22" stroke-width="1.3"/>`;
          s += `<text x="${((gx0 + gx1) / 2).toFixed(1)}" y="${gy - 6}" text-anchor="middle" font-size="${isN ? 10.5 : 12}" font-weight="800" fill="#a62c22">${isN ? '102−21 = 晚 81 分' : '多等 102 分 − 车上省 21 分 = 晚 81 分钟'}</text>`;
        }

        return svg(W, H, s);
      };

      const amSvg = drawTimeline({
        t0: 600, t1: 760,
        ticks: isN ? [600, 660, 720, 755] : [600, 630, 660, 690, 720, 750],
        gap: [670, 751],
        rows: [
          { name: 'V6533 慢车', fare: '4 元', sub: '10:25 开', col: '#1e4637', w0: 600, w1: 625, r1: 670, dest: '西昌站' },
          { name: 'D235 动车', fare: '12 元', sub: '12:07 首班', col: '#a62c22', w0: 600, w1: 727, r1: 751, dest: '西昌西' }
        ]
      });

      const noonSvg = drawTimeline({
        t0: 700, t1: 760,
        ticks: [700, 720, 740, 755],
        rows: [
          { name: 'V6533 慢车', fare: '4 元', sub: '全天仅 1 趟', miss: true, missTxt: '上午 10:25 已发车，此后全天无南下慢车' },
          { name: 'D235 动车', fare: '12 元', sub: '12:07 开', col: '#a62c22', w0: 700, w1: 727, r1: 751, dest: '西昌西' }
        ]
      });

      box.innerHTML = `<div class="mn-editorial">
        <div class="mn-case">
          <div class="mn-case-h">
            <span>上午 10:00 到冕宁站 · 两天样本中首班动车在 12:07</span>
            <b>等动车多花 102 分钟，路上省 21 分钟，算下来晚到站 81 分钟</b>
          </div>
          <div class="mn-svg">${amSvg}</div>
        </div>

        <div class="mn-case is-counter">
          <div class="mn-case-h">
            <span>如果上午 11:40 才到冕宁站</span>
            <b>慢车已经开走，12:07 至 21:31 还有 7 趟动车直达西昌西</b>
          </div>
          <div class="mn-svg">${noonSvg}</div>
        </div>

        <div class="mn-ed-leg">
          <span><i class="mel-wait"></i>站内候车</span>
          <span><i class="mel-slow"></i>V6533 车程（到西昌站）</span>
          <span><i class="mel-emu"></i>D235 车程（到西昌西站，未做反向接驳推算）</span>
        </div>
      </div>`;
    };

    new ResizeObserver(render).observe(box);
    render();
  };
})();
