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
        place: '普雄', topic: '土鸡蛋', stops: ['普雄'], art: 'v-eggs.webp',
        pack: '阿尔阿支从普雄周边农户手里收土鸡蛋，背进西昌农贸市场换现钱。',
        packSrc: '《新京报》 · 2021',
        pair: [['普雄收购 · 每枚', '1—1.5 元'], ['西昌零售 · 每枚', '2 元以上']],
        saveSlow: '慢车 12.5 元 · 随身蛋筐免运费（早年仅 5 元）',
        saveAlt: '面包车＋动车约 52 元（两端接驳另计）',
        saveSrc: '《新京报》2021、凉山州 12345、凉山新闻网、铁路 12306',
        memoTitle: '赶集与发车备忘',
        memoLines: [
          '普雄镇阳历逢 1、6 赶集（据民间圩日表）',
          `V6533 ${hm(px.sd)} 发 → 西昌 ${hm(xc.sa)} 到，${hm(xc.nd)} 搭 V6534 返回。${xc.nd - xc.sa} 分钟含往返市场和进出站时间`
        ]
      },
      {
        place: '尼波', topic: '土豆与牲口', stops: ['尼波'], art: 'v-goat.webp',
        pack: '列车长帮尼波卖土豆的乡亲记下电话，方便联系买家。火把节时，14 号家禽家畜专厢常常“满仓”。',
        packSrc: '新华社 · 2026；川观新闻 · 2026',
        pair: [['沙马拉达买种羊 · 雇车往返', '五六百元'], ['坐慢车', '10 元']],
        saveSlow: '买种羊个案 · 坐慢车 10 元',
        saveAlt: '雇车往返五六百元。个案金额不作尼波站票价',
        saveSrc: '《四川日报》 · 2019',
        memoTitle: '发车与专厢备忘',
        memoLines: [
          `尼波站至${nb.f}站山路 ${nb.rk} 公里（约 ${nb.rm} 分钟）；慢车去喜德 5 元、西昌 10.5 元`,
          `南下 V6533 ${hm(nb.sd)} 开，北上 V6534 ${hm(nb.na)} 回到尼波`
        ]
      },
      {
        place: '喜德 / 冕宁', topic: '周末上学', stops: ['冕宁', '喜德'], north: true,
        bookmark: {
          title: '3 号学习车厢 · 读书时刻卡',
          rows: [
            ['南下上学', `喜德 ${hm(xd.sd)} 开 → 西昌 ${hm(xc.sa)} 到`],
            ['周五返家', `西昌 ${hm(xc.nd)} 开 → 冕宁 ${hm(mn.na)} / 喜德 ${hm(xd.na)} 到`]
          ],
          foot: '3 号车厢累计投放图书 8800 册（《人民日报》· 2026）'
        },
        pack: '每周仅通过喜德站往返家校的彝族学生就超 700 名；瓦尔学校 2000 余名学生每周往返，周五专门调作息配合列车。',
        packSrc: '工人日报 · 2026；《人民日报》· 2026',
        pair: [['喜德 → 西昌', '5 元'], ['冕宁 → 西昌', '4 元']],
        saveSlow: '慢车 4—5 元直达 · 上学季学生占全车七成',
        saveAlt: '喜德西、冕宁至西昌西动车 19 元、12 元起',
        saveSrc: '铁路 12306；工人日报 · 2026',
        memoTitle: '双向发车备忘（当期时刻表示例）',
        memoLines: [
          `去学校（南下 V6533）：喜德 ${hm(xd.sd)} 开 → 西昌 ${hm(xc.sa)} 到`,
          `周五返家（北上 V6534）：西昌 ${hm(xc.nd)} 开 → 冕宁 ${hm(mn.na)} 到 / 喜德 ${hm(xd.na)} 到`
        ]
      },
      {
        place: '泸沽镇', topic: '大蓟根', stops: ['冕宁'], art: 'v-herb.webp',
        pack: '阿依阿呷背着晒干的大蓟根，到冕宁站所在的泸沽镇赶集，一篓预计可卖约 400 元。',
        packSrc: '《人民日报》 · 2025',
        pair: [['一篓大蓟根预计卖价', '约 400 元'], ['普雄→冕宁慢车票', '8.5 元']],
        saveSlow: '普雄 8.5 元 / 尼波 7.5 元 / 红峰 5 元直达冕宁站',
        saveAlt: '坐汽车光车费就要大几十元',
        saveSrc: '铁路 12306；《人民日报》 · 2025',
        memoTitle: '赶集与步行备忘',
        memoLines: [
          '泸沽综合贸易中心天天集，出冕宁站步行约 10 分钟即达',
          `从普雄坐南下车 ${hm(mn.sa)} 到、${hm(mn.nd)} 搭北上车返程，可留 ${dur(mn.nd - mn.sa)}`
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
            <h5>【这趟账怎么省】</h5>
            <div class="j-cmp"><span class="j-ring">${p.saveSlow}</span><span class="j-vs">对比：${p.saveAlt}</span></div>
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
})();
