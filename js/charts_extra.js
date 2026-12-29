/* 出版级不重复专业图表：ASDI 时空背景（校准刻度） · 社会底账三联 · 购票相对负担华夫格+斜率图 · 全州客运+运费案例 · 赶集窗按站查询 · 冕宁同站时刻对照 */
(function () {
  'use strict';
  const { D, C, T, svg } = window.KIT;
  const INTER = window.INTER = window.INTER || {};

  /* ==========================================================================
     新图 A：2007–2024 全国快车时空压缩背景（纯城市间网络 ASDI 收缩，校准圆弧方向与刻度，不与单车 56 年均速伪对比）
     ========================================================================== */
  INTER.asdi = box => {
    const RINGS = [
      { name: '全国 367 城均值', sub: 'ASDI 指数 0.243 → 0.147', pct: -39.5, keep: 0.605, col: '#8a6434', r: 146 },
      { name: '京津冀城市群', sub: 'ASDI 指数 0.017 → 0.008', pct: -52.9, keep: 0.471, col: '#567867', r: 118 },
      { name: '珠三角城市群', sub: 'ASDI 指数 0.011 → 0.004', pct: -63.6, keep: 0.364, col: '#2f6574', r: 90 },
      { name: '长三角城市群', sub: 'ASDI 指数 0.037 → 0.008', pct: -78.4, keep: 0.216, col: '#1e4637', r: 62 }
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
    // 刻度严格与“2024 保留比例”同向：0°=0%，90°=留33%(缩67%)，180°=留67%(缩33%)，270°=2007基准(100%)
    [0, 90, 180, 270].forEach((deg, idx) => {
      const [x0, y0] = polar(44, startDeg + deg);
      const [x1, y1] = polar(158, startDeg + deg);
      s += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#c9bfb0" stroke-width=".8" stroke-dasharray="2,3"/>`;
      const [tx, ty] = polar(171, startDeg + deg);
      const lbls = ['0% 起点', '留 33%（缩67%）', '留 67%（缩33%）', '2007 满格'];
      const anc = idx === 0 ? 'middle' : idx === 1 ? 'start' : idx === 2 ? 'middle' : 'end';
      s += `<text x="${tx.toFixed(1)}" y="${(ty + 3).toFixed(1)}" text-anchor="${anc}" font-size="9.2" font-weight="600" fill="#7a7165">${lbls[idx]}</text>`;
    });

    RINGS.forEach(rg => {
      s += `<path d="${arcPath(rg.r, maxSpan)}" fill="none" stroke="rgba(168,156,136,.22)" stroke-width="12" stroke-linecap="round"/>`;
      const span = maxSpan * rg.keep;
      s += `<path d="${arcPath(rg.r, span)}" fill="none" stroke="${rg.col}" stroke-width="12" stroke-linecap="round"/>`;
      const [ex, ey] = polar(rg.r, startDeg + span);
      s += `<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="4.5" fill="#f8f4ea" stroke="${rg.col}" stroke-width="2.2"/>`;
    });

    s += `<circle cx="${cx}" cy="${cy}" r="38" fill="#f8f4ea" stroke="#d0c6b5" stroke-width="1"/>`;
    s += `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1f1a17">2007→2024</text>`;
    s += `<text x="${cx}" y="${cy + 13}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#7a7165">剩余距离占比</text>`;

    const cardsHtml = RINGS.map(rg => `
      <div class="asdi-row">
        <i class="asdi-sw" style="background:${rg.col}"></i>
        <div class="asdi-info">
          <b>${rg.name}</b>
          <span>${rg.sub} · 剩 ${(rg.keep * 100).toFixed(1)}%</span>
        </div>
        <div class="asdi-pct" style="color:${rg.col}">${rg.pct.toFixed(1)}%</div>
      </div>`).join('');

    box.innerHTML = `<div class="asdi-wrap">
      <div class="asdi-dial">${svg(400, 390, s)}</div>
      <div class="asdi-list">
        <div class="asdi-lead">
          <em>圆弧代表 2024 年相对 2007 年剩余的时空距离比例（弧越短、压缩越剧烈）</em>
          <p>2007–2024 年间，长三角城市群铁路时空距离压缩 78.4%，全国 367 城均值压缩 39.5%。这是中国城际铁路高速化的宏观背景（不与单趟普速慢车均速混作同一统计口径）。</p>
        </div>
        ${cardsHtml}
      </div>
    </div>`;
  };

  /* ==========================================================================
     新图 B：25 站乘降结构珠串 × 喜德 5 乡镇童龄南丁格尔玫瑰图 × 6 场镇 2026.11 推算集期点阵
     ========================================================================== */
  INTER.society = box => {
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

    const PETALS = [
      { n: '尼波镇', v: 36.72, col: '#a62c22', hi: true },
      { n: '沙马拉达乡', v: 36.64, col: '#be4636', hi: true },
      { n: '乐武乡', v: 32.31, col: '#cf7444' },
      { n: '光明镇·喜德', v: 32.20, col: '#c48e32' },
      { n: '冕山镇', v: 31.93, col: '#698a74' },
      { n: '全国七普均值', v: 17.95, col: '#959187', ref: true }
    ];
    const rcx = 215, rcy = 188, maxR = 128, maxV = 40;
    const radOf = v => 22 + (v / maxV) * (maxR - 22);
    let rose = '';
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

    const MK_META = [
      { n: '喜德光明*', rule: '周三·周日', col: '#a62c22' },
      { n: '冕山镇', rule: '天天有市', col: '#1e4637' },
      { n: '冕宁泸沽', rule: '天天大集', col: '#1e4637' },
      { n: '西昌月华', rule: '逢星期天', col: '#a62c22' },
      { n: '德昌乐跃*', rule: '逢双日集', col: '#c48e32' },
      { n: '德昌永郎*', rule: '逢双日集', col: '#c48e32' }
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

    box.innerHTML = `<div class="soc-wrap">
      <div class="soc-beads">
        <div class="soc-bh">
          <b>如何上车 · 全线 25 站历史乘降结构（11 办客站 vs 14 简易乘降所）</b>
          <div class="soc-bleg">
            <span><i class="sb-b-tk"></i>办客站（11）</span>
            <span><i class="sb-b-hl"></i>简易乘降所 / 历史口径无售票厅（14，逐站现行售票以当期为准）</span>
          </div>
        </div>
        <div class="soc-bscroll">${svg(bw, bh, beadSvg)}</div>
      </div>

      <div class="soc-grid">
        <div class="soc-panel">
          <div class="soc-ph">
            <b>谁在沿线 · 喜德 5 乡镇 0–14 岁人口背景（七普）</b>
            <span>占比 31.9%–36.7%，为全国均值（17.95%）的 1.78–2.05 倍（其中 2 镇超两倍；人口结构不等同学生乘车率）</span>
          </div>
          <div class="soc-rose">${svg(430, 368, rose)}</div>
        </div>

        <div class="soc-panel">
          <div class="soc-ph">
            <b>哪天出门 · 沿线 6 场镇 2026 年 11 月推算集期</b>
            <span>按公开赶集规律排布 1 日 → 30 日；标 * 场镇存在旧口径或农历/公历待核说明</span>
          </div>
          <div class="mk-cal-box">
            <div class="mk-axis"><span>场镇与规律</span><em>11 月 1 日 ────────────── 15 日 ────────────── 30 日</em></div>
            ${mkHtml}
            <p class="mk-foot">注：光明镇沿用原拉克乡旧口径，乐跃/永郎双日集存在公农历差异待核；本图呈现沿线错峰集期背景，不代表所有场镇均与列车时刻完全严丝合缝。</p>
          </div>
        </div>
      </div>
    </div>`;
  };

  /* ==========================================================================
     新图 C：越西日均收入购票占比双百格华夫格（58.8%→28.3%）＋ 沿线四县市十年农村收入斜率图（去掉跨口径宏观气泡）
     ========================================================================== */
  INTER.econ31 = box => {
    const makeWaffle = (filled, col, yr, daily, pctTxt) => {
      const cells = Array.from({ length: 100 }, (_, i) =>
        `<i class="wf-c${i < filled ? ' is-on' : ''}" style="${i < filled ? `background:${col}` : ''}"></i>`).join('');
      return `<div class="wf-unit">
        <div class="wf-top"><b>${yr} 年</b><em style="color:${col}">${pctTxt}</em></div>
        <div class="wf-grid">${cells}</div>
        <span class="wf-cap">越西农村日均（年收入÷365）¥${daily} · 占 ${filled} / 100 格</span>
      </div>`;
    };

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
      <div class="ec-panel ec-wf-hero">
        <div class="ec-ph">
          <b>越西一天收入里，一张 12.5 元单程票占几格？（固定票价情景）</b>
          <span>按越西农村居民年人均可支配收入 ÷ 365 折算，2016 至 2025（十个年度、相隔九年）相对负担由 58.8% 降至 28.3%（不含返程、接驳与带货成本）</span>
        </div>
        <div class="wf-pair wf-pair-wide">
          ${makeWaffle(59, '#a62c22', '2016', '21.3', '58.8%')}
          <div class="wf-arr" aria-hidden="true">→</div>
          ${makeWaffle(28, '#1e4637', '2025', '44.2', '28.3%')}
        </div>
        <p class="ec-cpi-note">同期宏观物价参考：1995–2025 年（30 年）全国 CPI 逐年连乘累计上涨约 79%（1.79 倍）；计电〔1995〕126 号普速硬座基准运价至今未调。</p>
      </div>

      <div class="ec-slope-panel">
        <div class="ec-ph">
          <b>沿线四县市 2016 → 2025 农村居民人均可支配收入斜率图</b>
          <span>越西、喜德九年间均实现翻倍以上增长（*冕宁 2025 为州级媒体口径）</span>
        </div>
        <div class="ec-slope">${svg(sw, sh, slope)}</div>
      </div>
    </div>`;
  };

  /* ==========================================================================
     新图 D：全州 2,318 村预约客运华夫格（州级口径）× 4 组公开报道与查价运费案例双气泡（摘掉“同区间实测”）
     ========================================================================== */
  INTER.gap = box => {
    const vCells = Array.from({ length: 100 }, (_, i) =>
      `<i class="wf-c${i < 40 ? ' is-warn' : ' is-base'}"></i>`).join('');

    const PAIRS = [
      { title: '沙马拉达运花椒（2020 报道案例）', slow: 10, slowTxt: '<¥10', road: 200, roadTxt: '¥200+', ratio: '约 20 倍量级', note: '一家人四五个背篼两三百斤：火车票 vs 汽车人货费' },
      { title: '喜德 ↔ 月华（2020 人民网案例）', slow: 4, slowTxt: '¥4', road: 20, roadTxt: '¥20', ratio: '5 倍（旧案）', note: '2020 年报道无直达汽车须转车，不代表 2026 全校均值' },
      { title: '冕宁 ↔ 喜德（公开报道案例）', slow: 3, slowTxt: '¥3', road: 12, roadTxt: '¥12', ratio: '4 倍', note: '慢车硬座对比汽车单程（原始年月与票种以报道为准）' },
      { title: '普雄出发 · 不同目的地开销参照', slow: 12.5, slowTxt: '¥12.5', road: 30, roadTxt: '¥20–40', ratio: '终点不同对照', note: '慢车 161km 至西昌 vs 面包车 35km 至越西（非同区间）' }
    ];
    const maxFare = 200, maxR = 35;
    const rad = v => Math.max(8, maxR * Math.sqrt(v / maxFare));
    const pairCards = PAIRS.map((p, idx) => {
      const r1 = rad(p.slow), r2 = rad(p.road);
      const isRange = idx === 3;
      const sv = `<svg viewBox="0 0 210 108" aria-hidden="true">
        <circle cx="52" cy="46" r="${r1.toFixed(1)}" fill="#1e4637" opacity=".92"/>
        <text x="52" y="${r1 > 16 ? 50 : 46 - r1 - 6}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${r1 > 16 ? '#f8f4ea' : '#1e4637'}">${p.slowTxt}</text>
        <text x="52" y="100" text-anchor="middle" font-size="10" fill="#1e4637" font-weight="600">慢车</text>
        <line x1="78" y1="46" x2="108" y2="46" stroke="#c9bfb0" stroke-width="1.2" stroke-dasharray="3,2"/>
        <circle cx="152" cy="46" r="${r2.toFixed(1)}" fill="#a62c22" opacity="${isRange ? .72 : .86}" ${isRange ? 'stroke="#a62c22" stroke-width="1.5" stroke-dasharray="3,2"' : ''}/>
        <text x="152" y="${r2 > 18 ? 50 : 46 - r2 - 6}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${r2 > 18 ? '#f8f4ea' : '#a62c22'}">${p.roadTxt}</text>
        <text x="152" y="100" text-anchor="middle" font-size="10" fill="#a62c22" font-weight="600">${isRange ? '面包车区间' : '公路汽车'}</text>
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
          <b>凉山全州“100% 通客车”里的四成预约村</b>
          <span>凉山全州 2,318 个建制村中 915 个（39.5%）采用预约响应式服务（州级口径，不外推为沿线某站四成村无车）</span>
        </div>
        <div class="gp-wf-box">
          <div class="wf-grid gp-wf">${vCells}</div>
          <div class="gp-wf-leg">
            <span><i style="background:#a62c22"></i>预约响应式通车（39.5% · 915 村）</span>
            <span><i style="background:#1e4637"></i>定线 / 区域 / 农村公交（60.5% · 1,403 村）</span>
          </div>
        </div>
        <div class="gp-town">
          <div class="gp-th"><span>凉山全州 299 个乡镇四种通车模式（2024 州交通局台账）</span></div>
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
          <b>4 组公开报道与查价费用案例（面积与费用成比例）</b>
          <span>分别标明年份、人货口径与起终点，虚线气泡代表区间估算范围</span>
        </div>
        <div class="gp-pairs">${pairCards}</div>
      </div>
    </div>`;
  };

  /* ==========================================================================
     图 6 下轻量互动：选择出发站，看全天“出发→回站”跨度与 4 座市场站（含西昌南 99 分）的两车理论最大间隔
     ========================================================================== */
  INTER.mktcalc = box => {
    const { hm, dur } = window.KIT;
    const byName = n => D.stops.find(s => s.n === n);
    const ORIGINS = ['普雄', '尼波', '红峰', '沙马拉达', '喜德'].map(byName).filter(Boolean);
    const TARGETS = [
      { n: '喜德', label: '喜德站 · 县城集', rule: '光明周三/日（旧口径待核）' },
      { n: '冕宁', label: '冕宁站 · 泸沽大集', rule: '步行约 10 分钟达贸易中心' },
      { n: '西昌', label: '西昌站 · 州府市区', rule: '主城区集市与办事点' },
      { n: '西昌南', label: '西昌南 · 马道市场', rule: '旧报道距站约 200 米' }
    ];
    let cur = 0;

    const renderRes = idx => {
      const o = ORIGINS[idx];
      const totalSpan = o.na - o.sd;
      const summary = `<div class="mc-span-bar">
        <span>从 <b>${o.n}站</b> 乘这一对慢车当天往返：</span>
        <strong>${hm(o.sd)} 发车 → ${hm(o.na)} 回到${o.n}站</strong>
        <em>全天在外跨度 ${dur(totalSpan)}（下方各站两车间隔固定，须扣除出站、往返市场与提前候车时间）</em>
      </div>`;
      const rows = TARGETS.map(tg => {
        const dest = byName(tg.n);
        if (!dest || dest.km <= o.km) {
          return `<div class="mc-card is-same">
            <div class="mc-ctop"><b>${tg.label}</b><span>${tg.rule}</span></div>
            <p class="mc-note">本站即为喜德县城，可步行进城赶集，或乘 V6533 南下冕宁泸沽、西昌与西昌南。</p>
          </div>`;
        }
        const goMin = dest.sa - o.sd;
        const stayMin = dest.nd - dest.sa;
        const backMin = o.na - dest.nd;
        const pct = Math.min(100, Math.round(stayMin / 320 * 100));
        return `<div class="mc-card${stayMin <= 135 ? ' is-tight' : ''}">
          <div class="mc-ctop"><b>${o.n} → ${tg.label}</b><span>${tg.rule}</span></div>
          <div class="mc-win"><strong>${dur(stayMin)}</strong><em>两车之间最多相隔（${hm(dest.sa)} 到 ↔ ${hm(dest.nd)} 返）</em></div>
          <div class="mc-bar"><i style="width:${pct}%"></i></div>
          <div class="mc-meta">
            <span>去程 ${hm(o.sd)} 发（车程 ${dur(goMin)}）</span>
            <span>返程 ${hm(o.na)} 回到出发站（${dur(backMin)}）</span>
          </div>
        </div>`;
      }).join('');
      return `${summary}<div class="mc-grid mc-grid-4">${rows}</div>`;
    };

    box.innerHTML = `<div class="mc-wrap">
      <div class="mc-head">
        <b>换一个出发站看看：当天几点出门、几点回到出发站？</b>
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

  /* ==========================================================================
     第四程核心新发现：冕宁新老同站时刻对照（2026-12-23 样本日：上午 10:00 vs 中午 12:00 到站）
     ========================================================================== */
  INTER.mianning = box => {
    const SCENES = [
      {
        id: 'am',
        tab: '情景一 · 上午 10:00 到冕宁站',
        verdict: '车上少坐 21 分钟，抵达各自车站却晚 81 分钟',
        verdictSub: '按 2026 年 12 月 23 日 12306 台账（假设能购票、正常进站，只比直达列车）：若目标为西昌站，叠加 15 分钟驾车估算接驳后差距达 96 分钟（不含等车与费用）。',
        tStart: 600, // 10:00
        tEnd: 775,   // 12:55
        ticks: [600, 630, 660, 690, 720, 750],
        rows: [
          {
            code: 'V6533 公益慢车', fare: '¥4', col: '#1e4637',
            wait0: 600, wait1: 625, ride0: 625, ride1: 670,
            summary: '10:25 开 → 11:10 到西昌站（等 25 分 ＋ 坐 45 分）'
          },
          {
            code: 'D235 新成昆动车', fare: '¥12', col: '#a62c22',
            wait0: 600, wait1: 727, ride0: 727, ride1: 751, conn1: 766,
            summary: '12:07 开 → 12:31 到西昌西站（等 127 分 ＋ 坐 24 分；＋15分估算接驳至西昌站约 12:46）'
          }
        ]
      },
      {
        id: 'noon',
        tab: '情景二 · 中午 12:00 到冕宁站（对称反例）',
        verdict: '上午慢车早已开走，动车 24 分钟直达优势立显',
        verdictSub: '同样在冕宁站，如果中午才出发，全天仅一趟南下的 V6533 已于 10:25 开走；此时只需等 7 分钟就能搭上 D235，24 分钟直达西昌西站——新老列车在时刻上形成互补。',
        tStart: 715, // 11:55
        tEnd: 775,   // 12:55
        ticks: [720, 735, 750, 765],
        rows: [
          {
            code: 'V6533 公益慢车', fare: '¥4', col: '#7a7165', missed: true,
            summary: '10:25 已发车（全天仅 1 趟南下，中午到站须改乘动车或次日再走）'
          },
          {
            code: 'D235 新成昆动车', fare: '¥12', col: '#1e4637',
            wait0: 720, wait1: 727, ride0: 727, ride1: 751, conn1: 766,
            summary: '12:07 开 → 12:31 到西昌西站（仅等 7 分 ＋ 坐 24 分，午后尚有多趟动车可选）'
          }
        ]
      }
    ];
    let cur = 0;
    const hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

    const renderScene = idx => {
      const sc = SCENES[idx];
      const pct = m => ((m - sc.tStart) / (sc.tEnd - sc.tStart) * 100).toFixed(2);
      const ticksHtml = sc.ticks.map(t => `<span style="left:${pct(t)}%">${hm(t)}</span>`).join('');
      const rowsHtml = sc.rows.map(r => {
        if (r.missed) {
          return `<div class="mn-row is-miss">
            <div class="mn-rhead"><b>${r.code}</b><em>${r.fare}</em><span>${r.summary}</span></div>
            <div class="mn-track"><div class="mn-miss-bar">今日南下班次已于 10:25 开出</div></div>
          </div>`;
        }
        const wL = pct(r.wait0), wW = (pct(r.wait1) - wL).toFixed(2);
        const rL = pct(r.ride0), rW = (pct(r.ride1) - rL).toFixed(2);
        const cHtml = r.conn1
          ? `<div class="mn-seg is-conn" style="left:${pct(r.ride1)}%;width:${(pct(r.conn1) - pct(r.ride1)).toFixed(2)}%" title="西昌西至西昌站驾车估算约15分钟"><i class="mn-full">+15分接驳</i><i class="mn-abbr">+15</i></div>`
          : '';
        return `<div class="mn-row">
          <div class="mn-rhead"><b>${r.code}</b><em>${r.fare}</em><span>${r.summary}</span></div>
          <div class="mn-track">
            <div class="mn-seg is-wait" style="left:${wL}%;width:${wW}%"><i class="mn-full">候车 ${r.wait1 - r.wait0}分</i><i class="mn-abbr">${r.wait1 - r.wait0}分</i></div>
            <div class="mn-seg is-ride" style="left:${rL}%;width:${rW}%;background:${r.col}"><i class="mn-full">乘车 ${r.ride1 - r.ride0}分</i><i class="mn-abbr">${r.ride1 - r.ride0}分</i></div>
            ${cHtml}
          </div>
        </div>`;
      }).join('');

      return `<div class="mn-verdict${idx === 1 ? ' is-emu' : ''}">
        <strong>${sc.verdict}</strong>
        <p>${sc.verdictSub}</p>
      </div>
      <div class="mn-board">
        <div class="mn-axis">${ticksHtml}</div>
        ${rowsHtml}
      </div>
      <div class="mn-leg">
        <span><i class="ml-wait"></i>站内候车时间</span>
        <span><i class="ml-slow"></i>V6533 车程（至西昌站）</span>
        <span><i class="ml-emu"></i>D235 车程（至西昌西站）</span>
        <span><i class="ml-conn"></i>西昌西→西昌站 15 分驾车估算</span>
      </div>`;
    };

    box.innerHTML = `<div class="mn-wrap">
      <div class="mn-tabs" role="tablist" aria-label="切换到达冕宁站时间">${SCENES.map((s, i) => `
        <button type="button" data-i="${i}" aria-pressed="${i === 0}">${s.tab}</button>`).join('')}</div>
      <div class="mn-out" aria-live="polite">${renderScene(0)}</div>
    </div>`;

    const out = box.querySelector('.mn-out');
    box.querySelector('.mn-tabs').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const idx = +b.dataset.i;
      if (idx === cur) return;
      cur = idx;
      box.querySelectorAll('.mn-tabs button').forEach((x, j) => x.setAttribute('aria-pressed', String(j === idx)));
      out.innerHTML = renderScene(idx);
    });
  };
})();
