/* 人文数据新闻互动模块：无框苦荞宣纸 × 铁路松烟绿 × 彝族漆器（朱砂/暖姜金/漆墨） · 零数据错配 */
(function () {
  'use strict';
  const { D, hm, dur, C, T, svg } = window.KIT;
  const INTER = window.INTER = {};
  const station = name => D.stops.find(s => s.n === name);
  const group = (key, label, items) => `<div class="choices" data-key="${key}" role="group" aria-label="${label}">
    ${items.map((item, i) => `<button type="button" data-index="${i}" aria-pressed="${!i}">${item}</button>`).join('')}</div>`;
  function select(box, key, i) {
    box.querySelectorAll(`[data-key="${key}"] button`).forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  }
  function listen(box, update) {
    box.addEventListener('click', e => {
      const b = e.target.closest('.choices button');
      if (!b || b.disabled || b.getAttribute('aria-pressed') === 'true') return;
      const key = b.parentElement.dataset.key, i = +b.dataset.index;
      select(box, key, i);
      update(key, i);
    });
  }

  /* ---------- 序幕微型速度字头标尺（无边框浅砂纸带） ---------- */
  INTER.prefix = box => {
    const p = D.t29 && D.t29.prefixHook;
    if (!p) return;
    const nodes = p.tiers.map((t, i) => `
      <div class="px-node${i === 0 ? ' is-v' : i === 5 ? ' is-g' : ''}">
        <span class="px-code">${t.code}</span>
        <i class="px-dot"></i>
        <b>${t.speed}</b>
        <em>${t.label}</em>
      </div>`).join('');
    box.innerHTML = `<div class="px-hook">
      <div class="px-top">
        <span class="px-eyebrow">◆ 2026 铁路车次速度字头刻度（km/h）</span>
        <div class="px-stats">
          <span>日均客车 <b>${p.growthTrains}</b></span>
          <span>高速动车组 <b>${p.growthEmu}</b></span>
          <span>高峰 G 字头占号 <b>${p.gShare}</b></span>
        </div>
      </div>
      <div class="px-ruler">
        <div class="px-track" aria-hidden="true"></div>
        <div class="px-nodes">${nodes}</div>
      </div>
      <p class="px-cap"><b>V6533（原 5633）</b>落在最左端普速刻度，实跑均速约 40 公里/小时——编号随快车时代换新，停站与节奏原地不动。</p>
    </div>`;
  };

  /* ---------- 图 4：无框双向风物长卷（浅砂软底＋弧形松绿/暖姜金双轨） ---------- */
  INTER.produce = box => {
    const t29 = D.t29;
    if (!t29 || !t29.tradeFlow) return;
    const tf = t29.tradeFlow;
    const flowSvg = `<div class="tf-diagram">
      <svg viewBox="0 0 880 156" role="img" aria-label="高海拔山地农牧带与安宁河谷商贸带双向物产流通方向示意（箭头等宽，不代表货运量比例）">
        <defs>
          <marker id="arrG" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L8 5L0 9Z" fill="#1e4637"/></marker>
          <marker id="arrO" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L8 5L0 9Z" fill="#c48e32"/></marker>
        </defs>
        <!-- 无边框柔砂纸色块（告别硬线方盒） -->
        <rect x="6" y="14" width="222" height="128" rx="14" fill="#eee6d6"/>
        <circle cx="26" cy="37" r="4.5" fill="#1e4637"/>
        <text x="38" y="42" font-size="15.5" font-weight="700" fill="#1e4637">高海拔山地农牧带</text>
        <text x="24" y="64" font-size="12" fill="#7a7165">越西 · 喜德（1,845–2,290 米）</text>
        <text x="24" y="96" font-size="12.5" font-weight="600" fill="#1f1a17">甜樱桃 · 贡椒 · 花椒 · 土豆</text>
        <text x="24" y="118" font-size="12.5" font-weight="600" fill="#a62c22">黑山羊 · 阉鸡 · 鹅蛋 · 大蓟根</text>

        <!-- 中央绿皮松烟绿＋暖姜金腰线 -->
        <rect x="352" y="20" width="176" height="116" rx="14" fill="#1e4637"/>
        <rect x="352" y="88" width="176" height="3" fill="#c48e32" opacity=".88"/>
        <text x="440" y="47" font-size="11.5" font-weight="600" fill="#e6cfa0" text-anchor="middle" letter-spacing="1">老成昆双向走廊</text>
        <text x="440" y="76" font-size="22" font-weight="900" fill="#f7f2e7" text-anchor="middle" font-family="TitleSerif,serif">V6533 / 4</text>
        <text x="440" y="110" font-size="11.5" fill="#f7f2e7" text-anchor="middle">硬座 2–12.5 元 · 14号专厢免票</text>
        <text x="440" y="126" font-size="10.2" fill="#e6cfa0" text-anchor="middle">等宽箭头仅为方向示意</text>

        <!-- 右侧柔砂纸色块 -->
        <rect x="652" y="14" width="222" height="128" rx="14" fill="#eee6d6"/>
        <circle cx="672" cy="37" r="4.5" fill="#c48e32"/>
        <text x="684" y="42" font-size="15.5" font-weight="700" fill="#8a6434">安宁河谷商贸大集</text>
        <text x="670" y="64" font-size="12" fill="#7a7165">冕宁泸沽 · 西昌（1,515–1,774 米）</text>
        <text x="670" y="96" font-size="12.5" font-weight="600" fill="#1f1a17">泸沽天天大集 · 西昌州府农贸</text>
        <text x="670" y="118" font-size="12.5" font-weight="600" fill="#8a6434">鲜菜瓜果 · 米面油 · 化肥饲料</text>

        <path d="M234 52 C275 44, 305 44, 344 52" fill="none" stroke="#1e4637" stroke-width="3.6" marker-end="url(#arrG)"/>
        <path d="M534 52 C574 44, 604 44, 644 52" fill="none" stroke="#1e4637" stroke-width="3.6" marker-end="url(#arrG)"/>
        <text x="288" y="38" font-size="11.5" font-weight="700" fill="#1e4637" text-anchor="middle">山货南下变现</text>
        <text x="590" y="38" font-size="11.5" font-weight="700" fill="#1e4637" text-anchor="middle">进城直售</text>

        <path d="M646 108 C606 116, 576 116, 536 108" fill="none" stroke="#c48e32" stroke-width="3.6" marker-end="url(#arrO)"/>
        <path d="M346 108 C306 116, 276 116, 236 108" fill="none" stroke="#c48e32" stroke-width="3.6" marker-end="url(#arrO)"/>
        <text x="592" y="130" font-size="11.5" font-weight="700" fill="#8a6434" text-anchor="middle">返程采买</text>
        <text x="290" y="130" font-size="11.5" font-weight="700" fill="#8a6434" text-anchor="middle">生活农资回山</text>
      </svg>
    </div>`;

    const southCards = tf.southGoods.map(g => `
      <article class="tf-item tf-south">
        <img src="img/gm/${g.img}" alt="${g.name}" loading="lazy">
        <div class="tf-txt">
          <div class="tf-head"><b>${g.name}</b><span>${g.place}</span></div>
          <p>${g.fact}</p>
        </div>
      </article>`).join('');

    const northCards = tf.northGoods.map(g => `
      <article class="tf-item tf-north">
        <img src="img/gm/${g.img}" alt="${g.name}" loading="lazy">
        <div class="tf-txt">
          <div class="tf-head"><b>${g.name}</b><span>${g.place}</span></div>
          <p>${g.fact}</p>
        </div>
      </article>`).join('');

    const countyRows = t29.counties.map(c => `
      <tr>
        <td><b>${c.n}</b><em>${c.elev}</em></td>
        <td>${c.gdp.toFixed(1)} 亿</td>
        <td>
          <div class="tf-bar" aria-label="一产${c.s1}% 二产${c.s2}% 三产${c.s3}%">
            <i class="s1" style="width:${c.s1}%"></i>
            <i class="s2" style="width:${c.s2}%"></i>
            <i class="s3" style="width:${c.s3}%"></i>
          </div>
          <small>一产 ${c.s1}% · 二产 ${c.s2}% · 三产 ${c.s3}%</small>
        </td>
      </tr>`).join('');

    box.innerHTML = `<div class="tf-wrap">
      ${flowSvg}
      <div class="tf-cols">
        <div class="tf-lane">
          <div class="tf-lane-h is-south"><span>↓ 南下 · 高海拔山货进城变现</span><em>实测运费与售价差</em></div>
          <div class="tf-list">${southCards}</div>
        </div>
        <div class="tf-lane">
          <div class="tf-lane-h is-north"><span>↑ 北上 · 河谷鲜菜与农资回山</span><em>双向周转不空篓</em></div>
          <div class="tf-list">${northCards}</div>
          <div class="tf-cold">
            <b>对照 · “甬凉号”冷链专列</b>
            <p>${tf.coldChainContrast}</p>
          </div>
        </div>
      </div>
      <details class="tf-counties">
        <summary>展开查看北段四县市 2025 年三次产业结构与 GDP 对照（辅助背景）</summary>
        <div class="tf-c-body">
          <div class="tf-c-lg">
            <span><i class="s1"></i>第一产业</span><span><i class="s2"></i>第二产业</span><span><i class="s3"></i>第三产业</span>
            <em>越西、喜德二产仅 8.9% / 12.4%，与冕宁、西昌形成明显梯度互补</em>
          </div>
          <table class="tf-ctbl">
            <thead><tr><th>县市与海拔</th><th>2025 GDP</th><th>三次产业结构比例</th></tr></thead>
            <tbody>${countyRows}</tbody>
          </table>
        </div>
      </details>
    </div>`;
  };

  /* ---------- 图 6 下：真数据 × 双页拼贴手帐本（和纸胶带·楷体手写·撕边小票·海拔涂鸦·邮戳·票根，零虚构引号） ---------- */
  INTER.journal = box => {
    const items = D.t29 && D.t29.fieldJournal;
    if (!items || !items.length) return;
    let cur = 0;

    const TAPE_CLS = ['tape-green', 'tape-red', 'tape-gold', 'tape-ink', 'tape-green'];
    const ROTS = ['-1.6deg', '1.4deg', '-1.2deg', '1.5deg', '-1.4deg'];
    const RECEIPTS = [
      { h: '普雄站 · 实测行情便签', rows: [['鹅蛋村收 / 城卖', '¥4.0 → ¥4.5–5.0'], ['9 号车厢台阶高', '约 1.2 米（乘务搭手）'], ['13 号彝绣展馆', '阿候热曲 · 8 年推介']] },
      { h: '尼波·沙马拉达 · 实测底账', rows: [['0–14 岁儿童占比', '36.72% / 36.64%'], ['百斤花椒运费', '慢车 <¥10 vs 汽车 ¥200+'], ['大蓟根卖价', '¥400 / 篓（去泸沽）']] },
      { h: '喜德站 · 通学与赶集账单', rows: [['每周往返学生', '超 700 名（占客流七成）'], ['1–3 号学习车厢', '累计图书 8,000–8,800 册'], ['当天赶集时间窗', '305 分钟（5 小时 05 分）']] },
      { h: '冕宁·泸沽 · 双向周转小票', rows: [['出站到泸沽大集', '步行约 10 分钟'], ['马伍呷两天循环', '运 100 斤橘子换土豆'], ['平日 / 节日上下', '100–400 人 / 节庆上千']] },
      { h: '西昌·西昌南 · 返程时刻便签', rows: [['西昌赶集时刻窗', '132 分钟（11:10–13:22）'], ['西昌南站长停', '24 分钟（200 米到马道市）'], ['2024 彝历新年', '日均 2,800+ 人次']] }
    ];
    const miniElevSvg = `<div class="nb-elev">
      <span>手绘海拔爬坡记（普雄 → 红峰）</span>
      <svg viewBox="0 0 260 66" width="260" height="66" aria-hidden="true">
        <path d="M16 48 Q70 36 96 29 T176 16 L240 10" fill="none" stroke="#a62c22" stroke-width="2" stroke-dasharray="4 3"/>
        <circle cx="16" cy="48" r="3.5" fill="#1e4637"/><circle cx="96" cy="29" r="4" fill="#a62c22"/><circle cx="176" cy="16" r="4" fill="#a62c22"/><circle cx="240" cy="10" r="4.5" fill="#a62c22"/>
        <text x="12" y="62" font-size="9.2" fill="#595249">普雄 1881m</text>
        <text x="92" y="45" font-size="9.2" font-weight="700" fill="#a62c22" text-anchor="middle">尼波 2141m</text>
        <text x="164" y="36" font-size="9.2" fill="#7a7165" text-anchor="middle">乐武 2232m</text>
        <text x="252" y="24" font-size="9.2" font-weight="700" fill="#a62c22" text-anchor="end">红峰 2290m</text>
      </svg>
    </div>`;

    const tabsHtml = items.map((it, i) => `
      <button type="button" class="nb-tab" data-i="${i}" aria-pressed="${i === 0}">
        <em>${it.idx}</em><b>${it.place.split(/[（ ]/)[0]}</b>
      </button>`).join('');

    const renderSpread = (it, i) => {
      const rc = RECEIPTS[i];
      return `<div class="nb-spread">
        <div class="nb-page nb-left">
          <div class="nb-pg-top">
            <span class="nb-time">${it.time}</span>
            <span class="nb-elev-tag">海拔 ${it.elev} · ${it.km}</span>
          </div>
          <h4>${it.place}${it.yi ? `<span class="fj-yi" lang="ii">${it.yi}</span>` : ''}</h4>
          <p class="nb-town">${it.township} · 常住 <b>${it.pop}</b></p>
          <div class="nb-hand-box">
            <span class="nb-hand-k">✦ ${it.ledgerTitle}</span>
            <p class="nb-hand"><mark>${it.realQuote}</mark></p>
          </div>
          <div class="nb-receipt">
            <div class="nb-rc-h">${rc.h}</div>
            <table>${rc.rows.map(r => `<tr><td>${r[0]}</td><td><b>${r[1]}</b></td></tr>`).join('')}</table>
          </div>
          ${i === 1 ? miniElevSvg : `<p class="nb-footnote">✦ ${it.facts[2][0]}：${it.facts[2][1]}</p>`}
        </div>
        <div class="nb-page nb-right">
          <div class="nb-stamp">${it.stamp.replace('\n', '<br>')}</div>
          <figure class="nb-polaroid" style="--rot:${ROTS[i]}">
            <i class="nb-tape ${TAPE_CLS[i]}"></i>
            <img src="img/gm/${it.art}" alt="${it.artCap}" loading="lazy">
            <figcaption>${it.artCap}</figcaption>
          </figure>
          <div class="nb-ticket">
            <div class="nb-tk-top"><span>${it.ticket.code}</span><em>实查硬座</em></div>
            <div class="nb-tk-mid"><b>${it.ticket.from}</b><i>→</i><b>${it.ticket.to}</b></div>
            <div class="nb-tk-bot"><span>${it.ticket.km}</span><strong>¥${it.ticket.price}</strong></div>
          </div>
        </div>
      </div>`;
    };

    box.innerHTML = `<div class="nb-wrap">
      <div class="nb-intro">
        <span class="nb-eyebrow">◆ 翻开一本真手帐 · 100% 真实核实素材拼贴</span>
        <h4>从普雄到西昌：沿着铁轨翻看五站真实手帐</h4>
      </div>
      <div class="nb-desk">
        <div class="nb-book" aria-live="polite">${renderSpread(items[0], 0)}</div>
        <div class="nb-tabs" role="tablist" aria-label="翻阅五站手帐书签">${tabsHtml}</div>
      </div>
    </div>`;

    const book = box.querySelector('.nb-book');
    box.querySelector('.nb-tabs').addEventListener('click', e => {
      const b = e.target.closest('.nb-tab');
      if (!b) return;
      const idx = +b.dataset.i;
      if (idx === cur) return;
      cur = idx;
      box.querySelectorAll('.nb-tab').forEach((x, j) => x.setAttribute('aria-pressed', String(j === idx)));
      book.innerHTML = renderSpread(items[idx], idx);
    });
  };

  /* ---------- 图 7：1995 红头档案文物 × 无框 31 年倍数条与红墨运价标尺 ---------- */
  INTER.archive = (box, N) => {
    const a = D.t29 && D.t29.archive1995;
    if (!a) return;
    const maxLog = Math.log10(22);
    const multHtml = a.multipliers.map(m => {
      const pct = m.mult <= 1.01 ? 8 : Math.min(100, Math.max(14, (Math.log10(m.mult) / maxLog) * 86 + 10));
      return `<div class="ar-m-row${m.hi ? ' is-hi' : ''}">
        <div class="ar-m-top"><b>${m.k}</b><strong style="color:${m.col}">${m.txt}</strong></div>
        <div class="ar-m-bar"><i style="width:${pct.toFixed(1)}%;background:${m.col}"></i></div>
        <span>${m.sub}</span>
      </div>`;
    }).join('');

    const W = Math.max(280, Math.round((N ? box.clientWidth : (box.clientWidth || 1060) * 0.56) || 520));
    const H = 180, L2 = 14, R2 = W - 14, xR = v => L2 + v / 0.55 * (R2 - L2);
    const by1 = 54, by2 = 112, axisY = 154;
    const brush = (x0, y0, w, h, col, op = 1) => {
      const r = Math.max(8, w);
      return `<path d="M${x0} ${y0 + 2} Q${x0 + r * .35} ${y0 - 1.5} ${x0 + r * .7} ${y0 + 1} L${x0 + r} ${y0 + 3} Q${x0 + r + 3} ${y0 + h * .5} ${x0 + r - 2} ${y0 + h - 1} Q${x0 + r * .55} ${y0 + h + 1.5} ${x0} ${y0 + h - 2} Z" fill="${col}" opacity="${op}"/>`;
    };
    let s = '';
    s += T(L2, 16, '每公里硬座 / 二等座运价标尺（元 / 人公里）', { s: N ? 12 : 13, w: 700, f: C.ink });
    [0, 0.1, 0.2, 0.3, 0.4, 0.5].forEach(v => {
      const X = xR(v);
      s += `<path d="M${X.toFixed(1)} 28V${axisY - 14}" stroke="${v === 0 ? C.ink : C.line}" stroke-width="${v === 0 ? 1.1 : 0.8}" opacity=".65"${v ? ' stroke-dasharray="2 4"' : ''}/>`;
      s += T(X, axisY, v === 0 ? '0' : v.toFixed(1), { a: v === 0 ? 'start' : 'middle', s: 11, f: C.muted });
    });
    const wS = xR(a.rateSlow) - L2;
    s += T(L2 + 8, by1 - 9, 'V6533 普速慢车（1995 年定价基准）', { s: 12, w: 700, f: C.red });
    s += brush(L2, by1, wS, 19, C.red);
    s += T(L2 + wS + 10, by1 + 14, '0.05861 元/公里', { s: 12.5, w: 700, f: C.red });
    const wF1 = xR(a.rateFastMin) - L2, wF2 = xR(a.rateFastMax) - L2;
    s += T(L2 + 8, by2 - 9, '当代高铁二等座（约为慢车 7.2–8.7 倍）', { s: 12, w: 700, f: C.fast });
    s += brush(L2, by2, wF2, 19, C.fast, .26);
    s += brush(L2, by2, wF1, 19, C.fast, .84);
    s += T(L2 + wF1 - 8, by2 + 14, '0.42–0.51', { a: 'end', s: 12, w: 700, f: '#f7f2e7' });

    box.innerHTML = `<div class="ar-stage">
      <article class="ar-relic">
        <div class="ar-relic-bar"><span>${a.docNo}</span></div>
        <div class="ar-relic-body">
          <div class="ar-relic-top">
            <span class="ar-relic-org">${a.org}</span>
            <span class="ar-relic-seal">原始档案</span>
          </div>
          <div class="ar-relic-date">${a.date}</div>
          <div class="ar-relic-num"><b>5.861</b><span>分 / 人公里</span></div>
          <blockquote class="ar-relic-quote">${a.quote}</blockquote>
          <p class="ar-relic-note">现行 12.5 元（普雄—西昌）按同一普速里程区段核定；全程 26.5 元系终点延伸至攀枝花南（口径详见文末）。</p>
        </div>
      </article>
      <div class="ar-right">
        <div class="ar-mult">
          <div class="ar-m-head">
            <b>三十一年坐标变化（以起点 = 1.00 倍计）</b>
            <em>对数刻度直观呈现跨量级变化</em>
          </div>
          ${multHtml}
        </div>
        <div class="ar-ruler-box">${svg(W, H, s)}</div>
      </div>
    </div>`;
  };

  /* ---------- 图 8：15 站接驳耗时分层地图（动态真源 107/119/124/27 分 ＋ 扇形零遮挡 ＋ 无框留白 KPI） ---------- */
  INTER.netmap = box => {
    const na = D.t29 && D.t29.netAccess;
    if (!na) return;
    let showPlan = false;
    const kpisHtml = na.kpis.map((k, idx) => `
      <div class="${idx === 2 ? 'is-alert' : ''}">
        <em>${k.k}</em>
        <b>${k.v}<i>${k.u}</i></b>
        <span>${k.s}</span>
      </div>`).join('');

    box.innerHTML = `<div class="nm-wrap">
      <div class="nm-bar">
        <div class="nm-tabs" role="group" aria-label="切换路网图层">
          <button type="button" data-m="0" aria-pressed="true">15 站接驳耗时分层</button>
          <button type="button" data-m="1" aria-pressed="false">叠加 2031 金西 / 乐西高速示意</button>
        </div>
        <div class="nm-tier-lg" aria-label="前往最近动车站驾车耗时图例">
          <span><i style="background:#1e4637"></i>&lt;30 分</span>
          <span><i style="background:#567867"></i>30–60 分</span>
          <span><i style="background:#c48e32"></i>60–90 分</span>
          <span><i style="background:#a62c22"></i>&gt;90 分（盲区）</span>
        </div>
      </div>
      <div class="nm-canvas-wrap"><canvas></canvas></div>
      <div class="nm-kpis" aria-label="凉山农村客运真实运营数字">${kpisHtml}</div>
    </div>`;

    const wrap = box.querySelector('.nm-canvas-wrap'), cv = wrap.querySelector('canvas');
    const im = new Image();
    im.src = 'img/ui/relief-hi.webp';
    const HB = [28.84467, 27.68353, 101.95312, 103.00781];
    const F = Object.fromEntries(D.geo.fast.map(f => [f[0], f]));
    const byS = n => D.stops.find(s => s.n === n);
    const tierCol = rm => rm < 30 ? '#1e4637' : rm < 60 ? '#567867' : rm < 90 ? '#c48e32' : '#a62c22';

    const draw = () => {
      const W = Math.max(280, Math.round(wrap.clientWidth)), isN = W < 540, H = Math.round(isN ? W * 0.96 : Math.min(500, W * 0.48));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.cssText = `width:${W}px;height:${H}px`;
      const c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const [Nn, Ss, Ww, Ee] = isN ? [28.74, 27.72, 101.96, 102.98] : [28.72, 27.78, 101.86, 103.08];
      const me = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360));
      const m0 = me(Nn), m1 = me(Ss);
      const sx = lo => (lo - Ww) / (Ee - Ww) * W;
      const sy = la => (m0 - me(la)) / (m0 - m1) * H;
      if (im.complete && im.naturalWidth) {
        c.globalAlpha = .70;
        c.drawImage(im, sx(HB[2]), sy(HB[0]), sx(HB[3]) - sx(HB[2]), sy(HB[1]) - sy(HB[0]));
        c.globalAlpha = 1;
      }
      const strokeLine = (pts, w, col, dash, al = 1) => {
        c.save(); c.globalAlpha = al; c.beginPath();
        pts.forEach((q, i) => i ? c.lineTo(sx(q[1]), sy(q[0])) : c.moveTo(sx(q[1]), sy(q[0])));
        c.lineWidth = w; c.strokeStyle = col; c.setLineDash(dash || []); c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.restore();
      };
      strokeLine(D.geo.S, 4.6, '#f7f2e7', null, .92);
      strokeLine(D.geo.S, 2.8, '#1e4637', null, .88);
      D.geo.neu.forEach(l => { strokeLine(l, 4.4, '#f7f2e7', null, .9); strokeLine(l, 2.6, '#595249', null, .92); });
      if (showPlan) {
        strokeLine(na.jinxiLine, 3.2, '#c48e32', [7, 5], .95);
        strokeLine(na.lexiLine, 2.2, '#8a8275', [4, 5], .82);
      }
      D.stops.slice(0, 15).forEach(s => {
        if (!s.rm || s.rm < 90 || !F[s.f]) return;
        const u1 = sx(s.ll[1]), v1 = sy(s.ll[0]), u2 = sx(F[s.f][2]), v2 = sy(F[s.f][1]);
        c.save(); c.beginPath(); c.moveTo(u1, v1);
        c.quadraticCurveTo((u1 + u2) / 2 - 22, (v1 + v2) / 2 - 6, u2, v2);
        c.strokeStyle = '#a62c22'; c.lineWidth = 1.5; c.setLineDash([3, 4]); c.globalAlpha = .68; c.stroke(); c.restore();
      });
      D.stops.slice(0, 15).forEach(s => {
        const col = tierCol(s.rm || 0), big = s.rm >= 90;
        c.beginPath(); c.arc(sx(s.ll[1]), sy(s.ll[0]), big ? (isN ? 5.2 : 6.8) : (isN ? 4.2 : 5.2), 0, 7);
        c.fillStyle = col; c.fill();
        c.lineWidth = 1.8; c.strokeStyle = '#f7f2e7'; c.stroke();
      });
      const lab = (txt, lo, la, col, dx = 9, dy = 0, align = 'left', sz = isN ? 10.5 : 12.5) => {
        const u = sx(lo) + dx, v = sy(la) + dy;
        c.font = `700 ${sz}px "PingFang SC",sans-serif`;
        c.textAlign = align; c.textBaseline = 'middle';
        c.lineWidth = 4; c.strokeStyle = 'rgba(247,242,231,.96)'; c.strokeText(txt, u, v);
        c.fillStyle = col; c.fillText(txt, u, v);
      };
      const callout = (name, dx, dy) => {
        const st = byS(name);
        if (!st) return;
        const u0 = sx(st.ll[1]), v0 = sy(st.ll[0]), u1 = u0 + dx, v1 = v0 + dy;
        const col = tierCol(st.rm);
        c.save(); c.beginPath(); c.moveTo(u0 + 5, v0); c.lineTo(u1 - 3, v1);
        c.strokeStyle = col; c.lineWidth = 1.1; c.globalAlpha = .72; c.stroke(); c.restore();
        lab(`${st.n} · ${st.rm}分`, st.ll[1], st.ll[0], col, dx, dy, 'left');
      };
      callout('尼波', isN ? 22 : 28, isN ? -18 : -20);
      callout('乐武', isN ? 26 : 34, isN ? 2 : 2);
      callout('红峰', isN ? 22 : 28, isN ? 22 : 24);

      const px = byS('普雄'), xd = byS('喜德'), mn = byS('冕宁'), xc = byS('西昌');
      lab(`普雄 · ${px.rm}分`, px.ll[1], px.ll[0], tierCol(px.rm), 10, -2, 'left');
      lab(`喜德 · ${xd.rm}分`, xd.ll[1], xd.ll[0], tierCol(xd.rm), 8, 14, 'left');
      lab('冕宁 · 同站', mn.ll[1], mn.ll[0], tierCol(0), isN ? 8 : -10, isN ? 15 : 0, isN ? 'left' : 'right');
      lab(`西昌 · ${xc.rm}分`, xc.ll[1], xc.ll[0], tierCol(xc.rm), 10, 0, 'left');

      D.geo.fast.forEach(f => {
        if (!['越西', '喜德西', '西昌西'].includes(f[0])) return;
        c.beginPath(); c.rect(sx(f[2]) - 4.6, sy(f[1]) - 4.6, 9.2, 9.2);
        c.fillStyle = '#f7f2e7'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#595249'; c.stroke();
        const dx = f[0] === '越西' ? -10 : -11;
        const dy = f[0] === '喜德西' ? -16 : f[0] === '西昌西' ? -12 : 0;
        lab(f[0] + '站', f[2], f[1], '#595249', dx, dy, 'right');
      });
      if (showPlan) {
        c.font = `700 ${isN ? 10.5 : 12}px "PingFang SC",sans-serif`; c.textAlign = 'left'; c.textBaseline = 'top';
        c.lineWidth = 3.5; c.strokeStyle = 'rgba(247,242,231,.94)';
        const pTxt = '┅ 金西高速在建示意（预计 2031） · 东侧为乐西高速';
        c.strokeText(pTxt, 10, 10); c.fillStyle = '#8a6434'; c.fillText(pTxt, 10, 10);
      }
      const lgH = 28, lgY = H - lgH;
      c.fillStyle = 'rgba(247,242,231,.94)'; c.fillRect(0, lgY, W, lgH);
      c.font = `600 ${isN ? 10.5 : 11.5}px "PingFang SC",sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillStyle = '#1e4637'; c.fillText('━ 老成昆慢车', 10, lgY + 14);
      c.fillStyle = '#595249'; c.fillText('━ 新成昆动车（□动车站）', isN ? 102 : 116, lgY + 14);
    };
    im.onload = draw;
    new ResizeObserver(() => draw()).observe(wrap);
    box.querySelector('.nm-tabs').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      showPlan = b.dataset.m === '1';
      box.querySelectorAll('.nm-tabs button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      draw();
    });
    draw();
  };

  /* ---------- 图 9：无框“漆器圆点检验盘”＋ 场景模拟器 ---------- */
  INTER.matrix = box => {
    const mx = D.t29 && D.t29.matrix;
    if (!mx) return;
    const ICONS = {
      ok: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8.4l3.1 3.1 6.5-6.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      cost: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 2.4A5.6 5.6 0 0 1 8 13.6Z" fill="currentColor"/></svg>',
      rule: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
      unk: '<svg viewBox="0 0 16 16" aria-hidden="true"><text x="8" y="12.2" text-anchor="middle" font-size="11.5" font-weight="800" fill="currentColor">?</text></svg>'
    };
    const META = {
      ok: { name: '可直接替代', cls: 'st-ok' },
      cost: { name: '可替代但成本或耗时大增', cls: 'st-cost' },
      rule: { name: '现有规则限制', cls: 'st-rule' },
      unk: { name: '公开资料不足', cls: 'st-unk' }
    };

    let selT = 0, selS = 1;
    const taskBtns = mx.tasks.map((t, ti) =>
      `<button type="button" data-ti="${ti}" aria-pressed="${ti === selT}">${t.shortLabel}</button>`).join('');
    const stopBtns = mx.stations.map((s, si) =>
      `<button type="button" data-si="${si}" aria-pressed="${si === selS}">${s}站</button>`).join('');

    const tbody = mx.tasks.map((t, ti) => `<tr>
      <th scope="row" class="mx-col-task"><b>${t.label}</b><span>${t.sub}</span></th>
      ${t.cells.map((c, si) => {
        const m = META[c.st];
        return `<td class="${m.cls}${ti === selT && si === selS ? ' on' : ''}">
          <button type="button" class="mx-dot" data-ti="${ti}" data-si="${si}">
            <i class="mx-ic">${ICONS[c.st]}</i><em>${c.short}</em>
          </button>
        </td>`;
      }).join('')}
    </tr>`).join('');

    box.innerHTML = `<div class="mx-pub">
      <div class="mx-sim">
        <div class="mx-sim-bar">
          <div class="mx-ctrl"><span>① 选一趟事</span><div class="mx-pills" data-role="task">${taskBtns}</div></div>
          <div class="mx-ctrl"><span>② 选出发站</span><div class="mx-pills" data-role="stop">${stopBtns}</div></div>
        </div>
        <div class="mx-sim-card" aria-live="polite"></div>
      </div>

      <div class="mx-legend" aria-label="四级替代判定图例">
        <span class="st-ok"><i>${ICONS.ok}</i>可直接替代</span>
        <span class="st-cost"><i>${ICONS.cost}</i>成本或耗时大增</span>
        <span class="st-rule"><i>${ICONS.rule}</i>现有规则限制</span>
        <span class="st-unk"><i>${ICONS.unk}</i>公开资料不足</span>
        <em>点选下方圆点切换对照</em>
      </div>

      <table class="mx-tbl mx-desk-only" aria-label="四类出行任务在五座车站的新路替代检验总览">
        <thead><tr><th class="mx-col-task">具体出行任务</th>${mx.stations.map(s => `<th>${s}</th>`).join('')}</tr></thead>
        <tbody>${tbody}</tbody>
      </table>

      <div class="mx-mob-only" aria-label="移动端五站替代结果列表"></div>
    </div>`;

    const simCard = box.querySelector('.mx-sim-card');
    const mobList = box.querySelector('.mx-mob-only');

    const render = () => {
      const t = mx.tasks[selT], c = t.cells[selS], m = META[c.st];
      const stObj = D.stops.find(x => x.n === c.s);
      const km = stObj ? stObj.rk : 0, mins = stObj ? stObj.rm : 0, pct = Math.min(100, Math.round(km / 55 * 100));
      const meter = km > 0
        ? `<div class="mx-meter"><span>去最近动车站（${stObj.f}站）</span><div class="mx-bar"><b style="width:${pct}%"></b></div><strong>${km} 公里 · 开车 ${dur(mins)}</strong></div>`
        : `<div class="mx-meter is-same"><span>去最近动车站</span><div class="mx-bar"><b style="width:4%"></b></div><strong>新老同站 · 0 公里接驳</strong></div>`;

      simCard.innerHTML = `<div class="mx-verdict ${m.cls}">
        <div class="mx-v-head">
          <span class="mx-badge"><i>${ICONS[c.st]}</i>${m.name}</span>
          <h4>${c.s}站 · ${t.label}</h4>
        </div>
        <div class="mx-vs-grid">
          <div class="mx-vs-col is-slow"><em>坐 V6533 慢车</em><b>${c.slowT}</b></div>
          <div class="mx-vs-col is-alt"><em>换乘现有新路网</em><b>${c.altT}</b></div>
        </div>
        <p>${c.detail}</p>
        ${meter}
      </div>`;

      box.querySelectorAll('[data-role="task"] button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === selT)));
      box.querySelectorAll('[data-role="stop"] button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === selS)));
      box.querySelectorAll('.mx-tbl td').forEach(td => td.classList.remove('on'));
      const activeDot = box.querySelector(`.mx-tbl button[data-ti="${selT}"][data-si="${selS}"]`);
      if (activeDot) activeDot.closest('td').classList.add('on');

      mobList.innerHTML = `<div class="mx-m-head">当前任务“<b>${t.label}</b>”五站总览（点选切换）：</div>` +
        t.cells.map((cell, si) => {
          const cm = META[cell.st];
          return `<button type="button" class="mx-m-row ${cm.cls}${si === selS ? ' on' : ''}" data-si="${si}">
            <span class="mx-m-st">${cell.s}站</span>
            <span class="mx-m-tag"><i class="mx-ic-sm">${ICONS[cell.st]}</i>${cell.short}</span>
            <span class="mx-m-alt">${cell.altT}</span>
          </button>`;
        }).join('');
    };

    box.addEventListener('click', e => {
      const tb = e.target.closest('[data-role="task"] button');
      if (tb) { selT = +tb.dataset.ti; return render(); }
      const sb = e.target.closest('[data-role="stop"] button');
      if (sb) { selS = +sb.dataset.si; return render(); }
      const dot = e.target.closest('.mx-dot');
      if (dot) { selT = +dot.dataset.ti; selS = +dot.dataset.si; return render(); }
      const mrow = e.target.closest('.mx-m-row');
      if (mrow) { selS = +mrow.dataset.si; return render(); }
    });
    render();
  };

  /* ---------- 全国 81 对公益慢火车无框 9×9=81 列车剪影阵 ---------- */
  INTER.nation81 = box => {
    const n81 = D.t29 && D.t29.national81;
    if (!n81) return;
    const dots = [];
    n81.bureaus.forEach((b, bi) => {
      for (let k = 0; k < b.count; k++) {
        dots.push({ bi, color: b.color, isV6533: bi === 0 && k === 0, name: b.name });
      }
    });
    const cells = dots.map((d, idx) => {
      const col = idx % 9, row = Math.floor(idx / 9);
      const x = 8 + col * 34, y = 8 + row * 24;
      const fill = d.isV6533 ? '#a62c22' : d.color;
      return `<g class="n81-dot${d.isV6533 ? ' is-v' : ''}" data-bi="${d.bi}" transform="translate(${x},${y})">
        <rect x="0" y="2" width="26" height="14" rx="3" fill="${fill}"/>
        <rect x="4" y="5" width="4.5" height="4" rx=".8" fill="#f7f2e7"/>
        <rect x="10.8" y="5" width="4.5" height="4" rx=".8" fill="#f7f2e7"/>
        <rect x="17.5" y="5" width="4.5" height="4" rx=".8" fill="#f7f2e7"/>
        <circle cx="6.5" cy="17.5" r="1.7" fill="${fill}"/><circle cx="19.5" cy="17.5" r="1.7" fill="${fill}"/>
      </g>`;
    }).join('');

    const pills = n81.bureaus.map((b, bi) => `
      <button type="button" class="n81-pill" data-bi="${bi}" aria-pressed="${bi === 0}">
        <i style="background:${bi === 0 ? '#a62c22' : b.color}"></i>
        <span>${b.name.split('（')[0]}</span><b>${b.count} 对</b>
      </button>`).join('');

    box.innerHTML = `<div class="n81-wrap">
      <div class="n81-kpis">
        <div class="is-red"><b>1,000+<i>万元</i></b><span>单车年公益补贴（2018 披露）</span></div>
        <div><b>81<i>对</i></b><span>全国开行公益性慢火车</span></div>
        <div><b>21<i>省区市</i></b><span>覆盖偏远山区与林海戈壁</span></div>
        <div><b>530+<i>车站</i></b><span>每天准点兑现的公益停靠</span></div>
      </div>
      <div class="n81-body">
        <div class="n81-grid-box">
          <div class="n81-sub">每一枚小绿皮代表全国 1 对公益性慢火车（9×9 = 81 对 · 朱砂红为大凉山 V6533）</div>
          <svg viewBox="0 0 320 226" role="img" aria-label="全国 81 对公益性慢火车 9乘9 真实点阵图">${cells}</svg>
        </div>
        <div class="n81-side">
          <div class="n81-pills">${pills}</div>
          <div class="n81-detail" aria-live="polite"></div>
        </div>
      </div>
    </div>`;

    const det = box.querySelector('.n81-detail');
    const sync = bi => {
      const b = n81.bureaus[bi];
      box.querySelectorAll('.n81-pill').forEach((p, i) => p.setAttribute('aria-pressed', String(i === bi)));
      box.querySelectorAll('.n81-dot').forEach(g => g.classList.toggle('is-dim', +g.dataset.bi !== bi));
      det.innerHTML = `<b>${b.name} · ${b.count} 对</b><p>代表线路：${b.sample}</p>`;
    };
    box.addEventListener('click', e => {
      const p = e.target.closest('.n81-pill');
      if (p) return sync(+p.dataset.bi);
      const d = e.target.closest('.n81-dot');
      if (d) return sync(+d.dataset.bi);
    });
    sync(0);
  };

  /* ---------- 尾声互动：纪念硬板车票 ---------- */
  INTER.ticket = box => {
    const routes = [
      ['普雄', '西昌', 'round', '慢车兜底'],
      ['喜德', '西昌', 'rect', '上学赶集'],
      ['冕宁', '西昌', 'oval', '山货出山'],
      ['普雄', '攀枝花南', 'round', '25 站全停']
    ];
    const labels = routes.map(([from, to]) => from + ' → ' + to);
    box.innerHTML = `${group('route', '选择乘车区间', labels)}
      <div class="souvenir">
        <div class="stock"><canvas width="1800" height="1134" role="img"></canvas><canvas width="1800" height="1134" class="ink" aria-hidden="true"></canvas><img class="punch-motion" src="img/gm/punch.webp" alt=""></div>
        <div class="issue"><label>乘客署名或寄语（选填）<input maxlength="16" placeholder="大凉山同行人" autocomplete="off"></label>
        <button type="button" class="action clip" disabled><img src="img/gm/punch.webp" alt="">检票打孔 · 盖章留念</button>
        <a class="action save" hidden>保存纪念车票（PNG）</a><button type="button" hidden class="reissue">重新署名 / 重打</button><small role="status">纪念票仅供留念，不能用于乘车。</small></div>
      </div>
      <dialog class="ticket-preview" aria-label="纪念车票预览">
        <button type="button" aria-label="关闭预览">×</button>
        <img alt="已盖章的 V6533 纪念车票">
        <p>长按上方车票图片即可保存到相册</p>
      </dialog>`;
    const preview = box.querySelector('dialog'), photo = preview.querySelector('img');
    preview.addEventListener('click', e => {
      if (e.target === preview || e.target.closest('button')) {
        if (preview.close) preview.close();
        else preview.removeAttribute('open');
      }
    });
    const [paper, seal] = box.querySelectorAll('canvas'), input = box.querySelector('input');
    const clip = box.querySelector('.clip'), save = box.querySelector('.save'), status = box.querySelector('[role=status]');
    const again = box.querySelector('.reissue'), hint = status.textContent;
    const assets = {};
    let index = 0, ready = false, timer, issued = false;
    const ctx = paper.getContext('2d'), ink = seal.getContext('2d');
    ctx.scale(3, 3);
    ink.scale(3, 3);
    function render(stamped) {
      if (!ready) return;
      const [from, to, shape, mark] = routes[index], a = station(from), b = station(to);
      const price = D.fares.slow[to === '西昌' ? from : '全程'].toFixed(1);
      const name = input.value.trim() || input.placeholder;
      const date = new Date().toLocaleDateString('sv-SE');
      const ride = `${b.km - a.km} 公里　${dur(b.sa - a.sd)}`;
      paper.setAttribute('aria-label', `V6533 ${labels[index]}　${ride}　¥${price}　${name}${stamped ? '　' + mark : ''}`);
      ctx.clearRect(0, 0, 600, 378);
      ink.clearRect(0, 0, 600, 378);
      ctx.fillStyle = '#fae8c1';
      ctx.fillRect(4, 4, 592, 370);
      ctx.drawImage(assets.ticket, 29, 101, 505, 317, 0, 0, 600, 378);
      ctx.drawImage(paper, 320 * 3, 328 * 3, 64 * 3, 50 * 3, 397, 328, 64, 50);
      const print = (t, x, y, size, width, title = false) => {
        ctx.fillStyle = C.ink;
        ctx.textAlign = 'center';
        ctx.font = title ? `900 ${size}px TitleSerif, serif` : `600 ${size}px "PingFang SC", sans-serif`;
        ctx.fillText(t, x, y, width);
      };
      print('大 凉 山　·　纪 念 车 票', 300, 71, 19, 400);
      print(from, 129, 145, 42, 188, true);
      print(to, 471, 145, 42, 188, true);
      print('V6533', 300, 124, 25, 115, true);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      ctx.stroke(new Path2D('M237 141H363L349 132'));
      print(hm(a.sd) + ' 开', 129, 181, 21, 140);
      print(hm(b.sa) + ' 到', 471, 181, 21, 140);
      print(ride, 215, 228, 22, 340);
      print(`硬座　¥${price}`, 215, 266, 25, 300);
      print(name, 211, 313, 20, 328);
      print(`生成于 ${date}`, 468, 321, 14, 164);
      ctx.font = '500 13px "PingFang SC", sans-serif';
      ctx.fillStyle = C.earth;
      ctx.fillText('仅供留念不可乘车 · 时速40公里的承诺 V6533', 222, 364, 350);
      if (!stamped) return;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(429, 378, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ink.save();
      ink.translate(468, 250);
      const degrees = Math.random() * 8 - 4;
      ink.rotate(degrees * Math.PI / 180);
      const stamp = assets['stamp-' + shape];
      const size = shape === 'round' ? 132 : 168;
      const [cx, cy] = { round: [179, 166], rect: [180, 144], oval: [162, 126] }[shape];
      ink.scale(size / stamp.width, size / stamp.width);
      ink.drawImage(stamp, -cx, -cy);
      ink.fillStyle = C.red;
      ink.textAlign = 'center';
      ink.font = '900 41px TitleSerif, serif';
      ink.fillText(mark, 0, 15, 190);
      ink.restore();
    }
    function reset() {
      clearTimeout(timer);
      issued = false;
      box.classList.remove('clipping', 'stamped');
      save.hidden = again.hidden = true;
      status.textContent = hint;
      save.removeAttribute('href');
      photo.removeAttribute('src');
      if (preview.open) preview.close();
      clip.disabled = !ready;
      render(false);
    }
    listen(box, (_, i) => { index = i; reset(); });
    input.addEventListener('input', reset);
    again.addEventListener('click', () => { reset(); input.focus(); input.select(); });
    clip.addEventListener('click', () => {
      clip.disabled = true;
      box.classList.add('clipping');
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      timer = setTimeout(() => {
        render(true);
        box.classList.add('stamped');
        timer = setTimeout(() => {
          issued = true;
          save.download = `V6533-${labels[index].replace(' → ', '-')}.png`;
          again.hidden = false;
          try {
            save.href = compose();
          } catch (err) {
            issued = false;
            status.textContent = location.protocol === 'file:' && err.name === 'SecurityError'
              ? '本地双击打开受浏览器安全限制无法导出图片，请通过在线链接或本地 HTTP 服务打开。'
              : '图片导出失败，请重新检票或换用浏览器打开。';
            return;
          }
          status.textContent = '修改署名或区间后，需重新检票盖章。';
          photo.src = save.href;
          save.hidden = false;
          save.focus({ preventScroll: true });
        }, calm ? 0 : 460);
      }, calm ? 0 : 320);
    });
    function compose() {
      const out = document.createElement('canvas');
      out.width = paper.width;
      out.height = paper.height;
      const c = out.getContext('2d');
      c.drawImage(paper, 0, 0);
      c.globalCompositeOperation = 'multiply';
      c.drawImage(seal, 0, 0);
      return out.toDataURL('image/png');
    }
    save.addEventListener('click', e => {
      if (!issued) return e.preventDefault();
      if (preview.showModal) preview.showModal();
      else preview.setAttribute('open', '');
      if (!('download' in save)) e.preventDefault();
    });
    async function load(key) {
      const im = new Image();
      im.src = 'img/gm/' + key + '.webp';
      await im.decode();
      assets[key] = im;
    }
    Promise.all([document.fonts.load('900 42px TitleSerif'), ...['ticket', 'stamp-round', 'stamp-rect', 'stamp-oval'].map(load)])
      .then(() => { ready = true; reset(); })
      .catch(() => { status.textContent = '票面素材未能加载，请刷新重试。'; });
  };
})();
