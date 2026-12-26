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

  /* ---------- 方案 B：S 型蜿蜒《07:15–14:53 列车长一日值乘数据手账长卷》 ---------- */
  INTER.journal = box => {
    const nodes = [
      {
        idx: '01', time: '07:15', place: '普雄始发', role: '早市山货台账',
        meta: ['海拔 1881m', '0 km', '至西昌 ¥12.5', '普通车厢'],
        ticket: { from: '普雄', to: '西昌', price: '12.5', km: '161km', code: '5633 / V6533' },
        photos: [
          { src: 'img/photos/01-stairs-buckets.jpg', cap: '站台台阶上的大红桶与竹背篓', tape: 'tape-blue', rot: '-2.5deg' },
          { src: 'img/photos/08-nian-pork.jpg', cap: '彝历新年红桶装满年肉', tape: 'tape-gold', rot: '2.2deg' }
        ],
        stamp: '普雄始发\n07:15 开',
        note: '“今天彝历新年，普雄雾厚，窄楼梯上看不见拉杆箱，全是大红桶和竹背篓。记住慢点吹哨，等背大背篓的阿妈上完再关门。”',
        receiptTitle: '早班载货记事单 · 11.22',
        receipt: [
          ['阿尔阿支（常客）', '土鸡蛋 2 筐 → 西昌', '免运费'],
          ['吉克惹沙木', '空背篓 → 泸沽进菜', '¥8.5'],
          ['普雄圩日', '阳历逢 1、6 赶集', '客流旺']
        ]
      },
      {
        idx: '02', time: '07:56–08:25', place: '尼波 → 红峰', role: '深山活畜专运台账',
        meta: ['海拔 2141→2290m', '22–38 km', '绕动车站 46.5–53.7km', '14 号活畜专厢'],
        ticket: { from: '尼波', to: '喜德', price: '5.0', km: '65km', code: '14 号专厢免票' },
        art: { src: 'img/gm/v-goat.webp', cap: '牵羊上车 · 人畜分离' },
        miniElev: true,
        stamp: '14 号专厢\n牲口免票',
        note: '“爬过 2100 米山垭口，这几个小站去越西动车站要绕四五十公里盘山路。69 岁的依火达拉牵羊去喜德，乐武还有老乡一次带过 50 只羊——通风口和拴畜栏杆昨晚冲净了，帮扶一把上台阶。”',
        receiptTitle: '14 号专厢巡查清账',
        receipt: [
          ['车厢设施', '排泄沟 · 通风口 · 拴栏', '已检查'],
          ['活畜政策', '鸡鸭牛羊小猪免费入住', '¥0'],
          ['换乘对照', '红峰绕动车反晚 96 分', '慢车直达']
        ]
      },
      {
        idx: '03', time: '09:48', place: '喜德站', role: '周末通学台账',
        meta: ['海拔 1845m', '87 km', '至西昌 ¥5.0', '往返窗 305 分', '1–3 号学习车厢'],
        ticket: { from: '喜德', to: '西昌', price: '5.0', km: '74km', code: '学习车厢 1–3 号' },
        photos: [
          { src: 'img/photos/12-study-car-window.jpg', cap: '3 号学习车厢贴窗木桌', tape: 'tape-green', rot: '1.8deg' },
          { src: 'img/photos/13-bookshelf.jpg', cap: '车厢书柜累计 8800 册', tape: 'tape-red', rot: '-2.2deg' }
        ],
        stamp: '周末通学\n700+ 学生',
        note: '“周五下午最热闹，光喜德站每周就有 700 多个娃坐这趟车往返家校，瓦尔学校专门按咱们的时刻表调了放学时间。小站乘降所的孩子先坐下写作业，等会走过来再补现金票。”',
        sticky: {
          title: '周五 / 周日校车备忘',
          lines: [
            '南下上学：喜德 09:53 开 → 西昌 11:10 到',
            '周五返家：西昌 13:22 开 → 喜德 14:47 到',
            '沿线不售票乘降所：先上车、后补现金票'
          ]
        }
      },
      {
        idx: '04', time: '10:22', place: '冕宁站 · 泸沽镇', role: '双向商贸大集台账',
        meta: ['海拔 1653m', '113 km', '普雄来 ¥8.5', '往返窗 235 分', '步行 10 分到集'],
        ticket: { from: '普雄', to: '冕宁', price: '8.5', km: '113km', code: '站在泸沽镇' },
        photos: [
          { src: 'img/photos/07-vendor-fruit.jpg', cap: '车厢过道里的流动小生意', tape: 'tape-gold', rot: '-1.8deg' }
        ],
        art: { src: 'img/gm/pr-valley.webp', cap: '返程装满米面油与农资' },
        stamp: '泸沽大集\n天天开市',
        note: '“冕宁站就在泸沽镇上，出站走十分钟就是天天开的大集。沙马拉达、新凉下来的乡亲卖完山货，下午 14:17 返程车发车前，背篓又装满米面油、饲料和化肥扛回山上——一趟车，两头都不空。”',
        receiptTitle: '泸沽双向流转供销单',
        receipt: [
          ['↓ 南下变现', '土鸡蛋 · 高山土豆 · 党参', '河谷大集'],
          ['↑ 北上回山', '鲜菜瓜果 · 米面油 · 化肥', '返程车厢'],
          ['停留窗口', '10:22 到 → 14:17 返程', '235 分钟']
        ]
      },
      {
        idx: '05', time: '11:10 → 13:22', place: '西昌 · 西昌南', role: '132 分钟赶集窗口台账',
        meta: ['海拔 1518m', '161–166 km', '普雄来 ¥12.5', '时刻表间隔 132 分', '西昌南停 24 分'],
        ticket: { from: '西昌', to: '普雄', price: '12.5', km: '161km', code: '北上 V6534 返程' },
        photos: [
          { src: 'img/photos/11-rust-sign.jpg', cap: '车壁生锈的 5633/4 铁牌', tape: 'tape-red', rot: '2.4deg' },
          { src: 'img/photos/09-valley.jpg', cap: '安宁河谷窗外的村寨', tape: 'tape-blue', rot: '-1.6deg' }
        ],
        stamp: '13:22 返程\n切勿误点',
        note: '“上午 11:10 到西昌，11:28 到西昌南长停 24 分钟。赶西昌大市的乡亲节奏最紧——扣掉出站、去菜市、卖完土鸡蛋买好米油、再回站安检，必须卡准 13:22 北上 V6534，才能天黑前回山。”',
        receiptTitle: '132 分钟极速赶集节拍',
        receipt: [
          ['11:10', 'V6533 抵达西昌站', '下车出站'],
          ['11:25–13:00', '农贸市场卖蛋＋采买日用', '紧凑周转'],
          ['13:22', 'V6534 准点北上返程', '天黑前归']
        ]
      }
    ];
    const miniElevSvg = `<div class="sj-elev">
      <div class="sj-elev-k">撕边海拔爬坡简图（普雄 → 红峰）</div>
      <svg viewBox="0 0 260 72" width="260" height="72" aria-hidden="true">
        <path d="M16 54 L96 34 L176 20 L240 12" fill="none" stroke="#a92c22" stroke-width="2.2" stroke-dasharray="4 3"/>
        <circle cx="16" cy="54" r="3.5" fill="#1f4436"/><circle cx="96" cy="34" r="4" fill="#a92c22"/><circle cx="176" cy="20" r="4" fill="#a92c22"/><circle cx="240" cy="12" r="4.5" fill="#a92c22"/>
        <text x="16" y="68" font-size="10" fill="#241c16" text-anchor="start">普雄 1881m</text>
        <text x="96" y="50" font-size="10" font-weight="700" fill="#a92c22" text-anchor="middle">尼波 2141m</text>
        <text x="176" y="36" font-size="10" fill="#6b5e50" text-anchor="middle">乐武 2232m</text>
        <text x="244" y="28" font-size="10" font-weight="700" fill="#a92c22" text-anchor="end">红峰 2290m</text>
      </svg>
    </div>`;
    const renderTicket = tk => `<div class="sj-ticket">
      <div class="sj-tk-top"><span>${tk.code}</span><em>硬座</em></div>
      <div class="sj-tk-mid"><b>${tk.from}</b><i>→</i><b>${tk.to}</b></div>
      <div class="sj-tk-bot"><span>${tk.km}</span><strong>¥${tk.price}</strong></div>
    </div>`;
    const renderReceipt = (title, rows) => `<div class="sj-receipt">
      <div class="sj-rc-h">${title}</div>
      <table>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td><b>${r[2]}</b></td></tr>`).join('')}</table>
    </div>`;
    const renderSticky = st => `<div class="sj-sticky">
      <b>${st.title}</b><ul>${st.lines.map(l => `<li>${l}</li>`).join('')}</ul>
    </div>`;
    const cards = nodes.map((n, i) => {
      const photosHtml = (n.photos || []).map(ph => `<figure class="sj-polaroid" style="--rot:${ph.rot}">
        <i class="sj-tape ${ph.tape}"></i>
        <img src="${ph.src}" alt="${ph.cap}" loading="lazy">
        <figcaption>${ph.cap}</figcaption>
      </figure>`).join('');
      const artHtml = n.art ? `<figure class="sj-sticker"><img src="${n.art.src}" alt="${n.art.cap}" loading="lazy"><figcaption>${n.art.cap}</figcaption></figure>` : '';
      return `<article class="sj-node ${i % 2 ? 'sj-right' : 'sj-left'}">
        <div class="sj-pin"><span>${n.idx}</span><em>${n.time}</em></div>
        <div class="sj-sheet">
          <div class="sj-head">
            <div><span class="sj-role">${n.role}</span><h4>${n.place}</h4></div>
            <div class="sj-stamp">${n.stamp.replace('\n', '<br>')}</div>
          </div>
          <div class="sj-meta">${n.meta.map(m => `<span>${m}</span>`).join('')}</div>
          <div class="sj-body">
            <div class="sj-col-a">
              <p class="sj-hand">${n.note}</p>
              ${n.miniElev ? miniElevSvg : ''}
              ${n.receipt ? renderReceipt(n.receiptTitle, n.receipt) : ''}
              ${n.sticky ? renderSticky(n.sticky) : ''}
            </div>
            <div class="sj-col-b">
              <div class="sj-collage">${photosHtml}${artHtml}</div>
              ${renderTicket(n.ticket)}
            </div>
          </div>
        </div>
      </article>`;
    }).join('');
    box.innerHTML = `<div class="sj-scroll">
      <header class="sj-banner">
        <div class="sj-bn-tag">V6533 列车长随车工作手账 · 模拟拼贴长卷</div>
        <h4>07:15 普雄 → 13:22 西昌返程：一趟慢车的五站运转台账</h4>
        <p>按“时刻 × 海拔 × 里程 × 票价 × 车厢”统一口径还原车长一日值乘记录（结合 11 月 22 日跟车实拍、12306 时刻与公开报道）</p>
      </header>
      <div class="sj-track">
        <svg class="sj-spine" viewBox="0 0 120 1000" preserveAspectRatio="none" aria-hidden="true">
          <path d="M60 0 C110 100, 10 200, 60 300 C110 400, 10 500, 60 600 C110 700, 10 800, 60 900 L60 1000" fill="none" stroke="#c8b896" stroke-width="10" stroke-linecap="round"/>
          <path d="M60 0 C110 100, 10 200, 60 300 C110 400, 10 500, 60 600 C110 700, 10 800, 60 900 L60 1000" fill="none" stroke="#1f4436" stroke-width="2.6" stroke-dasharray="9 7"/>
        </svg>
        ${cards}
      </div>
      <p class="sj-foot-note">* 说明：本手账长卷以“95 后”列车长吉布日哈视角模拟还原，内含 2026 年 11 月 22 日跟车实拍照片与 12306、公开权威报道核实数据，非车长本人原件扫描。</p>
    </div>`;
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

  /* ---------- 图 4：澎湃·美数课风《四县海拔×产业水位卡片图＋双向物产流》 ---------- */
  INTER.produce = (box, N) => {
    const t29 = D.t29;
    if (!t29) return;
    const spotImg = ['pr-yuexi.webp', 'v-goat.webp', 'pr-valley.webp', 'v-eggs.webp'];
    const cards = t29.counties.map((c, i) => `
      <article class="pw-card${i < 2 ? ' pw-hi' : ''}">
        <div class="pw-top">
          <img class="pw-art" src="img/gm/${spotImg[i]}" alt="${c.n}代表物产" loading="lazy">
          <span class="pw-no">NO.${i + 1} · ${i < 2 ? '高海拔山坡' : '安宁河谷'}</span>
          <h4>${c.n}</h4>
          <em class="pw-elev">${c.elev}</em>
        </div>
        <div class="pw-tank" aria-label="${c.n} 2025 年三次产业结构：一产 ${c.s1}%，二产 ${c.s2}%，三产 ${c.s3}%">
          <div class="pw-lv s3" style="height:${c.s3}%"><span>三产 ${c.s3}%</span></div>
          <div class="pw-lv s2" style="height:${c.s2}%"><span>${c.s2 >= 12 ? '二产 ' + c.s2 + '%' : c.s2 + '%'}</span></div>
          <div class="pw-lv s1" style="height:${c.s1}%"><span>一产 ${c.s1}%</span></div>
        </div>
        <div class="pw-gdp"><b>${c.gdp.toFixed(1)}</b><span>亿元（2025 GDP）</span></div>
        <div class="pw-goods">${c.goods.slice(0, 3).map(g => `<i>${g}</i>`).join('')}</div>
      </article>`).join('');
    const tabs = t29.produceCards.map((p, i) => `
      <button type="button" class="pc-pill" data-i="${i}" aria-pressed="${i === 0}">
        <img src="img/gm/${p.icon}" alt="" loading="lazy"><span>${p.name}</span>
      </button>`).join('');
    // RUC《霍尔木兹海峡》风格三列双向铁轨物产桑基流向图
    const sankeySvg = `<div class="pw-sankey">
      <div class="pw-sk-head">
        <span>高海拔产地（2000m+）</span>
        <span>铁轨双向走廊</span>
        <span>安宁河谷集市（1500m）</span>
      </div>
      <svg viewBox="0 0 880 188" aria-label="高海拔山地农牧带与安宁河谷商贸带通过 V6533 慢车形成的双向物产流通图">
        <defs>
          <linearGradient id="skDown1" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2f5a45" stop-opacity=".75"/><stop offset="100%" stop-color="#1f4436" stop-opacity=".85"/></linearGradient>
          <linearGradient id="skDown2" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#a92c22" stop-opacity=".68"/><stop offset="100%" stop-color="#c44536" stop-opacity=".76"/></linearGradient>
          <linearGradient id="skUp" x1="1" y1="0" x2="0" y2="0"><stop offset="0%" stop-color="#b9842a" stop-opacity=".76"/><stop offset="100%" stop-color="#d49e3e" stop-opacity=".62"/></linearGradient>
        </defs>
        <!-- 南下流带：越西/喜德 → 铁轨枢纽 → 泸沽/西昌 -->
        <path d="M210 34 C300 34, 315 58, 366 58 L514 58 C565 58, 580 38, 670 38" fill="none" stroke="url(#skDown1)" stroke-width="26" opacity=".82"/>
        <path d="M210 88 C300 88, 315 84, 366 84 L514 84 C565 84, 580 96, 670 96" fill="none" stroke="url(#skDown2)" stroke-width="22" opacity=".78"/>
        <!-- 北上回流带：河谷物资 → 返程车厢 → 高寒村寨 -->
        <path d="M670 148 C580 148, 565 138, 514 138 L366 138 C315 138, 300 148, 210 148" fill="none" stroke="url(#skUp)" stroke-width="22" opacity=".86"/>
        <!-- 方向小箭头标注 -->
        <text x="288" y="42" font-size="11.5" font-weight="700" fill="#1f4436" text-anchor="middle">山货南下 →</text>
        <text x="594" y="42" font-size="11.5" font-weight="700" fill="#1f4436" text-anchor="middle">直达变现 →</text>
        <text x="594" y="152" font-size="11.5" font-weight="700" fill="#6b4a12" text-anchor="middle">← 返程采购</text>
        <text x="288" y="152" font-size="11.5" font-weight="700" fill="#6b4a12" text-anchor="middle">← 物资回山</text>
        <!-- 左列：高海拔产地 -->
        <rect x="8" y="12" width="202" height="46" rx="4" fill="#fffaf0" stroke="#1f4436" stroke-width="1.6"/>
        <rect x="8" y="12" width="6" height="46" rx="2" fill="#1f4436"/>
        <text x="24" y="31" font-size="13.5" font-weight="700" fill="#1f4436">越西 · 山地果蔬</text>
        <text x="24" y="48" font-size="11.2" fill="#6b5e50">甜樱桃 · 贡椒 · 红皮土豆</text>
        <rect x="8" y="66" width="202" height="46" rx="4" fill="#fffaf0" stroke="#a92c22" stroke-width="1.6"/>
        <rect x="8" y="66" width="6" height="46" rx="2" fill="#a92c22"/>
        <text x="24" y="85" font-size="13.5" font-weight="700" fill="#a92c22">喜德 · 农牧活畜</text>
        <text x="24" y="102" font-size="11.2" fill="#6b5e50">黑山羊 · 阉鸡 · 土鸡蛋</text>
        <rect x="8" y="124" width="202" height="48" rx="4" fill="#fbf3df" stroke="#b9842a" stroke-width="1.4" stroke-dasharray="4 3"/>
        <text x="22" y="144" font-size="13" font-weight="700" fill="#8f6218">↑ 普雄与高寒村寨</text>
        <text x="22" y="161" font-size="11.2" fill="#6b5e50">补足山上紧缺蔬菜与农资</text>
        <!-- 中列：慢车通道 -->
        <rect x="366" y="28" width="148" height="134" rx="6" fill="#1f4436"/>
        <text x="440" y="56" font-size="11.5" font-weight="600" fill="#e2bc72" text-anchor="middle" letter-spacing="1">老成昆铁轨通道</text>
        <text x="440" y="84" font-size="20" font-weight="900" fill="#fffaf0" text-anchor="middle" font-family="TitleSerif,serif">V6533/4</text>
        <line x1="386" y1="96" x2="494" y2="96" stroke="#e2bc72" stroke-width="1" opacity=".5"/>
        <text x="440" y="116" font-size="11.5" fill="#f3ecdb" text-anchor="middle">背篓直入车厢</text>
        <text x="440" y="135" font-size="11.5" fill="#f3ecdb" text-anchor="middle">14号专厢活畜免费</text>
        <text x="440" y="152" font-size="10.8" fill="#e2bc72" text-anchor="middle">票价 2–12.5 元</text>
        <!-- 右列：河谷市场 -->
        <rect x="670" y="14" width="202" height="50" rx="4" fill="#fffaf0" stroke="#1f4436" stroke-width="1.6"/>
        <rect x="866" y="14" width="6" height="50" rx="2" fill="#1f4436"/>
        <text x="684" y="34" font-size="13.5" font-weight="700" fill="#1f4436">冕宁 · 泸沽大集</text>
        <text x="684" y="52" font-size="11.2" fill="#6b5e50">出站走 10 分 · 天天开市</text>
        <rect x="670" y="72" width="202" height="50" rx="4" fill="#fffaf0" stroke="#a92c22" stroke-width="1.6"/>
        <rect x="866" y="72" width="6" height="50" rx="2" fill="#a92c22"/>
        <text x="684" y="92" font-size="13.5" font-weight="700" fill="#a92c22">西昌 · 州府大市</text>
        <text x="684" y="110" font-size="11.2" fill="#6b5e50">农贸批发 · 132 分钟周转</text>
        <rect x="670" y="128" width="202" height="46" rx="4" fill="#fbf3df" stroke="#b9842a" stroke-width="1.6"/>
        <text x="684" y="148" font-size="13" font-weight="700" fill="#8f6218">河谷平价日用供应</text>
        <text x="684" y="164" font-size="11.2" fill="#6b5e50">米面油 · 鲜菜 · 饲料化肥</text>
      </svg>
    </div>`;
    box.innerHTML = `<div class="pw-wrap">
      <div class="pw-guide">
        <div class="pw-lg">
          <span><i class="s1"></i>第一产业（农牧）</span>
          <span><i class="s2"></i>第二产业（工业建筑）</span>
          <span><i class="s3"></i>第三产业（商贸服务）</span>
        </div>
        <em class="pw-callout">越西、喜德二产仅 8.9% / 12.4%，南下冕宁、西昌跃升至 34.8% / 34.9%</em>
      </div>
      <div class="pw-grid">${cards}</div>
      ${sankeySvg}
      <div class="pc-strip">
        <div class="pc-tabs" role="group" aria-label="点击查看沿线风物细节">${tabs}</div>
        <div class="pc-detail" aria-live="polite"></div>
      </div>
    </div>`;
    const det = box.querySelector('.pc-detail');
    const show = idx => {
      const p = t29.produceCards[idx];
      box.querySelectorAll('.pc-pill').forEach((b, k) => b.setAttribute('aria-pressed', String(k === idx)));
      det.innerHTML = `<div class="pc-note"><b>${p.name}</b><span class="pc-dir">${p.dir}</span><p>${p.text}<em>（${p.county} · ${p.src}）</em></p></div>`;
    };
    box.querySelector('.pc-tabs').addEventListener('click', e => {
      const b = e.target.closest('.pc-pill');
      if (b) show(+b.dataset.i);
    });
    show(0);
  };

  /* ---------- 图 6：强化版 Marey 列车运行图 ＋ 方案 B S 型列车长拼贴手账长卷 ---------- */
  INTER.markets = (box, N) => {
    const t29 = D.t29;
    if (!t29) return;
    const { T, svg, P, hit } = window.KIT;
    const W = Math.max(300, Math.round(box.clientWidth || (N ? 350 : 940)));
    const H = N ? 430 : 492;
    const L = N ? 62 : 98, R = W - (N ? 14 : 30), top = 56, bot = H - 36;
    const t0 = 420, t1 = 1080;
    const x = m => L + (m - t0) / (t1 - t0) * (R - L);
    const y = km => top + km / 376 * (bot - top);
    const stops = D.stops;
    const byName = n => stops.find(s => s.n === n);
    let s = '';
    s += `<line x1="${L}" y1="18" x2="${L + 24}" y2="18" stroke="${C.green2}" stroke-width="3.2"/>`
      + T(L + 30, 22, '南下 V6533（07:15 普雄发）', { s: N ? 10.5 : 12.5, w: 700, f: C.green2 });
    const l2x = N ? L + 168 : L + 224;
    s += `<line x1="${l2x}" y1="18" x2="${l2x + 24}" y2="18" stroke="${C.red}" stroke-width="2.8"/>`
      + T(l2x + 30, 22, '北上 V6534', { s: N ? 10.5 : 12.5, w: 700, f: C.red });
    if (!N) {
      s += `<rect x="${L + 344}" y="11" width="18" height="12" fill="#e6b451" opacity=".38" stroke="#b9842a" stroke-width="1"/>`
        + T(L + 368, 22, '当天可往返赶集时间窗（交叉点以北）', { s: 12, f: C.earth, w: 600 });
    }
    const hrs = N ? [7, 9, 11, 13, 15, 17] : [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
    hrs.forEach(h => {
      const X = x(h * 60);
      s += `<path d="M${X.toFixed(1)} ${top}V${bot}" stroke="${C.line}" stroke-dasharray="2 3" opacity=".8"/>`;
      s += T(X, top - 11, `${String(h).padStart(2, '0')}:00`, { a: 'middle', s: N ? 10.5 : 11.5, f: C.muted, w: 500 });
    });
    const keyNames = N
      ? ['普雄', '尼波', '喜德', '冕宁', '西昌', '德昌', '米易', '攀枝花南']
      : ['普雄', '尼波', '红峰', '喜德', '冕宁', '西昌', '德昌', '米易', '攀枝花南'];
    keyNames.forEach(n => {
      const st = byName(n);
      if (!st) return;
      const Y = y(st.km), isMkt = ['喜德', '冕宁', '西昌'].includes(n);
      s += `<path d="M${L} ${Y.toFixed(1)}H${R}" stroke="${isMkt ? '#cba65d' : C.line}" stroke-width="${isMkt ? 1.1 : 0.7}" opacity="${isMkt ? .9 : .55}"/>`;
      const lbl = n === '冕宁' ? (N ? '冕宁·泸沽' : '冕宁（泸沽）') : n;
      s += T(L - 8, Y + 4, lbl, { a: 'end', s: N ? 10.5 : 12.5, w: isMkt ? 700 : 500, f: isMkt ? C.ink : C.muted });
      if (!N && ['普雄', '喜德', '西昌', '德昌', '攀枝花南'].includes(n)) {
        s += T(R + 5, Y + 4, `${st.km}km`, { a: 'start', s: 10, f: C.muted });
      }
    });
    const southPts = [], northPts = [];
    stops.forEach(st => {
      if (st.sa != null) southPts.push([x(st.sa), y(st.km)]);
      if (st.sd != null) southPts.push([x(st.sd), y(st.km)]);
    });
    [...stops].reverse().forEach(st => {
      if (st.na != null) northPts.push([x(st.na), y(st.km)]);
      if (st.nd != null) northPts.push([x(st.nd), y(st.km)]);
    });
    const northSeg = stops.slice(0, 16);
    const poly = [
      ...northSeg.map(st => [x(st.sa ?? st.sd), y(st.km)]),
      ...[...northSeg].reverse().map(st => [x(st.nd ?? st.na), y(st.km)])
    ];
    s += `<path d="${P(poly)}Z" fill="#e6b451" opacity=".25"/>`;
    [['喜德', '305 分 · 喜德小集', C.green2], ['冕宁', '235 分 · 泸沽大集', C.green2], ['西昌', '132 分钟间隔', C.red]].forEach(([n, txt, col]) => {
      const st = byName(n), x1 = x(st.sa), x2 = x(st.nd), Y = y(st.km);
      s += `<line x1="${x1.toFixed(1)}" y1="${Y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${Y.toFixed(1)}" stroke="${col}" stroke-width="${n === '西昌' ? 7 : 5}" opacity=".34"/>`;
      s += `<circle cx="${x1.toFixed(1)}" cy="${Y.toFixed(1)}" r="3.6" fill="${C.green2}" stroke="#fffaf0" stroke-width="1"/>`;
      s += `<circle cx="${x2.toFixed(1)}" cy="${Y.toFixed(1)}" r="3.6" fill="${C.red}" stroke="#fffaf0" stroke-width="1"/>`;
      s += T((x1 + x2) / 2, Y - 7, N && n !== '西昌' ? `${st.nd - st.sa}分` : txt, { a: 'middle', s: N ? 10 : 12, w: 700, f: col, h: 5 });
    });
    s += `<path d="${P(southPts)}" fill="none" stroke="${C.green2}" stroke-width="3" stroke-linejoin="round"/>`;
    s += `<path d="${P(northPts)}" fill="none" stroke="${C.red}" stroke-width="2.7" stroke-linejoin="round"/>`;
    const crossX = x(748), crossY = y(198);
    s += `<circle cx="${crossX.toFixed(1)}" cy="${crossY.toFixed(1)}" r="5.5" fill="#fffaf0" stroke="${C.ink}" stroke-width="2.2"/>`;
    if (!N) {
      const bx = crossX + 34, by = crossY - 12;
      s += `<line x1="${(crossX + 6).toFixed(1)}" y1="${crossY.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${(by + 18).toFixed(1)}" stroke="${C.ink}" stroke-width="1.2"/>`;
      s += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="256" height="44" rx="2" fill="#fffaf0" stroke="#241c16" stroke-width="1.1"/>`;
      s += T(bx + 10, by + 17, '▶ 两车在西昌南—德昌间交会', { s: 12, w: 700, f: C.red });
      s += T(bx + 10, by + 34, '以南各站北上车已先开走，当天无法往返', { s: 11.2, f: C.ink });
      const xcn = byName('西昌南');
      s += T(x(xcn.sa) - 8, y(xcn.km) + 15, '西昌南长停 24 分', { a: 'end', s: 11.5, w: 600, f: C.green2, h: 4 });
    } else {
      s += `<line x1="${(crossX + 6).toFixed(1)}" y1="${crossY.toFixed(1)}" x2="${(crossX + 22).toFixed(1)}" y2="${(crossY + 14).toFixed(1)}" stroke="${C.ink}" stroke-width="1"/>`;
      s += T(crossX + 25, crossY + 14, '两车交会 · 以南当天难返', { s: 10.5, w: 700, f: C.ink, h: 4 });
    }
    s += `<path d="M${L} ${top}H${R}M${L} ${bot}H${R}" stroke="${C.ink}" stroke-width="1.3"/>`;
    s += T(L, H - 10, N ? '点击站点行查看精确到发时刻 · 横轴时间 / 纵轴里程' : '提示：悬停或点击任意站点行，查看南下 V6533 与北上 V6534 精确到发时刻与往返间隔', { s: N ? 10 : 11.5, f: C.muted });
    stops.forEach(st => {
      const Y = y(st.km);
      const stay = st.sa != null && st.nd != null ? st.nd - st.sa : null;
      const stayTxt = stay == null ? '始发/终到站' : stay > 0 ? `当天往返时刻表间隔：<b>${dur(stay)}（${stay} 分钟）</b>` : '位于交会点以南，从普雄当天无法往返';
      s += hit(L, Y - 7, R - L, 14, `<b>${st.n}站</b>（${st.km} 公里 · 海拔 ${Math.round(st.e)} 米）<br>南下 V6533：${st.sa == null ? hm(st.sd) + ' 始发' : hm(st.sa) + ' 到' + (st.sd ? ' / ' + hm(st.sd) + ' 开' : ' 终到')}<br>北上 V6534：${st.na == null ? hm(st.nd) + ' 始发' : hm(st.na) + ' 到' + (st.nd ? ' / ' + hm(st.nd) + ' 开' : ' 终到')}<br>${stayTxt}`);
    });
    box.innerHTML = `<div class="mk-marey">${svg(W, H, s)}</div><div class="mk-journal"></div>`;
    if (INTER.journal) INTER.journal(box.querySelector('.mk-journal'), N);
  };

  /* ---------- 图 7：暖纸档案段·1995 红头电报文物展陈 × 十年收入与红墨笔触运价图 ---------- */
  INTER.archive = (box, N) => {
    const a = D.t29 && D.t29.archive1995;
    if (!a) return;
    const { T, svg, P, hit } = window.KIT;
    const W = Math.max(280, Math.round((N ? box.clientWidth : (box.clientWidth || 940) * 0.56) || 460));
    const p1H = 228, p2Y0 = p1H + 24, p2H = 168, H = p2Y0 + p2H;
    let s = '';
    const L1 = 44, R1 = W - 14, T1 = 34, B1 = p1H - 36;
    const yrs = Object.keys(D.inc).map(Number).sort((u, v) => u - v);
    const xY = yr => L1 + (yr - 2016) / 9 * (R1 - L1);
    const yV = v => B1 - v / 18000 * (B1 - T1);
    s += T(0, 16, '沿线农村收入十年翻倍（越西，元/年）', { s: N ? 12.5 : 13.5, w: 700, f: C.ink });
    [0, 5000, 10000, 15000].forEach(v => {
      const Y = yV(v);
      s += `<path d="M${L1} ${Y.toFixed(1)}H${R1}" stroke="${v === 0 ? C.ink : C.line}" stroke-width="${v === 0 ? 1.2 : 0.85}"${v ? ' stroke-dasharray="2 3"' : ''}/>`;
      s += T(L1 - 6, Y + 4, v ? (v / 1000) + 'k' : '0', { a: 'end', s: 11, f: C.muted });
    });
    const pts1 = yrs.filter(yr => yr <= 2022).map(yr => [xY(yr), yV(D.inc[yr])]);
    const pts2 = yrs.filter(yr => yr >= 2024).map(yr => [xY(yr), yV(D.inc[yr])]);
    s += `<path d="${P(pts1)}L${pts1[pts1.length - 1][0].toFixed(1)} ${B1}L${L1} ${B1}Z" fill="${C.green2}" opacity=".12"/>`;
    s += `<path d="${P(pts1)}" fill="none" stroke="${C.green2}" stroke-width="2.8"/>`;
    s += `<line x1="${xY(2022).toFixed(1)}" y1="${yV(D.inc[2022]).toFixed(1)}" x2="${xY(2024).toFixed(1)}" y2="${yV(D.inc[2024]).toFixed(1)}" stroke="${C.green2}" stroke-width="2" stroke-dasharray="4 4"/>`;
    s += `<path d="${P(pts2)}" fill="none" stroke="${C.green2}" stroke-width="2.8"/>`;
    yrs.forEach(yr => {
      const X = xY(yr), Y = yV(D.inc[yr]);
      s += `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${yr === 2016 || yr === 2025 ? 4.4 : 3}" fill="#fffaf0" stroke="${C.green2}" stroke-width="2.2"/>`;
      s += hit(X - 10, T1, 20, B1 - T1, `<b>${yr} 年 · 越西县</b><br>农村居民年人均可支配收入：<b>${D.inc[yr].toLocaleString('en-US')} 元</b>`);
    });
    s += T(xY(2016) + 2, yV(D.inc[2016]) - 13, '7,757 元', { s: 11.5, w: 700, f: C.green2, h: 3 });
    s += T(xY(2025) - 2, yV(D.inc[2025]) - 11, '16,135 元', { a: 'end', s: 12.5, w: 700, f: C.green2, h: 3 });
    [2016, 2018, 2020, 2022, 2025].forEach(yr => { s += T(xY(yr), B1 + 16, yr, { a: 'middle', s: 11, f: C.muted }); });
    const yFare = B1 - 5;
    s += `<line x1="${L1}" y1="${yFare}" x2="${R1}" y2="${yFare}" stroke="${C.red}" stroke-width="2.8"/>`;
    s += T(R1, yFare - 9, '普雄—西昌硬座 12.5 元（31 年纹丝不动）', { a: 'end', s: N ? 10.5 : 11.5, w: 700, f: C.red, h: 3 });
    s += T(L1, B1 + 31, '虚线为 2023 年公报缺失段（未插值）', { s: 10.5, f: C.muted });

    const L2 = 0, R2 = W - 12, xR = v => L2 + v / 0.55 * (R2 - L2);
    const by1 = p2Y0 + 54, by2 = p2Y0 + 114, axisY = p2Y0 + 154;
    const brush = (x0, y0, w, h, col, op = 1) => {
      const r = Math.max(8, w);
      return `<path d="M${x0} ${y0 + 2} Q${x0 + r * .35} ${y0 - 1.5} ${x0 + r * .7} ${y0 + 1} L${x0 + r} ${y0 + 3} Q${x0 + r + 3} ${y0 + h * .5} ${x0 + r - 2} ${y0 + h - 1} Q${x0 + r * .55} ${y0 + h + 1.5} ${x0} ${y0 + h - 2} Z" fill="${col}" opacity="${op}"/>`;
    };
    s += T(L2, p2Y0 + 16, '每公里运价标尺（元 / 人公里）', { s: N ? 12.5 : 13.5, w: 700, f: C.ink });
    [0, 0.1, 0.2, 0.3, 0.4, 0.5].forEach(v => {
      const X = xR(v);
      s += `<path d="M${X.toFixed(1)} ${p2Y0 + 30}V${axisY - 14}" stroke="${v === 0 ? C.ink : C.line}" stroke-width="${v === 0 ? 1.2 : 0.85}"${v ? ' stroke-dasharray="2 3"' : ''}/>`;
      s += T(X, axisY, v === 0 ? '0' : v.toFixed(1), { a: v === 0 ? 'start' : 'middle', s: 11, f: C.muted });
    });
    const wS = xR(a.rateSlow) - L2;
    s += T(L2, by1 - 9, 'V6533 普速慢车（1995 年至今未调）', { s: 12, w: 700, f: C.red });
    s += brush(L2, by1, wS, 20, '#a92c22');
    s += T(L2 + wS + 10, by1 + 14, '0.05861 元/公里', { s: 12.5, w: 700, f: C.red });
    const wF1 = xR(a.rateFastMin) - L2, wF2 = xR(a.rateFastMax) - L2;
    s += T(L2, by2 - 9, '当代高铁二等座（约为慢车 7.2–8.7 倍）', { s: 12, w: 700, f: C.blue });
    s += brush(L2, by2, wF2, 20, '#4d6f88', .32);
    s += brush(L2, by2, wF1, 20, '#4d6f88', .9);
    s += T(L2 + wF1 - 8, by2 + 14, '0.42–0.51', { a: 'end', s: 12, w: 700, f: '#fffaf0' });

    box.innerHTML = `<div class="ar-stage">
      <article class="ar-relic">
        <div class="ar-relic-bar"><span>计电〔一九九五〕一二六号</span></div>
        <div class="ar-relic-body">
          <div class="ar-relic-top">
            <span class="ar-relic-org">国家计委 · 铁道部联合签发</span>
            <span class="ar-relic-seal">原始档案</span>
          </div>
          <div class="ar-relic-date">1995 年 10 月 1 日起执行</div>
          <div class="ar-relic-num"><b>5.861</b><span>分 / 人公里</span></div>
          <blockquote class="ar-relic-quote">${a.quote}</blockquote>
          <div class="ar-relic-eras">
            <div><em>1995 年</em><span>全国城镇 / 农村人均收入 3,893 / 1,578 元</span></div>
            <div><em>2025 年</em><span>全国居民人均可支配收入 43,377 元（口径不同，仅作年代参照）</span></div>
          </div>
        </div>
      </article>
      <div class="ar-svg-warm">${svg(W, H, s)}</div>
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
      // 图例条（贴齐底边并带细顶线，杜绝底图铁轨线头从下方探出）
      const twoRow = N && showPlan;
      const lgH = twoRow ? 46 : 28, lgY = H - lgH;
      c.fillStyle = 'rgba(243,236,219,.96)'; c.fillRect(0, lgY, W, lgH);
      c.fillStyle = '#d7cab0'; c.fillRect(0, lgY, W, 1);
      c.font = `600 ${N ? 11 : 11.5}px "PingFang SC",sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillStyle = '#1f4436'; c.fillText('━ 老慢车（15 站）', 12, lgY + 14);
      c.fillStyle = '#a92c22'; c.fillText('━ 新成昆动车（4 站）', N ? 136 : 132, lgY + 14);
      if (showPlan) {
        if (twoRow) {
          c.fillStyle = '#8f6218'; c.fillText('┅ 在建金西高速示意', 12, lgY + 33);
          c.fillStyle = '#6b5e50'; c.fillText('┅ 乐西高速（东侧背景）', 136, lgY + 33);
        } else {
          c.fillStyle = '#8f6218'; c.fillText('┅ 在建金西高速示意', 266, lgY + 14);
          if (W > 460) { c.fillStyle = '#6b5e50'; c.fillText('┅ 乐西高速（东侧背景）', 392, lgY + 14); }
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

  /* ---------- 图 9：出版级符号矩阵图（Matrix Dot-Plot，经济学人/NYT 表格细线风） ---------- */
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
    let sel = { ti: 0, ci: 1 }; // 默认高亮依火达拉·尼波站
    box.innerHTML = `<div class="mx-pub">
      <div class="mx-legend" aria-label="图例说明">
        <span class="st-ok"><i>${ICON.ok}</i>新路已接住</span>
        <span class="st-cond"><i>${ICON.cond}</i>有条件可行</span>
        <span class="st-no"><i>${ICON.no}</i>办不成</span>
        <span class="st-unk"><i>${ICON.unk}</i>缺公开数据</span>
        <em>点击任意站点符号，查看卡点与核查依据</em>
      </div>
      <div class="mx-tbl-wrap"></div>
      <div class="mx-detail" aria-live="polite"></div>
    </div>`;
    const wrap = box.querySelector('.mx-tbl-wrap'), detail = box.querySelector('.mx-detail');
    const renderDetail = () => {
      const t = mx.tasks[sel.ti], c = t.cells[sel.ci], [sym, txt] = SYM[c.st];
      detail.innerHTML = `<div class="mx-note st-${c.st}">
        <span class="mx-badge"><i>${sym}</i>${txt}</span>
        <b>${c.s}站 · ${t.label}</b>
        <p>${c.detail}</p>
      </div>`;
    };
    const TASK_ICO = [
      '<svg class="mx-tico" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 8h10l-1.2 8H6.2L5 8zm2-3a3 3 0 0 1 6 0v3H7V5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
      '<svg class="mx-tico" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H16v12H5.5A1.5 1.5 0 0 1 4 14.5v-9z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 7.5h6M7 10.5h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
      '<svg class="mx-tico" viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="6" width="12" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.5 6V4.5A1.5 1.5 0 0 1 9 3h2a1.5 1.5 0 0 1 1.5 1.5V6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
    ];
    const renderTable = () => {
      wrap.innerHTML = `<table class="mx-tbl">
        <thead><tr>
          <th scope="col" class="mx-col-task">出行任务</th>
          ${mx.stations.map(st => `<th scope="col">${st}</th>`).join('')}
        </tr></thead>
        <tbody>
          ${mx.tasks.map((t, ti) => `<tr>
            <th scope="row" class="mx-col-task"><div class="mx-th-in">${TASK_ICO[ti] || ''}<div><b>${t.label}</b><span>${t.sub}</span></div></div></th>
            ${t.cells.map((c, ci) => {
              const [sym] = SYM[c.st], on = sel.ti === ti && sel.ci === ci;
              return `<td class="st-${c.st}${on ? ' on' : ''}">
                <button type="button" class="mx-dot" data-ti="${ti}" data-ci="${ci}" aria-pressed="${on}" aria-label="${c.s}站 ${t.label}：${c.short}">
                  <i class="mx-ic">${sym}</i><em>${c.short}</em>
                </button>
              </td>`;
            }).join('')}
          </tr>`).join('')}
        </tbody>
      </table>`;
      renderDetail();
    };
    wrap.addEventListener('click', e => {
      const b = e.target.closest('.mx-dot');
      if (!b) return;
      sel = { ti: +b.dataset.ti, ci: +b.dataset.ci };
      renderTable();
    });
    renderTable();
  };
})();
