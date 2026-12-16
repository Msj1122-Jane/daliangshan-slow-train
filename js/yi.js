/* 第 9 轮：彝族漆器纹样的章节标题、照实拍做的站名牌、推镜头进车厢
   纹样：黑漆底，朱红、金黄两色（凉山彝族漆器的三色）；羊角纹、火镰纹、锯齿纹、太阳纹
   站名牌：照维基共享资源 2019 年尼波站实拍——白色水泥牌面嵌在两根方柱之间，黑字站名，下一行左右是相邻站，中间彝文、路徽、拼音
   车厢：照团队 2026 年 11 月实拍——浅灰绿墙、蓝座椅搭白头枕巾、窗下小桌板、蓝窗帘、上下两扇的铝窗框 */
(function () {
  'use strict';
  const YI = {};
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const sm = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));

  // 站牌、站房上的彝文站名（维基百科“尼波站”“乐武站”、求闻百科“冕山站”逐站记载）
  const YIW = { 尼波: 'ꆀꀧ', 乐武: 'ꇊꃶ', 冕山: 'ꂳꎭ' };
  YI.YIW = YIW;

  /* ---------- 纹样 ---------- */
  const R = '#b8322a', Y = '#d9a43a', K = '#15100d';
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s.replace(/\s+/g, ' '))}")`;
  const teeth = (y, dir, w) => { let d = `M0 ${y}`; for (let x = 0; x < w; x += 6) d += ` L${x + 3} ${y + dir * 3.2} L${x + 6} ${y}`; return d + 'Z'; };
  // 一个单元 96×28：羊角纹（朱红）+ 火镰纹（金黄），上下金线，内侧锯齿
  const BAND = `<svg xmlns='http://www.w3.org/2000/svg' width='96' height='28' viewBox='0 0 96 28'>
    <rect width='96' height='28' fill='${K}'/>
    <path d='M0 1.3H96M0 26.7H96' stroke='${Y}' stroke-width='1.2'/>
    <path d='${teeth(2.6, 1, 96)}' fill='${Y}'/><path d='${teeth(25.4, -1, 96)}' fill='${Y}'/>
    <g fill='none' stroke='${R}' stroke-width='2.3' stroke-linecap='round'>
      <path d='M24 21 C24 13 17 9.5 13.5 12.5 C11 14.8 13.2 17.6 15.8 16.2'/>
      <path d='M24 21 C24 13 31 9.5 34.5 12.5 C37 14.8 34.8 17.6 32.2 16.2'/>
    </g>
    <path d='M24 22.5 V20' stroke='${R}' stroke-width='2.3'/>
    <g fill='none' stroke='${Y}' stroke-width='2' stroke-linecap='round'>
      <path d='M58 15 Q64 8 72 13.5 Q80 8 86 15'/>
      <path d='M58 15 c-2.6 0 -3.2 -3.4 -0.6 -3.6'/><path d='M86 15 c2.6 0 3.2 -3.4 0.6 -3.6'/>
    </g>
    <path d='M72 17 l2.4 2.4 -2.4 2.4 -2.4 -2.4z' fill='${R}'/>
    <path d='M0 14 l3 -3 3 3 -3 3z M96 14 l-3 -3 -3 3 3 3z' fill='${Y}'/>
  </svg>`;
  // 太阳纹：四角
  const rays = () => { let d = ''; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, b = a + .13, c = a - .13; d += `M${(20 + Math.cos(c) * 13).toFixed(2)} ${(20 + Math.sin(c) * 13).toFixed(2)} L${(20 + Math.cos(a) * 19).toFixed(2)} ${(20 + Math.sin(a) * 19).toFixed(2)} L${(20 + Math.cos(b) * 13).toFixed(2)} ${(20 + Math.sin(b) * 13).toFixed(2)}Z`; } return d; };
  const SUN = `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'>
    <path d='${rays()}' fill='${Y}'/><circle cx='20' cy='20' r='11' fill='${K}' stroke='${Y}' stroke-width='1.4'/>
    <circle cx='20' cy='20' r='6.5' fill='${R}'/><circle cx='20' cy='20' r='2.2' fill='${Y}'/></svg>`;
  const root = document.documentElement.style;
  root.setProperty('--yi-band', url(BAND));
  root.setProperty('--yi-sun', url(SUN));

  /* ---------- 章节标题框 ---------- */
  // kicker：第一站 / 开场；stations：本章经过的车站
  YI.frame = (kicker, title, stations, small) => {
    const node = el('div', 'yi-frame' + (small ? ' small' : ''), `
      <i class="yf-sun tl"></i><i class="yf-sun tr"></i><i class="yf-sun bl"></i><i class="yf-sun br"></i>
      <div class="yf-band"></div>
      <div class="yf-body">
        <div class="yf-k">${kicker}</div>
        <h2 class="yf-t">${title.replace(/ (?=[^<>]*(<|$))/g, "\u00a0")}</h2>
        ${stations && stations.length ? `<div class="yf-s">${stations.map(s => `<span>${s}</span>`).join('<i></i>')}</div>` : ''}
      </div>
      <div class="yf-band"></div>`);
    return node;
  };

  /* ---------- 站名牌 ---------- */
  const LOGO = `<svg viewBox="-10 -10 20 20" aria-hidden="true"><circle r="8.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M-4.6 4.2h9.2M-1.1 4.2v-5.4M1.1 4.2v-5.4M-3.2-1.2h6.4M0-1.2l-4.2-4.6M0-1.2l4.2-4.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;
  YI.board = (stp, prev, next, py) => {
    const yi = YIW[stp.name];
    const node = el('div', 'board', `
      <div class="b-time"><b>${stp.t}</b></div>
      <div class="b-slab">
        <div class="b-name">${stp.name.split('').map(c => `<span>${c}</span>`).join('')}</div>
        <div class="b-sub">
          <em class="l">${prev || ''}</em>
          ${yi ? `<span class="yi" lang="ii">${yi}</span>` : ''}<i class="logo">${LOGO}</i><span class="py">${py || ''}</span>
          <em class="r">${next || ''}</em>
        </div>
      </div>
      <i class="b-ledge"></i>
      ${stp.extra ? `<div class="b-note">${stp.extra}</div>` : ''}
      <i class="b-foot"></i>`);
    return node;
  };

  /* ---------- 车厢内景 ---------- */
  // Gemini 手绘（AI 生成，制作说明里注明）：1600×900 画幅，窗玻璃已抠空，透出窗外实时画的长卷
  const WIN = { x: 565, y: 275, w: 470, h: 324, r: 22 };
  YI.WIN = WIN;
  const PPL = [ // 照团队拍到的车厢：背篓去赶场的妇女、穿校服背书包的学生、红桶、编织袋
    ['woman', 128, 477, 440], ['eggs', 436, 690, 205], ['student', 1232, 498, 400], ['bucket', 900, 748, 146], ['sack', 1062, 712, 176]];
  const SVG = () => `<div class="cab-art" aria-hidden="true">
    <img class="cab-still" src="img/scenes/anning-far.webp" alt="" style="left:${WIN.x}px;top:${WIN.y}px;width:${WIN.w}px;height:${WIN.h}px">
    <img class="cab-bg" src="img/cabin/c1.webp" alt="">
    ${PPL.map(([n, x, y, h]) => `<img class="cab-p cab-${n}" src="img/cabin/${n}.webp" alt="" style="left:${x}px;top:${y}px;height:${h}px">`).join('')}
  </div>`;

  // 一段话按句号、分号切成不超过 MAX 字的几小段，在墙上一段接一段地出现
  const pieces = (html, MAX) => {
    const sent = html.match(/[\s\S]*?[。；][”」]?(?:\u2060?<sup[\s\S]*?<\/sup>)*/g) || [];
    const rest = html.slice(sent.join('').length); if (rest.trim()) sent.push(rest);
    const len = h => h.replace(/<sup[\s\S]*?<\/sup>/g, '').replace(/<[^>]+>/g, '').length;
    const out = []; let cur = '';
    for (const t of sent) { if (cur && len(cur) + len(t) > MAX) { out.push(cur); cur = ''; } cur += t; }
    if (cur) out.push(cur); return out;
  };
  // paras：[{html, text}]，第一段写在左墙（挨着背篓的妇女），第二段写在右墙（挨着背书包的学生）
  YI.cabin = (paras, deco, col) => {
    const node = el('section', 'cabin' + (col ? ' col' : ''));
    if (col) {
      node.innerHTML = `<div class="cab-pic"><div class="cab-stage">${SVG()}</div></div><div class="cab-col">${paras.map(q => `<p>${deco(q.html)}</p>`).join('')}</div>`;
      const pic = node.querySelector('.cab-pic'), stg = pic.querySelector('.cab-stage');
      const fit = () => { stg.style.transform = `scale(${(pic.clientWidth / 1600).toFixed(4)})`; };
      if (window.ResizeObserver) new ResizeObserver(fit).observe(pic); setTimeout(fit, 0);
      return { el: node, col: true, update() {} };
    }
    const slots = [];
    paras.forEach((q, k) => pieces(q.html, 58).forEach(h => slots.push({ h, side: k ? 'r' : 'l' })));
    // 车厢里 0.27—0.84 这段读字，平均分给每一小段
    const T0 = .29, T1 = .84, step = (T1 - T0) / slots.length;
    slots.forEach((o, i) => { o.a = T0 + i * step; o.b = o.a + step; });
    node.innerHTML = `<canvas class="cab-cv" aria-hidden="true"></canvas><div class="cab-stage">${SVG()}
      ${slots.map(o => `<div class="cab-t cab-${o.side}"><p>${deco(o.h)}</p></div>`).join('')}</div>`;
    const cv = node.querySelector('.cab-cv'), stage = node.querySelector('.cab-stage');
    const tEls = [...node.querySelectorAll('.cab-t')];
    node.querySelector('.cab-still').style.display = 'none';
    let k = 1, ox = 0, oy = 0;
    const api = { el: node, cv };
    api.size = (Wpx, Hpx, dpr) => {
      cv.width = Math.round(Wpx * dpr); cv.height = Math.round(Hpx * dpr); cv.style.width = Wpx + 'px'; cv.style.height = Hpx + 'px';
      const hud = document.getElementById('hud'), U = Hpx - (hud ? Math.max(0, Hpx - hud.offsetTop) : 0); // 车厢地板落在底部时刻条上沿
      k = Math.min(Math.max(Wpx / 1600, U / 900), Math.min(Wpx / 1600, U / 900) * 1.09);
      ox = (Wpx - 1600 * k) / 2; oy = U - 900 * k;
      stage.style.transform = `translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px) scale(${k.toFixed(4)})`;
    };
    // 车厢里的窗户在屏幕上的位置（像素）
    api.win = () => ({ x: ox + WIN.x * k, y: oy + WIN.y * k, w: WIN.w * k, h: WIN.h * k });
    // e：0 = 整个车厢缩在列车的一扇窗里（从外面往里看），1 = 铺满屏幕；tw：那扇车窗在屏幕上的矩形（像素）
    api.frame = (e, tw, Wpx, Hpx, p) => {
      const c0 = Math.max(tw.w / Wpx, tw.h / Hpx), cs = lerp(c0, 1, e);
      const x0 = tw.x + tw.w / 2 - c0 * Wpx / 2, y0 = tw.y + tw.h / 2 - c0 * Hpx / 2;
      const tx = lerp(x0, 0, e), ty = lerp(y0, 0, e);
      // 窗口在车厢自身坐标里的位置
      const L = (tw.x - x0) / c0, T = (tw.y - y0) / c0, Rr = Wpx - (tw.x + tw.w - x0) / c0, B = Hpx - (tw.y + tw.h - y0) / c0;
      node.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${cs.toFixed(5)})`;
      node.style.clipPath = `inset(${lerp(T, 0, e).toFixed(2)}px ${lerp(Rr, 0, e).toFixed(2)}px ${lerp(B, 0, e).toFixed(2)}px ${lerp(L, 0, e).toFixed(2)}px round ${lerp((tw.r || 0) / c0, 0, e).toFixed(1)}px)`;
      slots.forEach((o, i) => {
        const first = i === 0, last = i === slots.length - 1;
        const vin = first ? sm((p - o.a) / .03) : sm((p - o.a) / .022); // 上一段先退净，下一段再进，两段字不叠
        const vout = last ? 1 - sm((p - o.b) / .03) : 1 - sm((p - o.b + .022) / .022);
        const v = Math.min(vin, vout);
        tEls[i].style.opacity = v.toFixed(3);
        tEls[i].style.transform = `translateY(${((1 - vin) * 16 - (1 - vout) * 10).toFixed(1)}px)`;
        tEls[i].style.visibility = v > .002 ? 'visible' : 'hidden';
      });
    };
    return api;
  };

  window.YI = YI;
})();
