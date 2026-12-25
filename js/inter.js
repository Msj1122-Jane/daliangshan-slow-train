/* 定稿内嵌互动。选择与署名只保留在当前页面。 */
(function () {
  'use strict';
  const { D, hm, dur, C } = window.KIT;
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

  INTER.calc = box => {
    const rows = D.d2d.filter(r => ['普雄', '尼波', '红峰', '喜德', '冕宁'].includes(r.n));
    const countyOf = { '普雄': '越西', '尼波': '喜德', '红峰': '喜德', '喜德': '喜德', '冕宁': '冕宁' };
    const lsDaily = D.econ.liangshan.daily, rural = D.rural.y2024, { slow, fast, van_px_yx } = D.fares;
    const state = { start: 0, cargo: 0, mode: 0 };
    const field = (key, title, items) => `<div class="field"><b>${title}</b>${group(key, title, items)}</div>`;
    box.innerHTML = field('start', '出发站', rows.map(r => r.n))
      + field('cargo', '随身带什么', ['空手进城', '两篓土鸡蛋', '牵一只黑山羊'])
      + field('mode', '怎么去西昌', ['坐 V6533 慢车', '自家车换动车', '乡村班车换动车'])
      + `<small class="same-station" hidden>冕宁新老同站，无需公路接驳。</small><div class="ledger" aria-live="polite"></div><small class="inc-note"></small>`;
    const ledger = box.querySelector('.ledger');
    const meter = label => `<div><span>${label}</span><i><b></b></i><output></output></div>`;
    ledger.innerHTML = `<div class="metrics"></div>
      <div class="compare">${meter('所选耗时')}${meter('慢车耗时')}${meter('路费占比')}</div>
      <div class="verdict"></div>`;
    const bars = ledger.querySelectorAll('.compare > div');
    const modes = box.querySelectorAll('[data-key="mode"] button');
    const longest = Math.max(...rows.flatMap(r => [r.slow, r.sync_alt]));
    bars[2].querySelector('i').insertAdjacentHTML('beforeend', `<em class="day-ref"></em>`);
    const dayRef = bars[2].querySelector('.day-ref'), incNote = box.querySelector('.inc-note');
    const setBar = (i, ratio, text) => {
      bars[i].querySelector('b').style.transform = `scaleX(${ratio})`;
      bars[i].querySelector('output').textContent = text;
    };
    const metric = (label, value, note, warn) => `<div><span>${label}</span><strong class="${warn ? 'warn' : ''}">${value}</strong>${note}</div>`;
    function render() {
      const r = rows[state.start], same = r.km === 0;
      const county = countyOf[r.n], daily = D.econ.county_daily[county];
      dayRef.textContent = `${county}1日(${daily.toFixed(1)}元)`;
      incNote.textContent = `按出发站所在${county}县 2025 年农村居民年人均可支配收入折算，日均约 ${daily.toFixed(1)} 元（凉山全州均值 ${lsDaily.toFixed(1)} 元/天）。`;
      modes[1].textContent = same ? '同站换动车' : '自家车换动车';
      modes[2].disabled = same;
      box.querySelector('.same-station').hidden = !same;
      if (same && state.mode === 2) {
        state.mode = 1;
        select(box, 'mode', 1);
      }
      const train = state.mode === 0, bus = state.mode === 2;
      const goat = state.cargo === 2, eggs = state.cargo === 1, blocked = goat && !train;
      const van = bus && r.n === '普雄';
      const fare = train ? slow[r.n] : fast[r.fast] + (van ? van_px_yx : 0);
      const share = (fare / daily * 100).toFixed(1);
      const minutes = train ? r.slow : r.sync_alt;
      const diff = r.sync_save < 0 ? `晚到 ${-r.sync_save} 分钟` : `早到 ${r.sync_save} 分钟`;
      const timeNote = train ? `${hm(r.sync_start)} 出发，含进站 20 分钟`
        : `${r.fast}站等 ${r.sync_train} 共 ${r.sync_wait} 分钟，比慢车${diff}。无缝对照为 ${dur(r.alt)}`;
      const moneyNote = train ? '慢车硬座（12306 已核）'
        : van ? `按两段公开报价举例，面包车约 ${van_px_yx} 元＋动车 ${fast[r.fast]} 元起，两端接驳另计`
        : same ? '已知铁路票价，西昌西至西昌站接驳另计'
        : `动车票价，另计 ${r.km} 公里${bus ? '班车' : '自驾'}费用及西昌西至西昌站接驳`;
      const message = train ? goat ? '14 号为“慢车牧歌”家禽家畜免费专厢。携带家禽家畜请先向车站确认，按工作人员指引安放行李，保持通道畅通。'
        : eggs ? '请按工作人员指引安放行李，保持通道畅通。' : '从出发站直达西昌，无需换乘。'
        : blocked ? '无法随身带羊乘动车。依据国家铁路局、公安部 2022 年第 1 号公告。'
        : eggs && bus ? `2024 年凉山州农村客运班线客车中，${rural.pct}% 为小型客车或乘用车。能否放下两篓鸡蛋、如何收费，需向承运方确认。`
        : `${hm(r.sync_start)} 从${r.n}站出发，${hm(r.sync_dep)} 乘 ${r.sync_train}，${hm(r.sync_arr)} 到西昌西，再接驳 15 分钟，${hm(r.sync_end)} 到西昌站。`;
      const waiting = bus && !blocked ? '<p>公路段按自驾到站试算，未计班车等候。若错过动车，抵达时间也会改变。</p>' : '';
      setBar(0, minutes / longest, minutes + ' 分钟');
      setBar(1, r.slow / longest, r.slow + ' 分钟');
      setBar(2, Math.min(1, fare / daily * .8), '约 ' + share + '%');
      bars[0].classList.toggle('slow-mode', train);
      bars[2].classList.toggle('over', fare > daily);
      ledger.classList.toggle('is-blocked', blocked);
      ledger.querySelector('.metrics').innerHTML = metric('门到门耗时', dur(minutes), timeNote, !train && r.sync_save < 0)
        + metric('单程路费', `${van ? '约 ' : ''}${fare} 元${train || van || same ? '' : '起'}`, moneyNote)
        + metric(`占${county}农村居民日均收入`, `约 ${share}%`, share > 100 ? '超过一天收入' : train ? '12306 硬座实查' : '仅计已知票价', share > 100);
      const verdict = ledger.querySelector('.verdict');
      verdict.innerHTML = `<div class="pass ${blocked ? 'blocked' : ''}"><b>${blocked ? '禁止随身进站' : train ? '乘车提示' : '换乘提示'}</b><div>${message}${waiting}</div></div>
        ${blocked ? '<button type="button" class="action switch">改乘 V6533 次（14 号家禽家畜专厢）</button><small>以下仅适用于不携带活体禽畜的旅客。</small>' : ''}`;
      if (blocked) ledger.prepend(verdict);
      else ledger.append(verdict);
    }
    listen(box, (key, i) => { state[key] = i; render(); });
    ledger.addEventListener('click', e => {
      if (e.target.closest('.switch')) {
        const slowButton = box.querySelector('[data-key="mode"] button');
        slowButton.click();
        slowButton.focus({ preventScroll: true });
      }
    });
    render();
  };

  INTER.journal = box => {
    const xd = station('喜德'), mn = station('冕宁'), xc = station('西昌');
    const px = station('普雄'), nb = station('尼波');
    const pages = [
      {
        place: '普雄', topic: '土鸡蛋与蔬菜', stops: ['普雄'], art: 'v-eggs.webp',
        pack: '阿尔阿支做了二十多年土鸡蛋生意，常搭慢车去西昌；吉克惹沙木几乎每天清晨赶车，去泸沽贩运蔬菜。',
        packSrc: '《新京报》 · 2021',
        pair: [['普雄 → 西昌硬座', '12.5 元'], ['普雄 → 冕宁硬座', '8.5 元']],
        saveSlow: '蛋筐与菜篓直接上车，免收运费',
        saveAlt: '普雄站位于越西县，系始发站',
        saveSrc: '12306（2026.12）；《新京报》2021',
        memoTitle: '发车与返程备忘',
        memoLines: [
          '普雄镇阳历逢 1、6 赶集（据民间圩日表）',
          `南下 ${hm(px.sd)} 始发 → 西昌 ${hm(xc.sa)} 到；北上 ${hm(xc.nd)} 返程，两车时刻表间隔 ${xc.nd - xc.sa} 分钟`
        ]
      },
      {
        place: '尼波', topic: '黑山羊与山货', stops: ['尼波'], art: 'v-goat.webp',
        pack: '69 岁的依火达拉在尼波牵羊去喜德；相邻的乐武站，吉克木各曾带 50 只羊坐慢车去冕宁，牲口免票。',
        packSrc: '《人民日报》2025；川观新闻 2023',
        pair: [['尼波 → 喜德硬座', '5 元'], ['尼波 → 西昌硬座', '10.5 元']],
        saveSlow: '14 号活畜专厢设通风口与拴畜栏杆',
        saveAlt: '人畜分离、牲口免费乘车',
        saveSrc: '12306（2026.12）；川观新闻 2023',
        memoTitle: '发车与专厢备忘',
        memoLines: [
          `尼波站海拔 ${Math.round(nb.e)} 米，去最近动车站山路 ${nb.rk} 公里`,
          `南下 ${hm(nb.sd)} 开，北上 ${hm(nb.na)} 回到尼波`
        ]
      },
      {
        place: '喜德 / 冕宁', topic: '周末上学', stops: ['冕宁', '喜德'], north: true,
        bookmark: {
          title: '1–3 号学习车厢 · 读书时刻卡',
          rows: [
            ['南下上学', `喜德 ${hm(xd.sd)} 开 → 西昌 ${hm(xc.sa)} 到`],
            ['周五返家', `西昌 ${hm(xc.nd)} 开 → 冕宁 ${hm(mn.na)} / 喜德 ${hm(xd.na)}`]
          ],
          foot: '累计投放图书 8800 册（川观新闻 · 2023）'
        },
        pack: '每周仅喜德站往返家校的学生就超 700 名；瓦尔学校专门配合列车时刻调整周五作息。',
        packSrc: '《工人日报》2026；《人民日报》2023',
        pair: [['喜德 → 西昌硬座', '5 元'], ['冕宁 → 西昌硬座', '4 元']],
        saveSlow: '贴窗一排浅木长桌与书柜，沿线学生常坐',
        saveAlt: '沿线乘降所可上车后补现金票',
        saveSrc: '12306（2026.12）；《工人日报》2026',
        memoTitle: '双向发车备忘',
        memoLines: [
          `南下上学：喜德 ${hm(xd.sd)} 开 → 西昌 ${hm(xc.sa)} 到`,
          `周五返家：西昌 ${hm(xc.nd)} 开 → 冕宁 ${hm(mn.na)} / 喜德 ${hm(xd.na)}`
        ]
      },
      {
        place: '泸沽镇', topic: '集市与双向流向', stops: ['冕宁'], art: 'v-herb.webp',
        pack: '每天有上百人带农副产品到冕宁站外的泸沽贸易中心售卖，卖完再买饲料、化肥与米面油返山。',
        packSrc: '国铁集团 2020；《人民日报》2025',
        pair: [['普雄 → 冕宁硬座', '8.5 元'], ['两车时刻表间隔', dur(mn.nd - mn.sa)]],
        saveSlow: '冕宁站设在泸沽镇，出站步行约 10 分钟',
        saveAlt: '泸沽集市天天开市，是北段重要集散地',
        saveSrc: '12306（2026.12）；国铁集团 2020',
        memoTitle: '赶集与步行备忘',
        memoLines: [
          '泸沽综合贸易中心天天集，出站步行约 10 分钟即达',
          `南下 ${hm(mn.sa)} 到站、北上 ${hm(mn.nd)} 发车，往返从容`
        ]
      }
    ];
    box.innerHTML = group('page', '站点索引', pages.map(p => p.place + '<span> · ' + p.topic + '</span>')) + '<div class="book" aria-live="polite"></div>';
    function turn(_, i) {
      const p = pages[i];
      const times = p.stops.map(n => {
        const s = station(n), arrival = p.north ? s.na : s.sa, departure = p.north ? s.nd : s.sd;
        return `<div><b>${n}站 · ${Math.round(s.e)} 米</b><br>${arrival == null ? '' : hm(arrival) + ' 到　'}${hm(departure)} 开</div>`;
      }).join('');
      const figures = p.pair.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
      const artBlock = p.art
        ? `<img class="journal-art" alt="" src="img/gm/${p.art}">`
        : `<div class="j-bookmark"><b>${p.bookmark.title}</b>${p.bookmark.rows.map(([k, v]) => `<div><span>${k}</span><em>${v}</em></div>`).join('')}<small>${p.bookmark.foot}</small></div>`;
      box.querySelector('.book').innerHTML = `<div class="paper">
        <div class="leaf leaf-l">
          <small class="j-badge">据公开报道与采集数据整理的模拟展陈</small>
          <h4>${p.place} · ${p.topic}</h4>
          <div class="j-sec">
            <h5>【这一站装什么】</h5>
            <p>${p.pack}</p>
            <div class="entries"><dl>${figures}</dl></div>
            <small>${p.packSrc}</small>
          </div>
          <div class="j-sec j-save">
            <h5>【站上细节】</h5>
            <div class="j-cmp"><span class="j-ring">${p.saveSlow}</span><span class="j-vs">${p.saveAlt}</span></div>
            <small>${p.saveSrc}</small>
          </div>
        </div>
        <div class="leaf leaf-r">
          <div class="memo">${times}</div>
          <div class="j-sec j-memo">
            <h5>【${p.memoTitle}】</h5>
            <ul>${p.memoLines.map(l => `<li>${l}</li>`).join('')}</ul>
          </div>
          ${artBlock}
        </div></div>`;
    }
    listen(box, turn);
    turn(null, 0);
  };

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
      // 素材纸心半透明，先铺一层纸色，导出到深色背景时也能读。
      ctx.fillStyle = '#fae8c1';
      ctx.fillRect(4, 4, 592, 370);
      ctx.drawImage(assets.ticket, 29, 101, 505, 317, 0, 0, 600, 378);
      // 从同一高度的完整边沿补纸，保留票底双线。检票时才真正切去半圆。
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
          // 用同一张合成图下载和预览，微信拦截下载时仍可长按图片。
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

  /* ---------- 图 4：沿着海拔看凉山——四县产业结构 × 物产流向 ---------- */
  INTER.produce = box => {
    const t29 = D.t29;
    if (!t29) return;
    const rows = t29.counties.map(c => `
      <div class="pr-row">
        <div class="pr-head">
          <b>${c.n}</b><span class="pr-elev">${c.elev}</span>
          <em class="pr-role">${c.role}</em>
        </div>
        <div class="pr-bar" aria-label="${c.n} 2025 年三次产业占比：一产 ${c.s1}%，二产 ${c.s2}%，三产 ${c.s3}%">
          <i class="s1" style="width:${c.s1}%"><span>${c.s1 >= 14 ? '一产 ' + c.s1 + '%' : c.s1 + '%'}</span></i>
          <i class="s2" style="width:${c.s2}%"><span>${c.s2 >= 14 ? '二产 ' + c.s2 + '%' : c.s2 + '%'}</span></i>
          <i class="s3" style="width:${c.s3}%"><span>三产 ${c.s3}%</span></i>
        </div>
        <div class="pr-tags">${c.goods.map(g => `<span>${g}</span>`).join('')}</div>
      </div>`).join('');
    const tabs = t29.produceCards.map((p, i) => `
      <button type="button" class="pc-btn" data-i="${i}" aria-pressed="${i === 0}">
        <img src="img/gm/${p.icon}" alt="" loading="lazy">
        <span><b>${p.name}</b><small>${p.dir}</small></span>
      </button>`).join('');
    box.innerHTML = `
      <div class="pr-wrap">
        <div class="pr-legend">
          <span><i class="lg s1"></i>第一产业（农牧）</span>
          <span><i class="lg s2"></i>第二产业（工业建筑）</span>
          <span><i class="lg s3"></i>第三产业（商贸服务）</span>
          <em>2025 年四县市统计公报同口径</em>
        </div>
        <div class="pr-list">${rows}</div>
        <div class="pc-sec">
          <div class="pc-title">点击风物卡，查看车厢里的双向流向</div>
          <div class="pc-tabs" role="group" aria-label="沿线物产卡片">${tabs}</div>
          <div class="pc-detail" aria-live="polite"></div>
        </div>
      </div>`;
    const det = box.querySelector('.pc-detail');
    const show = idx => {
      const p = t29.produceCards[idx];
      box.querySelectorAll('.pc-btn').forEach((b, k) => b.setAttribute('aria-pressed', String(k === idx)));
      det.innerHTML = `<div class="pc-card"><div class="pc-meta"><b>${p.name}</b><span>${p.county}</span><em>${p.dir}</em></div><p>${p.text}</p><small>出处：${p.src}</small></div>`;
    };
    box.querySelector('.pc-tabs').addEventListener('click', e => {
      const b = e.target.closest('.pc-btn');
      if (b) show(+b.dataset.i);
    });
    show(0);
  };

  /* ---------- 图 6：三大集市往返时间条 ＋ 四站生活手账本 ---------- */
  INTER.markets = (box, N) => {
    const t29 = D.t29;
    if (!t29) return;
    const toMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
    const startM = 540, spanM = 480; // 09:00 → 17:00，严格 2 小时等距
    const bars = t29.markets3.map((m, i) => {
      const a = toMin(m.arr), d = toMin(m.dep);
      const left = ((a - startM) / spanM * 100).toFixed(2);
      const width = ((d - a) / spanM * 100).toFixed(2);
      return `<div class="mk-row${i === 2 ? ' mk-tight' : ''}">
        <div class="mk-lbl"><b>${m.n}</b><span>${m.tag}</span></div>
        <div class="mk-track">
          <div class="mk-span" style="left:${left}%;width:${width}%"><em>${m.arr} 到</em><b>${m.mins} 分钟</b><em>${m.dep} 返</em></div>
        </div>
        <small>${m.note}</small>
      </div>`;
    }).join('');
    box.innerHTML = `<div class="mk-box">
      <div class="mk-axis"><span>09:00</span><span>11:00</span><span>13:00</span><span>15:00</span><span>17:00</span></div>
      ${bars}
    </div><div class="mk-journal"></div>`;
    if (INTER.journal) INTER.journal(box.querySelector('.mk-journal'), N);
  };

  /* ---------- 图 7：1995 年原始定价档案卡 × 每公里运价对比 ---------- */
  INTER.archive = box => {
    const a = D.t29 && D.t29.archive1995;
    if (!a) return;
    const maxR = 0.55;
    const wSlow = (a.rateSlow / maxR * 100).toFixed(2);
    const wMin = (a.rateFastMin / maxR * 100).toFixed(2);
    const wMax = (a.rateFastMax / maxR * 100).toFixed(2);
    box.innerHTML = `<div class="ar-grid">
      <article class="ar-doc">
        <div class="ar-seal">原始档案</div>
        <div class="ar-head">${a.docNo}</div>
        <div class="ar-date">${a.date}</div>
        <div class="ar-big"><b>5.861</b><span>分 / 人公里</span></div>
        <p class="ar-sub">折合 <b>0.05861 元/公里</b>，至今三十一年未调整</p>
        <details class="ar-more" open>
          <summary><span class="s-open">收起 1995 年文件原句</span><span class="s-closed">展开 1995 年文件原句</span></summary>
          <blockquote>${a.quote}</blockquote>
        </details>
        <div class="ar-link"><span>1995 定价基准</span><i></i><b>2026 硬座 ¥12.5（普雄—西昌）</b></div>
      </article>
      <div class="ar-cmp">
        <h4>同一把尺子：每公里单价对比</h4>
        <div class="ar-bar-row">
          <div class="ar-bar-lbl"><b>V6533 普速慢车</b><span>0.05861 元/公里（1995 至今）</span></div>
          <div class="ar-track"><i class="ar-fill slow" style="width:${wSlow}%"></i></div>
        </div>
        <div class="ar-bar-row">
          <div class="ar-bar-lbl"><b>当代高铁二等座</b><span>0.42–0.51 元/公里（约为慢车的 7.2–8.7 倍）</span></div>
          <div class="ar-track"><i class="ar-fill fast" style="width:${wMin}%"></i><i class="ar-fill fast2" style="left:${wMin}%;width:${(wMax - wMin).toFixed(2)}%"></i></div>
        </div>
        <div class="ar-ticks" aria-hidden="true"><span>0</span><span>0.1</span><span>0.2</span><span>0.3</span><span>0.4</span><span>0.5 元/公里</span></div>
        <div class="ar-eras">
          <h5>时代刻度并置（统计口径不同，不做倍数换算）</h5>
          ${a.eras.map(e => `<div class="ar-era"><b>${e.yr}</b><div><p>${e.k}</p><em>${e.v}</em></div></div>`).join('')}
        </div>
      </div>
    </div>`;
  };

  /* ---------- 图 8：新旧路网与接驳叠加地图（与图 2 共用底图，可切在建规划） ---------- */
  INTER.netmap = (box, N) => {
    const na = D.t29 && D.t29.netAccess;
    if (!na) return;
    let showPlan = false;
    box.innerHTML = `<div class="nm-wrap">
      <div class="nm-bar">
        <div class="nm-tabs" role="group" aria-label="切换路网图层">
          <button type="button" data-m="0" aria-pressed="true">当前已运营路网与接驳</button>
          <button type="button" data-m="1" aria-pressed="false">叠加在建与背景高速规划</button>
        </div>
      </div>
      <div class="nm-body">
        <div class="nm-canvas-wrap"><canvas></canvas></div>
        <aside class="nm-info">
          <div class="nm-grp">
            <h5>北段四县已运营网络</h5>
            ${na.north.map(x => `<p><b>${x.k}：</b>${x.v}</p>`).join('')}
          </div>
          <div class="nm-grp nm-pref">
            <h5>凉山全州毛细血管（州级口径参照）</h5>
            ${na.prefecture.map(x => `<p><b>${x.k}：</b>${x.v}</p>`).join('')}
          </div>
          <div class="nm-grp nm-plan" hidden>
            <h5>在建与东侧背景高速</h5>
            ${na.planned.map(x => `<p><b>${x.k}：</b>${x.v}</p>`).join('')}
          </div>
        </aside>
      </div>
    </div>`;
    const wrap = box.querySelector('.nm-canvas-wrap'), cv = wrap.querySelector('canvas'), planPanel = box.querySelector('.nm-plan');
    const im = new Image();
    im.src = 'img/ui/relief-hi.webp';
    const HB = [28.84467, 27.68353, 101.95312, 103.00781];
    const draw = () => {
      const W = Math.max(280, Math.round(wrap.clientWidth)), H = Math.round(N ? W * 0.96 : Math.min(500, W * 0.78));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.cssText = `width:${W}px;height:${H}px`;
      const c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const [Nn, Ss, Ww, Ee] = N ? [28.76, 27.62, 101.96, 102.92] : [28.72, 27.80, 102.04, 102.86];
      const me = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360));
      const m0 = me(Nn), m1 = me(Ss);
      const sx = lo => (lo - Ww) / (Ee - Ww) * W;
      const sy = la => (m0 - me(la)) / (m0 - m1) * H;
      if (im.complete && im.naturalWidth) {
        c.drawImage(im, sx(HB[2]), sy(HB[0]), sx(HB[3]) - sx(HB[2]), sy(HB[1]) - sy(HB[0]));
      }
      const strokeLine = (pts, w, col, dash) => {
        c.beginPath();
        pts.forEach((q, i) => i ? c.lineTo(sx(q[1]), sy(q[0])) : c.moveTo(sx(q[1]), sy(q[0])));
        c.lineWidth = w; c.strokeStyle = col; c.setLineDash(dash || []); c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.setLineDash([]);
      };
      // 老慢车（墨绿）
      strokeLine(D.geo.S, 5.5, '#fffaf0');
      strokeLine(D.geo.S, 3.2, '#1f4436');
      // 新成昆（朱红）
      D.geo.neu.forEach(l => { strokeLine(l, 5, '#fffaf0'); strokeLine(l, 2.8, '#a92c22'); });
      // 在建金西高速与东侧乐西高速示意
      if (showPlan) {
        strokeLine(na.jinxiLine, 3.4, '#b9842a', [7, 5]);
        strokeLine(na.lexiLine, 2.6, '#7a6c5a', [4, 5]);
      }
      // 标注核心站点
      const lab = (txt, lo, la, col, dx = 9, dy = 0, align = 'left') => {
        const u = sx(lo) + dx, v = sy(la) + dy;
        c.font = `700 ${N ? 11.5 : 13}px "PingFang SC",sans-serif`;
        c.textAlign = align; c.textBaseline = 'middle';
        c.lineWidth = 3.5; c.strokeStyle = 'rgba(243,236,219,.92)'; c.strokeText(txt, u, v);
        c.fillStyle = col; c.fillText(txt, u, v);
      };
      D.stops.slice(0, 15).forEach(s => {
        const hi = s.e >= 2000;
        c.beginPath(); c.arc(sx(s.ll[1]), sy(s.ll[0]), hi ? 4.5 : 3.2, 0, 7);
        c.fillStyle = hi ? '#a92c22' : '#fffaf0'; c.fill();
        c.lineWidth = 1.6; c.strokeStyle = hi ? '#fffaf0' : '#1f4436'; c.stroke();
      });
      [['普雄', 102.6485, 28.5182, '#1f4436', 9, 0, 'left'],
       ['尼波', 102.6267, 28.3442, '#a92c22', 9, 0, 'left'],
       ['红峰', 102.6194, 28.2862, '#a92c22', 9, 6, 'left'],
       ['喜德', 102.398, 28.3128, '#1f4436', 0, -14, 'center'],
       ['冕宁（共用）', 102.1927, 28.2892, '#a92c22', N ? 8 : -9, N ? 14 : 0, N ? 'left' : 'right'],
       ['西昌', 102.2223, 27.8804, '#1f4436', 9, 0, 'left']].forEach(q => lab(...q));
      D.geo.fast.forEach(f => {
        if (!['越西', '喜德西', '西昌西'].includes(f[0])) return;
        c.beginPath(); c.rect(sx(f[2]) - 4.5, sy(f[1]) - 4.5, 9, 9);
        c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#a92c22'; c.stroke();
        if (N && f[0] === '西昌西') {
          lab('西昌西站', f[2], f[1], '#a92c22', -2, -14, 'left');
        } else {
          lab(f[0] + '站', f[2], f[1], '#a92c22', f[0] === '越西' ? 10 : -10, f[0] === '西昌西' ? -11 : 0, f[0] === '越西' ? 'left' : 'right');
        }
      });
      if (showPlan) {
        if (N) {
          c.font = '700 11px "PingFang SC",sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top';
          c.lineWidth = 3.5; c.strokeStyle = 'rgba(243,236,219,.92)';
          c.strokeText('金西高速（在建示意 · 预计2031）', 12, 10);
          c.fillStyle = '#8f6218'; c.fillText('金西高速（在建示意 · 预计2031）', 12, 10);
        } else {
          lab('金西高速（在建示意 · 预计2031）', 102.51, 28.64, '#8f6218', -8, -12, 'right');
        }
        lab('乐西高速（东侧背景）', 102.82, 28.12, '#6b5e50', -4, 0, 'right');
      }
      // 比例尺（10 公里，与图 2 制图规范统一）
      const kmpx = (W / (Ee - Ww)) / (111.32 * Math.cos(28.25 * Math.PI / 180));
      const sbw = 10 * kmpx, sbx = W - 18 - sbw, sby = 26;
      c.fillStyle = 'rgba(243,236,219,.88)'; c.fillRect(sbx - 8, sby - 16, sbw + 16, 24);
      c.fillStyle = '#241c16'; c.fillRect(sbx, sby, sbw, 2); c.fillRect(sbx, sby - 4, 2, 6); c.fillRect(sbx + sbw - 2, sby - 4, 2, 6);
      c.font = '600 11px "PingFang SC",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'bottom';
      c.fillText('10 公里', sbx + sbw / 2, sby - 3);
      // 图例条（手机端叠加规划时自动双行排布，绝不裁切）
      const twoRow = N && showPlan;
      const lgH = twoRow ? 40 : 22, lgY = H - lgH - 8;
      c.fillStyle = 'rgba(243,236,219,.92)'; c.fillRect(8, lgY, W - 16, lgH);
      c.font = `600 ${N ? 11 : 11.5}px "PingFang SC",sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillStyle = '#1f4436'; c.fillText('━ 老慢车（15 站）', 16, lgY + 11);
      c.fillStyle = '#a92c22'; c.fillText('━ 新成昆动车（4 站）', N ? 140 : 132, lgY + 11);
      if (showPlan) {
        if (twoRow) {
          c.fillStyle = '#8f6218'; c.fillText('┅ 在建金西高速示意', 16, lgY + 29);
          c.fillStyle = '#6b5e50'; c.fillText('┅ 乐西高速（东侧背景）', 140, lgY + 29);
        } else {
          c.fillStyle = '#8f6218'; c.fillText('┅ 在建金西高速示意', 266, lgY + 11);
          if (W > 460) { c.fillStyle = '#6b5e50'; c.fillText('┅ 乐西高速（东侧背景）', 392, lgY + 11); }
        }
      }
    };
    im.onload = draw;
    box.querySelector('.nm-tabs').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      showPlan = b.dataset.m === '1';
      box.querySelectorAll('.nm-tabs button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      planPanel.hidden = !showPlan;
      draw();
    });
    draw();
  };

  /* ---------- 图 9：重互动 3 ·《同一趟事，换条路办不办得成？》替代条件矩阵 ---------- */
  INTER.matrix = box => {
    const mx = D.t29 && D.t29.matrix;
    if (!mx) return;
    const ICON = {
      ok: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8.4l3.1 3.1 6.5-6.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      cond: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 2a6 6 0 0 0 0 12z" fill="currentColor"/></svg>',
      no: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
      unk: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 6.2a2.1 2.1 0 1 1 3.2 1.8c-.8.5-1.2 1-1.2 1.9" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="8" cy="12.5" r="1.1" fill="currentColor"/></svg>'
    };
    const SYM = {
      ok: [ICON.ok, '新路已接住'],
      cond: [ICON.cond, '有条件可行'],
      no: [ICON.no, '办不成'],
      unk: [ICON.unk, '缺公开数据']
    };
    let activeTask = 'all', sel = { ti: 0, ci: 1 }; // 默认高亮依火达拉·尼波站
    box.innerHTML = `<div class="mx-wrap">
      <div class="mx-top">
        <div class="mx-tabs" role="group" aria-label="按出行任务筛选">
          <button type="button" data-t="all" aria-pressed="true">全部三类任务</button>
          ${mx.tasks.map(t => `<button type="button" data-t="${t.id}" aria-pressed="false">${t.label}</button>`).join('')}
        </div>
        <div class="mx-legend" aria-label="图例说明">
          <span class="st-ok"><i>${ICON.ok}</i>新路已接住</span>
          <span class="st-cond"><i>${ICON.cond}</i>有条件可行</span>
          <span class="st-no"><i>${ICON.no}</i>办不成</span>
          <span class="st-unk"><i>${ICON.unk}</i>缺公开数据</span>
        </div>
      </div>
      <div class="mx-grid"></div>
      <div class="mx-detail" aria-live="polite"></div>
    </div>`;
    const grid = box.querySelector('.mx-grid'), detail = box.querySelector('.mx-detail');
    const renderDetail = () => {
      const t = mx.tasks[sel.ti], c = t.cells[sel.ci], [sym, txt] = SYM[c.st];
      detail.innerHTML = `<div class="mx-card st-${c.st}">
        <div class="mx-ch"><span class="mx-badge"><i>${sym}</i>${txt}</span><b>${c.s}站 · ${t.label}</b></div>
        <p>${c.detail}</p>
      </div>`;
    };
    const renderGrid = () => {
      const list = activeTask === 'all' ? mx.tasks.map((t, ti) => ({ t, ti })) : mx.tasks.map((t, ti) => ({ t, ti })).filter(x => x.t.id === activeTask);
      grid.innerHTML = list.map(({ t, ti }) => `
        <div class="mx-task">
          <div class="mx-th"><b>${t.label}</b><span>${t.sub}</span></div>
          <div class="mx-cells">
            ${t.cells.map((c, ci) => {
              const [sym] = SYM[c.st], on = sel.ti === ti && sel.ci === ci;
              return `<button type="button" class="mx-cell st-${c.st}${on ? ' on' : ''}" data-ti="${ti}" data-ci="${ci}" aria-pressed="${on}">
                <span class="mx-st">${c.s}</span>
                <i class="mx-ic">${sym}</i>
                <em class="mx-sh">${c.short}</em>
              </button>`;
            }).join('')}
          </div>
        </div>`).join('');
      renderDetail();
    };
    box.querySelector('.mx-tabs').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      activeTask = b.dataset.t;
      box.querySelectorAll('.mx-tabs button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      if (activeTask !== 'all') {
        const ti = mx.tasks.findIndex(t => t.id === activeTask);
        if (ti >= 0) sel = { ti, ci: sel.ci };
      }
      renderGrid();
    });
    grid.addEventListener('click', e => {
      const c = e.target.closest('.mx-cell');
      if (!c) return;
      sel = { ti: +c.dataset.ti, ci: +c.dataset.ci };
      renderGrid();
    });
    renderGrid();
  };
})();
