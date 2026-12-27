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

  /* ---------- 图 4：《老成昆 376 公里·六县市真实地理风物地图》＋《1–12 月四季风物客流月历》 ---------- */
  INTER.produce = box => {
    const ZONES = [
      {
        idx: '01', name: '越西 · 普雄段', elev: '1,881–2,051 米', col: '#a62c22', lat: 28.52, lon: 102.65,
        tag: '高寒起步 · 南下山货源头', img: 'pr-yuexi.webp',
        items: [
          ['越西甜樱桃', '地标'], ['越西贡椒', '地标'], ['越西苹果', '地标'],
          ['高山红皮土豆'], ['野生蕨菜'], ['普雄土鸡·鹅蛋'], ['呷古村彝绣', '非遗']
        ],
        note: '甜樱桃比省内主产区早熟 10–15 天；鹅蛋村收 4 元、西昌卖 4.5–5 元'
      },
      {
        idx: '02', name: '喜德 · 尼波 / 沙马拉达段', elev: '1,845–2,290 米', col: '#a62c22', lat: 28.31, lon: 102.50,
        tag: '全线海拔脊线 · 畜牧与花椒重镇', img: 'v-goat.webp',
        items: [
          ['黑山羊·年猪', '专厢'], ['沙马拉达花椒'], ['大蓟根'], ['凉山黑苦荞', '地标'],
          ['喜德阉鸡', '地标'], ['牛肝菌·羊肚菌'], ['土蜂蜜·核桃'], ['查尔瓦羊毛'], ['彝族漆器', '非遗']
        ],
        note: '百余公斤花椒坐慢车不到 10 元（汽车 200+ 元）；大蓟根 400 元/篓'
      },
      {
        idx: '03', name: '冕宁 · 泸沽段', elev: '1,653 米', col: '#1e4637', lat: 28.31, lon: 102.25,
        tag: '双向集散枢纽 · 返程补给起点', img: 'pr-valley.webp',
        items: [
          ['冕宁火腿', '非遗'], ['泸宁鸡', '地标'], ['建昌板鸭', '地标'], ['河谷柑橘'],
          ['新鲜蔬菜', '回山'], ['米面油·化肥', '回山'], ['土豆种子·农机', '回山']
        ],
        note: '出站步行 10 分钟达泸沽天天大集；马伍呷运 100 斤橘子换尼波土豆'
      },
      {
        idx: '04', name: '西昌段', elev: '1,518 米', col: '#295745', lat: 27.88, lon: 102.22,
        tag: '安宁河谷州府大市 · 终极变现地', img: 'v-eggs.webp',
        items: [
          ['大兴蒜薹', '地标'], ['红皮洋葱'], ['西昌葡萄'], ['西昌钢鹅'],
          ['马道农贸早市', '回山'], ['日用百货', '回山']
        ],
        note: '西昌南站长停 24 分钟、距马道市 200 米；大宗葡萄已走“甬凉号”冷链'
      },
      {
        idx: '05', name: '德昌段', elev: '1,380 米', col: '#8a6434', lat: 27.40, lon: 102.18,
        tag: '安宁河谷中段 · 果桑与贡米带', img: '',
        items: [
          ['德昌桑椹', '地标'], ['德昌香米', '地标'], ['早春枇杷'], ['建昌板鸭', '地标']
        ],
        note: '光热充沛，每年 3 月中下旬早熟桑椹与枇杷陆续上市'
      },
      {
        idx: '06', name: '米易 · 攀枝花南段', elev: '1,000–1,200 米', col: '#c48e32', lat: 26.88, lon: 102.05,
        tag: '攀西干热河谷 · 南亚热带阳光果园', img: '',
        items: [
          ['攀枝花晚熟芒果', '地标'], ['早春枇杷', '地标'], ['米易红糖', '地标'],
          ['米易何首乌', '地标'], ['冬春草莓'], ['反季节早市蔬菜']
        ],
        note: '全国纬度最北晚熟芒果带与冬春反季菜园，与北段高寒山坡相差超 1,200 米'
      }
    ];

    const SEASONS = [
      ['1月', '寒假返乡·年货备办', '腊肉·干果·对联'],
      ['2月', '普雄年货集市', '土鸡·鹅蛋·彝绣'],
      ['3月', '春耕备播·山菜冒芽', '香椿·折耳根·桑椹'],
      ['4月', '早果上市', '越西早熟甜樱桃'],
      ['5月', '河谷鲜果与农资', '早春枇杷·化肥菜苗'],
      ['6月', '山珍采挖', '大蓟根 400元/篓·蕨菜', true],
      ['7月', '火把节近2000人/趟', '沙马拉达花椒盛采', true],
      ['8月', '开学季学生占七成', '牛肝菌·羊肚菌·被褥', true],
      ['9月', '秋收上车', '红皮土豆·越西苹果'],
      ['10月', '丰收赶集', '核桃·石榴·黑苦荞'],
      ['11月', '彝历新年日均2800+', '年猪·黑山羊·红桶肉', true],
      ['12月', '双向岁末周转', '泸沽橘子换尼波土豆']
    ];

    const zonesHtml = ZONES.map(z => `
      <div class="gm-zone" style="--zc:${z.col}">
        <div class="gm-z-head">
          <span class="gm-z-idx">${z.idx}</span>
          <h4>${z.name}</h4>
          <em>${z.elev}</em>
          <small>${z.tag}</small>
        </div>
        <div class="gm-z-body">
          <div class="gm-tags">${z.items.map(([n, b]) => `<span class="gm-tag${b === '地标' ? ' is-gi' : b === '非遗' ? ' is-ich' : b === '回山' ? ' is-ret' : b === '专厢' ? ' is-car' : ''}">${n}${b ? `<i>${b}</i>` : ''}</span>`).join('')}</div>
          ${z.img ? `<img class="gm-z-img" src="img/gm/${z.img}" alt="${z.name}" loading="lazy">` : ''}
        </div>
        <p class="gm-z-note">${z.note}</p>
      </div>`).join('');

    const calHtml = SEASONS.map(([m, ev, goods, hi]) => `
      <div class="gm-m${hi ? ' is-hi' : ''}">
        <b>${m}</b>
        <em>${ev}</em>
        <span>${goods}</span>
      </div>`).join('');

    box.innerHTML = `<div class="gm-wrap">
      <div class="gm-legend">
        <span><i class="lg-gi">地标</i>国家地理标志产品</span>
        <span><i class="lg-ich">非遗</i>民族与地方非遗</span>
        <span><i class="lg-ret">回山</i>河谷北上回流物资</span>
        <em>共收录沿线 6 县市 34 种核实风物</em>
      </div>
      <div class="gm-main">
        <div class="gm-map-col">
          <div class="gm-map-box"><canvas></canvas></div>
          <p class="gm-map-cap">老成昆 V6533 全线 376 公里真实走向（28.52°N → 26.47°N）· 红点为海拔 ≥2,000 米深山脊线</p>
        </div>
        <div class="gm-zones-col">${zonesHtml}</div>
      </div>
      <div class="gm-cal">
        <div class="gm-cal-h"><b>车厢里的四季 · 1–12 月风物与客流轮转</b><span>底表核实 · 一年十二个月不停档</span></div>
        <div class="gm-cal-grid">${calHtml}</div>
      </div>
    </div>`;

    const mbox = box.querySelector('.gm-map-box'), cv = mbox.querySelector('canvas');
    const im = new Image();
    im.src = 'img/ui/relief2.webp';
    const [Nn, Ss, Ww, Ee] = D.geo.box;
    const draw = () => {
      const W = Math.max(240, Math.round(mbox.clientWidth)), isMob = window.innerWidth <= 860;
      const H = isMob ? Math.round(W * 0.92) : Math.max(660, Math.round(W * 1.95));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.cssText = `width:${W}px;height:${H}px`;
      const c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const [bN, bS, bW, bE] = [28.76, 26.32, 101.42, 103.05];
      const me = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360));
      const m0 = me(bN), m1 = me(bS);
      const sx = lo => (lo - bW) / (bE - bW) * W;
      const sy = la => (m0 - me(la)) / (m0 - m1) * H;

      if (im.complete && im.naturalWidth) {
        c.globalAlpha = .72;
        const x0 = sx(Ww), y0 = sy(Nn), x1 = sx(Ee), y1 = sy(Ss);
        c.drawImage(im, x0, y0, x1 - x0, y1 - y0);
        c.globalAlpha = 1;
      }
      const stroke = (pts, w, col, dash, al = 1) => {
        c.save(); c.globalAlpha = al; c.beginPath();
        pts.forEach((q, i) => i ? c.lineTo(sx(q[1]), sy(q[0])) : c.moveTo(sx(q[1]), sy(q[0])));
        c.lineWidth = w; c.strokeStyle = col; c.setLineDash(dash || []); c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.restore();
      };
      // 河流（安宁河等）
      Object.values(D.geo.riv).flat().forEach(r => stroke(r, 1.8, '#8ea6a3', null, .72));
      // 老成昆全程 376km 铁轨
      stroke(D.geo.S, 5.2, '#f7f2e7', null, .92);
      stroke(D.geo.S, 3.2, '#1e4637', null, .95);
      // 双向流向箭线（西侧南下、东侧北上）
      c.save();
      c.strokeStyle = '#1e4637'; c.lineWidth = 1.6; c.setLineDash([4, 4]); c.globalAlpha = .78;
      c.beginPath(); c.moveTo(W * .16, H * .14); c.lineTo(W * .16, H * .72); c.stroke();
      c.fillStyle = '#1e4637'; c.beginPath(); c.moveTo(W * .16, H * .74); c.lineTo(W * .16 - 4.5, H * .705); c.lineTo(W * .16 + 4.5, H * .705); c.fill();
      c.strokeStyle = '#c48e32'; c.beginPath(); c.moveTo(W * .88, H * .56); c.lineTo(W * .88, H * .16); c.stroke();
      c.fillStyle = '#c48e32'; c.beginPath(); c.moveTo(W * .88, H * .14); c.lineTo(W * .88 - 4.5, H * .175); c.lineTo(W * .88 + 4.5, H * .175); c.fill();
      c.restore();

      const vtxt = (txt, x0, y0, col) => {
        c.save(); c.font = '700 11px "PingFang SC",sans-serif'; c.fillStyle = col; c.textAlign = 'center';
        c.lineWidth = 3.5; c.strokeStyle = 'rgba(247,242,231,.94)';
        [...txt].forEach((ch, k) => { c.strokeText(ch, x0, y0 + k * 14); c.fillText(ch, x0, y0 + k * 14); });
        c.restore();
      };
      vtxt('山货顺坡南下', W * .10, H * .28, '#1e4637');
      vtxt('农资返程回山', W * .93, H * .24, '#8a6434');

      // 关键地理站点与编号标牌
      const PINS = [
        ['01 普雄 1881m', 28.5182, 102.6485, '#a62c22', -10, -4, 'right'],
        ['02 尼波·沙马拉达', 28.35, 102.52, '#a62c22', 10, 0, 'left'],
        ['喜德', 28.30, 102.42, '#a62c22', -10, 8, 'right'],
        ['03 冕宁·泸沽', 28.31, 102.25, '#1e4637', -10, -4, 'right'],
        ['04 西昌 1518m', 27.8804, 102.2223, '#295745', 10, 0, 'left'],
        ['05 德昌', 27.40, 102.18, '#8a6434', 10, 0, 'left'],
        ['06 米易', 26.89, 102.11, '#c48e32', 10, 0, 'left'],
        ['攀枝花南', 26.4714, 101.7464, '#c48e32', 10, -2, 'left']
      ];
      PINS.forEach(([txt, la, lo, col, dx, dy, align]) => {
        const u = sx(lo), v = sy(la);
        c.beginPath(); c.arc(u, v, 5, 0, 7); c.fillStyle = col; c.fill();
        c.lineWidth = 1.8; c.strokeStyle = '#f7f2e7'; c.stroke();
        c.font = '700 12px "PingFang SC",sans-serif'; c.textAlign = align; c.textBaseline = 'middle';
        c.lineWidth = 4; c.strokeStyle = 'rgba(247,242,231,.96)'; c.strokeText(txt, u + dx, v + dy);
        c.fillStyle = col; c.fillText(txt, u + dx, v + dy);
      });
    };
    im.onload = draw;
    new ResizeObserver(draw).observe(mbox);
    draw();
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
      {
        h: '普雄五维民生底账（表3 / T9核实）',
        rows: [
          ['鹅蛋村收 → 西昌卖', '¥4.0 → ¥4.5–5.0'],
          ['越西—普雄汽车价', '白天 ¥20 / 夜 ¥30–40'],
          ['2 月特色站台市集', '“时速40公里”年货集市'],
          ['13 号车厢手艺', '呷古村阿候热曲彝绣展馆']
        ]
      },
      {
        h: '尼波·沙马拉达底账（表3 / 七普 / T9）',
        rows: [
          ['0–14 岁儿童占比', '36.72% / 36.64%'],
          ['百斤花椒运费对比', '慢车 <¥10 vs 汽车 ¥200+'],
          ['大蓟根一篓行情', '¥400（汽车费大几十）'],
          ['2019 沙马拉达站路', '耗资 1544 万修通 2km']
        ]
      },
      {
        h: '喜德通学与集市底账（表3 / T8 / T9）',
        rows: [
          ['每周经站往返学生', '超 700 名（占全车七成）'],
          ['喜德 → 月华转车价', '慢车 ¥4 vs 汽车 ¥20'],
          ['周边场镇赶集节拍', '光明县城集 / 米市逢周五'],
          ['1–3 号学习车厢', '图书 8,000–8,800 册']
        ]
      },
      {
        h: '冕宁·泸沽双向周转（表3 / T8核实）',
        rows: [
          ['出站步行达泸沽集', '约 10 分钟（天天开市）'],
          ['马伍呷两天循环', '100 斤橘子换高山土豆'],
          ['平日 / 节日上下客', '100–400 / 节日上千人'],
          ['周边乡镇赶集日', '漫水湾 2·5·8 / 复兴 4·7']
        ]
      },
      {
        h: '西昌·西昌南返程底账（表3 / T8核实）',
        rows: [
          ['2024 彝历新年客流', '日均 2,800+ / 单趟近 2,000'],
          ['马道农贸市场距离', '西昌南出站 200 米（停24分）'],
          ['当天赶集返程缝隙', '11:10 到西昌 ↔ 13:22 北返'],
          ['两代列车长记忆', '阿妈怀里焐温的土鸡蛋']
        ]
      }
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
      `<div class="jn-elev"><span>每周通学节拍 · 喜德站</span><svg viewBox="0 0 260 62" width="260" height="62" aria-hidden="true"><path d="M26 27 C88 18, 172 18, 234 27" fill="none" stroke="#1e4637" stroke-width="1.8" stroke-dasharray="4 3"/><path d="M234 39 C172 48, 88 48, 26 39" fill="none" stroke="#a62c22" stroke-width="1.8"/><circle cx="26" cy="33" r="4" fill="#1e4637"/><circle cx="234" cy="33" r="4" fill="#a62c22"/><text x="130" y="13" font-size="9.2" font-weight="700" fill="#1e4637" text-anchor="middle">周五 14:53 · 放学回家</text><text x="130" y="58" font-size="9.2" font-weight="700" fill="#a62c22" text-anchor="middle">周日 09:48 · 背书包返校</text></svg></div>`,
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

  /* ---------- 图 8：《2025 四川真实分级路网 GIS × 乡村接驳盲区图》（直接绘制 T26 5,626 条真实道路） ---------- */
  INTER.netmap = box => {
    const na = D.t29 && D.t29.netAccess;
    if (!na) return;
    box.innerHTML = `<div class="nm-wrap">
      <div class="nm-bar">
        <div class="nm-tier-lg" aria-label="2025 四川真实路网层级与接驳耗时图例">
          <span class="nm-ln-lg"><i style="background:#c48e32;height:3px"></i>高速/快速路（773段）</span>
          <span class="nm-ln-lg"><i style="background:#7d6042;height:2px"></i>主次干道（1,809段）</span>
          <span class="nm-ln-lg"><i style="background:#b09778;height:1.5px"></i>郊区乡村路（3,044段）</span>
          <span class="nm-dash-lg"><i></i>2031 在建金西高速</span>
          <span><i style="background:#a62c22"></i>&gt;90分深山盲区</span>
        </div>
      </div>
      <div class="nm-canvas-wrap"><canvas></canvas></div>
      <div class="nm-bus-strip" aria-label="T9 真实乡村客运班线与慢车实测对照">
        <div>
          <b>越西 ↔ 普雄（35 公里）</b>
          <p>乡村面包车白天 20 元、夜间涨至 30–40 元；V6533 普雄直达西昌 161 公里硬座只要 12.5 元。</p>
        </div>
        <div>
          <b>喜德 ↔ 月华（通学段）</b>
          <p>两地间无直达汽车，转车合计花费 20 元；坐慢车仅需 4 元，学生每周往返省下 32 元生活费。</p>
        </div>
        <div>
          <b>沙马拉达（海拔 2,222 米）</b>
          <p>2019 年才耗资 1,544 万元修通 2 公里通站公路；百余公斤花椒坐汽车路费 200 多元，慢车不到 10 元。</p>
        </div>
      </div>
    </div>`;

    const wrap = box.querySelector('.nm-canvas-wrap'), cv = wrap.querySelector('canvas');
    const im = new Image();
    im.src = 'img/ui/relief-hi.webp';
    const HB = [28.84467, 27.68353, 101.95312, 103.00781];
    const F = Object.fromEntries(D.geo.fast.map(f => [f[0], f]));
    const byS = n => D.stops.find(s => s.n === n);
    const tierCol = rm => rm < 30 ? '#1e4637' : rm < 60 ? '#567867' : rm < 90 ? '#c48e32' : '#a62c22';

    const draw = () => {
      const W = Math.max(280, Math.round(wrap.clientWidth)), isN = W < 540, H = Math.round(isN ? W * 0.98 : Math.min(540, W * 0.52));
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
        c.globalAlpha = .62;
        c.drawImage(im, sx(HB[2]), sy(HB[0]), sx(HB[3]) - sx(HB[2]), sy(HB[1]) - sy(HB[0]));
        c.globalAlpha = 1;
      }

      // 直接渲染 T26 2025年四川真实分类路网 GIS（3,044 乡村支路 + 1,809 主次干道 + 773 高速快速路）
      if (window.T26_ROADS) {
        const { origin, layers } = window.T26_ROADS;
        const drawLayer = (segs, w, col, al) => {
          if (!segs || !segs.length) return;
          c.save(); c.strokeStyle = col; c.lineWidth = w; c.globalAlpha = al; c.lineCap = 'round'; c.lineJoin = 'round';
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
        drawLayer(layers.rural, isN ? .7 : .9, '#9f8564', .46);
        drawLayer(layers.arterial, isN ? 1.15 : 1.45, '#7a5d3e', .66);
        drawLayer(layers.express, isN ? 2.1 : 2.6, '#c48e32', .85);
      }

      const strokeLine = (pts, w, col, dash, al = 1) => {
        c.save(); c.globalAlpha = al; c.beginPath();
        pts.forEach((q, i) => i ? c.lineTo(sx(q[1]), sy(q[0])) : c.moveTo(sx(q[1]), sy(q[0])));
        c.lineWidth = w; c.strokeStyle = col; c.setLineDash(dash || []); c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.restore();
      };
      strokeLine(na.jinxiLine, 2.5, '#c48e32', [6, 5], .88);
      strokeLine(D.geo.S, 5.0, '#f7f2e7', null, .92);
      strokeLine(D.geo.S, 3.0, '#1e4637', null, .94);
      D.geo.neu.forEach(l => { strokeLine(l, 4.4, '#f7f2e7', null, .9); strokeLine(l, 2.5, '#595249', null, .92); });

      D.stops.slice(0, 15).forEach(s => {
        if (!s.rm || s.rm < 90 || !F[s.f]) return;
        const u1 = sx(s.ll[1]), v1 = sy(s.ll[0]), u2 = sx(F[s.f][2]), v2 = sy(F[s.f][1]);
        c.save(); c.beginPath(); c.moveTo(u1, v1);
        c.quadraticCurveTo((u1 + u2) / 2 - 22, (v1 + v2) / 2 - 6, u2, v2);
        c.strokeStyle = '#a62c22'; c.lineWidth = 1.7; c.setLineDash([3, 4]); c.globalAlpha = .78; c.stroke(); c.restore();
      });
      D.stops.slice(0, 15).forEach(s => {
        const col = tierCol(s.rm || 0), big = s.rm >= 90;
        c.beginPath(); c.arc(sx(s.ll[1]), sy(s.ll[0]), big ? (isN ? 5.5 : 7) : (isN ? 4.2 : 5.2), 0, 7);
        c.fillStyle = col; c.fill();
        c.lineWidth = 1.8; c.strokeStyle = '#f7f2e7'; c.stroke();
      });
      const lab = (txt, lo, la, col, dx = 9, dy = 0, align = 'left', sz = isN ? 10.5 : 12.5) => {
        const u = sx(lo) + dx, v = sy(la) + dy;
        c.font = `700 ${sz}px "PingFang SC",sans-serif`;
        c.textAlign = align; c.textBaseline = 'middle';
        c.lineWidth = 4.5; c.strokeStyle = 'rgba(247,242,231,.96)'; c.strokeText(txt, u, v);
        c.fillStyle = col; c.fillText(txt, u, v);
      };
      const callout = (name, dx, dy) => {
        const st = byS(name);
        if (!st) return;
        const u0 = sx(st.ll[1]), v0 = sy(st.ll[0]), u1 = u0 + dx, v1 = v0 + dy;
        const col = tierCol(st.rm);
        c.save(); c.beginPath(); c.moveTo(u0 + 5, v0); c.lineTo(u1 - 3, v1);
        c.strokeStyle = col; c.lineWidth = 1.2; c.globalAlpha = .78; c.stroke(); c.restore();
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

      // 空间密度对比轻注
      if (!isN) {
        lab('安宁河谷路网密如蛛网 ↘', 102.11, 27.95, '#6d5336', 0, 0, 'right', 11.5);
        lab('↙ 高海拔深山路网骤疏', 102.86, 28.56, '#a62c22', 0, 0, 'right', 11.5);
      }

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

  /* ---------- 图 9：间断性过渡模式《四个大凉山人的出门路，为何殊途同归？》 ---------- */
  INTER.matrix = box => {
    const scenes = [
      {
        num: '01',
        title: '县城轻装办事乘客',
        badge: '新成昆动车已接住',
        cls: 'is-fast',
        img: 'emu1.webp',
        who: '不带大件行李，从冕宁、喜德去西昌看病办事或去成都',
        fact: '冕宁新老同站 24 分钟直达西昌西，喜德县城有新能源公交接驳——轻装赶时间，新路确实比慢车快得多。'
      },
      {
        num: '02',
        title: '69 岁尼波老乡 · 依火达拉',
        badge: '活畜禁上动车 · 靠 14 号专厢',
        cls: 'is-slow',
        img: 'v-goat.webp',
        who: '牵着一只黑山羊从尼波站出发，去喜德县城送给亲戚',
        fact: '铁路规章明令活体禽畜严禁带上动车；唯有 V6533 留出人畜分离的 14 号专厢免费托运，他直白地说“比汽车快，还省心”。'
      },
      {
        num: '03',
        title: '沙马拉达“花椒大王” · 吉克尔正',
        badge: '运费差 20 倍 · 慢车不到 10 元',
        cls: 'is-slow',
        img: 'i-pepper.webp',
        who: '每年盛夏用四五个背篼装一两百公斤花椒，送去冕宁、喜德卖',
        fact: '汽车人加几百公斤花椒路费要 200 多元，换动车更得绕 53.7 公里盘山路；搭 V6533 背篓直接上车，票价不到 10 元。'
      },
      {
        num: '04',
        title: '喜德瓦尔学校少年 · 阿的阿各们',
        badge: '每周 700+ 学生 · 慢车 4 元 vs 汽车 20 元',
        cls: 'is-slow',
        img: 'car2.webp',
        who: '周五傍晚背书包回家、周日清晨返校的深山初高中生',
        fact: '喜德到月华无直达汽车、转车需 20 元，慢车只要 4 元（每周省 32 元生活费）；1–3 号学习车厢配 8,800 册图书，连学校都为它调作息。'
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
      <div class="sc4-converge">
        <b>殊途同归：</b>新路接住了轻装快走的人，可只要背篓里装着山货、手里牵着牲口、放学要回深山的家，这趟慢火车依然是兜底的唯一选择。
      </div>
    </div>`;
  };

  /* ---------- 全国 81 对公益慢火车：《中国地势阶梯 × 六大山川褶皱上的 81 对慢火车》（取代 9×9 方块） ---------- */
  INTER.nation81 = box => {
    const folds = [
      {
        region: '大凉山 · 老成昆线', code: 'V6533/4', route: '普雄 — 攀枝花南',
        elev: '2,290m 高山脊线', fare: '2–26.5 元', hi: true,
        story: '14 号活畜专厢免费运羊鸡猪＋1–3 号学习车厢；沿线 14 座乘降所上车补票。'
      },
      {
        region: '南疆 · 塔克拉玛干南缘', code: '7556/7', route: '乌鲁木齐 — 和田',
        elev: '沙漠绿洲 1,960km', fare: '4 元起',
        story: '开设“列车巴扎”累计销售额超 180 万元；维吾尔族阿姐百余公斤葡萄干 1 小时卖光。'
      },
      {
        region: '秦巴山区 · 宝成线', code: 'V7001/2', route: '宝鸡 — 广元（33 站）',
        elev: '秦岭腹地 · 1958 开行', fare: '4 元起',
        story: '全国慢车第一号“小慢慢”，通学＋惠农车厢；86 岁王业厚车厢卖葱姜猪肉年入三四万。'
      },
      {
        region: '湘西武陵山 · 渝怀焦柳', code: '7272/1', route: '怀化 — 梅江',
        elev: '湘黔渝武陵褶皱', fare: '2 元起',
        story: '拆座椅腾菜筐、配电子秤；87 岁“怀化鱼爷爷”每天跨省坐慢车去铜仁卖鱼。'
      },
      {
        region: '长白林海 · 雪国列车', code: 'V6511/2 · 4245', route: '通化 — 临江 / 长白山',
        elev: '林区小站 · 61 桥 21 隧', fare: '穿行林海',
        story: '青沟子乘降所“一个人也要等”；班组建便民群，帮林区百姓预约捎带鸡蛋、蔬菜与药品。'
      },
      {
        region: '大兴安岭 · 兴安北极号', code: '6245/6', route: '加格达奇 — 古莲',
        elev: '零下 50℃ 极寒林海', fare: '1 元起',
        story: '停靠 65 个站所（43 个仅此一趟车停）；大雪封山时采山客与林区居民就医求学的生命线。'
      }
    ];

    const terraceSvg = `<svg class="n81-terrace-svg" viewBox="0 0 960 228" role="img" aria-label="中国地势阶梯与六大山川褶皱上的 81 对公益慢火车空间分布示意">
      <defs>
        <linearGradient id="trGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1e4637" stop-opacity=".18"/>
          <stop offset="100%" stop-color="#f7f2e7" stop-opacity=".02"/>
        </linearGradient>
      </defs>
      <!-- 三级阶梯背景参考带 -->
      <line x1="340" y1="22" x2="340" y2="196" stroke="#d8cebc" stroke-dasharray="3 4"/>
      <line x1="680" y1="22" x2="680" y2="196" stroke="#d8cebc" stroke-dasharray="3 4"/>
      <text x="170" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#7a7165">西部高海拔山原与沙漠边缘（第一 / 二阶梯过渡）</text>
      <text x="510" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#7a7165">中西部大山脉褶皱（第二阶梯 · 秦巴 / 乌蒙 / 武陵 / 太行）</text>
      <text x="820" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#7a7165">东北极寒林海与山岭</text>

      <!-- 地势剖面轮廓 -->
      <path d="M14 68 Q95 44 165 62 T310 92 Q410 104 495 114 T670 132 Q770 124 855 138 T946 154 L946 196 L14 196 Z" fill="url(#trGrad)"/>
      <path d="M14 68 Q95 44 165 62 T310 92 Q410 104 495 114 T670 132 Q770 124 855 138 T946 154" fill="none" stroke="#1e4637" stroke-width="2.4"/>

      <!-- 六大褶皱坐标针脚 -->
      <g>
        <circle cx="118" cy="54" r="6.5" fill="#a62c22" stroke="#f7f2e7" stroke-width="2.2"/>
        <text x="118" y="42" text-anchor="middle" font-size="12.5" font-weight="800" fill="#a62c22">大凉山 V6533</text>
        <text x="118" y="76" text-anchor="middle" font-size="10.5" fill="#a62c22" font-weight="600">2,290m · 成都局8对</text>

        <circle cx="255" cy="82" r="5" fill="#1e4637" stroke="#f7f2e7" stroke-width="1.8"/>
        <text x="255" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1f1a17">南疆戈壁 7556</text>
        <text x="255" y="102" text-anchor="middle" font-size="10.2" fill="#7a7165">乌鲁木齐—和田</text>

        <circle cx="425" cy="108" r="5.5" fill="#1e4637" stroke="#f7f2e7" stroke-width="1.8"/>
        <text x="425" y="92" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1f1a17">秦岭深处 V7001</text>
        <text x="425" y="128" text-anchor="middle" font-size="10.2" fill="#7a7165">西安局7对 · 33站</text>

        <circle cx="582" cy="122" r="5.5" fill="#1e4637" stroke="#f7f2e7" stroke-width="1.8"/>
        <text x="582" y="106" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1f1a17">湘西武陵 7272</text>
        <text x="582" y="142" text-anchor="middle" font-size="10.2" fill="#7a7165">跨湘黔渝赶集车</text>

        <circle cx="758" cy="132" r="5" fill="#1e4637" stroke="#f7f2e7" stroke-width="1.8"/>
        <text x="758" y="116" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1f1a17">长白林海 V6511</text>
        <text x="758" y="152" text-anchor="middle" font-size="10.2" fill="#7a7165">沈阳局7对 · 一人也等</text>

        <circle cx="886" cy="144" r="5" fill="#1e4637" stroke="#f7f2e7" stroke-width="1.8"/>
        <text x="886" y="128" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1f1a17">大兴安岭 6245</text>
        <text x="886" y="164" text-anchor="middle" font-size="10.2" fill="#7a7165">哈尔滨局9对 · -50℃</text>
      </g>

      <line x1="14" y1="196" x2="946" y2="196" stroke="#1f1a17" stroke-width="1" opacity=".35"/>
      <text x="480" y="216" text-anchor="middle" font-size="11.5" font-weight="600" fill="#595249">高铁连起的是平坦城市群；81 对公益慢火车像针脚一样，全部缝在中国地势阶梯与山川林海的褶皱里</text>
    </svg>`;

    box.innerHTML = `<div class="n81-wrap">
      <div class="n81-kpis n81-kpis-3">
        <div class="is-red"><b>81<i>对</i></b><span>全国开行公益性慢火车</span></div>
        <div><b>21<i>省区市</i></b><span>覆盖大山、林海与沙漠边缘</span></div>
        <div><b>530+<i>车站</i></b><span>每天准点兑现的公益停靠</span></div>
      </div>
      <div class="n81-terrace">${terraceSvg}</div>
      <div class="n81-folds-grid">${folds.map(f => `
        <article class="n81-fold${f.hi ? ' is-v' : ''}">
          <div class="n81-f-top"><b>${f.region}</b><span>${f.code}</span></div>
          <div class="n81-f-meta">${f.route} · ${f.elev} · <em>${f.fare}</em></div>
          <p>${f.story}</p>
        </article>`).join('')}</div>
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
