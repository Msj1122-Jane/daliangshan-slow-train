/* 加载动画：慢火车沿真实的站点海拔从普雄开到攀枝花南，轨道走过的部分就是加载进度。
   山肚子里那条直线是新成昆，动车来回穿过；两车速度比按 160 : 40 公里/时画（动车快 4 倍）。
   对外只有 window.LD = { set(f), done(cb) }，由 main.js 调用。 */
(function () {
  'use strict';
  const ld = document.getElementById('ld'); if (!ld) return;
  const INK = '#2b2320', GREEN = '#1f6b47', RED = '#b8322a';
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // [站名, 到站分钟数, SRTM 海拔]
  const S = [['普雄', 435, 1881], ['上普雄', 446, 1953], ['尔赛河', 461, 2051], ['尼波', 476, 2141], ['乐武', 491, 2232], ['红峰', 505, 2290], ['沙马拉达', 522, 2222], ['瓦祖', 539, 2153], ['新凉', 564, 2010], ['联合乡', 576, 1936], ['喜德', 588, 1845], ['冕山', 605, 1774], ['冕宁', 622, 1653], ['月华', 641, 1595], ['西昌', 670, 1518], ['西昌南', 688, 1515], ['德昌', 766, 1363], ['乐跃', 801, 1276], ['蒲坝', 817, 1244], ['永郎', 836, 1211], ['弯坵', 854, 1180], ['米易', 884, 1111], ['枣子林', 916, 1047], ['桐子林', 930, 1031], ['攀枝花南', 993, 1163]];
  const X0 = 300, X1 = 1470, T0 = 435, T1 = 993, BASE = 560;
  const xm = m => X0 + (m - T0) / (T1 - T0) * (X1 - X0);
  const ye = e => 452 - (e - 1031) / (2290 - 1031) * 176;
  const P = S.map(([n, m, e]) => [xm(m), ye(e)]);
  // 轨道高度：站间连直线，再用高斯窗抹圆，坡道才不会一站一个台阶
  const raw = x => {
    if (x <= P[0][0]) return P[0][1];
    for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const a = P[i - 1], b = P[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
    return P[P.length - 1][1];
  };
  const YS = [], XA = -900, XB = 2500;
  for (let x = XA; x <= XB; x += 4) { let v = 0, n = 0; for (let k = -18; k <= 18; k++) { const g = Math.exp(-k * k / 98); v += raw(x + k * 4) * g; n += g; } YS.push(v / n); }
  const Y = x => { const i = Math.max(0, Math.min(YS.length - 2, (x - XA) / 4)), k = i | 0; return YS[k] + (YS[k + 1] - YS[k]) * (i - k); };
  const line = (a, b, off = 0) => { let d = ''; for (let x = a; x < b; x += 6) d += (d ? 'L' : 'M') + x + ',' + (Y(x) + off).toFixed(1); return d + 'L' + b.toFixed(1) + ',' + (Y(b) + off).toFixed(1); };
  const G = (x, inner, cls = '', y) => `<g transform="translate(${x},${(y === undefined ? Y(x) : y).toFixed(1)})" class="${cls}">${inner}</g>`;

  /* ---- 小物件：粗线平涂，(0,0) 落在地面 ---- */
  const tree = (h = 40, c = '#3c6b52') => `<path d="M0,0V${-h}" /><circle cx="3" cy="${-h}" r="${h * .42}" fill="${c}"/><path d="M0,${-h * .5}l${h * .22},${-h * .24}"/>`;
  const pine = h => `<path d="M0,0V${-h * .3}"/><path d="M0,${-h}L${h * .3},${-h * .25}H${-h * .3}Z" fill="#5b8069"/>`;
  const porter = (c = '#54406b') => `<path d="M-6,0V-12M4,0V-12"/><path d="M-10,-10Q-10,-34 -1,-35Q8,-34 8,-10Z" fill="${c}"/><circle cx="0" cy="-42" r="6.5" fill="#d9a878"/><path d="M-7,-43Q0,-53 7,-43" fill="${INK}"/><path d="M-11,-34H-27L-24,-12H-11Z" fill="#cf9a4e"/><path d="M-26,-27H-11M-25,-20H-11"/><path d="M-27,-34Q-19,-44 -11,-34" fill="#7fa35a"/>`;
  const student = `<path d="M-4,0V-10M4,0V-10"/><path d="M-7,-9V-28H7V-9Z" fill="#6f93b5"/><circle cx="0" cy="-34" r="5.5" fill="#e2b78c"/><path d="M-6,-35Q0,-44 6,-35" fill="${INK}"/><rect x="-14" y="-27" width="8" height="13" rx="2.5" fill="${RED}"/>`;
  const goat = `<path d="M-13,0V-11M-6,0V-11M7,0V-11M13,0V-11"/><path d="M-17,-12Q-18,-27 -5,-27H9Q17,-26 17,-12Z" fill="#fbf8ef"/><path d="M13,-24L20,-38L30,-33L25,-25Z" fill="#fbf8ef"/><path d="M20,-38Q16,-46 10,-44"/><path d="M-17,-24l-6,-4"/>`;
  const hen = `<path d="M-2,0V-6M4,0V-6"/><path d="M-11,-16Q-8,-5 2,-5Q11,-6 10,-17L6,-12Q-2,-14 -11,-16Z" fill="#f3dfb4"/><circle cx="10" cy="-19" r="4.5" fill="#f3dfb4"/><path d="M8,-23l2,-4 3,4" fill="${RED}"/><path d="M14,-19l5,2 -5,1"/>`;
  const stall = `<path d="M-30,0V-40M30,0V-40"/><path d="M-38,-40L-28,-58H28L38,-40Z" fill="#e6b94a"/><path d="M-12,-58L-16,-40M12,-58L16,-40"/><rect x="-32" y="-17" width="64" height="17" fill="#ead9b8"/><circle cx="-18" cy="-21" r="5" fill="${RED}"/><circle cx="-7" cy="-21" r="5" fill="${RED}"/><circle cx="7" cy="-21" r="5" fill="#7fa35a"/><circle cx="18" cy="-21" r="5" fill="#7fa35a"/>`;
  const city = `<rect x="-62" y="-62" width="38" height="62" fill="#d8c2c4"/><path d="M-54,-46h22M-54,-34h22M-54,-22h22"/><rect x="-20" y="-104" width="40" height="104" fill="#8aa3b8"/><path d="M-10,-92v78M0,-92v78M10,-92v78" stroke="#eef1f2" stroke-width="2"/><path d="M0,-104v-18"/><rect x="25" y="-80" width="36" height="80" fill="#c3b8a8"/><path d="M33,-66h20M33,-52h20M33,-38h20M33,-24h20"/>`;
  const puxiong = `<rect x="-92" y="-104" width="184" height="104" fill="#efe1c3"/><path d="M-100,-104H100"/>` +
    ['普', '雄', '站'].map((c, i) => `<rect x="${-66 + i * 46}" y="-94" width="38" height="34" fill="#fffdf6"/><text x="${-47 + i * 46}" y="-68" text-anchor="middle" font-size="27" font-weight="900" fill="${RED}" stroke="none">${c}</text>`).join('') +
    `<rect x="-24" y="-46" width="48" height="46" fill="#8aa3b8"/><path d="M0,-46V0"/><rect x="-74" y="-44" width="34" height="24" fill="#8aa3b8"/><rect x="40" y="-44" width="34" height="24" fill="#8aa3b8"/>`;
  const terminal = `<path d="M-70,-58Q0,-100 78,-64L72,-50H-64Z" fill="#8aa3b8"/><rect x="-56" y="-50" width="120" height="50" fill="#f3eee0"/><path d="M-34,-50V0M-12,-50V0M10,-50V0M32,-50V0"/><rect x="-46" y="-120" width="100" height="27" fill="#fffdf6"/><path d="M-30,-93V-78M38,-93V-83"/><text x="4" y="-100" text-anchor="middle" font-size="18" font-weight="800" fill="${RED}" stroke="none">攀枝花南</text>`;
  const board = n => { const w = 18 + n.length * 16; return `<path d="M${-w / 2 + 8},0V-58M${w / 2 - 8},0V-58"/><rect x="${-w / 2}" y="-76" width="${w}" height="26" fill="#fffdf6"/><path d="M${-w / 2},-55H${w / 2}" stroke="#1d4f9a" stroke-width="5"/><text x="0" y="-61.5" text-anchor="middle" font-size="14.5" font-weight="700" fill="${INK}" stroke="none">${n}</text>`; };
  const wheel = x => `<g transform="translate(${x},-7)"><g class="lw"><circle r="7" fill="${INK}"/><path d="M-4,0H4M0,-4V4" stroke="#f2efe6" stroke-width="1.6"/></g></g>`;
  const coach = `<rect x="-88" y="-45" width="84" height="33" rx="3" fill="${GREEN}"/><path d="M-90,-45H-2"/><path d="M-87,-19H-5" stroke="#e6b94a" stroke-width="3.5"/>${[-80, -62, -44, -26].map(x => `<rect x="${x}" y="-38" width="13" height="12" fill="#f6dfa0" stroke-width="2"/>`).join('')}${wheel(-72)}${wheel(-20)}`;
  const loco = `<path d="M-92,-12V-46H-24Q-8,-45 -3,-25V-12Z" fill="${GREEN}"/><path d="M-27,-40H-18Q-11,-38 -8,-27H-27Z" fill="#a9c3d4" stroke-width="2.4"/><path d="M-91,-19H-4" stroke="#e6b94a" stroke-width="3.5"/><path d="M-82,-38h14M-82,-31h14M-60,-38h14M-60,-31h14" stroke-width="2"/><path d="M-70,-46l8,-12h20l-8,12" /><circle cx="-6" cy="-19" r="3" fill="#fff3c4" stroke-width="2"/>${wheel(-76)}${wheel(-54)}${wheel(-22)}`;

  // 新成昆：从普雄脚下一条直线穿山到终点
  const nx0 = 60, nx1 = 1540, NY = x => 420 + (x - nx0) / (nx1 - nx0) * 76;
  const ndeg = Math.atan2(NY(nx1) - NY(nx0), nx1 - nx0) * 180 / Math.PI;
  const emu = (() => { const c = x => `<path d="M${x - 62},-4V-21H${x}V-4Z" fill="#fffdf6"/><path d="M${x - 56},-15h50" stroke="#3b546b" stroke-width="4"/>`; return c(-128) + c(-64) + `<path d="M-64,-4V-21H-28Q-8,-20 2,-5Q2,-4 -2,-4Z" fill="#fffdf6"/><path d="M-58,-15h28" stroke="#3b546b" stroke-width="4"/><path d="M-22,-18Q-10,-16 -5,-9H-18Z" fill="#8aa3b8" stroke-width="2"/>`; })();

  const BOARDS = ['尼波', '沙马拉达', '喜德', '冕宁', '西昌', '德昌', '米易'];
  const at = n => xm(S.find(q => q[0] === n)[1]);
  const ridge = (pts, fill) => `<path d="M${pts}" fill="${fill}" stroke="#b9b2a2" stroke-width="2"/>`;
  let ties = ''; for (let x = X0 - 160; x < X1 + 20; x += 34) ties += `M${x - 5},${(Y(x) + 15).toFixed(1)}l10,-13`;

  const grad = (id, c, y0, y1) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1}"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`;
  const scene = `<defs>${grad('ld-g0', '#e6e1d4', 400, 520)}${grad('ld-g1', '#d7dccb', 430, 552)}${grad('ld-g2', '#cdd3c0', 450, 552)}</defs>
    ${ridge('-900,420 L-760,300 L-640,360 L-500,210 L-390,300 L-280,190 L-150,330 L-40,300 L70,250 L150,330 L265,170 L350,262 L452,120 L548,232 L640,150 L760,290 L860,215 L990,342 L1100,268 L1230,380 L1340,306 L1480,400 L1640,330 L1760,250 L1860,330 L1990,210 L2120,320 L2280,240 L2500,360 V560 H-900Z', 'url(#ld-g0)')}
    <g class="cl c1"><path d="M0,0h84a16,16 0 0 0 -6,-30a26,26 0 0 0 -48,-8a20,20 0 0 0 -30,38Z" fill="#fffdf6"/></g>
    <g class="cl c2"><path d="M0,0h64a12,12 0 0 0 -4,-23a20,20 0 0 0 -37,-6a15,15 0 0 0 -23,29Z" fill="#fffdf6"/></g>
    <path d="${line(-900, 2496)} V${BASE} H-900Z" fill="url(#ld-g1)" stroke="none"/>
    <path d="M-900,${NY(-900) + 14}L2500,${NY(2500) + 14}V${BASE}H-900Z" fill="url(#ld-g2)" stroke="none"/>
    <path d="M${nx0},${NY(nx0) - 30}L${nx1},${NY(nx1) - 30}" stroke="#8b9384" stroke-width="2" stroke-dasharray="3 9"/>
    <path d="M-900,${NY(-900)}L2500,${NY(2500)}" stroke="#3b546b" stroke-width="3.4"/>
    <g id="ld-emu">${emu}</g>
    <path d="${line(-900, 2496)}" />
    ${G(170, puxiong)}${G(60, tree(46))}
    ${G(274, porter())}${G(246, hen)}
    ${G(at('乐武') - 8, pine(38))}${G(at('红峰') + 4, pine(48))}${G(at('瓦祖') + 10, goat)}${G(at('新凉') + 14, pine(34))}
    ${G(at('喜德') + 42, student)}${G(at('喜德') + 60, student)}
    ${G(at('冕宁') + 76, stall)}
    ${G(at('西昌') + 92, city)}
    ${G(at('德昌') - 66, tree(44))}${G(at('德昌') + 62, tree(52, '#4f7f5d'))}${G(at('乐跃') + 26, tree(36))}${G(at('永郎'), porter('#7a3b33'))}
    ${G(at('米易') + 58, tree(48, '#4f7f5d'))}${G(at('枣子林') + 24, tree(38))}
    ${G(X1 + 62, terminal)}
    ${BOARDS.map(n => G(at(n), `<g class="bd" data-x="${at(n).toFixed(0)}">${board(n)}</g>`, '')).join('')}
    <path d="${ties}" stroke="#a9a394" stroke-width="2.4"/>
    <path d="${line(X0 - 160, X1 + 10, 8)}" stroke="#bfb9aa" stroke-width="7"/>
    <path id="ld-go" d="${line(X0 - 160, X1 + 10, 8)}" stroke="${GREEN}" stroke-width="8"/>
    <g id="ld-tr"></g>`;

  ld.innerHTML = `<div class="l2-in">
    <svg id="ld-svg" viewBox="0 0 1600 600" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${scene}</svg>
    <div class="l2-cap"><b>加载中</b><p id="ld-now" aria-live="off">07:15　普雄</p></div>
    <p class="l2-key"><span><i class="g"></i>慢火车，平均每小时 40 公里</span><span><i class="w"></i>新线动车，设计时速 160 公里</span></p>
    <p class="l2-tip"></p></div>`;
  const q = s => ld.querySelector(s);
  const mac = /Mac/.test(navigator.platform) && !('ontouchend' in document);
  q('.l2-tip').innerHTML = window.innerWidth < 760 ? '往下滑，跟车走' : `推荐全屏观看，按 ${mac ? '<kbd>control</kbd> <kbd>⌘</kbd> <kbd>F</kbd>' : '<kbd>F11</kbd>'} 开启全屏`;

  const svg = q('#ld-svg'), go = q('#ld-go'), tr = q('#ld-tr'), emuG = q('#ld-emu'), now = q('#ld-now'), word = q('.l2-cap b');
  tr.innerHTML = `<g>${coach}</g><g>${coach}</g><g>${loco}</g>`;
  const cars = [...tr.children], wheels = [...ld.querySelectorAll('.lw')], bds = [...ld.querySelectorAll('.bd')];
  const L = go.getTotalLength(); go.style.strokeDasharray = L;
  // 轨道长度和 x 的对应，给进度条用
  const lenAt = (() => { const n = 240, a = []; for (let i = 0; i <= n; i++) a.push([go.getPointAtLength(L * i / n).x, L * i / n]); return x => { let i = 1; while (i < n && a[i][0] < x) i++; const p = a[i - 1], r = a[i]; return p[1] + (r[1] - p[1]) * Math.max(0, Math.min(1, (x - p[0]) / Math.max(.01, r[0] - p[0]))); }; })();

  const DUR = still ? 600 : 3400; // 慢车走完全程的最短时间；动车按 4 倍速来回
  let real = 0, shown = 0, t0 = performance.now(), last = t0, cb = null, over = false, skip = false;
  const pad = n => String(n).padStart(2, '0');

  function place(f) {
    const front = X0 + f * (X1 - X0);
    cars.forEach((c, i) => {
      const x = front - (2 - i) * 91, a = Y(x - 74), b = Y(x - 20), deg = Math.atan2(b - a, 54) * 180 / Math.PI;
      c.setAttribute('transform', `translate(${x.toFixed(1)},${(b + (b - a) / 54 * 20 + 3).toFixed(1)}) rotate(${deg.toFixed(2)})`);
    });
    go.style.strokeDashoffset = L - lenAt(front);
    wheels.forEach(w => w.setAttribute('transform', `rotate(${(front * 8) % 360})`));
    bds.forEach(b => b.classList.toggle('up', front > +b.dataset.x - 70));
    const m = T0 + f * (T1 - T0); let k = 0; while (k < S.length - 1 && S[k + 1][1] <= m + .5) k++;
    now.textContent = `${pad(Math.floor(m / 60))}:${pad(Math.floor(m % 60))}　${S[k][0]}`;
    const r = svg.clientWidth / Math.max(1, svg.clientHeight), narrow = ld.clientWidth < 760;
    const vh = narrow ? 470 : 500, vw = vh * r, y0 = narrow ? 88 : 58;
    const x0 = vw >= 1560 ? 800 - vw / 2 : Math.max(40, Math.min(1600 - vw, front - vw * .58));
    svg.setAttribute('viewBox', `${x0.toFixed(0)} ${y0} ${vw.toFixed(0)} ${vh}`);
  }
  function frame(t) {
    if (over) return;
    const dt = Math.min(60, t - last); last = t;
    const cap = Math.min(1, (t - t0) / DUR);
    const goal = skip ? 1 : Math.min(real, cap);
    shown = skip ? Math.min(1, shown + dt / 420) : Math.min(goal, shown + dt / DUR * 1.25);
    place(shown);
    const ph = ((t - t0) / (DUR / 4)) % 1, x = -120 + ph * 2100;
    emuG.setAttribute('transform', `translate(${x.toFixed(1)},${NY(x).toFixed(1)}) rotate(${ndeg.toFixed(2)})`);
    if (cb && shown > .999 && real > .999) {
      over = true; word.textContent = '回到普雄，从头坐一遍'; ld.classList.add('end');
      setTimeout(cb, still || skip ? 200 : 700); return;
    }
    requestAnimationFrame(frame);
  }
  place(0); requestAnimationFrame(t => { t0 = last = t; frame(t); });
  ld.addEventListener('click', () => { skip = true; });
  window.LD = { set(f) { real = Math.max(real, f); }, done(f) { real = 1; cb = f; }, dbg: { place, stop() { over = true; } } };
})();
