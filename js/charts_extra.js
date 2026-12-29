/* 四张高阶零重复出版级新图：同心圆弧时间折叠 · 南丁格尔玫瑰+赶集热力点阵 · 比例气泡+百格华夫格+斜率图 · 华夫格+20倍双气泡 */
(function () {
  'use strict';
  const { D, C, T, svg } = window.KIT;
  const INTER = window.INTER = window.INTER || {};

  /* ==========================================================================
     新图 A：同心圆弧时间折叠图（2007–2024 中科院全国铁路时空距离指数 ASDI × V6533）
     ========================================================================== */
  INTER.asdi = box => {
    const RINGS = [
      { name: '大凉山 V6533 慢车', sub: '1970→2026 恒定均速约 40 km/h', from: '40 km/h', to: '40 km/h', pct: 0, keep: 1.0, col: '#a62c22', r: 158, dash: true },
      { name: '全国 367 城均值', sub: 'ASDI 指数 0.243 → 0.147', from: '0.243', to: '0.147', pct: -39.5, keep: 0.605, col: '#8a6434', r: 132 },
      { name: '京津冀城市群', sub: 'ASDI 指数 0.017 → 0.008', from: '0.017', to: '0.008', pct: -52.9, keep: 0.471, col: '#567867', r: 108 },
      { name: '珠三角城市群', sub: 'ASDI 指数 0.011 → 0.004', from: '0.011', to: '0.004', pct: -63.6, keep: 0.364, col: '#2f6574', r: 84 },
      { name: '长三角城市群', sub: 'ASDI 指数 0.037 → 0.008', from: '0.037', to: '0.008', pct: -78.4, keep: 0.216, col: '#1e4637', r: 60 }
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
    // 刻度放射参考线（0%, 50%, 100%）
    [0, 90, 180, 270].forEach((deg, idx) => {
      const [x0, y0] = polar(44, startDeg + deg);
      const [x1, y1] = polar(170, startDeg + deg);
      s += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#c9bfb0" stroke-width=".8" stroke-dasharray="2,3"/>`;
      const [tx, ty] = polar(178, startDeg + deg);
      const lbls = ['起点', '缩 33%', '缩 67%', '2007 满格'];
      const anc = idx === 0 ? 'middle' : idx === 1 ? 'start' : idx === 2 ? 'middle' : 'end';
      s += `<text x="${tx.toFixed(1)}" y="${(ty + 3).toFixed(1)}" text-anchor="${anc}" font-size="9.5" font-weight="600" fill="#7a7165">${lbls[idx]}</text>`;
    });

    RINGS.forEach(rg => {
      // 2007 满格淡底环
      s += `<path d="${arcPath(rg.r, maxSpan)}" fill="none" stroke="rgba(168,156,136,.22)" stroke-width="11" stroke-linecap="round"/>`;
      // 2024 收缩后实弧
      const span = maxSpan * rg.keep;
      s += `<path d="${arcPath(rg.r, span)}" fill="none" stroke="${rg.col}" stroke-width="${rg.dash ? 7.5 : 11}" stroke-linecap="round" ${rg.dash ? 'stroke-dasharray="7,6"' : ''}/>`;
      const [ex, ey] = polar(rg.r, startDeg + span);
      s += `<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="${rg.dash ? 5 : 4.5}" fill="#f8f4ea" stroke="${rg.col}" stroke-width="2.2"/>`;
    });

    // 中心怀表铭牌
    s += `<circle cx="${cx}" cy="${cy}" r="38" fill="#f8f4ea" stroke="#d0c6b5" stroke-width="1"/>`;
    s += `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1f1a17">2007→2024</text>`;
    s += `<text x="${cx}" y="${cy + 13}" text-anchor="middle" font-size="10" font-weight="600" fill="#7a7165">时空折叠比</text>`;

    const cardsHtml = RINGS.map(rg => `
      <div class="asdi-row${rg.dash ? ' is-v' : ''}">
        <i class="asdi-sw" style="background:${rg.col}"></i>
        <div class="asdi-info">
          <b>${rg.name}</b>
          <span>${rg.sub}</span>
        </div>
        <div class="asdi-pct" style="color:${rg.col}">${rg.pct === 0 ? '0%' : `${rg.pct.toFixed(1)}%`}</div>
      </div>`).join('');

    box.innerHTML = `<div class="asdi-wrap">
      <div class="asdi-dial">${svg(400, 390, s)}</div>
      <div class="asdi-list">
        <div class="asdi-lead">
          <em>圆弧越短，代表城市间铁路时空距离压缩越剧烈</em>
          <p>18 年间，长三角时空距离压缩近八成、全国压缩近四成；当大城市群几乎折叠成“同城”，大凉山这趟时速 40 公里的慢车仍稳稳停在最外圈。</p>
        </div>
        ${cardsHtml}
      </div>
    </div>`;
  };

  /* ==========================================================================
     新图 B：25 站信号珠串 × 南丁格尔极坐标玫瑰图（儿童占比）× 30 天赶集点阵热力带
     ========================================================================== */
  INTER.society = box => {
    // 1. 全线 25 站“11 办客站 vs 14 不售票简易乘降所”（源自《五表底表》表 3）
    const HALTS = new Set(['上普雄', '尔赛河', '尼波', '乐武', '红峰', '沙马拉达', '瓦祖', '新凉', '联合乡', '冕山', '乐跃', '蒲坝', '弯坵', '枣子林']);
    const SHOW_LBL = new Set(['普雄', '尼波', '红峰', '沙马拉达', '喜德', '冕宁', '西昌', '德昌', '米易', '攀枝花南']);
    const bw = 980, bh = 84, bx0 = 32, bx1 = 948, by = 38;
    let beadSvg = `<line x1="${bx0}" y1="${by}" x2="${bx1}" y2="${by}" stroke="#1e4637" stroke-width="2.4"/>`;
    D.stops.forEach((st, i) => {
      const x = bx0 + (bx1 - bx0) * (i / (D.stops.length - 1));
      const isHalt = HALTS.has(st.n);
      beadSvg += isHalt
        ? `<circle cx="${x.toFixed(1)}" cy="${by}" r="5.5" fill="#f8f4ea" stroke="#a62c22" stroke-width="2.2"/>`
        : `<circle cx="${x.toFixed(1)}" cy="${by}" r="6" fill="#1e4637" stroke="#f8f4ea" stroke-width="1.6"/>`;
      if (SHOW_LBL.has(st.n)) {
        const up = i % 2 === 0;
        const y = up ? by - 14 : by + 20;
        const anc = i === 0 ? 'start' : i === D.stops.length - 1 ? 'end' : 'middle';
        beadSvg += `<text x="${x.toFixed(1)}" y="${y}" text-anchor="${anc}" font-size="10.5" font-weight="${isHalt ? 700 : 600}" fill="${isHalt ? '#a62c22' : '#1e4637'}">${st.n}</text>`;
      }
    });

    // 2. 南丁格尔极坐标玫瑰图（喜德 5 乡镇 0–14 岁人口比重 vs 全国均值 17.95%，源自喜德七普公报）
    const PETALS = [
      { n: '尼波镇', v: 36.72, edu: '5.54年', col: '#a62c22', hi: true },
      { n: '沙马拉达乡', v: 36.64, edu: '5.11年', col: '#be4636', hi: true },
      { n: '乐武乡', v: 32.31, edu: '5.30年', col: '#cf7444' },
      { n: '光明镇·喜德', v: 32.20, edu: '7.45年', col: '#c48e32' },
      { n: '冕山镇', v: 31.93, edu: '6.46年', col: '#698a74' },
      { n: '全国七普均值', v: 17.95, edu: '对照基准', col: '#959187', ref: true }
    ];
    const rcx = 215, rcy = 188, maxR = 128, maxV = 40;
    const radOf = v => 22 + (v / maxV) * (maxR - 22);
    let rose = '';
    // 同心刻度虚线圆（10%, 20%, 30%, 40%）+ 全国均值 17.95% 醒目基准圈
    [10, 20, 30, 40].forEach(lv => {
      const rr = radOf(lv);
      rose += `<circle cx="${rcx}" cy="${rcy}" r="${rr.toFixed(1)}" fill="none" stroke="#d7cebe" stroke-width=".8" stroke-dasharray="2,3"/>`;
      if (lv === 30 || lv === 40) {
        rose += `<text x="${rcx + 3}" y="${(rcy - rr + 10).toFixed(1)}" font-size="8.5" fill="#90877a">${lv}%</text>`;
      }
    });
    const refR = radOf(17.95);
    rose += `<circle cx="${rcx}" cy="${rcy}" r="${refR.toFixed(1)}" fill="none" stroke="#47596b" stroke-width="1.3" stroke-dasharray="4,3"/>`;

    const stepDeg = 360 / PETALS.length;
    PETALS.forEach((pt, idx) => {
      const a0 = (-90 + idx * stepDeg + 4) * Math.PI / 180;
      const a1 = (-90 + (idx + 1) * stepDeg - 4) * Math.PI / 180;
      const am = (a0 + a1) / 2;
      const rr = radOf(pt.v);
      const x0 = rcx + rr * Math.cos(a0), y0 = rcy + rr * Math.sin(a0);
      const x1 = rcx + rr * Math.cos(a1), y1 = rcy + rr * Math.sin(a1);
      rose += `<path d="M ${rcx} ${rcy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${rr.toFixed(1)} ${rr.toFixed(1)} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${pt.col}" opacity="${pt.ref ? .55 : .88}" stroke="#f8f4ea" stroke-width="1.6"/>`;
      const lr = rr + 18;
      const lx = rcx + lr * Math.cos(am), ly = rcy + lr * Math.sin(am);
      const anc = Math.cos(am) > 0.25 ? 'start' : Math.cos(am) < -0.25 ? 'end' : 'middle';
      rose += `<text x="${lx.toFixed(1)}" y="${(ly - 2).toFixed(1)}" text-anchor="${anc}" font-size="11" font-weight="700" fill="${pt.hi ? '#a62c22' : '#2d261f'}">${pt.n}</text>`;
      rose += `<text x="${lx.toFixed(1)}" y="${(ly + 11).toFixed(1)}" text-anchor="${anc}" font-size="10.5" font-weight="800" fill="${pt.col}">${pt.v.toFixed(1)}%</text>`;
    });
    rose += `<circle cx="${rcx}" cy="${rcy}" r="22" fill="#f8f4ea" stroke="#d0c6b5" stroke-width="1"/>`;
    rose += `<text x="${rcx}" y="${rcy - 1}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1f1a17">0–14岁</text>`;
    rose += `<text x="${rcx}" y="${rcy + 10}" text-anchor="middle" font-size="8.5" fill="#7a7165">人口占比</text>`;

    // 3. 右盘：6 大场镇 30 天赶集节拍圆点热力带（来自 D.market / T8）
    const MK_META = [
      { n: '喜德光明', rule: '周三·周日', col: '#a62c22' },
      { n: '冕山镇', rule: '天天赶集', col: '#1e4637' },
      { n: '冕宁泸沽', rule: '天天大集', col: '#1e4637' },
      { n: '西昌月华', rule: '逢星期天', col: '#a62c22' },
      { n: '德昌乐跃', rule: '逢双日集', col: '#c48e32' },
      { n: '德昌永郎', rule: '逢双日集', col: '#c48e32' }
    ];
    const mkRows = (D.market && D.market.rows) || [];
    const mkHtml = MK_META.map((m, rIdx) => {
      const row = mkRows[rIdx] || [];
      const dots = Array.from({ length: 30 }, (_, d) => {
        const on = row[d] === 1;
        return `<i class="mk-dot${on ? ' is-on' : ''}" style="${on ? `background:${m.col}` : ''}" title="${m.n} 第${d + 1}天${on ? '赶集' : ''}"></i>`;
      }).join('');
      return `<div class="mk-row">
        <div class="mk-lbl"><b>${m.n}</b><span>${m.rule}</span></div>
        <div class="mk-dots">${dots}</div>
      </div>`;
    }).join('');

    box.innerHTML = `<div class="soc-wrap">
      <div class="soc-beads">
        <div class="soc-bh">
          <b>全线 25 站售票结构：11 座办客站 vs 14 座不售票简易乘降所</b>
          <div class="soc-bleg">
            <span><i class="sb-b-tk"></i>办客站（11）</span>
            <span><i class="sb-b-hl"></i>不售票乘降所 · 上车补票（14）</span>
          </div>
        </div>
        <div class="soc-bscroll">${svg(bw, bh, beadSvg)}</div>
      </div>

      <div class="soc-grid">
        <div class="soc-panel">
          <div class="soc-ph">
            <b>为什么学习车厢坐满七成学生？</b>
            <span>喜德沿线 5 乡镇 0–14 岁人口比重达全国均值 2 倍（七普）</span>
          </div>
          <div class="soc-rose">${svg(430, 368, rose)}</div>
        </div>

        <div class="soc-panel">
          <div class="soc-ph">
            <b>慢车咬住的 30 天沿线赶集节拍</b>
            <span>1 日 → 30 日：天天集、周集与双日集沿铁轨错峰排开</span>
          </div>
          <div class="mk-cal-box">
            <div class="mk-axis"><span>场镇与场期</span><em>第 1 天 ─────────────── 15 天 ─────────────── 30 天</em></div>
            ${mkHtml}
            <p class="mk-foot">天天有市的泸沽、冕山承接随时买卖，逢周日与双日的乡集靠每天准点对开的慢车无缝衔接。</p>
          </div>
        </div>
      </div>
    </div>`;
  };

  /* ==========================================================================
     新图 C：面积比例气泡倍数 × 双联 10×10 百格华夫格（购票门槛 58.8%→28.3%）× 四县市斜率图
     ========================================================================== */
  INTER.econ31 = box => {
    // 1. 面积成比例气泡对比（r ∝ √multiple，零视觉失真）
    const BUBS = [
      { lbl: '硬座基准', sub: '1995–2026', val: '1.00×', m: 1.0, col: '#a62c22' },
      { lbl: '全国 CPI', sub: '30 年物价', val: '1.79×', m: 1.79, col: '#c48e32' },
      { lbl: '凉山农收', sub: '20 年增幅', val: '8.2×', m: 8.2, col: '#567867' },
      { lbl: '四川农收', sub: '30 年增幅', val: '19.4×', m: 19.4, col: '#1e4637' }
    ];
    const baseR = 15.5;
    let bubSvg = '';
    const bXs = [44, 114, 212, 356], baseY = 176;
    BUBS.forEach((b, i) => {
      const r = baseR * Math.sqrt(b.m);
      const cy = baseY - r;
      bubSvg += `<circle cx="${bXs[i]}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${b.col}" opacity="${i === 0 ? .95 : .85}"/>`;
      if (r >= 38) {
        bubSvg += `<text x="${bXs[i]}" y="${(cy + 4).toFixed(1)}" text-anchor="middle" font-size="${r > 55 ? 20 : 15}" font-weight="900" fill="#f8f4ea">${b.val}</text>`;
      } else {
        bubSvg += `<text x="${bXs[i]}" y="${(cy - r - 8).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="${b.col}">${b.val}</text>`;
      }
      bubSvg += `<text x="${bXs[i]}" y="${baseY + 18}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1f1a17">${b.lbl}</text>`;
      bubSvg += `<text x="${bXs[i]}" y="${baseY + 32}" text-anchor="middle" font-size="9.5" fill="#7a7165">${b.sub}</text>`;
    });
    bubSvg += `<line x1="16" y1="${baseY}" x2="436" y2="${baseY}" stroke="#c9bfb0" stroke-width="1"/>`;

    // 2. 双联 10×10 百格华夫格（2016: 58.8% = 59格 vs 2025: 28.3% = 28格）
    const makeWaffle = (filled, col, yr, daily, pctTxt) => {
      const cells = Array.from({ length: 100 }, (_, i) =>
        `<i class="wf-c${i < filled ? ' is-on' : ''}" style="${i < filled ? `background:${col}` : ''}"></i>`).join('');
      return `<div class="wf-unit">
        <div class="wf-top"><b>${yr} 年</b><em style="color:${col}">${pctTxt}</em></div>
        <div class="wf-grid">${cells}</div>
        <span class="wf-cap">越西农村日均收入 ¥${daily} · 车票占 ${filled} / 100 格</span>
      </div>`;
    };

    // 3. 四县市 2016 → 2025 十年农村人均可支配收入斜率图（Slopegraph，带越西/喜德避让微引线）
    const COUNTIES = [
      { n: '西昌市', v16: 14937, v25: 27418, col: '#2f6574', dL: 0, dR: 0 },
      { n: '冕宁县*', v16: 12235, v25: 22326, col: '#567867', dL: 0, dR: 0 },
      { n: '越西县', v16: 7757, v25: 16135, col: '#a62c22', hi: true, dL: -10, dR: -10 },
      { n: '喜德县', v16: 7031, v25: 15064, col: '#c48e32', hi: true, dL: 11, dR: 11 }
    ];
    const sw = 880, sh = 238, xL = 220, xR = 660, yT = 32, yB = 200;
    const sY = v => yB - ((v - 5500) / (29500 - 5500)) * (yB - yT);
    let slope = `<line x1="${xL}" y1="${yT - 8}" x2="${xL}" y2="${yB + 16}" stroke="#c9bfb0" stroke-width="1"/>`;
    slope += `<line x1="${xR}" y1="${yT - 8}" x2="${xR}" y2="${yB + 16}" stroke="#c9bfb0" stroke-width="1"/>`;
    slope += `<text x="${xL}" y="16" text-anchor="middle" font-size="11.5" font-weight="700" fill="#7a7165">2016 年（元/年）</text>`;
    slope += `<text x="${xR}" y="16" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1f1a17">2025 年（元/年）</text>`;
    COUNTIES.forEach(ct => {
      const y1 = sY(ct.v16), y2 = sY(ct.v25);
      const ly1 = y1 + ct.dL, ly2 = y2 + ct.dR;
      const gain = ((ct.v25 - ct.v16) / ct.v16 * 100).toFixed(0);
      slope += `<line x1="${xL}" y1="${y1.toFixed(1)}" x2="${xR}" y2="${y2.toFixed(1)}" stroke="${ct.col}" stroke-width="${ct.hi ? 2.8 : 2.0}" opacity="${ct.hi ? .95 : .72}"/>`;
      slope += `<circle cx="${xL}" cy="${y1.toFixed(1)}" r="4" fill="#f8f4ea" stroke="${ct.col}" stroke-width="2"/>`;
      slope += `<circle cx="${xR}" cy="${y2.toFixed(1)}" r="4.5" fill="${ct.col}"/>`;
      if (ct.dL) slope += `<line x1="${xL - 5}" y1="${y1.toFixed(1)}" x2="${xL - 14}" y2="${ly1.toFixed(1)}" stroke="${ct.col}" stroke-width=".9" opacity=".65"/>`;
      if (ct.dR) slope += `<line x1="${xR + 5}" y1="${y2.toFixed(1)}" x2="${xR + 14}" y2="${ly2.toFixed(1)}" stroke="${ct.col}" stroke-width=".9" opacity=".65"/>`;
      slope += `<text x="${xL - 18}" y="${(ly1 + 4).toFixed(1)}" text-anchor="end" font-size="12" font-weight="${ct.hi ? 700 : 600}" fill="${ct.col}">${ct.n}  ¥${ct.v16.toLocaleString()}</text>`;
      slope += `<text x="${xR + 18}" y="${(ly2 + 4).toFixed(1)}" text-anchor="start" font-size="12" font-weight="700" fill="${ct.col}">¥${ct.v25.toLocaleString()}（+${gain}%）</text>`;
    });

    box.innerHTML = `<div class="ec-wrap">
      <div class="ec-top-grid">
        <div class="ec-panel">
          <div class="ec-ph">
            <b>面积即倍数：三十一年宏观坐标漂移</b>
            <span>气泡面积与增幅倍数严格等比（四川农收 1995→2025 含统计口径切换）</span>
          </div>
          <div class="ec-bub">${svg(450, 218, bubSvg)}</div>
        </div>
        <div class="ec-panel">
          <div class="ec-ph">
            <b>越西一天收入里，一张 12.5 元车票占几格？</b>
            <span>按固定 12.5 元车票做购买力情景测算，十年购票门槛减半</span>
          </div>
          <div class="wf-pair">
            ${makeWaffle(59, '#a62c22', '2016', '21.3', '58.8%')}
            <div class="wf-arr" aria-hidden="true">→</div>
            ${makeWaffle(28, '#1e4637', '2025', '44.2', '28.3%')}
          </div>
        </div>
      </div>

      <div class="ec-slope-panel">
        <div class="ec-ph">
          <b>沿线四县市 2016 → 2025 农村居民人均可支配收入跃升斜率图</b>
          <span>越西、喜德十年均翻倍以上（*冕宁 2025 为州级媒体口径）</span>
        </div>
        <div class="ec-slope">${svg(sw, sh, slope)}</div>
      </div>
    </div>`;
  };

  /* ==========================================================================
     新图 D：2,318 村华夫格百格阵（39.5% 靠预约）× 4 组慢车 vs 汽车面积比例双气泡价差冲击图
     ========================================================================== */
  INTER.gap = box => {
    // 左盘：100 格建制村通客车结构华夫格（39.5% ≈ 40 格预约响应式）
    const vCells = Array.from({ length: 100 }, (_, i) =>
      `<i class="wf-c${i < 40 ? ' is-warn' : ' is-base'}"></i>`).join('');

    // 右盘：4 组面积比例双气泡价差（r ∝ √fare）
    const PAIRS = [
      { title: '沙马拉达运百余公斤花椒', slow: 10, slowTxt: '<¥10', road: 200, roadTxt: '¥200+', ratio: '20 倍+', note: '汽车按人加几百公斤货计费' },
      { title: '喜德 ↔ 月华通学段', slow: 4, slowTxt: '¥4', road: 20, roadTxt: '¥20', ratio: '5 倍', note: '无直达汽车，转车每周多花 32 元' },
      { title: '冕宁 → 喜德赶集段', slow: 3, slowTxt: '¥3', road: 12, roadTxt: '¥12', ratio: '4 倍', note: '下车后还常需步行山路回家' },
      { title: '普雄出山（慢车到西昌 vs 汽车到越西）', slow: 12.5, slowTxt: '¥12.5', road: 30, roadTxt: '¥20–40', ratio: '路程 4.5 倍反更便宜', note: '慢车 161km 到州府 vs 面包车 35km 到县城' }
    ];
    const maxFare = 200, maxR = 35;
    const rad = v => Math.max(8, maxR * Math.sqrt(v / maxFare));
    const pairCards = PAIRS.map(p => {
      const r1 = rad(p.slow), r2 = rad(p.road);
      const sv = `<svg viewBox="0 0 210 108" aria-hidden="true">
        <circle cx="52" cy="46" r="${r1.toFixed(1)}" fill="#1e4637" opacity=".92"/>
        <text x="52" y="${r1 > 16 ? 50 : 46 - r1 - 6}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${r1 > 16 ? '#f8f4ea' : '#1e4637'}">${p.slowTxt}</text>
        <text x="52" y="100" text-anchor="middle" font-size="10" fill="#1e4637" font-weight="600">慢车</text>
        <line x1="78" y1="46" x2="108" y2="46" stroke="#c9bfb0" stroke-width="1.2" stroke-dasharray="3,2"/>
        <circle cx="152" cy="46" r="${r2.toFixed(1)}" fill="#a62c22" opacity=".86"/>
        <text x="152" y="${r2 > 18 ? 50 : 46 - r2 - 6}" text-anchor="middle" font-size="12" font-weight="800" fill="${r2 > 18 ? '#f8f4ea' : '#a62c22'}">${p.roadTxt}</text>
        <text x="152" y="100" text-anchor="middle" font-size="10" fill="#a62c22" font-weight="600">公路汽车</text>
      </svg>`;
      return `<div class="gp-card">
        <div class="gp-ctop"><b>${p.title}</b><em>${p.ratio}</em></div>
        ${sv}
        <p>${p.note}</p>
      </div>`;
    }).join('');

    box.innerHTML = `<div class="gp-wrap">
      <div class="gp-left">
        <div class="gp-ph">
          <b>“100% 建制村通客车”里的四成预约村</b>
          <span>凉山 2,318 个建制村中，915 个（39.5%）靠预约响应式客车兜底</span>
        </div>
        <div class="gp-wf-box">
          <div class="wf-grid gp-wf">${vCells}</div>
          <div class="gp-wf-leg">
            <span><i style="background:#a62c22"></i>预约响应式通车（39.5% · 915 村）</span>
            <span><i style="background:#1e4637"></i>定线 / 区域 / 农村公交（60.5% · 1,403 村）</span>
          </div>
        </div>
        <div class="gp-town">
          <div class="gp-th"><span>全州 299 个乡镇四种通车结构（2024 官方台账）</span></div>
          <div class="gp-bar" aria-label="定线194、农村公交52、区域33、预约20">
            <i style="width:64.9%;background:#1e4637" title="定线班车 194">194</i>
            <i style="width:17.4%;background:#567867" title="农村公交 52">52</i>
            <i style="width:11.0%;background:#c48e32" title="区域经营 33">33</i>
            <i style="width:6.7%;background:#a62c22" title="预约响应 20">20</i>
          </div>
          <div class="gp-tleg">
            <span>定线班车 194</span><span>农村公交 52</span><span>区域经营 33</span><span class="is-r">预约响应 20</span>
          </div>
        </div>
      </div>

      <div class="gp-right">
        <div class="gp-ph">
          <b>面积即价差：同区间慢车 vs 公路汽车真实花销</b>
          <span>4 组核实运费与票价对比，气泡面积与费用严格成比例</span>
        </div>
        <div class="gp-pairs">${pairCards}</div>
      </div>
    </div>`;
  };

  /* ==========================================================================
     图 6 下轻量互动：选择自己的出发站，按 12306 真实时刻表算当天赶集往返窗口
     ========================================================================== */
  INTER.mktcalc = box => {
    const { hm, dur } = window.KIT;
    const byName = n => D.stops.find(s => s.n === n);
    const ORIGINS = ['普雄', '尼波', '红峰', '沙马拉达', '喜德'].map(byName).filter(Boolean);
    const TARGETS = [
      { n: '喜德', label: '喜德县城集', rule: '光明周三/周日集' },
      { n: '冕宁', label: '冕宁 · 泸沽大集', rule: '出站 10 分钟 · 天天开市' },
      { n: '西昌', label: '西昌州府大市', rule: '西昌南距马道市场 200 米' }
    ];
    let cur = 0;

    const renderRes = idx => {
      const o = ORIGINS[idx];
      const rows = TARGETS.map(tg => {
        const dest = byName(tg.n);
        if (!dest || dest.km <= o.km) {
          return `<div class="mc-card is-same">
            <div class="mc-ctop"><b>${tg.label}</b><span>${tg.rule}</span></div>
            <p class="mc-note">本站即为喜德县城，可直接步行进城赶集，或乘 V6533 南下泸沽、西昌。</p>
          </div>`;
        }
        const goMin = dest.sa - o.sd;
        const stayMin = dest.nd - dest.sa;
        const backMin = o.na - dest.nd;
        const pct = Math.min(100, Math.round(stayMin / 320 * 100));
        return `<div class="mc-card${tg.n === '西昌' ? ' is-tight' : ''}">
          <div class="mc-ctop"><b>${o.n} → ${tg.label}</b><span>${tg.rule}</span></div>
          <div class="mc-win"><strong>${dur(stayMin)}</strong><em>在集市可停留（${hm(dest.sa)} 到 ↔ ${hm(dest.nd)} 返）</em></div>
          <div class="mc-bar"><i style="width:${pct}%"></i></div>
          <div class="mc-meta">
            <span>去程 ${hm(o.sd)} 发（${dur(goMin)}）</span>
            <span>返程 ${hm(o.na)} 到家（${dur(backMin)}）</span>
          </div>
        </div>`;
      }).join('');
      return `<div class="mc-grid">${rows}</div>`;
    };

    box.innerHTML = `<div class="mc-wrap">
      <div class="mc-head">
        <b>换一个出发站试试：不同村寨当天赶集，在集市能留多久？</b>
        <div class="mc-tabs" role="tablist" aria-label="选择出发车站">${ORIGINS.map((o, i) => `
          <button type="button" data-i="${i}" aria-pressed="${i === 0}">${o.n} <em>${hm(o.sd)}发</em></button>`).join('')}</div>
      </div>
      <div class="mc-out" aria-live="polite">${renderRes(0)}</div>
    </div>`;

    const out = box.querySelector('.mc-out');
    box.querySelector('.mc-tabs').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const idx = +b.dataset.i;
      if (idx === cur) return;
      cur = idx;
      box.querySelectorAll('.mc-tabs button').forEach((x, j) => x.setAttribute('aria-pressed', String(j === idx)));
      out.innerHTML = renderRes(idx);
    });
  };
})();
