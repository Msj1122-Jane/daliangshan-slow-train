/* 报刊出版级无框信息图：直接印在苦荞宣纸上，零顶彩条白卡壳、零冗余切换按钮 */
(function () {
  'use strict';
  const { D, C, T, svg } = window.KIT;
  const INTER = window.INTER = window.INTER || {};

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
    const bw = 980, bh = 84, bx0 = 32, bx1 = 948, by = 38;
    let beadSvg = `<line x1="${bx0}" y1="${by}" x2="${bx1}" y2="${by}" stroke="#1e4637" stroke-width="2"/>`;
    D.stops.forEach((st, i) => {
      const x = bx0 + (bx1 - bx0) * (i / (D.stops.length - 1));
      const isHalt = HALTS.has(st.n);
      beadSvg += isHalt
        ? `<circle cx="${x.toFixed(1)}" cy="${by}" r="5.2" fill="#f7f2e7" stroke="#a62c22" stroke-width="2"/>`
        : `<circle cx="${x.toFixed(1)}" cy="${by}" r="5.6" fill="#1e4637" stroke="#f7f2e7" stroke-width="1.5"/>`;
      if (SHOW_LBL.has(st.n)) {
        const up = i % 2 === 0;
        const y = up ? by - 14 : by + 22;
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
            <b>喜德沿线 5 乡镇 0–14 岁人口比重（0% 基线线性对比）</b>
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
      { n: '西昌市', v16: 14937, v25: 27418, col: '#595249', dL: 0, dR: 0 },
      { n: '冕宁县*', v16: 12235, v25: 22326, col: '#567867', dL: 0, dR: 0 },
      { n: '越西县', v16: 7757, v25: 16135, col: '#a62c22', hi: true, dL: -10, dR: -10 },
      { n: '喜德县', v16: 7031, v25: 15064, col: '#8a6434', hi: true, dL: 11, dR: 11 }
    ];
    const sw = 880, sh = 236, xL = 220, xR = 660, yT = 32, yB = 198;
    const sY = v => yB - ((v - 5500) / (29500 - 5500)) * (yB - yT);
    let slope = `<line x1="${xL}" y1="${yT - 8}" x2="${xL}" y2="${yB + 16}" stroke="#c9bfb0" stroke-width="1"/>`;
    slope += `<line x1="${xR}" y1="${yT - 8}" x2="${xR}" y2="${yB + 16}" stroke="#c9bfb0" stroke-width="1"/>`;
    slope += `<text x="${xL}" y="16" text-anchor="middle" font-size="12.5" font-weight="700" fill="#574f45">2016 年（元/年）</text>`;
    slope += `<text x="${xR}" y="16" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1f1a17">2025 年（元/年）</text>`;
    COUNTIES.forEach(ct => {
      const y1 = sY(ct.v16), y2 = sY(ct.v25);
      const ly1 = y1 + ct.dL, ly2 = y2 + ct.dR;
      const gain = ((ct.v25 - ct.v16) / ct.v16 * 100).toFixed(0);
      slope += `<line x1="${xL}" y1="${y1.toFixed(1)}" x2="${xR}" y2="${y2.toFixed(1)}" stroke="${ct.col}" stroke-width="${ct.hi ? 2.6 : 1.8}" opacity="${ct.hi ? .95 : .78}"/>`;
      slope += `<circle cx="${xL}" cy="${y1.toFixed(1)}" r="4" fill="#f7f2e7" stroke="${ct.col}" stroke-width="2"/>`;
      slope += `<circle cx="${xR}" cy="${y2.toFixed(1)}" r="4.4" fill="${ct.col}"/>`;
      if (ct.dL) slope += `<line x1="${xL - 5}" y1="${y1.toFixed(1)}" x2="${xL - 14}" y2="${ly1.toFixed(1)}" stroke="${ct.col}" stroke-width=".9" opacity=".7"/>`;
      if (ct.dR) slope += `<line x1="${xR + 5}" y1="${y2.toFixed(1)}" x2="${xR + 14}" y2="${ly2.toFixed(1)}" stroke="${ct.col}" stroke-width=".9" opacity=".7"/>`;
      slope += `<text x="${xL - 18}" y="${(ly1 + 4).toFixed(1)}" text-anchor="end" font-size="13" font-weight="${ct.hi ? 700 : 600}" fill="${ct.col}">${ct.n}  ${ct.v16.toLocaleString()} 元</text>`;
      slope += `<text x="${xR + 18}" y="${(ly2 + 4).toFixed(1)}" text-anchor="start" font-size="13" font-weight="700" fill="${ct.col}">${ct.v25.toLocaleString()} 元（+${gain}%）</text>`;
    });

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
          <b>沿线四县市 2016 至 2025 年农村居民人均可支配收入</b>
          <span>越西与喜德九年间均翻倍以上（*冕宁 2025 年为州级媒体披露数）</span>
        </div>
        <div class="ec-slope">${svg(sw, sh, slope)}</div>
      </div>
    </div>`;
  };

  /* ==========================================================================
     第四程：凉山全州 2,318 村客运结构 × 4 组公开报道与查价费用案例（去白卡片壳）
     ========================================================================== */
  INTER.gap = box => {
    const vCells = Array.from({ length: 100 }, (_, i) =>
      `<i class="wf-c${i < 40 ? ' is-warn' : ' is-base'}"></i>`).join('');

    const PAIRS = [
      { title: '沙马拉达运花椒（2020 报道）', slow: 10, slowTxt: '<10元', road: 200, roadTxt: '200元+', ratio: '约 20 倍量级', note: '一家人四五个背篼两三百斤：火车票与汽车人货费对比' },
      { title: '喜德往返月华（2020 报道）', slow: 4, slowTxt: '4元', road: 20, roadTxt: '20元', ratio: '5 倍', note: '人民网旧年报道，无直达汽车须转车' },
      { title: '冕宁往返喜德（公开报道）', slow: 3, slowTxt: '3元', road: 12, roadTxt: '12元', ratio: '4 倍', note: '慢车硬座与公路汽车单程参照' },
      { title: '普雄出发（不同目的地参照）', slow: 12.5, slowTxt: '12.5元', road: 30, roadTxt: '20–40元', ratio: '不同终点', note: '慢车 161 公里到西昌，面包车 35 公里到越西' }
    ];
    const maxFare = 200, maxR = 34;
    const rad = v => Math.max(8, maxR * Math.sqrt(v / maxFare));
    const pairCards = PAIRS.map((p, idx) => {
      const r1 = rad(p.slow), r2 = rad(p.road);
      const isRange = idx === 3;
      const sv = `<svg viewBox="0 0 210 106" aria-hidden="true">
        <circle cx="52" cy="44" r="${r1.toFixed(1)}" fill="#1e4637" opacity=".92"/>
        <text x="52" y="${r1 > 16 ? 48 : 44 - r1 - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="${r1 > 16 ? '#f7f2e7' : '#1e4637'}">${p.slowTxt}</text>
        <text x="52" y="98" text-anchor="middle" font-size="11.5" font-weight="600" fill="#1e4637">慢车</text>
        <line x1="78" y1="44" x2="108" y2="44" stroke="#aba08e" stroke-width="1.1" stroke-dasharray="3,2"/>
        <circle cx="152" cy="44" r="${r2.toFixed(1)}" fill="#a62c22" opacity="${isRange ? .72 : .86}" ${isRange ? 'stroke="#a62c22" stroke-width="1.4" stroke-dasharray="3,2"' : ''}/>
        <text x="152" y="${r2 > 18 ? 48 : 44 - r2 - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="${r2 > 18 ? '#f7f2e7' : '#a62c22'}">${p.roadTxt}</text>
        <text x="152" y="98" text-anchor="middle" font-size="11.5" font-weight="600" fill="#a62c22">${isRange ? '面包车区间' : '公路汽车'}</text>
      </svg>`;
      return `<div class="gp-item">
        <div class="gp-ctop"><b>${p.title}</b><em>${p.ratio}</em></div>
        ${sv}
        <p>${p.note}</p>
      </div>`;
    }).join('');

    box.innerHTML = `<div class="gp-wrap ed-flat">
      <div class="gp-left">
        <div class="gp-ph">
          <b>2024 年全州 2,318 个建制村，915 个靠预约客车</b>
          <span>占比 39.5%（凉山 2024 年州级口径，不直接代表单站周边比例）</span>
        </div>
        <div class="gp-wf-box">
          <div class="wf-grid gp-wf">${vCells}</div>
          <div class="gp-wf-leg">
            <span><i style="background:#a62c22"></i>预约响应式 915 村（39.5%）</span>
            <span><i style="background:#1e4637"></i>定线、区域及公交 1,403 村</span>
          </div>
        </div>
        <div class="gp-town">
          <div class="gp-th"><span>全州 299 个乡镇通车模式（2024 台账）</span></div>
          <div class="gp-bar" aria-label="定线194、农村公交52、区域33、预约20">
            <i style="width:64.9%;background:#1e4637">194</i>
            <i style="width:17.4%;background:#567867">52</i>
            <i style="width:11.0%;background:#8a6434">33</i>
            <i style="width:6.7%;background:#a62c22">20</i>
          </div>
          <div class="gp-tleg">
            <span>定线 194</span><span>公交 52</span><span>区域 33</span><span class="is-r">预约 20</span>
          </div>
        </div>
      </div>

      <div class="gp-right">
        <div class="gp-ph">
          <b>四组慢车与汽车费用案例</b>
          <span>气泡面积与金额成比例，虚线表示区间估算</span>
        </div>
        <div class="gp-pairs">${pairCards}</div>
      </div>
    </div>`;
  };

  /* ==========================================================================
     图 6 下轻量查询：极简下划线选站 ＋ 无框水平时间条（含西昌南 99 分钟）
     ========================================================================== */
  INTER.mktcalc = box => {
    const { hm, dur } = window.KIT;
    const byName = n => D.stops.find(s => s.n === n);
    const ORIGINS = ['普雄', '尼波', '红峰', '沙马拉达', '喜德'].map(byName).filter(Boolean);
    const TARGETS = [
      { n: '喜德', label: '喜德站', sub: '县城集市' },
      { n: '冕宁', label: '冕宁站（泸沽）', sub: '步行约 10 分钟达大集' },
      { n: '西昌', label: '西昌站', sub: '州府市区' },
      { n: '西昌南', label: '西昌南站', sub: '近马道市场' }
    ];
    let cur = 0;

    const renderRes = idx => {
      const o = ORIGINS[idx];
      const totalSpan = o.na - o.sd;
      const summary = `<p class="mc-span-line">从 <b>${o.n}站</b> 乘这一对慢车当天往返：<strong>${hm(o.sd)} 出发，${hm(o.na)} 回到${o.n}站</strong>（全天在外 ${dur(totalSpan)}）。</p>`;
      const rows = TARGETS.map(tg => {
        const dest = byName(tg.n);
        if (!dest || dest.km <= o.km) {
          return `<div class="mc-line is-same">
            <div class="mc-l-name"><b>${tg.label}</b><span>${tg.sub}</span></div>
            <div class="mc-l-same">本站即喜德县城，可直接步行进城，或乘车南下泸沽、西昌。</div>
          </div>`;
        }
        const goMin = dest.sa - o.sd;
        const stayMin = dest.nd - dest.sa;
        const pct = Math.min(100, Math.round(stayMin / 320 * 100));
        return `<div class="mc-line${stayMin <= 135 ? ' is-tight' : ''}">
          <div class="mc-l-name"><b>${tg.label}</b><span>${tg.sub}</span></div>
          <div class="mc-l-bar-col">
            <div class="mc-l-track"><i style="width:${pct}%"></i></div>
            <small>去程 ${hm(o.sd)} 发（坐 ${dur(goMin)}）→ ${hm(dest.sa)} 到，${hm(dest.nd)} 返程 → ${hm(o.na)} 回${o.n}站</small>
          </div>
          <div class="mc-l-val"><strong>${dur(stayMin)}</strong><span>两车相隔</span></div>
        </div>`;
      }).join('');
      return `${summary}<div class="mc-lines">${rows}</div>`;
    };

    box.innerHTML = `<div class="mc-wrap ed-flat">
      <div class="mc-head">
        <b>换一个出发站，看当天几点出发、几点回站</b>
        <div class="mc-tabs" role="tablist" aria-label="选择出发车站">${ORIGINS.map((o, i) => `
          <button type="button" data-i="${i}" aria-pressed="${i === 0}">${o.n}</button>`).join('')}</div>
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

  /* ==========================================================================
     第四程王牌信息图：冕宁同站时刻对照（取消 Tab 按钮！直接上下摊开，纯精细 SVG 时刻轴）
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
        const padR = isN ? 44 : 76;
        const top = 26;
        const rowH = isN ? 96 : 50;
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

          if (r.c1) {
            const cx1 = xOf(r.c1);
            s += `<rect x="${rx1.toFixed(1)}" y="${yBase.toFixed(1)}" width="${Math.max(4, cx1 - rx1).toFixed(1)}" height="${barH}" rx="2" fill="rgba(166,44,34,.14)" stroke="#a62c22" stroke-width="1" stroke-dasharray="2,2"/>`;
            if (!isN) {
              s += `<text x="${((rx1 + cx1) / 2).toFixed(1)}" y="${(ym + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#a62c22">+15分</text>`;
            }
            s += `<text x="${(cx1 + 4).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-size="${isN ? 10.5 : 11.5}" font-weight="700" fill="#a62c22">${isN ? '12:46' : '12:46 到西昌站'}</text>`;
          } else {
            s += `<text x="${(rx1 + 6).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-size="${isN ? 11 : 12}" font-weight="700" fill="${r.col}">${hm(r.r1)} ${r.dest}</text>`;
          }
        });

        if (opts.gap) {
          const gx0 = xOf(opts.gap[0]), gx1 = xOf(opts.gap[1]), gy = isN ? (top + rowH - 8) : (top + rowH + 2);
          s += `<line x1="${gx0.toFixed(1)}" y1="${gy}" x2="${gx1.toFixed(1)}" y2="${gy}" stroke="#a62c22" stroke-width="1.3"/>`;
          s += `<line x1="${gx0.toFixed(1)}" y1="${gy - 4}" x2="${gx0.toFixed(1)}" y2="${gy + 4}" stroke="#a62c22" stroke-width="1.3"/>`;
          s += `<line x1="${gx1.toFixed(1)}" y1="${gy - 4}" x2="${gx1.toFixed(1)}" y2="${gy + 4}" stroke="#a62c22" stroke-width="1.3"/>`;
          s += `<text x="${((gx0 + gx1) / 2).toFixed(1)}" y="${gy - 6}" text-anchor="middle" font-size="${isN ? 11 : 12}" font-weight="800" fill="#a62c22">抵站晚 81 分钟</text>`;
        }

        return svg(W, H, s);
      };

      const amSvg = drawTimeline({
        t0: 600, t1: 772,
        ticks: isN ? [600, 660, 720, 765] : [600, 630, 660, 690, 720, 750],
        gap: [670, 751],
        rows: [
          { name: 'V6533 慢车', fare: '4 元', sub: '10:25 开', col: '#1e4637', w0: 600, w1: 625, r1: 670, dest: '西昌站' },
          { name: 'D235 动车', fare: '12 元', sub: '12:07 开', col: '#a62c22', w0: 600, w1: 727, r1: 751, c1: 766, dest: '西昌西' }
        ]
      });

      const noonSvg = drawTimeline({
        t0: 718, t1: 772,
        ticks: [720, 735, 750, 765],
        rows: [
          { name: 'V6533 慢车', fare: '4 元', sub: '全天仅 1 趟', miss: true, missTxt: '上午 10:25 已发车，中午无南下慢车' },
          { name: 'D235 动车', fare: '12 元', sub: '12:07 开', col: '#a62c22', w0: 720, w1: 727, r1: 751, c1: 766, dest: '西昌西' }
        ]
      });

      box.innerHTML = `<div class="mn-editorial">
        <div class="mn-case">
          <div class="mn-case-h">
            <span>上午 10:00 到冕宁站 · 中午前无动车</span>
            <b>首班动车 12:07 才开：动车少坐 21 分钟，抵达各自车站却晚 81 分钟</b>
          </div>
          <div class="mn-svg">${amSvg}</div>
        </div>

        <div class="mn-case is-counter">
          <div class="mn-case-h">
            <span>中午 12:00 到冕宁站（反例）</span>
            <b>上午唯一一趟慢车已开走，12:07 起全天 7 趟动车 24 分钟直达西昌西</b>
          </div>
          <div class="mn-svg">${noonSvg}</div>
        </div>

        <div class="mn-ed-leg">
          <span><i class="mel-wait"></i>站内候车</span>
          <span><i class="mel-slow"></i>V6533 车程（到西昌站）</span>
          <span><i class="mel-emu"></i>D235 车程（到西昌西站）</span>
          <span><i class="mel-conn"></i>虚框为西昌西→西昌站 15 分钟驾车估算</span>
        </div>
      </div>`;
    };

    new ResizeObserver(render).observe(box);
    render();
  };
})();
