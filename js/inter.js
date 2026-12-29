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

  /* ---------- 图 4：《老成昆 376 公里·全幅真实地理风物图谱》＋《四季车厢·客流波峰 × 应季风物长卷》 ---------- */
  INTER.produce = box => {
    const SPECIES = [
      // ① 越西 · 普雄高寒坡（1,881–2,051m）
      { id: 'cherry', name: '越西甜樱桃', badge: '地标', tier: 'hi', zone: '越西 · 普雄', img: 'cherry.webp', x: 76.5, y: 9.5, to: [28.52, 102.65], note: '越西甜樱桃比省内主产区早熟 10–15 天，4–5 月顺着老成昆南下进城。' },
      { id: 'apple', name: '越西苹果', badge: '地标', tier: 'hi', zone: '越西 · 普雄', img: 'apple.webp', x: 89.0, y: 10.5, to: [28.48, 102.66], note: '高海拔昼夜温差大，越西红富士秋季经普雄、上普雄一带背上车厢。' },
      { id: 'potato', name: '高山红皮土豆', badge: '', tier: 'hi', zone: '越西 · 普雄', img: 'potato.webp', x: 76.5, y: 21.8, to: [28.40, 102.64], note: '越西与沙马拉达主粮与山货，常与河谷柑橘在泸沽—尼波间双向循环。' },
      { id: 'embroidery', name: '呷古村彝绣', badge: '非遗', tier: 'hi', zone: '越西 · 普雄', img: 'embroidery.webp', x: 89.2, y: 22.4, to: [28.52, 102.65], note: '普雄镇呷古村被誉为“成昆线上彝绣第一村”，2 月年货集市上车展销。' },

      // ② 喜德 · 尼波 / 沙马拉达脊线（1,845–2,290m，全线最高）
      { id: 'goat', name: '凉山黑山羊', badge: '专厢', tier: 'hi', zone: '喜德脊线', img: 'goat.webp', x: 67.5, y: 35.0, to: [28.34, 102.63], note: '尼波、月华一带老乡牵羊上车，14 号“慢车牧歌”专厢免费托运、人畜分离。' },
      { id: 'pig', name: '乌金年猪', badge: '专厢', tier: 'hi', zone: '喜德脊线', img: 'pig.webp', x: 78.8, y: 34.8, to: [28.30, 102.62], note: '11 月彝历新年前后，小猪与年猪肉装进编织袋与专厢，走亲访友必不可少。' },
      { id: 'pepper', name: '沙马拉达花椒', badge: '地标', tier: 'hi', zone: '喜德脊线', img: 'pepper.webp', x: 90.0, y: 35.2, to: [28.23, 102.56], note: '“花椒大王”吉克尔正用四五个背篼驮一两百公斤花椒坐慢车不到 10 元（汽车 200+ 元）。' },
      { id: 'dajigen', name: '大蓟根', badge: '400元/篓', tier: 'hi', zone: '喜德脊线', img: 'dajigen.webp', x: 67.2, y: 47.6, to: [28.34, 102.63], note: '尼波老乡阿依阿呷 6 月背一篓大蓟根去泸沽卖 400 元，“坐汽车光车费就要大几十元”。' },
      { id: 'buckwheat', name: '凉山黑苦荞', badge: '地标', tier: 'hi', zone: '喜德脊线', img: 'buckwheat.webp', x: 78.6, y: 47.6, to: [28.27, 102.46], note: '高寒山坡耐瘠作物，秋收后经尼波、喜德、冕山等小站进入州府与外地市场。' },
      { id: 'mushrooms', name: '牛肝菌·羊肚菌', badge: '', tier: 'hi', zone: '喜德脊线', img: 'mushrooms.webp', x: 89.8, y: 47.6, to: [28.21, 102.55], note: '7–8 月雨季深山采摘的新鲜菌子，清晨背上慢车直抵县城与西昌早市。' },
      { id: 'chicken_eggs', name: '喜德土鸡·鹅蛋', badge: '地标', tier: 'hi', zone: '喜德脊线', img: 'chicken_eggs.webp', x: 72.5, y: 60.2, to: [28.31, 102.40], note: '68 岁木科达尔莫村里 4 元收鹅蛋、坐慢车去西昌卖 4.5–5 元，一次背 100 个。' },
      { id: 'lacquer', name: '彝族漆器', badge: '非遗', tier: 'hi', zone: '喜德脊线', img: 'lacquer.webp', x: 86.2, y: 60.2, to: [28.31, 102.40], note: '喜德县为国家级非遗彝族漆器髹饰技艺核心产地，红黑黄三色深入沿线日常器物。' },

      // ③ 冕宁 · 泸沽枢纽（1,653m）＋ 返程回山物资
      { id: 'ham', name: '冕宁火腿', badge: '非遗', tier: 'mid', zone: '冕宁 · 泸沽', img: 'ham.webp', x: 12.2, y: 30.2, to: [28.29, 102.19], note: '冕宁传统腊味非遗，与泸宁鸡、建昌板鸭共同构成安宁河谷北端集市名产。' },
      { id: 'duck', name: '建昌板鸭', badge: '地标', tier: 'mid', zone: '冕宁 · 泸沽', img: 'duck.webp', x: 24.4, y: 30.2, to: [28.29, 102.19], note: '国家地理标志产品，泸沽与西昌集市常见年货与伴手礼。' },
      { id: 'tangerine', name: '河谷柑橘', badge: '', tier: 'mid', zone: '冕宁 · 泸沽', img: 'tangerine.webp', x: 36.4, y: 30.2, to: [28.29, 102.19], note: '商贩马伍呷在泸沽批发 100 斤橘子北上尼波卖，再驮土豆回泸沽，两天一循环。' },
      { id: 'veg_basket', name: '新鲜蔬菜', badge: '回山', tier: 'ret', zone: '返程北上回山', img: 'veg_basket.webp', x: 15.0, y: 41.2, to: [28.29, 102.19], note: '泸沽综合贸易中心距站步行仅 10 分钟，老乡卖完山货再采购河谷时蔬搭返程车回山。' },
      { id: 'rice_oil', name: '米面油·农资', badge: '回山', tier: 'ret', zone: '返程北上回山', img: 'rice_oil.webp', x: 29.2, y: 41.2, to: [28.29, 102.19], note: '春耕 3 月最密集：化肥、土豆种子、农膜、玉米粉碎机与米面粮油成袋运回高寒村寨。' },

      // ④ 西昌安宁河谷大市（1,518m）
      { id: 'garlic', name: '大兴蒜薹', badge: '地标', tier: 'mid', zone: '西昌安宁河谷', img: 'garlic.webp', x: 11.8, y: 57.0, to: [27.88, 102.22], note: '西昌安宁河谷早春标志蔬菜，马道农贸市场距西昌南站仅 200 米。' },
      { id: 'onion', name: '红皮洋葱', badge: '', tier: 'mid', zone: '西昌安宁河谷', img: 'onion.webp', x: 23.6, y: 57.0, to: [27.88, 102.22], note: '西昌坝区丰产蔬菜，支撑沿线州府与中小站之间的双向鲜菜供给。' },
      { id: 'grape', name: '西昌葡萄', badge: '地标', tier: 'mid', zone: '西昌安宁河谷', img: 'grape.webp', x: 35.6, y: 57.0, to: [27.88, 102.22], note: '大宗葡萄已走“甬凉号”冷链专列远销华东，但小农零散买卖仍靠慢车衔接山谷集市。' },

      // ⑤ 德昌（1,363m）& ⑥ 米易 · 攀枝花南（1,031–1,163m）
      { id: 'mulberry', name: '德昌桑椹', badge: '地标', tier: 'low', zone: '德昌河谷中段', img: 'mulberry.webp', x: 63.5, y: 74.2, to: [27.40, 102.19], note: '德昌安宁河谷光热充沛，每年 3 月中下旬早熟桑椹陆续上市。' },
      { id: 'loquat', name: '早春枇杷', badge: '地标', tier: 'low', zone: '德昌 · 米易', img: 'loquat.webp', x: 79.0, y: 74.2, to: [27.15, 102.25], note: '干热河谷早春鲜果代表，每年 4–5 月沿老成昆南段上市。' },
      { id: 'mango', name: '攀枝花芒果', badge: '地标', tier: 'low', zone: '米易 · 攀枝花南', img: 'mango.webp', x: 61.5, y: 88.0, to: [26.47, 101.75], note: '全国纬度最北的晚熟芒果带，与北段高寒山坡垂直落差超过 1,200 米。' },
      { id: 'sugar_pom', name: '米易红糖·石榴', badge: '地标', tier: 'low', zone: '米易 · 攀枝花南', img: 'sugar_pom.webp', x: 78.8, y: 88.0, to: [26.88, 102.11], note: '米易红糖与干热河谷石榴、冬春早市蔬菜，构成老成昆最南端阳光果蔬带。' }
    ];

    // 1–12 月四季风物与不同年份官方披露客流记录（零臆测月度曲线，标明各自年份与分母，不可横向比高低）
    const MONTHS = [
      { m: '1月', season: '冬', img: 'chicken_eggs.webp', up: '土鸡·鹅蛋', down: '年货礼盒', tag: '春运年货', sub: '鹅蛋 4→5 元/个' },
      { m: '2月', season: '冬', img: 'embroidery.webp', up: '年货·彝绣', down: '开学用品', tag: '普雄年货集', sub: '站台年货市集', badge: '2021 报道平日日均 700–800 人（全年口径）', col: '#1e4637' },
      { m: '3月', season: '春', img: 'rice_oil.webp', up: '鲜菜·桑椹', down: '化肥·种子', tag: '春耕备播', sub: '农资成袋回山' },
      { m: '4月', season: '春', img: 'cherry.webp', up: '甜樱桃·蒜薹', down: '果筐包装', tag: '早果上市', sub: '早熟 10–15 天' },
      { m: '5月', season: '春', img: 'loquat.webp', up: '枇杷·鲜菜', down: '农资建材', tag: '五一短途', sub: '河谷鲜果出山' },
      { m: '6月', season: '夏', img: 'dajigen.webp', up: '大蓟根·青椒', down: '烘干包装', tag: '山珍采挖', sub: '大蓟根 400元/篓' },
      { m: '7月', season: '夏', img: 'pepper.webp', up: '沙马拉达花椒', down: '冷鲜冰袋', tag: '火把节高峰', sub: '2020 报道花椒票 <10 元', badge: '节庆单趟峰值近 2,000 人（单趟口径）', col: '#a62c22', hi: true },
      { m: '8月', season: '夏', img: 'mushrooms.webp', up: '牛肝菌·羊肚菌', down: '被褥书包', tag: '秋季开学潮', sub: '喜德每周 700+ 生', badge: '2026 报道上学季学生可达全车七成（占比口径）', col: '#1e4637' },
      { m: '9月', season: '秋', img: 'potato.webp', up: '土豆·苹果', down: '冬衣书本', tag: '秋收上车', sub: '开学首个返乡周' },
      { m: '10月', season: '秋', img: 'buckwheat.webp', up: '黑苦荞·核桃', down: '婚嫁家电', tag: '丰收备年', sub: '国庆与彝年前备货' },
      { m: '11月', season: '冬', img: 'pig.webp', up: '年猪·山羊', down: '红桶肉酒', tag: '彝历新年峰', sub: '大牲畜设专道', badge: '2024 彝历新年日均 2,800+ 人次（节期日均）', col: '#a62c22', hi: true },
      { m: '12月', season: '冬', img: 'tangerine.webp', up: '柑橘⇄土豆', down: '年货对联', tag: '岁末双循环', sub: '百斤橘子两日一轮' }
    ];

    const badgeCls = b => b === '地标' ? 'is-gi' : b === '非遗' ? 'is-ich' : b === '回山' ? 'is-ret' : b === '专厢' ? 'is-car' : 'is-price';

    // 桌面端与手机端统一：24 枚水彩风物直接长在真实地形地图上（手机端横向宽卷轻滑，绝不拆成上下列表）
    const pinsHtml = SPECIES.map((sp, i) => `
      <button type="button" class="pa-node pa-${sp.tier}" data-idx="${i}" style="left:${sp.x}%;top:${sp.y}%" aria-label="${sp.name}：${sp.note}">
        <img src="img/produce/${sp.img}" alt="${sp.name}" loading="lazy">
        <span class="pa-lbl">${sp.name}${sp.badge ? `<i class="${badgeCls(sp.badge)}">${sp.badge}</i>` : ''}</span>
      </button>`).join('');

    // 1–12 月官方披露节庆节点时间轴（不绘制人为设定的月度折线，100% 尊重真实数据口径）
    const svgW = 1040, svgH = 128, padL = 44, padR = 44, axisY = 104;
    const mX = i => padL + (svgW - padL - padR) * (i / 11);
    const seasonBands = [
      { l: '冬 · 严寒备年', i0: 0, i1: 1.5, fill: 'rgba(138,100,52,.06)' },
      { l: '春 · 耕种早果', i0: 1.5, i1: 4.5, fill: 'rgba(30,70,55,.05)' },
      { l: '夏 · 采椒火把', i0: 4.5, i1: 7.5, fill: 'rgba(166,44,34,.05)' },
      { l: '秋 · 开学丰收', i0: 7.5, i1: 9.5, fill: 'rgba(196,142,50,.06)' },
      { l: '冬 · 彝年杀猪', i0: 9.5, i1: 11, fill: 'rgba(166,44,34,.06)' }
    ];
    const bandsSvg = seasonBands.map(b => {
      const x0 = b.i0 === 0 ? 12 : (mX(b.i0 - 0.5) + mX(b.i0 + 0.5)) / 2;
      const x1 = b.i1 === 11 ? svgW - 12 : (mX(b.i1 - 0.5) + mX(b.i1 + 0.5)) / 2;
      return `<rect x="${x0.toFixed(1)}" y="6" width="${(x1 - x0).toFixed(1)}" height="${axisY - 6}" fill="${b.fill}"/>
        <text x="${((x0 + x1) / 2).toFixed(1)}" y="21" text-anchor="middle" font-size="10.5" font-weight="600" fill="#7a7165">${b.l}</text>`;
    }).join('');
    const flagsSvg = MONTHS.map((d, i) => {
      const x = mX(i);
      const col = d.col || '#8d8477';
      let fl = '';
      if (d.badge) {
        let fy = 56, anc = 'middle', tx = x;
        if (i === 1) { anc = 'start'; tx = x - 8; fy = 62; }
        else if (i === 6) { anc = 'end'; tx = x - 6; fy = 52; }
        else if (i === 7) { anc = 'start'; tx = x + 6; fy = 74; }
        else if (i === 10) { anc = 'end'; tx = x + 22; fy = 54; }
        fl = `<line x1="${x.toFixed(1)}" y1="${axisY - 5}" x2="${x.toFixed(1)}" y2="${fy + 6}" stroke="${col}" stroke-width="1.4" stroke-dasharray="2,2"/>
          <text x="${tx.toFixed(1)}" y="${fy}" text-anchor="${anc}" font-size="11.5" font-weight="700" fill="${col}">${d.badge}</text>`;
      }
      return `${fl}<circle cx="${x.toFixed(1)}" cy="${axisY}" r="${d.badge ? 5.2 : 3.2}" fill="${d.hi ? '#a62c22' : d.badge ? '#1e4637' : '#f7f2e7'}" stroke="${col}" stroke-width="1.8"/>`;
    }).join('');

    const riverColsHtml = MONTHS.map(d => `
      <div class="sr-m${d.hi ? ' is-hi' : ''}">
        <span class="sr-mm">${d.m}</span>
        <img src="img/produce/${d.img}" alt="${d.up}" loading="lazy">
        <b>${d.tag}</b>
        <em class="sr-up">↑ ${d.up}</em>
        <em class="sr-dn">↓ ${d.down}</em>
        <small>${d.sub}</small>
      </div>`).join('');

    box.innerHTML = `<div class="pa-wrap">
      <div class="pa-mob-hint">← 左右轻滑完整地形图，查看沿线 376 公里 24 种风物与纵断面落差 →</div>
      <div class="pa-atlas-scroll">
        <div class="pa-atlas-stage">
          <canvas class="pa-cv"></canvas>
          <div class="pa-pins">${pinsHtml}</div>
        </div>
      </div>
      <div class="pa-note-bar" aria-live="polite">
        <span class="pa-nb-tag">24 组沿线风物与物资</span>
        <p class="pa-nb-txt">整合沿线地理标志、报道携带记录与返程补给共 24 组图项（含山货、活畜、非遗与生活物资；地标本身不代表每日搭车）——悬停或轻点任意手绘图标可查看核实出处。</p>
      </div>

      <div class="sr-season">
        <div class="sr-sh">
          <div>
            <b>车厢里的四季 · 1–12 月应季风物与公开披露客流记录</b>
            <p>铁路部门未公开分月客流序列；下方 4 处披露记录年份与分母各异（全年日均、单趟峰值、占比、节期日均），仅作背景标注，不作横向比高低、不绘臆测曲线</p>
          </div>
          <div class="sr-sleg">
            <span><i class="sl-up"></i>山货上车</span>
            <span><i class="sl-dn"></i>农资回山</span>
            <span><i class="sl-pk"></i>官方披露客流高峰节点</span>
          </div>
        </div>
        <div class="sr-scroll">
          <div class="sr-inner">
            <svg class="sr-wave" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="1至12月官方披露节庆客流节点时间轴">
              ${bandsSvg}
              <line x1="12" y1="${axisY}" x2="${svgW - 12}" y2="${axisY}" stroke="#bdb4a4" stroke-width="1.6"/>
              ${flagsSvg}
            </svg>
            <div class="sr-mgrid">${riverColsHtml}</div>
          </div>
        </div>
      </div>
    </div>`;

    const scrollBox = box.querySelector('.pa-atlas-scroll');
    const stage = box.querySelector('.pa-atlas-stage');
    const cv = stage.querySelector('.pa-cv');
    const nbTag = box.querySelector('.pa-nb-tag');
    const nbTxt = box.querySelector('.pa-nb-txt');
    let activeIdx = -1;

    const im = new Image();
    im.src = 'img/ui/relief-corridor.webp';

    const drawAtlas = () => {
      const W = Math.max(760, Math.round(stage.clientWidth));
      const isMob = false;
      const H = Math.round(W * 0.90);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.cssText = `width:${W}px;height:${H}px`;
      const c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      c.fillStyle = '#f4efe2';
      c.fillRect(0, 0, W, H);

      const [bN, bS, bW, bE] = [28.78, 26.30, 100.90, 103.55];
      const me = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360));
      const m0 = me(bN), m1 = me(bS);
      const sx = lo => (lo - bW) / (bE - bW) * W;
      const sy = la => (m0 - me(la)) / (m0 - m1) * H;

      // 1. 真实 SRTM 90m 分层设色＋等高线晕渲底图
      if (im.complete && im.naturalWidth) {
        c.globalAlpha = .88;
        c.drawImage(im, 0, 0, W, H);
        c.globalAlpha = 1;
      }

      // 2. 细腻经纬网
      c.save();
      c.strokeStyle = 'rgba(120,96,68,.15)'; c.lineWidth = .7; c.setLineDash([3, 4]);
      [101.5, 102.0, 102.5, 103.0].forEach(lo => {
        const x = sx(lo); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke();
      });
      [26.5, 27.0, 27.5, 28.0, 28.5].forEach(la => {
        const y = sy(la); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
      });
      c.restore();

      const stroke = (pts, w, col, dash, al = 1) => {
        c.save(); c.globalAlpha = al; c.beginPath();
        pts.forEach((q, i) => i ? c.lineTo(sx(q[1]), sy(q[0])) : c.moveTo(sx(q[1]), sy(q[0])));
        c.lineWidth = w; c.strokeStyle = col; c.setLineDash(dash || []); c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.restore();
      };

      // 3. 真实水系（安宁河、孙水河、牛日河）
      Object.values(D.geo.riv).flat().forEach(r => {
        stroke(r, isMob ? 3.2 : 4.2, 'rgba(247,242,231,.55)', null, .85);
        stroke(r, isMob ? 1.8 : 2.4, '#6e9cae', null, .88);
      });
      // 水系标注
      c.save();
      c.font = `italic 600 ${isMob ? 10 : 11.5}px "Songti SC",serif`;
      c.fillStyle = '#477688'; c.textAlign = 'center';
      c.lineWidth = 3; c.strokeStyle = 'rgba(247,242,231,.9)';
      const [rx, ry] = [sx(102.11), sy(27.62)];
      c.strokeText('安 宁 河', rx - 14, ry); c.fillText('安 宁 河', rx - 14, ry);
      c.restore();

      // 4. 真实老成昆 V6533 全程 376km 铁轨（铁道双轨质感）
      stroke(D.geo.S, isMob ? 5.2 : 6.6, '#f8f4e9', null, .95);
      stroke(D.geo.S, isMob ? 2.8 : 3.6, '#1e4637', null, .98);
      stroke(D.geo.S, isMob ? 1.0 : 1.2, '#f8f4e9', [5, 7], .8);

      // 5. 双向物产流向轻盈箭弧（精巧细箭头，不抢铁路主线）
      const drawArrowHead = (x, y, ang, col, sz = 7) => {
        c.save(); c.translate(x, y); c.rotate(ang);
        c.fillStyle = col; c.beginPath();
        c.moveTo(0, 0); c.lineTo(-sz * 1.45, -sz * 0.62); c.lineTo(-sz * 1.05, 0); c.lineTo(-sz * 1.45, sz * 0.62);
        c.closePath(); c.fill(); c.restore();
      };
      c.save();
      // 南下主箭（铁路东侧）
      c.strokeStyle = '#a62c22'; c.lineWidth = isMob ? 1.4 : 1.8; c.setLineDash([4, 4]); c.globalAlpha = .78;
      const dnS = [sx(102.47), sy(28.05)], dnC = [sx(102.44), sy(27.58)], dnE = [sx(102.38), sy(27.20)];
      c.beginPath(); c.moveTo(dnS[0], dnS[1]); c.quadraticCurveTo(dnC[0], dnC[1], dnE[0], dnE[1]); c.stroke();
      c.setLineDash([]);
      drawArrowHead(dnE[0], dnE[1], Math.atan2(dnE[1] - dnC[1], dnE[0] - dnC[0]), '#a62c22', isMob ? 5.5 : 7);
      // 北上回山箭（铁路西侧，从冕宁泸沽指向喜德/普雄）
      c.strokeStyle = '#1e4637'; c.lineWidth = isMob ? 1.4 : 1.8; c.setLineDash([4, 4]); c.globalAlpha = .80;
      const upS = [sx(101.98), sy(27.95)], upC = [sx(101.97), sy(28.34)], upE = [sx(102.28), sy(28.53)];
      c.beginPath(); c.moveTo(upS[0], upS[1]); c.quadraticCurveTo(upC[0], upC[1], upE[0], upE[1]); c.stroke();
      c.setLineDash([]);
      drawArrowHead(upE[0], upE[1], Math.atan2(upE[1] - upC[1], upE[0] - upC[0]), '#1e4637', isMob ? 5.5 : 7);
      c.restore();

      // 6. 桌面端：风物图标到真实产区的轻盈引线与六大区域抬头
      if (!isMob) {
        SPECIES.forEach((sp, i) => {
          const x0 = W * sp.x / 100, y0 = H * sp.y / 100;
          const x1 = sx(sp.to[1]), y1 = sy(sp.to[0]);
          const isAct = i === activeIdx;
          c.save();
          c.beginPath();
          const mx = (x0 + x1) / 2, my = y0 + (y1 - y0) * 0.25;
          c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1);
          c.strokeStyle = isAct ? '#a62c22' : sp.tier === 'ret' ? 'rgba(30,70,55,.42)' : 'rgba(92,74,56,.24)';
          c.lineWidth = isAct ? 1.9 : 1.0;
          c.setLineDash(isAct ? [] : [3, 3]);
          c.stroke();
          c.restore();
        });

        // 六大产区地理海拔带铭牌（直接压在地图空间内，零列表）
        const ZRIBS = [
          { t: '① 越西 · 普雄高寒坡', s: '1,881–2,051m', x: 82.8, y: 3.4, col: '#a62c22' },
          { t: '② 喜德 · 尼波 / 沙马拉达脊线', s: '1,845–2,290m · 全线最高', x: 78.6, y: 28.4, col: '#a62c22' },
          { t: '③ 冕宁 · 泸沽集散枢纽', s: '1,653m · 双向补给', x: 23.6, y: 22.8, col: '#1e4637' },
          { t: '④ 西昌 · 安宁河谷大市', s: '1,518m', x: 23.6, y: 49.4, col: '#295745' },
          { t: '⑤ 德昌 · 河谷果桑带', s: '1,363m', x: 71.2, y: 67.2, col: '#8a6434' },
          { t: '⑥ 米易 · 攀枝花干热河谷', s: '1,031–1,163m', x: 70.2, y: 81.2, col: '#a66b1d' }
        ];
        ZRIBS.forEach(z => {
          const zx = W * z.x / 100, zy = H * z.y / 100;
          c.save();
          c.font = '700 12px "PingFang SC",sans-serif';
          const tw = c.measureText(z.t).width;
          c.font = '600 10px "SF Mono",Menlo,monospace';
          const sw = c.measureText(z.s).width;
          const bw = Math.max(tw, sw) + 20, bh = 31;
          c.fillStyle = 'rgba(248,244,234,.92)';
          c.fillRect(zx - bw / 2, zy - bh / 2, bw, bh);
          c.fillStyle = z.col;
          c.fillRect(zx - bw / 2, zy - bh / 2, 3.5, bh);
          c.strokeStyle = 'rgba(138,118,92,.35)'; c.lineWidth = .8;
          c.strokeRect(zx - bw / 2, zy - bh / 2, bw, bh);
          c.font = '700 11.5px "PingFang SC",sans-serif'; c.fillStyle = z.col; c.textAlign = 'center'; c.textBaseline = 'top';
          c.fillText(z.t, zx + 1.5, zy - bh / 2 + 4);
          c.font = '600 9.5px "SF Mono",Menlo,monospace'; c.fillStyle = '#6f6559';
          c.fillText(z.s, zx + 1.5, zy - bh / 2 + 18);
          c.restore();
        });
      }

      // 7. 沿线关键车站标点与海拔标注（喜德下移、尼波/红峰/沙马拉达错开，零碰字）
      const PINS = [
        ['普雄 1,881m', 28.5182, 102.6485, '#a62c22', -9, -2, 'right', 1],
        ['尼波 2,141m', 28.3442, 102.6267, '#a62c22', -10, -8, 'right', 0],
        ['红峰 2,290m ★', 28.2862, 102.6194, '#a62c22', isMob ? 10 : -10, isMob ? 2 : 5, isMob ? 'left' : 'right', 1],
        ['沙马拉达 2,222m', 28.2302, 102.5641, '#a62c22', -10, 14, 'right', 0],
        ['喜德 1,845m', 28.3128, 102.3980, '#a62c22', -8, 14, 'right', 1],
        ['冕宁·泸沽 1,653m', 28.2892, 102.1927, '#1e4637', -10, -10, 'right', 1],
        ['西昌 1,518m', 27.8804, 102.2223, '#1e4637', 10, -2, 'left', 1],
        ['德昌 1,363m', 27.3990, 102.1854, '#8a6434', -10, 0, 'right', 1],
        ['米易 1,111m', 26.8786, 102.1117, '#a66b1d', -10, 0, 'right', 1],
        ['攀枝花南 1,163m', 26.4714, 101.7464, '#a66b1d', 10, 0, 'left', 1]
      ];
      PINS.forEach(([txt, la, lo, col, dx, dy, align, showM]) => {
        if (isMob && !showM) return;
        const u = sx(lo), v = sy(la);
        c.beginPath(); c.arc(u, v, isMob ? 4.2 : 5.0, 0, 7);
        c.fillStyle = '#f8f4e9'; c.fill();
        c.lineWidth = 2.2; c.strokeStyle = col; c.stroke();
        c.beginPath(); c.arc(u, v, isMob ? 1.8 : 2.1, 0, 7);
        c.fillStyle = col; c.fill();
        c.font = `700 ${isMob ? 10 : 11.5}px "PingFang SC",sans-serif`;
        c.textAlign = align; c.textBaseline = 'middle';
        c.lineWidth = 4; c.strokeStyle = 'rgba(248,244,234,.96)';
        c.strokeText(txt, u + dx, v + dy);
        c.fillStyle = col; c.fillText(txt, u + dx, v + dy);
      });

      // 8. 左上角紧凑图例＋真实分层设色海拔标尺（底边固定在 120px，与 ③ 冕宁·泸沽铭牌保持清晰间距）
      if (!isMob) {
        const lx = 16, ly = 12, lw = 248, lh = 108;
        c.save();
        c.fillStyle = 'rgba(248,244,234,.94)'; c.fillRect(lx, ly, lw, lh);
        c.strokeStyle = '#b4a998'; c.lineWidth = 1; c.strokeRect(lx, ly, lw, lh);
        c.font = '700 11px "PingFang SC",sans-serif'; c.fillStyle = '#1f1a17';
        c.textAlign = 'left'; c.textBaseline = 'top';
        c.fillText('图例  LEGEND · 真实 SRTM 地形', lx + 10, ly + 7);
        const gx0 = lx + 10, gy0 = ly + 25, gw = lw - 20, gh = 7;
        const ramp = c.createLinearGradient(gx0, 0, gx0 + gw, 0);
        ramp.addColorStop(0, '#d6e4c8');
        ramp.addColorStop(.32, '#f1e9d1');
        ramp.addColorStop(.62, '#ecd8b8');
        ramp.addColorStop(.86, '#e1c5a8');
        ramp.addColorStop(1, '#f2eee8');
        c.fillStyle = ramp; c.fillRect(gx0, gy0, gw, gh);
        c.strokeStyle = '#b4a998'; c.lineWidth = .6; c.strokeRect(gx0, gy0, gw, gh);
        c.font = '600 8.5px "SF Mono",Menlo,monospace'; c.fillStyle = '#6f6559';
        c.textAlign = 'left'; c.fillText('1,000m 河谷', gx0, gy0 + 10);
        c.textAlign = 'center'; c.fillText('2,000m+', gx0 + gw * .55, gy0 + 10);
        c.textAlign = 'right'; c.fillText('3,600m', gx0 + gw, gy0 + 10);
        const ry0 = gy0 + 24;
        const lgRows = [
          ['#1e4637', 3.0, [], '老成昆 V6533 铁轨（376km）'],
          ['#a62c22', 1.8, [4, 3], '山货顺坡南下进城（↓）'],
          ['#1e4637', 1.8, [4, 3], '米面鲜菜农资返程回山（↑）']
        ];
        lgRows.forEach(([col, w, dash, label], k) => {
          const y = ry0 + k * 16;
          c.save(); c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash);
          c.beginPath(); c.moveTo(gx0, y + 5); c.lineTo(gx0 + 20, y + 5); c.stroke(); c.restore();
          c.font = '600 10px "PingFang SC",sans-serif'; c.fillStyle = '#3a332b';
          c.textAlign = 'left'; c.fillText(label, gx0 + 26, y);
        });
        c.restore();
      }

      // 9. 左下角嵌入式【纵断面海拔落差图】（融合 A 全幅地理图 + B 清晰海拔落差 2,290m → 1,031m）
      const px0 = isMob ? 10 : 18;
      const pw = isMob ? Math.min(208, W * 0.58) : Math.min(346, W * 0.34);
      const ph = isMob ? 118 : 168;
      const py0 = H - ph - (isMob ? 10 : 16);
      c.save();
      c.fillStyle = 'rgba(248,244,234,.95)'; c.fillRect(px0, py0, pw, ph);
      c.strokeStyle = '#b4a998'; c.lineWidth = 1; c.strokeRect(px0, py0, pw, ph);
      c.font = `700 ${isMob ? 9.5 : 11}px "PingFang SC",sans-serif`; c.fillStyle = '#1f1a17';
      c.textAlign = 'left'; c.textBaseline = 'top';
      c.fillText('纵断面 · 376km 海拔落差 1,259m', px0 + 10, py0 + 8);
      c.font = `600 ${isMob ? 8 : 9.5}px "PingFang SC",sans-serif`; c.fillStyle = '#7a7165';
      c.fillText('北段高寒山坡 2,290m ↘ 南段干热河谷 1,031m', px0 + 10, py0 + (isMob ? 21 : 24));

      const pl = px0 + (isMob ? 16 : 22), pr = px0 + pw - (isMob ? 14 : 18), pt = py0 + (isMob ? 48 : 54), pb = py0 + ph - (isMob ? 16 : 20);
      const maxKm = 376, minE = 900, maxE = 2520;
      const ex = km => pl + (km / maxKm) * (pr - pl);
      const ey = e => pb - ((e - minE) / (maxE - minE)) * (pb - pt);

      // 2000m 虚线参考
      const y2k = ey(2000);
      c.strokeStyle = 'rgba(166,44,34,.45)'; c.lineWidth = .9; c.setLineDash([3, 3]);
      c.beginPath(); c.moveTo(pl, y2k); c.lineTo(pr, y2k); c.stroke(); c.setLineDash([]);
      c.font = '600 8px "SF Mono",Menlo,monospace'; c.fillStyle = '#a62c22'; c.textAlign = 'right';
      c.fillText('2,000m', pr, y2k - 9);

      // 25 站真实高程面积与曲线
      const pg = c.createLinearGradient(pl, 0, pr, 0);
      pg.addColorStop(0, 'rgba(166,44,34,.28)');
      pg.addColorStop(.28, 'rgba(166,44,34,.22)');
      pg.addColorStop(.52, 'rgba(30,70,55,.20)');
      pg.addColorStop(1, 'rgba(196,142,50,.22)');
      c.beginPath();
      D.stops.forEach((s, i) => {
        const x = ex(s.km), y = ey(s.e);
        i === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      });
      c.lineTo(ex(376), pb); c.lineTo(ex(0), pb); c.closePath();
      c.fillStyle = pg; c.fill();

      c.beginPath();
      D.stops.forEach((s, i) => {
        const x = ex(s.km), y = ey(s.e);
        i === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      });
      c.strokeStyle = '#1e4637'; c.lineWidth = 2.0; c.stroke();

      // 4 个关键海拔锚点
      [
        ['普雄', 0, 1881, 'left', -3],
        ['红峰 2290', 38, 2290, 'left', -7],
        ['西昌 1518', 161, 1518, 'center', -7],
        ['攀枝花南', 376, 1163, 'right', -7]
      ].forEach(([l, km, e, al, dy]) => {
        const x = ex(km), y = ey(e);
        c.beginPath(); c.arc(x, y, km === 38 ? 3.2 : 2.3, 0, 7);
        c.fillStyle = km === 38 ? '#a62c22' : '#1e4637'; c.fill();
        c.font = `700 ${isMob ? 7.5 : 8.5}px "PingFang SC",sans-serif`;
        c.fillStyle = km === 38 ? '#a62c22' : '#3a332b';
        c.textAlign = al; c.textBaseline = 'bottom';
        c.fillText(l, km === 0 ? x + 2 : x, y + dy);
      });
      c.strokeStyle = '#c9bfb0'; c.lineWidth = .8;
      c.beginPath(); c.moveTo(pl, pb); c.lineTo(pr, pb); c.stroke();
      c.restore();

      // 10. 指北针（右上）与比例尺（右下）+ 专业图廓外框
      c.save();
      const nx = W - (isMob ? 20 : 28), ny = isMob ? 24 : 30;
      c.fillStyle = '#3a332b';
      c.beginPath(); c.moveTo(nx, ny - 10); c.lineTo(nx + 4.5, ny + 4); c.lineTo(nx, ny + 1); c.closePath(); c.fill();
      c.strokeStyle = '#3a332b'; c.lineWidth = .9;
      c.beginPath(); c.moveTo(nx, ny - 10); c.lineTo(nx - 4.5, ny + 4); c.lineTo(nx, ny + 1); c.closePath(); c.stroke();
      c.font = '700 9.5px "SF Mono",Menlo,monospace'; c.textAlign = 'center'; c.textBaseline = 'bottom';
      c.fillText('N', nx, ny - 11);

      // 比例尺（1°经度 ≈ 98.5km，50km ≈ 0.508°）
      const km50 = (0.508 / (bE - bW)) * W;
      const scX = W - km50 - (isMob ? 14 : 22), scY = H - (isMob ? 16 : 20);
      c.fillStyle = '#2d261f'; c.fillRect(scX, scY, km50 / 2, 3.5);
      c.fillStyle = '#f8f4e9'; c.fillRect(scX + km50 / 2, scY, km50 / 2, 3.5);
      c.strokeStyle = '#2d261f'; c.lineWidth = .9; c.strokeRect(scX, scY, km50, 3.5);
      c.font = '600 9px "SF Mono",Menlo,monospace'; c.fillStyle = '#4a433b'; c.textBaseline = 'bottom';
      c.textAlign = 'left'; c.fillText('0', scX, scY - 2);
      c.textAlign = 'right'; c.fillText('50 km', scX + km50, scY - 2);

      c.strokeStyle = '#7e7568'; c.lineWidth = 1.1;
      c.strokeRect(0.5, 0.5, W - 1, H - 1);
      c.restore();
    };

    const showNote = idx => {
      const sp = SPECIES[idx];
      if (!sp) return;
      activeIdx = idx;
      box.querySelectorAll('.pa-node').forEach((el, j) => el.classList.toggle('is-active', j === idx));
      nbTag.textContent = `${sp.zone} · ${sp.name}`;
      nbTxt.textContent = sp.note;
      drawAtlas();
    };

    box.addEventListener('pointerenter', e => {
      const b = e.target.closest('.pa-node');
      if (b) showNote(+b.dataset.idx);
    }, true);
    box.addEventListener('click', e => {
      const b = e.target.closest('.pa-node, .pa-mitem');
      if (b) showNote(+b.dataset.idx);
    });

    im.onload = drawAtlas;
    new ResizeObserver(() => drawAtlas()).observe(stage);
    drawAtlas();
    // 手机端默认自动居中对准老成昆铁路与安宁河谷主轴
    if (scrollBox && scrollBox.scrollWidth > scrollBox.clientWidth) {
      scrollBox.scrollLeft = Math.round((scrollBox.scrollWidth - scrollBox.clientWidth) * 0.52);
    }
  };

  /* ---------- 图 6 下：原版手绘真皮手帐本（img/gm/journal.webp）× 全线 7 站厚手帐双页拼贴 ---------- */
  INTER.journal = box => {
    const baseItems = (D.t29 && D.t29.fieldJournal) || [];
    if (!baseItems.length) return;
    let cur = 0;

    // 扩充为全线 7 站 376 公里完整厚手帐（严格区分作者亲历、公开报道摘录、12306查价与编辑整理）
    const STATIONS = [
      {
        idx: 'K0', tab: '普雄站', stop: '普雄',
        place: '普雄站', yi: 'ꁁꑷ', township: '越西县普雄镇', pop: '21,633 人 · 估算 1,881m',
        stationType: '办客站 · 有售票厅', market: '阳历逢 1/6 赶集 · 2月年货集', school: '普雄民族学校',
        ledgerTitle: '作者清晨现场 ＋ 公开报道整理',
        story: '11 月 22 日彝历新年清晨六点多天还黑着，乡亲们背着竹背篓、提着红色塑料桶进站候车。报道记录 68 岁木科达尔莫一次背 100 个鹅蛋进西昌：村里 4 元收、城里卖 4.5–5 元，每个赚几毛钱。',
        sticky: { l1: '普雄站 · 1,881m', l2: '图定 07:15 发' },
        stamp: '始发办客站\n越西 · 普雄', tape: 'is-red',
        vibe: '清晨 07:15 始发 · 竹背篓与红桶汇聚的站台',
        leftPic: { img: 'embroidery.webp', cap: '呷古村彝绣 · 13号车厢' },
        heroA: { img: 'chicken_eggs.webp', title: '普雄土鸡 · 鹅蛋', tag: '报道记录：村收 4 元 → 城卖 4.5–5 元' },
        heroB: { img: 'cherry.webp', title: '越西早熟甜樱桃', tag: '较省内主产区早熟 10–15 天' },
        memoTip: '报道细节：9 号车厢台阶高约 1.2 米，媒体记录工作人员常搭手帮老人把人和货筐一起托上车。',
        receipt: {
          h: '普雄民生底账（12306 查价 / 报道整理）',
          rows: [
            ['鹅蛋村收 → 西昌卖', '¥4.0 → ¥4.5–5.0（报道）'],
            ['越西—普雄汽车价', '白天 ¥20 / 夜 ¥30–40'],
            ['2 月特色站台市集', '“时速40公里”年货集'],
            ['13 号车厢手艺', '呷古村彝绣移动展馆']
          ]
        },
        sketch: `<div class="sb-sketch"><span>清晨站台记 · 图定 07:15 始发</span><svg viewBox="0 0 260 48" width="260" height="48" aria-hidden="true"><path d="M12 34 H248" stroke="#1e4637" stroke-width="2"/><path d="M12 37 H248" stroke="#c48e32" stroke-width="1" stroke-dasharray="5 4"/><circle cx="38" cy="34" r="3.8" fill="#a62c22"/><circle cx="130" cy="34" r="3" fill="#1e4637"/><circle cx="222" cy="34" r="3" fill="#1e4637"/><text x="38" y="21" font-size="9" font-weight="700" fill="#a62c22" text-anchor="middle">普雄 07:15</text><text x="130" y="21" font-size="8.8" fill="#7a7165" text-anchor="middle">13号彝绣车厢</text><text x="222" y="21" font-size="8.8" fill="#1e4637" text-anchor="middle">西昌 11:10</text></svg></div>`,
        ticket: { code: 'V6533 · 12306查价', price: '12.5', from: '普雄', to: '西昌', km: '161km' }
      },
      {
        idx: 'K22', tab: '尼波', stop: '尼波',
        place: '尼波站', yi: 'ꆀꀧ', township: '喜德县尼波镇', pop: '4,477 人（0–14岁 36.7%）',
        stationType: '简易乘降所（历史口径）', market: '赴喜德 / 泸沽赶集', school: '沿线学生赴县城/西昌寄宿',
        ledgerTitle: '新华社手账摘录 ＋ 人民日报（2025）',
        story: '新华社记录的列车长手账里写着：“土豆，土特产，尼波站，依火五沙、阿西木果……羊，吉克木果……”69 岁依火达拉牵山羊进 14 号专厢去喜德；阿依阿呷 6 月背一篓大蓟根去泸沽卖 400 元，她说坐汽车光车费就要大几十元。',
        sticky: { l1: '尼波站 · 2,141m', l2: '07:56 到 · 07:58 开' },
        stamp: '高寒乘降所\n上车补票', tape: 'is-green',
        vibe: '估算海拔 2,141 米 · 牲畜与大蓟根上车站',
        leftPic: { img: 'goat.webp', cap: '依火达拉牵山羊去喜德' },
        heroA: { img: 'dajigen.webp', title: '尼波大蓟根', tag: '400 元/篓 · 汽车费大几十' },
        heroB: { img: 'pig.webp', title: '14 号专厢活畜', tag: '人畜分离 · 免费托运' },
        memoTip: '报道细节：尼波与月华一带带牲畜旅客集中，节庆期间列车会专门疏导活畜进入 14 号专厢。',
        receipt: {
          h: '尼波民生底账（七普 / 高德规划 / 报道）',
          rows: [
            ['0–14 岁儿童占比', '36.72%（全国均值 2.05 倍）'],
            ['至越西动车站默认驾车', '46.5 公里 / 107 分钟'],
            ['大蓟根一篓行情', '¥400（人民日报 2025）'],
            ['尼波 → 喜德 12306 硬座', '¥5.0（65km · 2026.12查）']
          ]
        },
        sketch: `<div class="sb-sketch"><span>沿线估算海拔爬升 · 普雄 → 红峰</span><svg viewBox="0 0 260 50" width="260" height="50" aria-hidden="true"><path d="M14 38 Q68 28 92 22 T164 12 L242 7" fill="none" stroke="#a62c22" stroke-width="2" stroke-dasharray="4 3"/><circle cx="14" cy="38" r="3" fill="#1e4637"/><circle cx="92" cy="22" r="3.4" fill="#a62c22"/><circle cx="164" cy="12" r="3.4" fill="#a62c22"/><circle cx="242" cy="7" r="3.8" fill="#a62c22"/><text x="12" y="49" font-size="8.8" fill="#595249">普雄 1881m</text><text x="92" y="36" font-size="8.8" font-weight="700" fill="#a62c22" text-anchor="middle">尼波 2141m</text><text x="164" y="27" font-size="8.8" fill="#7a7165" text-anchor="middle">乐武 2232m</text><text x="252" y="19" font-size="8.8" font-weight="700" fill="#a62c22" text-anchor="end">红峰 2290m</text></svg></div>`,
        ticket: { code: 'V6533 · 12306查价', price: '5.0', from: '尼波', to: '喜德', km: '65km' }
      },
      {
        idx: 'K45', tab: '沙马拉达', stop: '沙马拉达',
        place: '沙马拉达', yi: 'ꌠꂷꇁꄊ', township: '喜德县沙马拉达乡火把村', pop: '3,507 人（0–14岁 36.6%）',
        stationType: '简易乘降所 · 无候车室', market: '村民赴喜德/冕宁/西昌', school: '周末多有寄宿生乘车',
        ledgerTitle: '“风之站”高寒山脊记（澎湃 / 央视网）',
        story: '站点没有售票厅和候车室，2019 年耗资 1,544 万元才修通 2 公里通站公路。澎湃新闻（2020）记录花椒农一家人用四五个背篼运两三百斤花椒进城，坐慢车不到 10 元，坐汽车人货路费要 200 多元。',
        sticky: { l1: '沙马拉达 · 2,222m', l2: '08:42 到 · 08:46 开' },
        stamp: '全线风之站\n无售票厅', tape: 'is-red',
        vibe: '老成昆越岭隧道南口 · 绕喜德西 41.2 公里',
        leftPic: { img: 'potato.webp', cap: '高山土豆装袋待运' },
        heroA: { img: 'pepper.webp', title: '沙马拉达花椒', tag: '2020 报道：两三百斤慢车 < 10 元' },
        heroB: { img: 'mushrooms.webp', title: '雨季深山野生菌', tag: '7–8 月清晨鲜采进城' },
        memoTip: '编辑观察：沙马拉达站图定停靠 4 分钟（08:42–08:46），无售票厅，乡亲多先上车安顿背篓再补票。',
        receipt: {
          h: '沙马拉达底账（七普 / 高德 / 2020报道）',
          rows: [
            ['2019 通站公路造价', '1,544 万元（仅 2 公里）'],
            ['一家运两三百斤花椒', '慢车 <¥10 vs 汽车 ¥200+'],
            ['人均受教育年限', '5.11 年（0–14岁 36.64%）'],
            ['至喜德西默认驾车', '41.2 公里 / 69 分钟']
          ]
        },
        sketch: `<div class="sb-sketch"><span>2020 报道花椒人货费用量级 · 差逾 20 倍</span><svg viewBox="0 0 260 48" width="260" height="48" aria-hidden="true"><rect x="14" y="14" width="12" height="10" rx="2" fill="#1e4637"/><text x="32" y="23" font-size="9" font-weight="700" fill="#1e4637">慢车 &lt;¥10（一家人四五个背篼）</text><rect x="14" y="31" width="180" height="10" rx="2" fill="#a62c22" opacity=".82"/><text x="200" y="40" font-size="9" font-weight="700" fill="#a62c22">汽车 ¥200+</text></svg></div>`,
        ticket: { code: '报道行程示例（2020）', price: '<10', from: '沙马拉达', to: '喜德/冕宁', km: '42–68km' }
      },
      {
        idx: 'K87', tab: '喜德', stop: '喜德',
        place: '喜德站', yi: 'ꑝꅇ', township: '喜德县光明镇（县城）', pop: '38,858 人（光明镇）',
        stationType: '办客站 · 县城大站', market: '光明周三/日（旧口径待核）', school: '喜德中学 / 赴西昌瓦尔学校',
        ledgerTitle: '每周 700+ 学生的通学枢纽（工人日报 2026）',
        story: '《工人日报》（2026）报道，仅经喜德站每周往返家校的彝族学生就超过 700 名，上学季学生客流可达全车七成；位于西昌市的瓦尔学校专门配合慢车时刻调周五作息，两对慢车项目累计投放并轮换图书 8,800 册。',
        sticky: { l1: '喜德站 · 1,845m', l2: '09:48 到 · 305分间隔' },
        stamp: '通学主站\n两车间 305 分', tape: 'is-gold',
        vibe: '北段老乡赶集首站 · 两车理论间隔 5 小时 05 分',
        leftPic: { img: 'lacquer.webp', cap: '喜德国家级非遗彝族漆器' },
        heroA: { img: 'buckwheat.webp', title: '凉山黑苦荞 · 核桃', tag: '高寒坡地主粮出山' },
        heroB: { img: 'apple.webp', title: '学习车厢公益图书', tag: '两对慢车项目累计轮换 8,800 册' },
        memoTip: '编辑观察：周五北上 V6534（14:53 经喜德）多为放学返乡学生，周日南下 V6533（09:48 经喜德）多为返校方向。',
        receipt: {
          h: '喜德通学与集市底账（12306 / 报道整理）',
          rows: [
            ['每周经站往返学生', '超 700 名（工人日报 2026）'],
            ['喜德 → 月华（2020案例）', '慢车 ¥4 vs 转汽车 ¥20'],
            ['喜德 → 西昌 12306 硬座', '¥5.0（74km · 2026.12查）'],
            ['公益图书项目累计投放', '8,800 册（两对慢车轮换）']
          ]
        },
        sketch: `<div class="sb-sketch"><span>每周通学方向 · 喜德站时刻</span><svg viewBox="0 0 260 50" width="260" height="50" aria-hidden="true"><path d="M26 22 C88 14, 172 14, 234 22" fill="none" stroke="#1e4637" stroke-width="1.8" stroke-dasharray="4 3"/><path d="M234 32 C172 40, 88 40, 26 32" fill="none" stroke="#a62c22" stroke-width="1.8"/><circle cx="26" cy="27" r="3.6" fill="#1e4637"/><circle cx="234" cy="27" r="3.6" fill="#a62c22"/><text x="130" y="11" font-size="8.8" font-weight="700" fill="#1e4637" text-anchor="middle">周五 V6534 14:53 · 北上返乡</text><text x="130" y="48" font-size="8.8" font-weight="700" fill="#a62c22" text-anchor="middle">周日 V6533 09:48 · 南下返校</text></svg></div>`,
        ticket: { code: 'V6533 · 12306查价', price: '5.0', from: '喜德', to: '西昌', km: '74km' }
      },
      {
        idx: 'K113', tab: '冕宁', stop: '冕宁',
        place: '冕宁站（泸沽）', yi: 'ꂵꆀ', township: '冕宁县泸沽镇', pop: '57,448 人（泸沽镇）',
        stationType: '办客站 · 新老同站', market: '泸沽综合贸易中心（步行约10分）', school: '冕宁中学（泸沽）',
        ledgerTitle: '双向大集与同站时刻对比（国铁 / 12306）',
        story: '国铁（2020）报道老乡带农副产品到冕宁泸沽变现、再买农资返程；商贩马伍呷在泸沽批发 100 斤橘子北上尼波卖，次日再运土豆回泸沽。冕宁更是新老同站，连这里上午 10 点出发，慢车都能比下趟动车早到西昌。',
        sticky: { l1: '冕宁站 · 1,653m', l2: '10:22 到 · 235分间隔' },
        stamp: '新老同站\n双向集散', tape: 'is-green',
        vibe: '步行约 10 分钟达泸沽大集 · 农资返山补给点',
        leftPic: { img: 'tangerine.webp', cap: '100 斤橘子北上换土豆' },
        heroA: { img: 'ham.webp', title: '冕宁火腿 · 建昌板鸭', tag: '安宁河谷北端集市名产' },
        heroB: { img: 'rice_oil.webp', title: '米面油 · 种子农具', tag: '搭返程慢车运回高寒村寨' },
        memoTip: '站点观察：冕宁站配直升电梯与高站台；往喜德方向须乘北上 V6534（14:17 开），往西昌乘南下 V6533（10:25 开）。',
        receipt: {
          h: '冕宁·泸沽双向底账（12306 / 报道整理）',
          rows: [
            ['出站步行达泸沽集', '约 10 分钟（报道记录）'],
            ['马伍呷两天循环', '100 斤橘子换高山土豆'],
            ['冕宁 → 西昌 12306 硬座', '¥4.0（48km · 2026.12查）'],
            ['冕宁 → 喜德北上返程', 'V6534 14:17 开（报道 ¥3）']
          ]
        },
        sketch: `<div class="sb-sketch"><span>两天一循环 · 泸沽 ⇄ 尼波</span><svg viewBox="0 0 260 48" width="260" height="48" aria-hidden="true"><path d="M36 18 H224" stroke="#c48e32" stroke-width="2"/><path d="M224 32 H36" stroke="#1e4637" stroke-width="2"/><circle cx="36" cy="25" r="3.6" fill="#8a6434"/><circle cx="224" cy="25" r="3.6" fill="#1e4637"/><text x="130" y="13" font-size="8.8" font-weight="700" fill="#8a6434" text-anchor="middle">第 1 天 · 运 100 斤橘子进尼波</text><text x="130" y="45" font-size="8.8" font-weight="700" fill="#1e4637" text-anchor="middle">第 2 天 · 带高山土豆回泸沽</text></svg></div>`,
        ticket: { code: 'V6534 北上 · 报道口径', price: '3.0', from: '冕宁', to: '喜德', km: '26km' }
      },
      {
        idx: 'K161', tab: '西昌', stop: '西昌',
        place: '西昌 · 西昌南', yi: 'ꀒꎂ', township: '西昌市市区 / 马道街道', pop: '95.5 万人（西昌全市）',
        stationType: '州府双站 · 西昌南停24分', market: '西昌南距马道市场约 200m（旧报道）', school: '凉山州民族中学 / 瓦尔学校',
        ledgerTitle: '双站不同返程窗 ＋ 两代手账传承（新华社）',
        story: 'V6533 11:10 抵西昌（两车间隔 132 分）、11:28 抵西昌南（两车间隔 99 分，出站约 200 米即马道市场）。川观新闻曾记下一位背菜进西昌送儿子的父亲；退休列车长阿西阿呷也曾接过阿妈揣在怀里焐温的鸡蛋。',
        sticky: { l1: '西昌 132分', l2: '西昌南 99分间隔' },
        stamp: '州府双站\n132 / 99 分', tape: 'is-red',
        vibe: '须扣除出站、往返市场与提前进站时间',
        leftPic: { img: 'garlic.webp', cap: '给城里儿子送菜的背篓' },
        heroA: { img: 'grape.webp', title: '西昌站两车间隔', tag: '11:10 到 ↔ 13:22 返（132 分）' },
        heroB: { img: 'veg_basket.webp', title: '西昌南 · 马道市场', tag: '11:28 到 ↔ 13:07 返（99 分）' },
        memoTip: '编辑观察：作者 11 月 22 日跟车于西昌南站结束；西昌南长停 24 分钟系南下列车停站时间，非返程间隔。',
        receipt: {
          h: '西昌 / 西昌南核实底账（12306 / 报道）',
          rows: [
            ['西昌站两车理论间隔', '11:10 ↔ 13:22（132 分钟）'],
            ['西昌南两车理论间隔', '11:28 ↔ 13:07（99 分钟）'],
            ['普雄→西昌南 12306 票价', '166 公里硬座 ¥12.5'],
            ['2024 彝历新年节期客流', '日均 2,800+ 人次（报道）']
          ]
        },
        sketch: `<div class="sb-sketch"><span>两站理论返程间隔对比 · 132 分 vs 99 分</span><svg viewBox="0 0 260 48" width="260" height="48" aria-hidden="true"><rect x="18" y="12" width="156" height="9" rx="2" fill="#1e4637"/><text x="180" y="20" font-size="8.6" font-weight="700" fill="#1e4637">西昌 132分</text><rect x="18" y="29" width="117" height="9" rx="2" fill="#a62c22"/><text x="141" y="37" font-size="8.6" font-weight="700" fill="#a62c22">西昌南(马道) 99分</text></svg></div>`,
        ticket: { code: 'V6533 · 12306查价', price: '12.5', from: '普雄', to: '西昌南', km: '166km' }
      },
      {
        idx: 'K376', tab: '攀西南段', stop: '攀枝花南',
        place: '德昌 · 米易 · 攀枝花南', yi: '', township: '安宁河谷南段 → 攀西干热河谷', pop: '估算海拔 1,031–1,163m',
        stationType: '图定终点 · 9 小时 18 分', market: '乐跃/永郎双日集 · 德昌/米易', school: '德昌中学 / 米易中学',
        ledgerTitle: '图定 16:33 终点与改号回应（12306 / 川观新闻）',
        story: '驶过西昌南，河谷转入温热果蔬带，桑椹、早春枇杷与晚熟芒果次第接续。按 12306 图定时刻，列车 16:33 终到攀枝花南站，走完 376 公里 25 站。更名 V6533 时，列车长吉布日哈受访确认始发时间与停靠站点都没变。',
        sticky: { l1: '攀枝花南 · 1,163m', l2: '图定 16:33 · 376km' },
        stamp: '图定终点\n2026查 ¥26.5', tape: 'is-gold',
        vibe: '估算落差 1,259 米 · 河谷南段非本次跟车目击区间',
        leftPic: { img: 'mulberry.webp', cap: '德昌河谷早熟桑椹' },
        heroA: { img: 'mango.webp', title: '攀枝花晚熟芒果', tag: '干热河谷特色晚熟水果' },
        heroB: { img: 'sugar_pom.webp', title: '米易红糖 · 石榴', tag: '与北段高寒山坡相差千余米' },
        memoTip: '编辑观察：自德昌站起，北上 V6534 早于南下 V6533 发车，无法仅靠这一对慢车当天原路往返（不排除其他交通方式）。',
        receipt: {
          h: '全程 376 公里图定台账（2026.12 12306）',
          rows: [
            ['全程经停与总里程', '25 站 · 376 公里'],
            ['图定历时与旅行均速', '9 小时 18 分 · 约 40.4km/h'],
            ['2026.12 12306 全程硬座', '¥26.5（邻站短途 ¥2）'],
            ['11.25 改号受访确认', '始发时间与停靠站点不变']
          ]
        },
        sketch: `<div class="sb-sketch"><span>376 公里估算海拔剖面 · 落差 1,259 米</span><svg viewBox="0 0 260 48" width="260" height="48" aria-hidden="true"><path d="M14 14 L52 8 L124 24 L214 38 L246 33" fill="none" stroke="#1e4637" stroke-width="2"/><circle cx="52" cy="8" r="3.4" fill="#a62c22"/><circle cx="124" cy="24" r="3" fill="#1e4637"/><circle cx="246" cy="33" r="3.6" fill="#c48e32"/><text x="52" y="21" font-size="8.6" font-weight="700" fill="#a62c22" text-anchor="middle">红峰 2290m</text><text x="124" y="38" font-size="8.6" fill="#1e4637" text-anchor="middle">西昌 1518m</text><text x="248" y="24" font-size="8.6" font-weight="700" fill="#a66b1d" text-anchor="end">攀枝花南 16:33</text></svg></div>`,
        ticket: { code: 'V6533 · 12306查价', price: '26.5', from: '普雄', to: '攀枝花南', km: '376km' }
      }
    ];

    const tabsHtml = STATIONS.map((st, i) => `
      <button type="button" data-i="${i}" aria-pressed="${i === 0}">
        <em>${st.idx}</em><span>${st.tab}</span>
      </button>`).join('');

    const renderSpread = st => `
      <div class="paper jn-paper sb-spread">
        <div class="leaf leaf-l sb-left">
          <div class="sb-head">
            <div class="sb-top-badges">
              <div class="sb-washi-tag ${st.tape}"><b>STOP ${st.idx}</b><span>${st.township}</span></div>
              <span class="sb-type-pill">${st.stationType}</span>
            </div>
            <div class="sb-title-row">
              <h4>${st.place}${st.yi ? `<span class="fj-yi" lang="ii">${st.yi}</span>` : ''}</h4>
              <em class="sb-pop">常住 ${st.pop}</em>
            </div>
            <div class="sb-meta-pills">
              <span><b>集</b>${st.market}</span>
              <span><b>校</b>${st.school}</span>
            </div>
          </div>

          <div class="sb-mid-row">
            <div class="sb-note-col">
              <span class="sb-k">${st.ledgerTitle}</span>
              <p class="sb-hand"><mark>${st.story}</mark></p>
            </div>
            <figure class="sb-mini-pic">
              <i class="sb-tape ${st.tape}"></i>
              <img src="img/produce/${st.leftPic.img}" alt="${st.leftPic.cap}" loading="lazy">
              <figcaption>${st.leftPic.cap}</figcaption>
            </figure>
          </div>

          <div class="sb-ledger">
            <i class="sb-ld-tab ${st.tape}"></i>
            <div class="sb-ld-h">${st.receipt.h}</div>
            ${st.receipt.rows.map(r => `<div class="sb-ld-row"><span>${r[0]}</span><i></i><b>${r[1]}</b></div>`).join('')}
          </div>

          ${st.sketch}
        </div>

        <div class="leaf leaf-r sb-right">
          <div class="sb-r-top">
            <div class="sb-stamp-col">
              <div class="sb-stamp">${st.stamp.replace('\n', '<br>')}</div>
              <p class="sb-vibe">${st.vibe}</p>
            </div>
            <div class="sb-memo"><div><b>${st.sticky.l1}</b><span>${st.sticky.l2}</span></div></div>
          </div>

          <div class="sb-collage">
            <i class="sb-tape sb-tape-tl ${st.tape}"></i>
            <i class="sb-tape sb-tape-br ${st.tape}"></i>
            <div class="sb-col-grid">
              <div class="sb-spec is-a">
                <img src="img/produce/${st.heroA.img}" alt="${st.heroA.title}" loading="lazy">
                <b>${st.heroA.title}</b>
                <span>${st.heroA.tag}</span>
              </div>
              <div class="sb-spec is-b">
                <img src="img/produce/${st.heroB.img}" alt="${st.heroB.title}" loading="lazy">
                <b>${st.heroB.title}</b>
                <span>${st.heroB.tag}</span>
              </div>
            </div>
            <p class="sb-tip">${st.memoTip}</p>
          </div>

          <div class="sb-stub">
            <div class="sb-st-top"><span>${st.ticket.code} · 普速硬座</span><em>¥${st.ticket.price}</em></div>
            <div class="sb-st-mid"><b>${st.ticket.from}</b><i>→</i><b>${st.ticket.to}</b><small>${st.ticket.km}</small></div>
            <i class="sb-st-washi ${st.tape}" aria-hidden="true"></i>
          </div>
        </div>
      </div>`;

    box.innerHTML = `<div class="jn-head">
      <span class="nb-eyebrow">沿线厚手帐 · 翻开全线 7 站书签</span>
      <h4>从普雄到攀枝花南：376 公里七站风物与真实运转手帐</h4>
      <p class="jn-disc">编辑说明：本手帐依据《五表数据底表》及新华社、人民日报、川观新闻等一手公开报道梳理重绘，用以呈现沿线各站真实生活切片，非列车长手账原件扫描；引号内文字为原始报道摘录。</p>
    </div>
    <div class="jn-stage">
      <div class="choices jn-tabs is-7" role="tablist" aria-label="翻阅七站手帐书签">${tabsHtml}</div>
      <div class="book" aria-live="polite">${renderSpread(STATIONS[0])}</div>
    </div>`;

    const book = box.querySelector('.book');
    box.dataset.stop = STATIONS[0].stop;
    box.querySelector('.jn-tabs').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const idx = +b.dataset.i;
      if (idx === cur) return;
      cur = idx;
      box.dataset.stop = STATIONS[idx].stop;
      box.querySelectorAll('.jn-tabs button').forEach((x, j) => x.setAttribute('aria-pressed', String(j === idx)));
      book.innerHTML = renderSpread(STATIONS[idx]);
      window.dispatchEvent(new CustomEvent('journal-station', { detail: { name: STATIONS[idx].stop } }));
    });
  };

  /* ---------- 图 7：1995 ↔ 2026 跨越三十一年的纸张拼贴（泛黄红头文件 × 今日 12.5 元硬板车票） ---------- */
  INTER.archive = (box, N) => {
    const a = D.t29 && D.t29.archive1995;
    if (!a) return;
    const W = Math.max(280, Math.round((N ? box.clientWidth : Math.min(box.clientWidth || 960, 960)) || 640));
    const H = 148, L2 = 12, R2 = W - 12, xR = v => L2 + v / 9.2 * (R2 - L2);
    const bars = [
      { label: '普速硬座基准运价（1995 年定标未调）', val: 1.0, txt: '1.00 倍（5.861 分/公里）', col: C.red },
      { label: '全国居民消费价格 CPI（1995–2025，30 年连乘）', val: 1.79, txt: '1.79 倍（+79%）', col: C.gold },
      { label: '当代高铁二等座运价（对比普速基准）', val: 7.95, txt: '7.2–8.7 倍（0.42–0.51 元/公里）', col: C.fast }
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
        <div class="ar-span" aria-hidden="true"><span>逾三十年</span><i></i></div>
        <article class="ar-ticket-now">
          <div class="ar-tk-head"><span>V6533 · 普速硬座</span><em>2026 查询</em></div>
          <div class="ar-tk-route"><b>普雄</b><i>→</i><b>西昌 / 西昌南</b></div>
          <div class="ar-tk-price"><strong>¥12.5</strong><span>161 / 166 公里 · 邻站最低 2 元</span></div>
          <p class="ar-tk-sub">1995 年定下的普速硬座基准运价沿用至今；按 2026 年 12 月 12306 查询，普雄到西昌与西昌南均为 12.5 元（区间历年实票未作逐年观测）。</p>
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
      <div class="nm-bus-strip" aria-label="沿线公路与慢车公开费用案例">
        <div>
          <b>越西 ↔ 普雄（35 公里）</b>
          <p>公开记录中乡村面包车白天 20 元、夜间 30–40 元；不同目的地参照：V6533 普雄直达西昌 161 公里硬座 12.5 元。</p>
        </div>
        <div>
          <b>喜德 ↔ 月华（2020 年报道案例）</b>
          <p>2020 年人民网报道两地无直达汽车、转车需 20 元，坐慢车仅 4 元（旧年报道案例，不直接代表 2026 年全校统一节省额）。</p>
        </div>
        <div>
          <b>沙马拉达（估算海拔 2,222 米）</b>
          <p>2019 年耗资 1,544 万元修通 2 公里通站公路；2020 年报道一家人用四五个背篼运两三百斤花椒，汽车人货费 200 多元，慢车不到 10 元。</p>
        </div>
      </div>
    </div>`;

    const wrap = box.querySelector('.nm-canvas-wrap'), cv = wrap.querySelector('canvas');
    const imBase = new Image(), im = new Image();
    imBase.src = 'img/ui/relief-atlas.webp';
    im.src = 'img/ui/relief-atlas-hi.webp';
    const [bN, bS, bW, bE] = D.geo.box;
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
      c.fillStyle = '#f4efe2';
      c.fillRect(0, 0, W, H);
      const [Nn, Ss, Ww, Ee] = isN ? [28.74, 27.72, 101.96, 102.98] : [28.72, 27.78, 101.86, 103.08];
      const me = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360));
      const m0 = me(Nn), m1 = me(Ss);
      const sx = lo => (lo - Ww) / (Ee - Ww) * W;
      const sy = la => (m0 - me(la)) / (m0 - m1) * H;
      if (imBase.complete && imBase.naturalWidth) {
        c.globalAlpha = .78;
        c.drawImage(imBase, sx(bW), sy(bN), sx(bE) - sx(bW), sy(bS) - sy(bN));
        c.globalAlpha = 1;
      }
      if (im.complete && im.naturalWidth) {
        c.globalAlpha = .88;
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

      // 空间方位轻注（不做未量化的密度推论）
      if (!isN) {
        lab('安宁河谷沿线 ↘', 102.11, 27.95, '#6d5336', 0, 0, 'right', 11.5);
        lab('↙ 高海拔山脊区', 102.86, 28.56, '#a62c22', 0, 0, 'right', 11.5);
      }

      D.geo.fast.forEach(f => {
        if (!['越西', '喜德西', '西昌西'].includes(f[0])) return;
        c.beginPath(); c.rect(sx(f[2]) - 4.6, sy(f[1]) - 4.6, 9.2, 9.2);
        c.fillStyle = '#f7f2e7'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#595249'; c.stroke();
        const dx = f[0] === '越西' ? -10 : -11;
        const dy = f[0] === '喜德西' ? -16 : f[0] === '西昌西' ? -12 : 0;
        lab(f[0] + '站', f[2], f[1], '#595249', dx, dy, 'right');
      });
      const lgH = 30, lgY = H - lgH;
      c.fillStyle = 'rgba(248,244,234,.95)'; c.fillRect(0, lgY, W, lgH);
      c.strokeStyle = '#d4cab8'; c.lineWidth = .9;
      c.beginPath(); c.moveTo(0, lgY); c.lineTo(W, lgY); c.stroke();
      c.font = `600 ${isN ? 10 : 11.5}px "PingFang SC",sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillStyle = '#1e4637'; c.fillText('━ 老成昆慢车', 10, lgY + 15);
      c.fillStyle = '#595249'; c.fillText('━ 新成昆动车（□动车站）', isN ? 96 : 116, lgY + 15);
      // 比例尺（1°经度 ≈ 98km，20km ≈ 0.204°）+ 指北针 + 图廓外框
      const km20 = (0.204 / (Ee - Ww)) * W;
      const scX = W - km20 - 12, scY = lgY + 16;
      c.fillStyle = '#2d261f'; c.fillRect(scX, scY, km20 / 2, 3);
      c.fillStyle = '#f8f4e9'; c.fillRect(scX + km20 / 2, scY, km20 / 2, 3);
      c.strokeStyle = '#2d261f'; c.lineWidth = .8; c.strokeRect(scX, scY, km20, 3);
      c.font = '600 8.5px "SF Mono",Menlo,monospace'; c.fillStyle = '#4a433b'; c.textBaseline = 'bottom';
      c.textAlign = 'left'; c.fillText('0', scX, scY - 2);
      c.textAlign = 'right'; c.fillText('20 km', scX + km20, scY - 2);
      // 指北针（右上）
      const nx = W - 22, ny = 24;
      c.fillStyle = '#3a332b';
      c.beginPath(); c.moveTo(nx, ny - 9); c.lineTo(nx + 4, ny + 4); c.lineTo(nx, ny + 1); c.closePath(); c.fill();
      c.strokeStyle = '#3a332b'; c.lineWidth = .9;
      c.beginPath(); c.moveTo(nx, ny - 9); c.lineTo(nx - 4, ny + 4); c.lineTo(nx, ny + 1); c.closePath(); c.stroke();
      c.font = '700 9px "SF Mono",Menlo,monospace'; c.textAlign = 'center'; c.textBaseline = 'bottom';
      c.fillText('N', nx, ny - 10);
      c.strokeStyle = '#8d8375'; c.lineWidth = 1; c.strokeRect(0.5, 0.5, W - 1, H - 1);
    };
    imBase.onload = draw;
    im.onload = draw;
    new ResizeObserver(() => draw()).observe(wrap);
    draw();
  };

  /* ---------- 第一程互动场景：选一件物件，查看现行铁路携带规则与报道案例中的两种去处 ---------- */
  INTER.carry = box => {
    const ITEMS = [
      {
        img: 'goat.webp',
        short: '山羊 / 活禽',
        name: '活体山羊 · 年猪 · 家禽',
        fastKind: 'is-no',
        fastBadge: '✕ 规则禁止随身携带',
        fastRule: '《铁路旅客禁止、限制携带和托运物品目录》（2022）规定：一般活体动物禁止随身携带进站乘车（导盲犬及按规定包装的少量食用水产等例外）。',
        slowBadge: '✓ 14 号专厢另作安排',
        slowFact: '2023 年改造 14 号“慢车牧歌”活畜专厢，配拴畜栏杆、通风口与排泄沟，人畜分离；《人民日报》（2025）报道 69 岁尼波老乡依火达拉牵羊乘车去喜德，他说：“赶着牲口，就得坐慢火车，比汽车快，还更省心。”'
      },
      {
        img: 'pepper.webp',
        short: '大背篓花椒',
        name: '四五个大背篼 · 两三百斤花椒',
        fastKind: 'is-warn',
        fastBadge: '▲ 超重超规与转乘受限',
        fastRule: '动车免费携带品限重 20 公斤、单件长宽高之和不超 130 厘米；大件满载背篓受尺寸重量限制，且需先盘山转乘到动车站。',
        slowBadge: '✓ 撤座腾区 · 票价低廉',
        slowFact: '普通车厢专门撤掉两排座椅留出大件行李区；澎湃新闻（2020）报道，沙马拉达花椒农一家人用四五个背篼运两三百斤花椒乘慢车，票价不到 10 元（汽车人货路费 200 多元）。'
      },
      {
        img: 'dajigen.webp',
        short: '大蓟根 · 鲜鹅蛋',
        name: '一篓大蓟根 · 100 个鲜鹅蛋',
        fastKind: 'is-warn',
        fastBadge: '▲ 换乘奔波与磕碰损耗',
        fastRule: '并非安检违禁品，但在高海拔小站换乘动车往往需先绕 40–54 公里盘山公路，多次倒车与安检拆装既增路费，也极易磕碰鲜蛋。',
        slowBadge: '✓ 小站直上 · 乘务员搭手',
        slowFact: '老线乘降所贴近村寨，9 号车厢台阶高约 1.2 米，报道记录工作人员常搭手帮老人把人和货筐抬上车；《人民日报》（2025）记录阿依阿呷背 400 元一篓大蓟根去泸沽，“坐汽车光车费就要大几十元”。'
      },
      {
        img: 'rice_oil.webp',
        short: '春耕种子 · 农具',
        name: '土豆种子 · 农膜 · 玉米粉碎机',
        fastKind: 'is-warn',
        fastBadge: '▲ 大件收纳与化肥品种受限',
        fastRule: '超规农机具和大袋物资难满足动车行李架收纳；化肥须视具体化学成分是否涉禁限目录而定，且到县城后仍缺最后一段山路货运接驳。',
        slowBadge: '✓ 河谷集市返程直捎回山',
        slowFact: '国铁集团（2020）等报道记录，冕宁站出站步行约 10 分钟可达泸沽综合贸易中心，老乡卖完山货后再采购合规的种子、米面粮油与农具，搭返程慢车运回山里（化肥仍须依规核验品种）。'
      }
    ];
    let cur = 0;
    const renderGate = idx => {
      const it = ITEMS[idx];
      return `<div class="cy-scene">
        <div class="cy-s-item">
          <img src="img/produce/${it.img}" alt="${it.name}">
          <div><span>当前查看物件</span><h4>${it.name}</h4></div>
        </div>
        <div class="cy-gates">
          <article class="cy-gate ${it.fastKind}">
            <div class="cy-g-top"><span>新成昆动车 · 规则与换乘条件</span><em>${it.fastBadge}</em></div>
            <p>${it.fastRule}</p>
          </article>
          <article class="cy-gate is-ok">
            <div class="cy-g-top"><span>老成昆 V6533 · 慢车报道案例</span><em>${it.slowBadge}</em></div>
            <p>${it.slowFact}</p>
          </article>
        </div>
      </div>`;
    };
    box.innerHTML = `<div class="cy-wrap">
      <div class="cy-picker-h">轻点一件山里人常带的物件，区分“明令禁带规则”与“换乘运输成本”（基于 2022 目录与公开报道）：</div>
      <div class="cy-picker" role="tablist" aria-label="选择携带物件">${ITEMS.map((it, i) => `
        <button type="button" data-i="${i}" aria-pressed="${i === 0}">
          <img src="img/produce/${it.img}" alt="${it.short}">
          <span>${it.short}</span>
        </button>`).join('')}</div>
      <div class="cy-stage" aria-live="polite">${renderGate(0)}</div>
    </div>`;
    const stg = box.querySelector('.cy-stage');
    box.querySelector('.cy-picker').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const idx = +b.dataset.i;
      if (idx === cur) return;
      cur = idx;
      box.querySelectorAll('.cy-picker button').forEach((x, j) => x.setAttribute('aria-pressed', String(j === idx)));
      stg.innerHTML = renderGate(idx);
    });
  };

  /* ---------- 图 9：四种典型出行情形对照《同样出门，什么时候选哪趟车？》 ---------- */
  INTER.matrix = box => {
    const scenes = [
      {
        num: '01',
        title: '县城轻装办事 / 远行',
        badge: '新成昆动车优势明显',
        cls: 'is-fast',
        img: 'emu1.webp',
        who: '不带大件行李，从冕宁、喜德或普雄进西昌办事、赴成都',
        fact: '冕宁新老同站 24 分钟直达西昌西（全天 7 趟），普雄绕行越西换动车同步测算也可比慢车早到 41 分钟——轻装赶时间时，动车确实更合适。'
      },
      {
        num: '02',
        title: '牵羊送亲 · 依火达拉（2025）',
        badge: '动车禁带活畜 · 14 号专厢承接',
        cls: 'is-slow',
        img: 'v-goat.webp',
        who: '69 岁尼波老乡牵一只山羊，坐慢车去喜德县城送给亲戚',
        fact: '铁路目录规定一般活体动物禁止随身带上动车；V6533 专设人畜分离的 14 号专厢，依火达拉说：“赶着牲口，就得坐慢火车，比汽车快，还更省心。”'
      },
      {
        num: '03',
        title: '运花椒出山 · 沙马拉达农户（2020）',
        badge: '人货费用差逾 20 倍 · 绕山路 41.2km',
        cls: 'is-slow',
        img: 'i-pepper.webp',
        who: '一家人用四五个背篼装两三百斤花椒，送去冕宁、喜德卖',
        fact: '2020 年报道中汽车人货费用需 200 多元，去最近喜德西动车站默认驾车要绕 41.2 公里（69 分钟）且大件受限；搭慢车票价不到 10 元。'
      },
      {
        num: '04',
        title: '周末往返家校 · 沿线学生群体',
        badge: '经喜德站每周 700+ 学生 · 车厢配书桌',
        cls: 'is-slow',
        img: 'car2.webp',
        who: '周五北上返乡、周日南下返校（如西昌市瓦尔学校喜德籍学生）',
        fact: '2020 年人民网案例中喜德—月华慢车 4 元、转汽车 20 元；两对慢车项目累计投放并轮换图书 8,800 册，瓦尔学校专门配合慢车调周五作息。'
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
        <b>快慢分工：</b>轻装且班次合拍时，动车更快；可一旦同时叠加上山路接驳、活畜或大背篓、发车时刻与往返预算，慢火车仍能在这些具体场景里把一整趟出门稳稳接住。
      </div>
    </div>`;
  };

  /* ---------- 全国 81 对公益慢火车：《全国铁路网 × 81 对公益慢火车轨交分布图》（CityFlow 轨交制图风格） ---------- */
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

    // 全部 44 条可核实经纬度公益慢火车走廊（覆盖全部 12 个铁路局，直接取自《五表数据底表》表 1）
    const ROUTES = [
      // 成都局（8）— 大凉山 V6533 直接取真实老成昆轨线坐标 D.geo.S
      { lbl: '大凉山 V6533', pts: D.geo.S.filter((_, k) => k % 12 === 0 || k === D.geo.S.length - 1).map(q => [q[1], q[0]]), hi: true, dx: -14, dy: 4, align: 'right', mobDx: -12, mobDy: -6, mobAlign: 'right' },
      { lbl: '', pts: [[103.48, 29.59], [103.05, 29.02], [102.65, 28.52]] }, // V6531 峨眉-普雄
      { lbl: '', pts: [[106.55, 29.56], [107.75, 29.32], [108.98, 28.45]] }, // 5609 重庆-秀山
      { lbl: '', pts: [[106.55, 29.56], [106.82, 28.60], [106.93, 27.73]] }, // 5629 重庆-遵义
      { lbl: '', pts: [[106.55, 29.56], [105.06, 29.58]] }, // 5611 重庆-内江
      { lbl: '', pts: [[105.06, 29.58], [104.64, 28.75], [103.72, 27.34]] }, // 5635 内江-昭通
      { lbl: '', pts: [[106.71, 26.57], [104.83, 26.59], [103.72, 27.34]] }, // 5645 贵阳-昭通
      { lbl: '黔东南 5640', pts: [[106.71, 26.57], [107.98, 26.58], [108.92, 27.23]], dx: 8, dy: 14, align: 'left' },
      // 昆明局（4）
      { lbl: '乌蒙 7452', pts: [[102.71, 25.04], [103.80, 25.49], [104.58, 25.78]], dx: 8, dy: 15, align: 'left' },
      { lbl: '', pts: [[102.71, 25.04], [104.78, 24.98], [104.58, 25.78]] }, // 7452 经威舍
      { lbl: '', pts: [[102.71, 25.04], [102.15, 25.15], [101.87, 25.70]] }, // 7465 昆明-元谋西
      { lbl: '', pts: [[104.78, 24.98], [104.83, 26.59]] }, // 6081 威舍-六盘水
      // 西安局（7）
      { lbl: '秦岭 V7001', pts: [[107.14, 34.36], [106.52, 33.42], [105.84, 32.44]], dx: -10, dy: -6, align: 'right' },
      { lbl: '', pts: [[109.02, 32.68], [108.05, 31.95], [107.47, 31.21]] }, // V7003 安康-达州
      { lbl: '', pts: [[107.14, 34.36], [106.67, 35.54]] }, // V7006 宝鸡-平凉
      { lbl: '', pts: [[108.94, 34.26], [110.89, 33.53]] }, // V7548 西安-商南
      { lbl: '陕北 V7546', pts: [[108.94, 34.26], [109.49, 36.59], [109.73, 38.29]], dx: -10, dy: -6, align: 'right' },
      { lbl: '', pts: [[108.94, 34.26], [107.80, 35.20]] }, // V7550 西安-长武
      { lbl: '', pts: [[107.03, 33.07], [105.75, 32.98]] }, // V7551 汉中-阳平关
      // 广铁（4）
      { lbl: '湘西 7272', pts: [[110.00, 27.56], [109.18, 27.73], [109.00, 28.44]], dx: 10, dy: 4, align: 'left' },
      { lbl: '', pts: [[110.00, 27.56], [110.48, 29.12], [111.75, 29.63]] }, // 7266 怀化-澧县
      { lbl: '', pts: [[110.00, 27.56], [109.68, 26.25]] }, // 7269 怀化-塘豹
      { lbl: '', pts: [[113.02, 25.77], [112.92, 25.35]] }, // 太平里-郴州
      // 济南局（1）
      { lbl: '泰山 V7553', pts: [[118.05, 36.81], [117.66, 36.22], [117.08, 36.20]], dx: 12, dy: 6, align: 'left' },
      // 太原局 & 北京局（7）
      { lbl: '', pts: [[112.55, 37.87], [113.28, 38.72], [114.23, 39.44]] }, // 8818 太原-灵丘
      { lbl: '太行 8171', pts: [[112.55, 37.87], [112.88, 36.84], [113.11, 36.20]], dx: 9, dy: 12, align: 'left' },
      { lbl: '', pts: [[112.55, 37.87], [112.73, 38.42]] }, // 8822 太原-忻州
      { lbl: '', pts: [[111.57, 38.71], [112.30, 39.00]] }, // 8834 岢岚-宁武
      { lbl: '', pts: [[114.49, 36.61], [113.11, 36.20]] }, // 6043 邯郸-长治
      { lbl: '燕山 6433', pts: [[117.50, 40.42], [117.96, 40.95]], dx: 10, dy: 4, align: 'left' },
      { lbl: '', pts: [[114.49, 36.61], [114.18, 36.57]] }, // 57125 邯郸-磁山
      // 呼和浩特局（1）
      { lbl: '草原 6856', pts: [[111.67, 40.82], [111.98, 43.65], [116.05, 43.93]], dx: -8, dy: -10, align: 'right' },
      // 哈尔滨局（5）
      { lbl: '大兴安岭 6245', pts: [[124.12, 50.42], [123.58, 52.04], [122.36, 52.97]], dx: -10, dy: -6, align: 'right' },
      { lbl: '林区 6272', pts: [[130.32, 46.80], [129.45, 48.59]], dx: 8, dy: 4, align: 'left' },
      { lbl: '', pts: [[129.63, 44.55], [129.10, 44.45]] }, // 6286 牡丹江-长汀
      { lbl: '', pts: [[130.32, 46.80], [133.15, 47.34]] }, // 4135 佳木斯-前进镇
      { lbl: '', pts: [[119.76, 49.21], [121.52, 50.78], [122.05, 52.05]] }, // 4181 海拉尔-满归
      // 沈阳局（6）
      { lbl: '长白林海 V6511', mobLbl: '长白 V6511', pts: [[125.93, 41.72], [126.91, 41.81], [127.62, 42.40]], dx: 10, dy: 6, align: 'left', mobAlign: 'center', mobDx: 2, mobDy: 15 },
      { lbl: '', pts: [[125.93, 41.72], [124.38, 40.13]] }, // 4318 通化-丹东
      { lbl: '', pts: [[123.43, 41.80], [124.38, 40.13]] }, // 4325 沈阳-丹东
      { lbl: '', pts: [[119.65, 41.38], [118.89, 42.26], [122.26, 43.62]] }, // 4327 叶柏寿-通辽
      { lbl: '', pts: [[125.93, 41.72], [126.19, 41.12]] }, // 4347 通化-集安
      { lbl: '', pts: [[122.26, 43.62], [121.77, 42.73]] }, // 4370 通辽-库伦
      // 乌鲁木齐 / 兰州 / 青藏（4）
      { lbl: '南疆 7556', pts: [[87.62, 43.82], [86.15, 41.76], [82.96, 41.72], [75.99, 39.47], [79.92, 37.11]], dx: 8, dy: 12, align: 'left' },
      { lbl: '甘宁 7509', pts: [[103.83, 36.06], [104.53, 37.45]], dx: -10, dy: -6, align: 'right' },
      { lbl: '青藏 7581', pts: [[101.78, 36.62], [97.37, 37.37], [94.90, 36.41]], dx: -8, dy: 14, align: 'right' },
      { lbl: '', pts: [[97.37, 37.37], [94.22, 38.48]] } // 7583 德令哈-马海
    ];

    // CityFlow 风格主要省会/直辖市双圈枢纽 ◎
    const CAPITALS = [
      ['北京', 116.40, 39.90, -10, -8, 'right', 1],
      ['上海', 121.47, 31.23, 8, 2, 'left', 1],
      ['广州', 113.26, 23.13, -10, 8, 'right', 1],
      ['武汉', 114.30, 30.59, 8, -4, 'left', 0],
      ['郑州', 113.65, 34.76, 8, 4, 'left', 0],
      ['西安', 108.94, 34.26, 9, 8, 'left', 0],
      ['成都', 104.07, 30.67, -10, -5, 'right', 1],
      ['重庆', 106.55, 29.56, 8, 8, 'left', 0],
      ['南京', 118.78, 32.04, 8, -5, 'left', 0],
      ['杭州', 120.15, 30.28, 8, 6, 'left', 0],
      ['长沙', 112.94, 28.23, 8, 2, 'left', 0],
      ['南昌', 115.86, 28.68, 8, 4, 'left', 0],
      ['福州', 119.30, 26.08, 8, 2, 'left', 0],
      ['济南', 117.00, 36.67, -8, -8, 'right', 0],
      ['沈阳', 123.43, 41.80, -10, 7, 'right', 0],
      ['长春', 125.32, 43.88, -10, -6, 'right', 0],
      ['哈尔滨', 126.64, 45.75, 9, -6, 'left', 1],
      ['昆明', 102.71, 25.04, -10, 8, 'right', 0],
      ['贵阳', 106.71, 26.57, 0, 14, 'center', 0],
      ['南宁', 108.37, 22.82, -8, 6, 'right', 0],
      ['兰州', 103.83, 36.06, -10, 8, 'right', 0],
      ['西宁', 101.78, 36.62, 0, -12, 'center', 0],
      ['呼和浩特', 111.67, 40.82, -8, 8, 'right', 0],
      ['太原', 112.55, 37.87, -9, -6, 'right', 0],
      ['乌鲁木齐', 87.62, 43.82, 8, -8, 'left', 1],
      ['拉萨', 91.11, 29.65, 8, 4, 'left', 1]
    ];

    const SLOW_PROVS = new Set(['130000', '140000', '150000', '210000', '220000', '230000', '370000', '410000', '420000', '430000', '450000', '500000', '510000', '520000', '530000', '610000', '620000', '630000', '640000', '650000', '540000']);

    const routeCount = ROUTES.length;
    box.innerHTML = `<div class="n81-wrap">
      <div class="n81-kpis n81-kpis-3">
        <div class="is-red"><b>81<i>对</i></b><span>全国公益性慢火车（2021/2024 官方口径）</span></div>
        <div><b>21<i>省区市</i></b><span>多服务山地、林区与偏远沿线</span></div>
        <div><b>530+<i>车站</i></b><span>覆盖中小站点（样本图非全量轨线）</span></div>
      </div>
      <div class="cn-map-wrap">
        <div class="cn-mob-leg" aria-label="图例">
          <span><i class="lg-hsr"></i>高速铁路主干网</span>
          <span><i class="lg-std"></i>普速干线</span>
          <span><i class="lg-slow"></i>公益慢火车（已核 ${routeCount} 段示意）</span>
          <span><i class="lg-v"></i>大凉山 V6533（真实轨线）</span>
        </div>
        <div class="cn-canvas-box"><canvas></canvas></div>
        <p class="cn-sub-cap">底图叠加真实全国铁路网矢量（铁路.shp：209 条高铁主干＋1,919 条普速干线）；绿线为《五表底表》已核实 ${routeCount} 段公益慢火车起讫走廊示意（起终点及主要途经城市连线，非逐米轨线），大凉山 V6533 按真实老成昆轨线绘制；等角圆锥投影，含标准南海诸岛附图。</p>
      </div>
      <div class="n81-folds-grid">${folds.map(f => `
        <article class="n81-fold${f.hi ? ' is-v' : ''}">
          <div class="n81-f-top"><b>${f.region}</b><span>${f.code}</span></div>
          <div class="n81-f-meta">${f.route} · ${f.elev} · <em>${f.fare}</em></div>
          <p>${f.story}</p>
        </article>`).join('')}</div>
    </div>`;

    const cbox = box.querySelector('.cn-canvas-box'), cv = cbox.querySelector('canvas');
    const drawMap = () => {
      if (!window.CHINA_GEO) return;
      const W = Math.max(300, Math.round(cbox.clientWidth)), isN = W < 580;
      const H = Math.round(W * (isN ? 0.84 : 0.70));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.cssText = `width:${W}px;height:${H}px`;
      const c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      c.fillStyle = '#f8f5ec';
      c.fillRect(0, 0, W, H);

      const padL = isN ? 16 : 42, padR = isN ? 12 : 28, padT = isN ? 16 : 26, padB = isN ? 18 : 28;
      const mW = W - padL - padR, mH = H - padT - padB;
      const projRaw = (lo, la) => {
        const rad = Math.PI / 180, dLon = (lo - 104.5) * rad, latR = la * rad, k = 0.62;
        const r = 1.62 - (latR - 35 * rad);
        return [r * Math.sin(dLon * k), 1.62 - r * Math.cos(dLon * k)];
      };
      const corners = [[73.5, 53.6], [135.1, 53.6], [73.5, 18.0], [135.1, 18.0], [104.5, 53.6], [104.5, 18.0]].map(p => projRaw(p[0], p[1]));
      const minX = Math.min(...corners.map(p => p[0])), maxX = Math.max(...corners.map(p => p[0]));
      const minY = Math.min(...corners.map(p => p[1])), maxY = Math.max(...corners.map(p => p[1]));
      const sc = Math.min(mW / (maxX - minX), mH / (maxY - minY));
      const ox = padL + (mW - (maxX - minX) * sc) / 2, oy = padT + (mH - (maxY - minY) * sc) / 2;
      const P = (lo, la) => {
        const [rx, ry] = projRaw(lo, la);
        return [ox + (rx - minX) * sc, oy + (maxY - ry) * sc];
      };

      c.save();
      c.beginPath(); c.rect(padL, padT, mW, mH); c.clip();

      // 1. 细腻经纬网
      c.strokeStyle = 'rgba(138,100,52,.13)'; c.lineWidth = .75; c.setLineDash([3, 4]);
      [80, 90, 100, 110, 120, 130].forEach(lo => {
        c.beginPath();
        for (let la = 16; la <= 55; la += 2) { const [x, y] = P(lo, la); la === 16 ? c.moveTo(x, y) : c.lineTo(x, y); }
        c.stroke();
      });
      [20, 30, 40, 50].forEach(la => {
        c.beginPath();
        for (let lo = 72; lo <= 136; lo += 2) { const [x, y] = P(lo, la); lo === 72 ? c.moveTo(x, y) : c.lineTo(x, y); }
        c.stroke();
      });
      c.setLineDash([]);

      // 2. 各省行政底图（清透纸白＋21慢车省区极轻冷绿底）
      const jdFeature = window.CHINA_GEO.find(f => f.c === '100000_JD');
      window.CHINA_GEO.forEach(f => {
        if (f.c === '100000_JD') return;
        const hasSlow = SLOW_PROVS.has(f.c);
        c.fillStyle = f.c === '510000' ? '#e1e8db' : hasSlow ? '#eef1e9' : '#fbf9f2';
        c.strokeStyle = '#cbc4b6';
        c.lineWidth = .85;
        f.r.forEach(ring => {
          c.beginPath();
          ring.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i === 0 ? c.moveTo(x, y) : c.lineTo(x, y); });
          c.closePath(); c.fill(); c.stroke();
        });
      });

      // 3. 真实全国铁路网（来自《全国铁路网/铁路.shp》：1,919 条国铁干线＋209 条高铁主干）
      if (window.CHINA_RAIL) {
        const { origin, std, hsr } = window.CHINA_RAIL;
        const drawRail = (segs, w, col, al) => {
          c.save(); c.strokeStyle = col; c.lineWidth = w; c.globalAlpha = al; c.lineCap = 'round'; c.lineJoin = 'round';
          c.beginPath();
          for (const seg of segs) {
            let lo = origin[0], la = origin[1];
            for (let i = 0; i < seg.length; i += 2) {
              lo += seg[i] / 100; la += seg[i + 1] / 100;
              const [x, y] = P(lo, la);
              i === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
            }
          }
          c.stroke(); c.restore();
        };
        drawRail(std, isN ? .55 : .85, '#8c9eb0', .48);
        drawRail(hsr, isN ? 1.05 : 1.55, '#3b648c', .76);
      }

      // 4. CityFlow 风格省会双圈枢纽 ◎
      CAPITALS.forEach(([name, lo, la, dx, dy, align, showMob]) => {
        if (isN && !showMob) return;
        const [x, y] = P(lo, la);
        c.save();
        c.beginPath(); c.arc(x, y, isN ? 3.2 : 4.2, 0, 7);
        c.fillStyle = '#fbf9f2'; c.fill(); c.strokeStyle = '#3b648c'; c.lineWidth = 1.3; c.stroke();
        c.beginPath(); c.arc(x, y, isN ? 1.3 : 1.7, 0, 7);
        c.fillStyle = '#3b648c'; c.fill();
        c.font = `600 ${isN ? 8.5 : 10}px "PingFang SC",sans-serif`;
        c.textAlign = align; c.textBaseline = 'middle';
        c.lineWidth = 3; c.strokeStyle = 'rgba(248,245,236,.92)';
        c.strokeText(name, x + dx, y + dy);
        c.fillStyle = '#47596b'; c.fillText(name, x + dx, y + dy);
        c.restore();
      });

      // 5. 44 条核实公益慢火车走廊（松烟绿高光＋大凉山 V6533 朱砂红脉冲）
      ROUTES.forEach(rt => {
        const pts = rt.pts.map(([lo, la]) => P(lo, la));
        c.save();
        c.beginPath();
        pts.forEach(([x, y], i) => i === 0 ? c.moveTo(x, y) : c.lineTo(x, y));
        c.strokeStyle = '#f8f5ec'; c.lineWidth = rt.hi ? 6.5 : 3.6; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
        c.strokeStyle = rt.hi ? '#a62c22' : '#1e4637'; c.lineWidth = rt.hi ? 3.6 : 2.1; c.stroke();
        pts.forEach(([x, y], i) => {
          if (i !== 0 && i !== pts.length - 1) return;
          c.beginPath(); c.arc(x, y, rt.hi ? 4 : 2.3, 0, 7);
          c.fillStyle = rt.hi ? '#a62c22' : '#f8f5ec'; c.fill();
          c.strokeStyle = rt.hi ? '#f8f5ec' : '#1e4637'; c.lineWidth = 1.3; c.stroke();
        });
        if (rt.hi) {
          const [mx, my] = pts[2];
          c.beginPath(); c.arc(mx, my, 14, 0, 7);
          c.strokeStyle = 'rgba(166,44,34,.45)'; c.lineWidth = 1.8; c.stroke();
        }
        c.restore();
      });

      // 6. 重点慢火车线路铭牌标注
      ROUTES.forEach(rt => {
        if (!rt.lbl) return;
        if (isN && !['大凉山 V6533', '秦岭 V7001', '湘西 7272', '大兴安岭 6245', '南疆 7556', '长白林海 V6511'].includes(rt.lbl)) return;
        const mid = rt.pts[Math.floor(rt.pts.length / 2)];
        const [x, y] = P(mid[0], mid[1]);
        const txt = (isN && rt.mobLbl) ? rt.mobLbl : rt.lbl;
        const useAlign = (isN && rt.mobAlign) ? rt.mobAlign : (rt.align || 'left');
        const useDx = (isN && rt.mobDx !== undefined) ? rt.mobDx : (rt.dx || 8);
        const useDy = (isN && rt.mobDy !== undefined) ? rt.mobDy : (rt.dy || 0);
        c.save();
        c.font = `${rt.hi ? 800 : 700} ${rt.hi ? (isN ? 11 : 13.5) : (isN ? 9 : 10.5)}px "PingFang SC",sans-serif`;
        c.textAlign = useAlign; c.textBaseline = 'middle';
        c.lineWidth = 4.6; c.strokeStyle = 'rgba(248,245,236,.97)';
        c.strokeText(txt, x + useDx, y + useDy);
        c.fillStyle = rt.hi ? '#a62c22' : '#1e4637';
        c.fillText(txt, x + useDx, y + useDy);
        c.restore();
      });
      c.restore();

      // 7. 专业图廓外框与经纬度刻度
      c.strokeStyle = '#7e7568'; c.lineWidth = 1.1;
      c.strokeRect(padL, padT, mW, mH);
      c.font = '600 9.5px "SF Mono",Menlo,monospace'; c.fillStyle = '#7a7165';
      if (!isN) {
        [80, 90, 100, 110, 120, 130].forEach(lo => {
          const [x] = P(lo, 53.5);
          if (x > padL + 24 && x < W - padR - 24) { c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillText(`${lo}°E`, x, padT - 5); }
        });
        [20, 30, 40, 50].forEach(la => {
          const [, y] = P(73.5, la);
          if (y > padT + 14 && y < H - padB - 14) { c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(`${la}°N`, padL - 5, y); }
        });
      }

      // 8. CityFlow 风格左上角图例框（LEGEND）
      if (!isN) {
        const lx = padL + 14, ly = padT + 14, lw = 216, lh = 136;
        c.save();
        c.fillStyle = 'rgba(248,245,236,.94)'; c.fillRect(lx, ly, lw, lh);
        c.strokeStyle = '#b9b0a0'; c.lineWidth = 1; c.strokeRect(lx, ly, lw, lh);
        c.font = '700 11.5px "PingFang SC",sans-serif'; c.fillStyle = '#1f1a17'; c.textAlign = 'left'; c.textBaseline = 'top';
        c.fillText('图例  LEGEND', lx + 12, ly + 10);
        c.strokeStyle = '#d8d0c0'; c.beginPath(); c.moveTo(lx + 12, ly + 29); c.lineTo(lx + lw - 12, ly + 29); c.stroke();
        const items = [
          ['line', '#3b648c', 2.2, '高速铁路主干网（铁路.shp）'],
          ['line', '#8c9eb0', 1.2, '全国普速铁路干线网'],
          ['line', '#1e4637', 2.6, `公益慢火车（已核 ${routeCount} 段走廊示意）`],
          ['line', '#a62c22', 3.4, '大凉山 V6533/4（真实老成昆轨线）'],
          ['cap', '#3b648c', 0, '省会枢纽 ◎  /  慢车站点 ○']
        ];
        items.forEach(([kind, col, w, txt], i) => {
          const ry = ly + 42 + i * 18;
          if (kind === 'line') {
            c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(lx + 12, ry); c.lineTo(lx + 34, ry); c.stroke();
          } else {
            c.beginPath(); c.arc(lx + 23, ry, 4, 0, 7); c.fillStyle = '#fbf9f2'; c.fill(); c.strokeStyle = col; c.lineWidth = 1.2; c.stroke();
            c.beginPath(); c.arc(lx + 23, ry, 1.5, 0, 7); c.fillStyle = col; c.fill();
          }
          c.font = '500 10.5px "PingFang SC",sans-serif'; c.fillStyle = '#3a342e'; c.textBaseline = 'middle';
          c.fillText(txt, lx + 42, ry);
        });
        c.restore();
      }

      // 9. 指北针（右上角）
      const nx = padL + mW - (isN ? 18 : 26), ny = padT + (isN ? 22 : 28);
      c.save();
      c.beginPath(); c.moveTo(nx, ny - 12); c.lineTo(nx + 4.5, ny + 4); c.lineTo(nx, ny); c.closePath(); c.fillStyle = '#1f1a17'; c.fill();
      c.beginPath(); c.moveTo(nx, ny - 12); c.lineTo(nx - 4.5, ny + 4); c.lineTo(nx, ny); c.closePath(); c.fillStyle = '#f8f5ec'; c.fill(); c.strokeStyle = '#1f1a17'; c.lineWidth = .9; c.stroke();
      c.font = '700 9.5px "PingFang SC",sans-serif'; c.textAlign = 'center'; c.fillStyle = '#1f1a17'; c.fillText('N', nx, ny - 15);
      c.restore();

      // 10. 比例尺（左下角）
      const sx0 = padL + 16, sy0 = H - padB - 14;
      const [pA] = P(100, 35), [pB] = P(111, 35);
      const barW = Math.max(46, Math.round(Math.abs(pB - pA)));
      c.save();
      c.fillStyle = '#1f1a17'; c.fillRect(sx0, sy0, barW / 2, 3);
      c.strokeStyle = '#1f1a17'; c.lineWidth = 1; c.strokeRect(sx0, sy0, barW, 3);
      c.font = '600 9.5px "SF Mono",Menlo,monospace'; c.fillStyle = '#595249';
      c.textAlign = 'left'; c.fillText('0', sx0, sy0 - 5);
      if (!isN) { c.textAlign = 'center'; c.fillText('500', sx0 + barW / 2, sy0 - 5); }
      c.textAlign = 'right'; c.fillText('1000 km', sx0 + barW + (isN ? 22 : 12), sy0 - 5);
      c.restore();

      // 11. 标准南海诸岛附图小窗（右下角）
      const iw = isN ? 62 : 96, ih = isN ? 78 : 118;
      const ix = padL + mW - iw - 8, iy = padT + mH - ih - 8;
      c.save();
      c.fillStyle = '#f8f5ec'; c.fillRect(ix, iy, iw, ih);
      c.strokeStyle = '#7e7568'; c.lineWidth = 1; c.strokeRect(ix, iy, iw, ih);
      c.beginPath(); c.rect(ix, iy, iw, ih); c.clip();
      const sX = lo => ix + (lo - 105.2) / (122.8 - 105.2) * iw;
      const sY = la => iy + (25.2 - la) / (25.2 - 3.0) * ih;
      window.CHINA_GEO.forEach(f => {
        if (!['460000', '710000', '440000', '450000', '350000'].includes(f.c)) return;
        c.fillStyle = '#eef1e9'; c.strokeStyle = '#9f9686'; c.lineWidth = .7;
        f.r.forEach(ring => {
          c.beginPath();
          ring.forEach(([lo, la], i) => i === 0 ? c.moveTo(sX(lo), sY(la)) : c.lineTo(sX(lo), sY(la)));
          c.closePath(); c.fill(); c.stroke();
        });
      });
      if (jdFeature) {
        c.strokeStyle = '#706659'; c.lineWidth = 1.1; c.setLineDash([4, 3]);
        jdFeature.r.forEach(ring => {
          c.beginPath();
          ring.forEach(([lo, la], i) => i === 0 ? c.moveTo(sX(lo), sY(la)) : c.lineTo(sX(lo), sY(la)));
          c.stroke();
        });
        c.setLineDash([]);
      }
      c.font = `600 ${isN ? 8.5 : 9.5}px "PingFang SC",sans-serif`; c.fillStyle = '#595249';
      c.textAlign = 'left'; c.fillText('南海诸岛', ix + 5, iy + ih - 6);
      c.restore();
    };
    new ResizeObserver(drawMap).observe(cbox);
    drawMap();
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
