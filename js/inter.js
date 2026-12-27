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
        <span class="px-eyebrow">2026 铁路车次速度字头刻度（km/h）</span>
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

  /* ---------- 图 4：《大凉山全景鸟瞰×海拔落差风物地图》（无字水彩全景＋海拔落差曲线＋精准引线注记） ---------- */
  INTER.produce = box => {
    const svgOverlay = `<svg class="fw-map-svg" viewBox="0 0 1344 756" role="img" aria-label="大凉山全景鸟瞰与海拔落差风物地图：左侧海拔2290米高寒山地盛产甜樱桃、花椒、土豆、黑山羊、鹅蛋与大蓟根，中段V6533绿皮慢车沿老成昆展线穿桥而下，右侧海拔1518米安宁河谷泸沽大集汇聚鲜菜、橘子、米面油与农具">
      <defs>
        <marker id="fwArrDown" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 1.2L8 5L0 8.8Z" fill="#1e4637"/>
        </marker>
        <marker id="fwArrUp" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 1.2L8 5L0 8.8Z" fill="#c48e32"/>
        </marker>
      </defs>

      <!-- 顶部天空区：海拔落差双向弧线（2,290m ⇄ 1,518m · 落差 772 米） -->
      <path d="M352 58 C565 46, 745 64, 1018 122" fill="none" stroke="#1e4637" stroke-width="2.2" stroke-dasharray="5 5" opacity=".78" marker-end="url(#fwArrDown)"/>
      <path d="M1016 140 C742 82, 562 66, 354 76" fill="none" stroke="#c48e32" stroke-width="2.1" stroke-dasharray="4 5" opacity=".88" marker-end="url(#fwArrUp)"/>

      <!-- 左上角：高海拔起点标尺 -->
      <circle cx="336" cy="67" r="5.2" fill="#a62c22" stroke="#f7f2e7" stroke-width="2"/>
      <text x="36" y="48" font-size="25" font-weight="900" fill="#a62c22" font-family="TitleSerif,serif" stroke="#f7f2e7" stroke-width="6.5" paint-order="stroke">2,290 m</text>
      <text x="36" y="75" font-size="16" font-weight="700" fill="#1f1a17" stroke="#f7f2e7" stroke-width="5.5" paint-order="stroke">高寒山地 · 红峰 / 沙马拉达 / 尼波</text>

      <!-- 顶部中央：海拔落差与双向流向（严格错开两条弧线） -->
      <text x="678" y="38" text-anchor="middle" font-size="14.5" font-weight="700" fill="#1e4637" stroke="#f7f2e7" stroke-width="5.5" paint-order="stroke">海拔落差 772 米 · 山货顺铁轨南下进城</text>
      <text x="678" y="114" text-anchor="middle" font-size="13.5" font-weight="700" fill="#8a6434" stroke="#f7f2e7" stroke-width="5.5" paint-order="stroke">鲜菜瓜果与米面农资 · 搭返程车逆坡回山</text>

      <!-- 右上角：安宁河谷终点标尺 -->
      <circle cx="1034" cy="131" r="5.2" fill="#1e4637" stroke="#f7f2e7" stroke-width="2"/>
      <text x="1308" y="106" text-anchor="end" font-size="25" font-weight="900" fill="#1e4637" font-family="TitleSerif,serif" stroke="#f7f2e7" stroke-width="6.5" paint-order="stroke">1,518 m</text>
      <text x="1308" y="134" text-anchor="end" font-size="16" font-weight="700" fill="#1f1a17" stroke="#f7f2e7" stroke-width="5.5" paint-order="stroke">安宁河谷 · 冕宁泸沽 / 西昌大市</text>

      <!-- 画面中段：绿皮慢车精准轻标 -->
      <line x1="782" y1="454" x2="824" y2="404" stroke="#1e4637" stroke-width="1.6" stroke-dasharray="3 3"/>
      <circle cx="780" cy="456" r="4" fill="#1e4637" stroke="#f7f2e7" stroke-width="1.8"/>
      <text x="832" y="396" font-size="16" font-weight="800" fill="#1e4637" stroke="#f7f2e7" stroke-width="6.5" paint-order="stroke">V6533 / V6534 绿皮慢车</text>
      <text x="832" y="418" font-size="13.5" font-weight="600" fill="#595249" stroke="#f7f2e7" stroke-width="6" paint-order="stroke">沿老成昆展线盘山穿桥而下</text>

      <!-- 画面底缘三组产地风物轻注（高对比宣纸描边，不遮挡主体手绘） -->
      <line x1="120" y1="686" x2="120" y2="715" stroke="#a62c22" stroke-width="1.4" stroke-dasharray="2.5 2.5"/>
      <circle cx="120" cy="684" r="3.5" fill="#a62c22" stroke="#f7f2e7" stroke-width="1.5"/>
      <text x="34" y="738" font-size="14.5" font-weight="700" fill="#a62c22" stroke="#f7f2e7" stroke-width="6.5" paint-order="stroke">越西甜樱桃 · 沙马拉达花椒 · 高山土豆</text>

      <line x1="398" y1="688" x2="398" y2="715" stroke="#1e4637" stroke-width="1.4" stroke-dasharray="2.5 2.5"/>
      <circle cx="398" cy="686" r="3.5" fill="#1e4637" stroke="#f7f2e7" stroke-width="1.5"/>
      <text x="358" y="738" font-size="14.5" font-weight="700" fill="#1f1a17" stroke="#f7f2e7" stroke-width="6.5" paint-order="stroke">尼波黑山羊 · 鹅蛋 · 大蓟根</text>

      <line x1="1152" y1="686" x2="1152" y2="715" stroke="#8a6434" stroke-width="1.4" stroke-dasharray="2.5 2.5"/>
      <circle cx="1152" cy="684" r="3.5" fill="#8a6434" stroke="#f7f2e7" stroke-width="1.5"/>
      <text x="1310" y="738" text-anchor="end" font-size="14.5" font-weight="700" fill="#8a6434" stroke="#f7f2e7" stroke-width="6.5" paint-order="stroke">泸沽天天大集 · 鲜蔬橘子 · 米面油农具</text>
    </svg>`;

    box.innerHTML = `<div class="fw-pano-wrap">
      <div class="fw-pano-stage">
        <img class="fw-pano-img" src="img/gm/fw-map.webp" width="1344" height="756" alt="大凉山全景鸟瞰手绘风物地图" loading="lazy">
        ${svgOverlay}
      </div>
      <div class="fw-mob-strip" aria-label="海拔落差与双向风物摘要">
        <div><b>2,290m 高寒山地</b><span>红峰 · 沙马拉达 · 尼波 · 越西：甜樱桃、花椒、高山土豆、黑山羊、鹅蛋、大蓟根</span></div>
        <div><b>V6533 / V6534</b><span>老成昆展线绿皮慢车，海拔落差 772 米，山货南下进城 ⇄ 鲜菜农资回山</span></div>
        <div><b>1,518m 安宁河谷</b><span>冕宁泸沽 · 西昌：露天大集、新鲜蔬果、橘子、米面油与农具</span></div>
      </div>
      <div class="fw-notes-2">
        <div class="fw-note-col is-south">
          <b>↓ 顺坡南下 · 高寒山货进城变现</b>
          <p>越西甜樱桃比省内主产区早熟 10–15 天；尼波黑山羊免费乘 14 号专厢；沙马拉达百余公斤花椒坐慢车不到 10 元（汽车需 200 多元）；普雄鹅蛋村收 4 元、西昌卖 4.5–5 元。</p>
        </div>
        <div class="fw-note-col is-north">
          <b>↑ 逆坡北上 · 河谷鲜菜与农资回山</b>
          <p>冕宁站出站步行约 10 分钟即达泸沽综合贸易中心，鲜菜、米面油与化肥农具搭返程车背回高寒村寨；老乡马伍呷两天一循环，运 100 斤橘子进尼波，再带高山土豆回泸沽。</p>
        </div>
      </div>
    </div>`;
  };

  /* ---------- 图 6 下：原版手绘真皮手帐本（img/gm/journal.webp）× 拼贴风真实手帐内页 ---------- */
  INTER.journal = box => {
    const items = D.t29 && D.t29.fieldJournal;
    if (!items || !items.length) return;
    let cur = 0;

    const TAPE_CLS = ['tape-green', 'tape-red', 'tape-gold', 'tape-ink', 'tape-green'];
    const ROTS = ['-2.2deg', '1.8deg', '-1.8deg', '2.0deg', '-1.6deg'];
    const STICKY = [
      { l1: '普雄站 · 1,881m', l2: '07:15 始发' },
      { l1: '尼波站 · 2,141m', l2: '07:56 到 · 07:58 开' },
      { l1: '喜德站 · 1,845m', l2: '09:48 到 · 305分窗' },
      { l1: '冕宁站 · 1,653m', l2: '10:22 到 · 235分窗' },
      { l1: '西昌站 · 1,518m', l2: '11:10 到 · 132分窗' }
    ];
    const RECEIPTS = [
      { h: '实测行情便签', rows: [['鹅蛋村收 → 城卖', '¥4.0 → ¥4.5–5.0'], ['9 号车厢台阶高', '约 1.2 米（搭手上车）']] },
      { h: '尼波·沙马拉达底账', rows: [['0–14 岁儿童占比', '36.72% / 36.64%'], ['百斤花椒运费', '慢车 <¥10 vs 汽车 ¥200+']] },
      { h: '周末通学账单', rows: [['喜德每周往返学生', '超 700 名（占客流七成）'], ['1–3 号学习车厢', '图书 8,000–8,800 册']] },
      { h: '泸沽双向周转', rows: [['出站步行到大集', '约 10 分钟（天天开市）'], ['马伍呷两天循环', '运 100 斤橘子换土豆']] },
      { h: '西昌返程节拍', rows: [['西昌南站长停', '24 分钟（近马道市）'], ['2024 彝历新年', '日均 2,800+ 人次']] }
    ];
    const miniElevSvg = `<div class="jn-elev">
      <span>手绘爬坡记 · 普雄 → 红峰</span>
      <svg viewBox="0 0 260 62" width="260" height="62" aria-hidden="true">
        <path d="M14 45 Q68 34 92 27 T164 15 L242 9" fill="none" stroke="#a62c22" stroke-width="2" stroke-dasharray="4 3"/>
        <circle cx="14" cy="45" r="3.4" fill="#1e4637"/><circle cx="92" cy="27" r="3.8" fill="#a62c22"/><circle cx="164" cy="15" r="3.8" fill="#a62c22"/><circle cx="242" cy="9" r="4.2" fill="#a62c22"/>
        <text x="12" y="59" font-size="9.2" fill="#595249">普雄 1881m</text>
        <text x="92" y="42" font-size="9.2" font-weight="700" fill="#a62c22" text-anchor="middle">尼波 2141m</text>
        <text x="164" y="33" font-size="9.2" fill="#7a7165" text-anchor="middle">乐武 2232m</text>
        <text x="252" y="23" font-size="9.2" font-weight="700" fill="#a62c22" text-anchor="end">红峰 2290m</text>
      </svg>
    </div>`;

    const tabsHtml = items.map((it, i) => `
      <button type="button" data-i="${i}" aria-pressed="${i === 0}">
        <em>${it.idx}</em><span>${it.place.split(/[（ →]/)[0]}</span>
      </button>`).join('');

    const SKETCHES = [
      `<div class="jn-elev"><span>清晨站台记 · 07:15 始发</span><svg viewBox="0 0 260 58" width="260" height="58" aria-hidden="true"><path d="M12 42 H248" stroke="#1e4637" stroke-width="2"/><path d="M12 45 H248" stroke="#c48e32" stroke-width="1" stroke-dasharray="5 4"/><circle cx="38" cy="42" r="4" fill="#a62c22"/><circle cx="130" cy="42" r="3.2" fill="#1e4637"/><circle cx="222" cy="42" r="3.2" fill="#1e4637"/><text x="38" y="28" font-size="9.5" font-weight="700" fill="#a62c22" text-anchor="middle">普雄 07:15</text><text x="130" y="28" font-size="9.2" fill="#7a7165" text-anchor="middle">13号彝绣车厢</text><text x="222" y="28" font-size="9.2" fill="#1e4637" text-anchor="middle">西昌 11:10</text></svg></div>`,
      miniElevSvg,
      `<div class="jn-elev"><span>每周通学节拍 · 喜德站</span><svg viewBox="0 0 260 58" width="260" height="58" aria-hidden="true"><path d="M26 22 C88 8, 172 8, 234 22" fill="none" stroke="#1e4637" stroke-width="1.8" stroke-dasharray="4 3"/><path d="M234 38 C172 52, 88 52, 26 38" fill="none" stroke="#a62c22" stroke-width="1.8"/><circle cx="26" cy="30" r="4" fill="#1e4637"/><circle cx="234" cy="30" r="4" fill="#a62c22"/><text x="130" y="13" font-size="9.2" font-weight="700" fill="#1e4637" text-anchor="middle">周五 14:53 · 放学回家</text><text x="130" y="54" font-size="9.2" font-weight="700" fill="#a62c22" text-anchor="middle">周日 09:48 · 背书包返校</text></svg></div>`,
      `<div class="jn-elev"><span>两天一循环 · 泸沽 ⇄ 尼波</span><svg viewBox="0 0 260 58" width="260" height="58" aria-hidden="true"><path d="M36 22 H224" stroke="#c48e32" stroke-width="2"/><path d="M224 38 H36" stroke="#1e4637" stroke-width="2"/><circle cx="36" cy="30" r="4" fill="#8a6434"/><circle cx="224" cy="30" r="4" fill="#1e4637"/><text x="130" y="16" font-size="9.2" font-weight="700" fill="#8a6434" text-anchor="middle">第 1 天 · 运 100 斤橘子进尼波</text><text x="130" y="52" font-size="9.2" font-weight="700" fill="#1e4637" text-anchor="middle">第 2 天 · 带高山土豆回泸沽</text></svg></div>`,
      `<div class="jn-elev"><span>赶集返程缝隙 · 132 分钟</span><svg viewBox="0 0 260 58" width="260" height="58" aria-hidden="true"><path d="M20 34 H240" stroke="#e2d9c8" stroke-width="4" stroke-linecap="round"/><path d="M20 34 H240" stroke="#a62c22" stroke-width="4" stroke-dasharray="150 220" stroke-linecap="round"/><circle cx="20" cy="34" r="4" fill="#1e4637"/><circle cx="240" cy="34" r="4" fill="#a62c22"/><text x="20" y="20" font-size="9.5" font-weight="700" fill="#1e4637">11:10 到西昌</text><text x="130" y="52" font-size="9.5" font-weight="700" fill="#a62c22" text-anchor="middle">卖鹅蛋 · 买米油 · 132 分钟</text><text x="240" y="20" font-size="9.5" font-weight="700" fill="#a62c22" text-anchor="end">13:22 北返</text></svg></div>`
    ];
    const STOP_NAMES = ['普雄', '尼波', '喜德', '冕宁', '西昌'];
    const renderSpread = (it, i) => {
      const rc = RECEIPTS[i], st = STICKY[i];
      return `<div class="paper jn-paper">
        <div class="leaf leaf-l jn-left">
          <div class="jn-meta"><b>${it.idx}</b><span>${it.township.split(' · ')[0]}</span></div>
          <h4>${it.place}${it.yi ? `<span class="fj-yi" lang="ii">${it.yi}</span>` : ''}</h4>
          <p class="jn-pop">常住 ${it.pop}</p>
          <div class="jn-hand-wrap">
            <span class="jn-k">${it.ledgerTitle}</span>
            <p class="jn-hand"><mark>${it.realQuote}</mark></p>
          </div>
          <div class="jn-notes">
            <div class="jn-rc-h">${rc.h}</div>
            ${rc.rows.map(r => `<div class="jn-nline"><span>${r[0]}</span><i></i><b>${r[1]}</b></div>`).join('')}
          </div>
          ${SKETCHES[i]}
        </div>
        <div class="leaf leaf-r jn-right">
          <div class="memo jn-memo"><div><b>${st.l1}</b><span>${st.l2}</span></div></div>
          <div class="jn-stamp">${it.stamp.replace('\n', '<br>')}</div>
          <figure class="jn-pic" style="--rot:${ROTS[i]}">
            <i class="jn-tape ${TAPE_CLS[i]}"></i>
            <img src="img/gm/${it.art}" alt="${it.artCap}" loading="lazy">
            <figcaption>${it.artCap}</figcaption>
          </figure>
          <div class="jn-stub">
            <div class="jn-st-top"><span>${it.ticket.code}</span><em>¥${it.ticket.price}</em></div>
            <div class="jn-st-mid"><b>${it.ticket.from}</b><i>→</i><b>${it.ticket.to}</b><small>${it.ticket.km}</small></div>
          </div>
        </div>
      </div>`;
    };

    box.innerHTML = `<div class="jn-head">
      <span class="nb-eyebrow">沿线手帐 · 翻开五站书签</span>
      <h4>从普雄到西昌：五站风物与真实运转手帐</h4>
    </div>
    <div class="jn-stage">
      <div class="choices jn-tabs" role="tablist" aria-label="翻阅五站手帐书签">${tabsHtml}</div>
      <div class="book" aria-live="polite">${renderSpread(items[0], 0)}</div>
    </div>`;

    const book = box.querySelector('.book');
    box.dataset.stop = STOP_NAMES[0];
    box.querySelector('.jn-tabs').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const idx = +b.dataset.i;
      if (idx === cur) return;
      cur = idx;
      box.dataset.stop = STOP_NAMES[idx];
      box.querySelectorAll('.jn-tabs button').forEach((x, j) => x.setAttribute('aria-pressed', String(j === idx)));
      book.innerHTML = renderSpread(items[idx], idx);
      window.dispatchEvent(new CustomEvent('journal-station', { detail: { name: STOP_NAMES[idx] } }));
    });
  };

  /* ---------- 图 7：1995 ↔ 2026 跨越三十一年的纸张拼贴（泛黄红头文件 × 今日 12.5 元硬板车票） ---------- */
  INTER.archive = (box, N) => {
    const a = D.t29 && D.t29.archive1995;
    if (!a) return;
    const W = Math.max(280, Math.round((N ? box.clientWidth : Math.min(box.clientWidth || 960, 960)) || 640));
    const H = 148, L2 = 12, R2 = W - 12, xR = v => L2 + v / 9.2 * (R2 - L2);
    const bars = [
      { label: '普速硬座基准（1995–2026 未调）', val: 1.0, txt: '1.00 倍（5.861 分/公里）', col: C.red },
      { label: '全国居民消费价格 CPI（30 年连乘）', val: 1.79, txt: '1.79 倍', col: C.gold },
      { label: '当代高铁二等座运价（对比慢车基准）', val: 7.95, txt: '7.2–8.7 倍（0.42–0.51 元/公里）', col: C.fast }
    ];
    let s = '';
    bars.forEach((b, idx) => {
      const y = 26 + idx * 44;
      const bw = Math.max(18, xR(b.val) - L2);
      s += T(L2, y - 8, b.label, { s: N ? 11.5 : 12.5, w: idx === 0 ? 700 : 500, f: idx === 0 ? C.red : C.ink });
      s += `<rect x="${L2}" y="${y}" width="${bw.toFixed(1)}" height="12" rx="2" fill="${b.col}" opacity="${idx === 0 ? 1 : .82}"/>`;
      const tx = L2 + bw + 8;
      const fitsRight = tx + 150 < W;
      s += T(fitsRight ? tx : R2, fitsRight ? y + 10.5 : y - 8, b.txt, { a: fitsRight ? 'start' : 'end', s: N ? 11 : 12, w: 700, f: b.col });
    });

    box.innerHTML = `<div class="ar-collage">
      <div class="ar-pair">
        <article class="ar-relic">
          <div class="ar-relic-bar"><span>${a.docNo}</span></div>
          <div class="ar-relic-body">
            <div class="ar-relic-top">
              <span class="ar-relic-org">${a.org}</span>
              <span class="ar-relic-seal">1995</span>
            </div>
            <div class="ar-relic-date">${a.date}</div>
            <div class="ar-relic-num"><b>5.861</b><span>分 / 人公里</span></div>
            <blockquote class="ar-relic-quote">${a.quote}</blockquote>
          </div>
        </article>
        <div class="ar-span" aria-hidden="true"><span>三十一年</span><i></i></div>
        <article class="ar-ticket-now">
          <div class="ar-tk-head"><span>V6533 · 普速硬座</span><em>2026</em></div>
          <div class="ar-tk-route"><b>普雄</b><i>→</i><b>西昌</b></div>
          <div class="ar-tk-price"><strong>¥12.5</strong><span>161 公里 · 邻站最低 2 元</span></div>
          <p class="ar-tk-sub">三十一年间，全国物价与交通速度早已换了坐标，唯独这张硬座票稳稳按住了山里人出门的门槛。</p>
        </article>
      </div>
      <div class="ar-simple-bars">${svg(W, H, s)}</div>
    </div>`;
  };

  /* ---------- 图 8：15 站接驳耗时分层静态精装地图（默认叠加 2031 规划高速 · 零按钮切换） ---------- */
  INTER.netmap = box => {
    const na = D.t29 && D.t29.netAccess;
    if (!na) return;
    const kpisHtml = na.kpis.map((k, idx) => `
      <div class="${idx === 2 ? 'is-alert' : ''}">
        <em>${k.k}</em>
        <b>${k.v}<i>${k.u}</i></b>
        <span>${k.s}</span>
      </div>`).join('');

    box.innerHTML = `<div class="nm-wrap">
      <div class="nm-bar">
        <div class="nm-tier-lg" aria-label="前往最近动车站驾车耗时图例">
          <span><i style="background:#1e4637"></i>&lt;30 分</span>
          <span><i style="background:#567867"></i>30–60 分</span>
          <span><i style="background:#c48e32"></i>60–90 分</span>
          <span><i style="background:#a62c22"></i>&gt;90 分（深山盲区）</span>
          <span class="nm-dash-lg"><i></i>2031 在建金西高速示意</span>
        </div>
      </div>
      <div class="nm-canvas-wrap"><canvas></canvas></div>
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
      strokeLine(na.jinxiLine, 2.4, '#c48e32', [6, 5], .72);
      strokeLine(na.lexiLine, 1.8, '#8a8275', [4, 5], .62);
      strokeLine(D.geo.S, 4.6, '#f7f2e7', null, .92);
      strokeLine(D.geo.S, 2.8, '#1e4637', null, .88);
      D.geo.neu.forEach(l => { strokeLine(l, 4.4, '#f7f2e7', null, .9); strokeLine(l, 2.6, '#595249', null, .92); });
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
      const lgH = 28, lgY = H - lgH;
      c.fillStyle = 'rgba(247,242,231,.94)'; c.fillRect(0, lgY, W, lgH);
      c.font = `600 ${isN ? 10.5 : 11.5}px "PingFang SC",sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillStyle = '#1e4637'; c.fillText('━ 老成昆慢车', 10, lgY + 14);
      c.fillStyle = '#595249'; c.fillText('━ 新成昆动车（□动车站）', isN ? 102 : 116, lgY + 14);
    };
    im.onload = draw;
    new ResizeObserver(() => draw()).observe(wrap);
    draw();
  };

  /* ---------- 图 9：《同在大凉山，四趟不同的出门》（零按钮 · 沿铁轨串联的四幅手绘生活场景） ---------- */
  INTER.matrix = box => {
    const scenes = [
      {
        num: '01',
        title: '轻装去西昌办事',
        badge: '新成昆动车已接住',
        cls: 'is-fast',
        img: 'emu1.webp',
        who: '不带大件行李，去州府看病、办事或转车去成都',
        fact: '冕宁站新老同站，24 分钟直达西昌西；喜德县城也可乘新能源公交转动车，轻装赶时间比慢车快得多。'
      },
      {
        num: '02',
        title: '牵着羊去喜德',
        badge: '慢车 14 号专厢免票',
        cls: 'is-slow',
        img: 'v-goat.webp',
        who: '69 岁的依火达拉牵着黑山羊，从尼波站去喜德县城送给亲戚',
        fact: '按现行铁路规章，活体禽畜严禁带上动车；只有 V6533 留出了人畜分离的 14 号专厢，鸡鸭牛羊免费同行。'
      },
      {
        num: '03',
        title: '背着山货去赶集',
        badge: '不绕山路 · 运费不到十元',
        cls: 'is-slow',
        img: 'v-eggs.webp',
        who: '沙马拉达的花椒农、尼波背大蓟根的阿妈，清晨带着百斤山货出山',
        fact: '从红峰绕 53.7 公里盘山路去换动车反而比慢车晚到 96 分钟；坐慢车背篓直接上车，花椒运费不到 10 元。'
      },
      {
        num: '04',
        title: '周五放学回家',
        badge: '每周 700+ 学生准点往返',
        cls: 'is-slow',
        img: 'car2.webp',
        who: '山里娃周五傍晚从县城回家，周日清晨再坐慢车回校',
        fact: '喜德西站动车全天仅 4 趟，而 V6533 不仅有 1–3 号学习车厢与 8,800 册图书，连沿线学校也按它的时刻调整周五放学。'
      }
    ];

    box.innerHTML = `<div class="sc4-wrap">
      <div class="sc4-rail" aria-hidden="true"></div>
      <div class="sc4-grid">${scenes.map(sc => `
        <article class="sc4-card ${sc.cls}">
          <div class="sc4-top"><span class="sc4-num">${sc.num}</span><em class="sc4-tag">${sc.badge}</em></div>
          <figure class="sc4-art"><img src="img/gm/${sc.img}" alt="${sc.title}" loading="lazy"></figure>
          <h4>${sc.title}</h4>
          <p class="sc4-who">${sc.who}</p>
          <p class="sc4-fact">${sc.fact}</p>
        </article>`).join('')}</div>
    </div>`;
  };

  /* ---------- 全国 81 对公益慢火车静态 9×9=81 剪影阵 ＋ 4 条代表线路（零筛选按钮） ---------- */
  INTER.nation81 = box => {
    const n81 = D.t29 && D.t29.national81;
    if (!n81) return;
    const dots = [];
    n81.bureaus.forEach((b, bi) => {
      for (let k = 0; k < b.count; k++) {
        dots.push({ color: bi === 0 && k === 0 ? '#a62c22' : '#295745', isV6533: bi === 0 && k === 0 });
      }
    });
    const cells = dots.map((d, idx) => {
      const col = idx % 9, row = Math.floor(idx / 9);
      const x = 8 + col * 34, y = 8 + row * 24;
      return `<g class="n81-dot${d.isV6533 ? ' is-v' : ''}" transform="translate(${x},${y})">
        <rect x="0" y="2" width="26" height="14" rx="3" fill="${d.color}" opacity="${d.isV6533 ? 1 : .78}"/>
        <rect x="4" y="5" width="4.5" height="4" rx=".8" fill="#f7f2e7"/>
        <rect x="10.8" y="5" width="4.5" height="4" rx=".8" fill="#f7f2e7"/>
        <rect x="17.5" y="5" width="4.5" height="4" rx=".8" fill="#f7f2e7"/>
        <circle cx="6.5" cy="17.5" r="1.7" fill="${d.color}"/><circle cx="19.5" cy="17.5" r="1.7" fill="${d.color}"/>
      </g>`;
    }).join('');

    const samples = [
      ['大凉山 · 彝乡情', 'V6533/4 · 普雄—攀枝花南', '硬座 2–26.5 元 · 14 号专厢免票运牲口', true],
      ['秦岭深处 · 通学车', 'V7001/2 · 宝鸡—广元', '穿行秦岭 33 站 · 沿线山乡孩子的移动教室'],
      ['湘西武陵 · 赶集车', '7272/1 · 怀化—梅江', '起步 2 元 · 挑担卖菜的跨省流动集市'],
      ['长白林海 · 雪原车', '4245/6 · 通化—长白山', '穿行林区小站 · 青沟子站“一个人也要等”']
    ];

    box.innerHTML = `<div class="n81-wrap">
      <div class="n81-kpis n81-kpis-3">
        <div class="is-red"><b>81<i>对</i></b><span>全国开行公益性慢火车</span></div>
        <div><b>21<i>省区市</i></b><span>穿行偏远山区与林海戈壁</span></div>
        <div><b>530+<i>车站</i></b><span>每天准点兑现的公益停靠</span></div>
      </div>
      <div class="n81-body">
        <div class="n81-grid-box">
          <div class="n81-sub">每一枚小绿皮代表全国 1 对公益慢火车（9×9 = 81 对 · 朱砂红为大凉山 V6533）</div>
          <svg viewBox="0 0 320 226" role="img" aria-label="全国 81 对公益性慢火车 9乘9 真实点阵图">${cells}</svg>
        </div>
        <ul class="n81-samples" aria-label="全国代表性公益慢火车">
          ${samples.map(([title, code, desc, hi]) => `<li${hi ? ' class="is-v"' : ''}>
            <div class="n81-s-top"><b>${title}</b><span>${code}</span></div>
            <p>${desc}</p>
          </li>`).join('')}
        </ul>
      </div>
    </div>`;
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
      const desktopDirect = matchMedia('(pointer: fine)').matches && 'download' in save;
      if (desktopDirect) return;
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
