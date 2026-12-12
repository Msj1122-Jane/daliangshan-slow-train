/* 配图：照片、发现页、结尾胶片墙（三张车票、冷链和背篓已不用） */
(function () {
  'use strict';
  const PH = 'img/photos/';
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const PHOTOS = {
    station: ['00-platform-station.jpg', '普雄站'],
    stairs: ['01-stairs-buckets.jpg', '通往站台的台阶上，红桶和背篓'],
    baskets: ['03-baskets-crowd.jpg', '背着背篓排队进站'],
    pork: ['08-nian-pork.jpg', '红桶里装着年肉'],
    carriage: ['04-carriage-crowd.jpg', '进站排队的人和背篓'],
    sack: ['05-aisle-sack.jpg', '候车室里，背篓压着一大袋粮食'],
    aisle: ['05-aisle-sack.jpg', '候车室座椅上，背篓压着一大袋粮食'],
    mother: ['06-mother-basket.jpg', '背着背篓、带着两个孩子赶车'],
    vendor: ['07-vendor-fruit.jpg', '提着一篮零食糖果叫卖的人'],
    valley: ['09-valley.jpg', '车窗外的山谷和村子'],
    green: ['10-green-carriage.jpg', '绿皮车厢'],
    sign: ['11-rust-sign.jpg', '墙上的“5633/4”铁牌'],
    studywin: ['12-study-car-window.jpg', '3 号学习车厢'],
    shelf: ['13-bookshelf.jpg', '学习车厢里的书架'],
    seats: ['14-seats.jpg', '学习车厢的木头座椅'],
    fire: ['15-bonfire.jpg', '彝族年的火塘'],
    goods: ['16-goods-bags.jpg', '背篓里的年货'],
    loco: ['17-loco-monument.jpg', '车站边的老机车'],
    window: ['18-window-view.jpg', '车窗外的站台']
  };
  const img = k => `<img src="${PH + PHOTOS[k][0]}" alt="${PHOTOS[k][1]}" loading="lazy" decoding="async">`;

  // 木刻：由现场照片（已做模糊处理）转成套色木刻效果，印在纸上
  const SK = 'img/woodcut/';
  const sk = k => `<img src="${SK + PHOTOS[k][0].replace('.jpg', '.webp')}" alt="木刻效果：${PHOTOS[k][1]}" loading="lazy" decoding="async">`;
  function drawn(list, w, h, note = '木刻效果，据 2026 年 11 月 22 日现场照片处理') { // list: [key, x%, y%, width%, 说明]
    const box = el('div', 'drawn'); box.style.aspectRatio = (w / h).toFixed(3);
    box.innerHTML = list.map(([k, x, y, ww, cap]) => `<figure style="left:${x}%;top:${y}%;width:${ww}%">${sk(k)}<figcaption>${cap || PHOTOS[k][1]}</figcaption></figure>`).join('') + (note ? `<p class="dr-note">${note}</p>` : '');
    return { el: box, w };
  }

  const ICON = {
    train: '<svg viewBox="0 0 64 64"><rect x="8" y="16" width="48" height="30" rx="6" fill="#2f5a45"/><rect x="8" y="36" width="48" height="4" fill="#c8912f"/><rect x="14" y="21" width="9" height="9" rx="2" fill="#e3cfa0"/><rect x="27" y="21" width="9" height="9" rx="2" fill="#e3cfa0"/><rect x="40" y="21" width="9" height="9" rx="2" fill="#e3cfa0"/><circle cx="20" cy="50" r="5" fill="#2a2a30"/><circle cx="44" cy="50" r="5" fill="#2a2a30"/></svg>',
    ruler: '<svg viewBox="0 0 64 64"><path d="M10 50 L32 14 L54 50" fill="none" stroke="#ad2a22" stroke-width="4" stroke-dasharray="5 4"/><circle cx="10" cy="50" r="6" fill="#2f5a45"/><circle cx="54" cy="50" r="6" fill="#3b546b"/><text x="32" y="44" text-anchor="middle" font-size="12" font-weight="700" fill="#3a2414">km</text></svg>',
    book: '<svg viewBox="0 0 64 64"><rect x="12" y="10" width="40" height="46" rx="3" fill="#ad2a22"/><rect x="18" y="18" width="28" height="4" fill="#fff6e0"/><rect x="18" y="27" width="22" height="3" fill="#c8912f"/><rect x="18" y="34" width="25" height="3" fill="#c8912f"/><rect x="18" y="41" width="18" height="3" fill="#c8912f"/></svg>',
    cal: '<svg viewBox="0 0 64 64"><rect x="10" y="14" width="44" height="40" rx="4" fill="#fff6e0" stroke="#3a2414" stroke-width="3"/><rect x="10" y="14" width="44" height="10" fill="#ad2a22"/><g fill="#2f5a45"><rect x="16" y="30" width="7" height="6"/><rect x="28" y="30" width="7" height="6"/><rect x="40" y="30" width="7" height="6"/><rect x="16" y="41" width="7" height="6"/><rect x="28" y="41" width="7" height="6"/></g></svg>',
    news: '<svg viewBox="0 0 64 64"><rect x="10" y="12" width="44" height="42" rx="3" fill="#fff6e0" stroke="#3a2414" stroke-width="3"/><rect x="16" y="18" width="32" height="8" fill="#1b1210"/><g fill="#7a6656"><rect x="16" y="31" width="32" height="3"/><rect x="16" y="38" width="32" height="3"/><rect x="16" y="45" width="20" height="3"/></g></svg>'
  };

  const PICS = {};
  PICS['照片'] = () => {
    const first = !PICS._usedFirst; PICS._usedFirst = true;
    return first
      ? drawn([['station', 0, 2, 46, '普雄站'], ['stairs', 47, 0, 25, '通往站台的台阶，红桶和背篓'], ['pork', 73, 4, 27, '红桶里装着年肉'], ['baskets', 2, 50, 43, '背着背篓排队进站'], ['carriage', 60, 52, 40, '队伍里的背篓和口袋']], 980, 660)
      : drawn([['valley', 0, 4, 62, '车窗外的山谷和村子'], ['green', 65, 0, 34, '停在站台边的绿皮车']], 900, 480);
  };
  // 后面没有跟图的段落，配一张手绘
  const MATES = [
    [/书架和学习车厢/, () => drawn([['studywin', 0, 6, 41, '3 号学习车厢的车窗'], ['shelf', 42, 0, 22, '车厢里的书架'], ['seats', 65, 8, 35, '学习车厢的木头座椅']], 980, 330)],
    [/这些小站，正是/, () => drawn([['sack', 0, 0, 100, '候车室里，一大袋粮食压在背篓上']], 330, 470)],
    [/两普/, () => drawn([['loco', 0, 0, 100, '车站边架起来的老机车']], 300, 430)],
    [/动车站还没有/, () => drawn([['window', 0, 0, 100, '从车厢里看出去的站台']], 480, 492)]
  ];
  PICS.mate = text => { const m = MATES.find(q => q[0].test(text)); return m ? m[1]() : null; };
  PICS['三张车票'] = b => {
    const node = el('div', 'tickets tri');
    node.innerHTML = b.rows.map((r, i) => `<div class="tk"><div class="tk-k">检验 ${'一二三'[i]} · V6533</div><div class="tk-t">${r[0]}</div><div class="tk-d">${r[1]}</div></div>`).join('');
    return { el: node, w: 520 };
  };
  PICS['三张车票盖章'] = b => {
    const node = el('div', 'tickets tri-out');
    node.innerHTML = b.rows.map((r, i) => `<div><div class="tk"><div class="tk-k">检验 ${'一二三'[i]} · V6533</div><div class="tk-t">${r[0]}</div><div class="tk-d">${['现行时刻表 25 个站', '普雄到西昌 12.5 元', '每天一趟往返'][i]}</div><div class="stamp">${r[1].replace('，', '<br>')}</div></div>${r[2] ? `<p class="tk-say">${r[2]}</p>` : ''}</div>`).join('');
    return {
      el: node, w: 560,
      update(p, vis) { node.querySelectorAll('.stamp').forEach((s, i) => s.classList.toggle('on', vis > .55 + i * .08)); }
    };
  };
  // 发现页：三条结论，每条一个大数字、一张小图、一句话
  PICS['发现'] = (b, bi, narrow) => {
    const D = window.DATA, ST = D.stations.stations.filter(q => q.segment === '南段·普雄—西昌');
    const R = b.rows, far = ST.filter(q => q.road_km > 30).length;
    // 小图一：15 个站离动车站多远
    const bw = 15, gap = 5, H0 = 110, k = H0 / 60;
    const bars = ST.map((q, i) => `<rect x="${i * (bw + gap)}" y="${H0 - q.road_km * k}" width="${bw}" height="${Math.max(1.5, q.road_km * k)}" class="${q.road_km > 30 ? 'red' : 'muted'}"/>`).join('');
    const g1 = `<svg viewBox="-4 -16 ${ST.length * (bw + gap) + 64} ${H0 + 40}" class="fd-svg">${bars}
      <line x1="-4" x2="${ST.length * (bw + gap)}" y1="${H0 - 30 * k}" y2="${H0 - 30 * k}" class="ln" stroke-width="1.2" stroke-dasharray="4 3"/>
      <text x="${ST.length * (bw + gap) + 4}" y="${H0 - 30 * k + 4}" font-size="14">30 公里</text>
      <text x="0" y="${H0 + 20}" font-size="14" class="muted">普雄</text><text x="${(ST.length - 1) * (bw + gap) + bw}" y="${H0 + 18}" font-size="14" class="muted" text-anchor="end">西昌</text></svg>`;
    // 小图二：车票钱
    const sc = 190 / 40;
    const g2 = `<svg viewBox="0 0 300 120" class="fd-svg">
      <text x="0" y="22" font-size="15">慢车 普雄—西昌</text><rect x="0" y="30" width="${12.5 * sc}" height="20" class="slow"/><text x="${12.5 * sc + 8}" y="46" font-size="17" font-weight="700">12.5 元</text>
      <text x="0" y="78" font-size="15">换动车 越西—西昌西</text><rect x="0" y="86" width="${32 * sc}" height="20" class="red"/><line x1="${32 * sc + 4}" x2="${32 * sc + 30}" y1="96" y2="96" class="ln" stroke-width="1.6"/><path d="M${32 * sc + 34},96 l-8,-4.5 v9z" class="red"/>
      <text x="${32 * sc - 6}" y="101" font-size="15" font-weight="700" fill="#fff" text-anchor="end">32 元起</text><text x="${32 * sc + 40}" y="101" font-size="15" font-weight="700" class="redt">＋到站车费</text></svg>`;
    // 小图：换动车能省多少分钟（14 个站，往上是省，往下是慢车更快）
    const DD = D.d2d.rows, kk = 0.5, Z = 84;
    const gS = `<svg viewBox="-4 -10 ${DD.length * 20 + 70} 150" class="fd-svg">${DD.map((r, i) => `<rect x="${i * 20}" y="${r.save >= 0 ? Z - r.save * kk : Z}" width="15" height="${Math.max(1.5, Math.abs(r.save) * kk)}" class="${r.save < 20 ? 'red' : 'muted'}"/>`).join('')}
      <line x1="-4" x2="${DD.length * 20}" y1="${Z}" y2="${Z}" class="ln" stroke-width="1.2"/><line x1="-4" x2="${DD.length * 20}" y1="${Z - 20 * kk}" y2="${Z - 20 * kk}" class="ln" stroke-width="1.2" stroke-dasharray="4 3"/>
      <text x="${DD.length * 20 + 4}" y="${Z - 20 * kk + 4}" font-size="14">20 分钟</text><text x="0" y="${Z + 40}" font-size="14" class="muted">普雄</text><text x="${(DD.length - 1) * 20 + 15}" y="${Z + 40}" font-size="14" class="muted" text-anchor="end">月华</text></svg>`;
    // 小图三：能不能带活禽活畜
    const g3 = `<div class="fd-rule"><div><span>动车</span><em class="no">不能带</em></div><div><span>V6533</span><em class="yes">专设一节车厢</em></div><p>活禽、活畜随身带车</p></div>`;
    const col = (r, g) => `<div class="fd-col"><span class="fd-k">${r[0]}</span><b class="fd-big">${r[1].replace(/(\d+(?:\.\d+)?)/, '<i>$1</i>')}</b>${g}<p>${r[2]}</p></div>`;
    const node = el('div', 'pic-card find', `<h4>${b.desc}</h4>
      <div class="fd-cols">${col([R[0][0], far + ' / ' + ST.length, R[0][2]], g1)}${col(R[1], gS)}${col(R[2], g2 + g3)}</div>
      ${R[3] ? `<p class="fd-but"><span class="fd-k">${R[3][0]}</span>${R[3][2]}</p>` : ''}
      <p class="fd-src">来源：${b.source.replace(/<sup[\s\S]*?<\/sup>/g, '')}</p>`);
    return { el: node, w: narrow ? 600 : 1060 };
  };
  PICS['冷链和背篓'] = (b, bi, narrow) => {
    const node = el('div', 'pic-card');
    node.innerHTML = `<h4>鲜果坐冷链班列出山，零散的小买卖还靠背篓和慢车</h4>
    <svg class="cc" viewBox="0 0 1000 380" style="width:100%;height:auto;display:block">
      <defs><linearGradient id="cc-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0f5"/><stop offset="1" stop-color="#fff0c8"/></linearGradient>
      <linearGradient id="cc-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3a0"/><stop offset="1" stop-color="#f3c77a"/></linearGradient></defs>
      <rect x="0" y="0" width="485" height="380" rx="6" fill="url(#cc-sky)"/>
      <rect x="0" y="300" width="485" height="80" fill="#a88a6a"/>
      <g transform="translate(40,120)"><rect width="330" height="170" rx="6" fill="#f4f7fa" stroke="#9aa8b4" stroke-width="3"/>
        <g stroke="#c9d2da" stroke-width="3">${Array.from({ length: 10 }, (_, i) => `<line x1="${30 + i * 30}" y1="12" x2="${30 + i * 30}" y2="158"/>`).join('')}</g>
        <rect x="0" y="70" width="330" height="22" fill="#3b546b"/><text x="165" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">冷 链 班 列</text>
        <circle cx="40" cy="185" r="14" fill="#2a2a30"/><circle cx="290" cy="185" r="14" fill="#2a2a30"/></g>
      ${Array.from({ length: 9 }, (_, i) => `<circle cx="${392 + (i % 3) * 22}" cy="${270 - Math.floor(i / 3) * 20}" r="11" fill="${i % 2 ? '#5a3550' : '#6a3d5e'}"/>`).join('')}
      ${Array.from({ length: 6 }, (_, i) => `<ellipse cx="${396 + i * 13}" cy="293" rx="5.5" ry="9" fill="#3d1230"/><circle cx="${394 + i * 13}" cy="289" r="1.6" fill="#8a4a7a"/>`).join('')}
      <text x="242" y="40" text-anchor="middle" class="t-serif" font-size="24" fill="#14385f">西昌南货场</text>
      <text x="242" y="68" text-anchor="middle" font-size="15" fill="#14385f">葡萄、桑葚装进冷藏箱，预计三天到杭州</text>
      <rect x="515" y="0" width="485" height="380" rx="6" fill="url(#cc-in)"/>
      <rect x="515" y="0" width="485" height="64" fill="#2f5a45"/><rect x="515" y="60" width="485" height="6" fill="#c8912f"/>
      <rect x="560" y="80" width="140" height="110" rx="8" fill="#bfe3f5" stroke="#22443a" stroke-width="6"/><rect x="740" y="80" width="140" height="110" rx="8" fill="#bfe3f5" stroke="#22443a" stroke-width="6"/>
      <path d="M560 160 Q600 120 640 150 T700 140 V190 H560Z" fill="#6d7a50" opacity=".8"/><path d="M740 150 Q780 110 830 140 T880 130 V190 H740Z" fill="#6d7a50" opacity=".8"/>
      <rect x="515" y="300" width="485" height="80" fill="#8a5a3a"/>
      <g transform="translate(640,170)"><path d="M0 0 L120 0 L100 140 L20 140Z" fill="#c99a52" stroke="#8a6430" stroke-width="4"/>
        ${Array.from({ length: 6 }, (_, i) => `<line x1="${4 + i * 1.5}" y1="${20 + i * 20}" x2="${116 - i * 1.5}" y2="${20 + i * 20}" stroke="#8a6430" stroke-width="3"/>`).join('')}
        <path d="M10 0 C20 -50 50 -40 40 -4 M50 0 C60 -60 90 -50 80 0 M85 0 C100 -40 120 -30 110 0" fill="#7a4a2a" stroke="#5a3418" stroke-width="3"/></g>
      <g transform="translate(800,250)"><rect x="0" y="20" width="110" height="50" rx="8" fill="#e8c890" stroke="#8a6430" stroke-width="3"/>${Array.from({ length: 7 }, (_, i) => `<ellipse cx="${16 + (i % 4) * 26}" cy="${24 - Math.floor(i / 4) * 14}" rx="12" ry="9" fill="#fff4e0" stroke="#d9c4a0" stroke-width="2"/>`).join('')}</g>
            <text x="757" y="42" text-anchor="middle" class="t-serif" font-size="24" fill="#fff">绿皮车厢里</text>
      <text x="700" y="350" text-anchor="middle" font-size="15" fill="#fff6e0">一篓大蓟根</text><text x="855" y="350" text-anchor="middle" font-size="15" fill="#fff6e0">一筐鸡蛋</text>
    </svg>
    <p style="margin:8px 0 0;font-size:max(10px,calc(11px*var(--fs)));color:#7a6656">两格只作对照，不按重量或数量缩放。来源：${b.source}</p>`;
    if (narrow) {
      const sv = node.querySelector('svg.cc'), sv2 = sv.cloneNode(true);
      sv.setAttribute('viewBox', '0 0 485 380'); sv2.setAttribute('viewBox', '515 0 485 380'); sv2.style.marginTop = '10px';
      sv2.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
      sv.after(sv2);
    }
    return { el: node, w: 1000 };
  };
  PICS['胶片'] = () => null;
  PICS['片尾'] = () => null;

  /* 结尾胶片墙：可拖动 */
  PICS.ending = host => {
    const keys = ['station', 'stairs', 'baskets', 'pork', 'mother', 'carriage', 'aisle', 'vendor', 'goods', 'studywin', 'shelf', 'seats', 'window', 'valley', 'green', 'sign', 'loco', 'fire'];
    const strip = el('div', 'strip');
    strip.innerHTML = keys.map(k => `<figure>${img(k).replace(' loading="lazy"', '')}<figcaption>${PHOTOS[k][1]}</figcaption></figure>`).join('') +
      '<div class="ticket-end"><div><b>普雄 → 西昌南</b>5633 次（今 V6533）· 2026.11.22<br>谢谢你一起坐完这一趟</div></div>';
    host.appendChild(strip);
    let x = 0, v = -.35, drag = false, sx = 0, sx0 = 0, lastX = 0;
    const max = () => Math.max(0, strip.scrollWidth - host.clientWidth + 40);
    const rot = () => document.documentElement.classList.contains('rot');
    const px = e => rot() ? e.clientY : e.clientX;
    host.addEventListener('pointerdown', e => { drag = true; sx = px(e); sx0 = x; lastX = sx; host.setPointerCapture(e.pointerId); host.style.cursor = 'grabbing'; });
    host.addEventListener('pointermove', e => { if (!drag) return; const p = px(e); x = sx0 + (p - sx); v = (p - lastX); lastX = p; });
    const up = () => { drag = false; host.style.cursor = ''; };
    host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
    host.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; x -= e.deltaX * .8; v = 0; e.preventDefault(); }, { passive: false });
    (function loop() {
      if (!drag) { x += v; v = v * .95 + (-.35) * .05; }
      const m = max();
      if (x > 0) { x *= .9; v = Math.min(v, 0); }
      if (x < -m) { x = -m + (x + m) * .9; if (x < -m + 2) v = Math.abs(v) > 1 ? v : .35 * 0; }
      strip.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      requestAnimationFrame(loop);
    })();
  };
  PICS.preload = () => ['station', 'stairs', 'baskets', 'pork', 'carriage'].map(k => SK + PHOTOS[k][0].replace('.jpg', '.webp')).concat('img/ui/grain.png');
  window.PICS = PICS;
})();
