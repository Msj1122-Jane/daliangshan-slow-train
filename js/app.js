/* 竖向版页面：手绘场景、滚动舞台、图表、侧边线路、角标 */
(function () {
  'use strict';
  const { D, C, clamp, lerp, hm } = window.KIT, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = innerWidth, VH = innerHeight, N = W < 760;

  /* ---------- 场景 ---------- */
  const I = (src, cls, css, eager) => `<img class="${cls}" src="img/${src}" alt="" style="${css || ''}"${eager ? '' : ' loading="lazy"'} decoding="async">`;
  let tid = 0; const track = b => (tid++, `<div class="trk" style="bottom:${b}%;height:150px"><svg width="100%" height="420" style="position:absolute;top:0;left:0" aria-hidden="true"><defs><pattern id="tp${b}" width="250" height="150" patternUnits="userSpaceOnUse"><path d="M40 6V92" stroke="#57534b" stroke-width="4"/><path d="M40 16H62M40 26L60 16" stroke="#57534b" stroke-width="2.4" fill="none"/><path d="M0 16Q40 15 62 16Q150 21 250 16" stroke="#4c4841" stroke-width="1.3" fill="none"/></pattern><pattern id="ts${b}" width="13" height="8" patternUnits="userSpaceOnUse"><rect width="7" height="5" fill="#4f3c2b"/></pattern><linearGradient id="tg${b}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a08561"/><stop offset="1" stop-color="#5f5236"/></linearGradient></defs><rect width="100%" height="94" fill="url(#tp${b})"/><rect y="96" width="100%" height="324" fill="url(#tg${b})"/><rect y="93" width="100%" height="5" fill="url(#ts${b})"/><path d="M0 92.5H6000" stroke="#3b342d" stroke-width="2.5"/></svg></div>`).replace(/(tp|ts|tg)(\d+)/g, `$1$2_${tid}`);
  const train = b => `<img class="train" src="img/art/train.webp" alt="" style="bottom:calc(${b}% + 56px);height:76px;width:auto" decoding="async">`;
  const SC = {
    cover: () => I('art/cover.webp', 'far', '', 1) + track(13) + train(13) + I('scenes/pass-near.webp', 'near', 'bottom:-1%', 1),
    niuri: () => { const bw = N ? 340 : VH < 520 ? 430 : 600; return I('scenes/niuri-far.webp', 'far') + I('art/puxiong.webp', 'bld', `left:50%;bottom:calc(15% + 50px);width:${bw}px;margin-left:${-bw / 2}px`) + `<div class="sgn" style="left:50%;bottom:calc(15% + ${50 + bw * .556}px);width:${bw * .318}px;margin-left:${-bw / 2 + bw * .336}px;font-size:${N ? 24 : bw * .07}px"><i>普</i><i>雄</i><i>站</i></div>` + track(13) + train(13) + (N ? [['p2', 6], ['p1', 30], ['p3', 52]] : [['p2', 14], ['p1', 25], ['p4', 34], ['p3', 47], ['p8', 60]]).map(p => I(`people/${p[0]}.webp`, 'ppl', `left:${p[1]}%;bottom:8%;height:${N ? 108 : 158}px;width:auto`)).join(''); },
    std: s => I(`scenes/${s}-far.webp`, 'far') + I(`scenes/${s}-mid.webp`, 'mid', 'bottom:15%') + track(11) + train(11) + I(`scenes/${s}-near.webp`, 'near', 'bottom:2%'),
    anning: () => I('scenes/anning-far.webp', 'far') + I('scenes/anning-mid.webp', 'mid', 'bottom:22%') + `<div class="mkrow">${['m1', 'm3', 'm2', 'm4'].slice(0, N ? 2 : 4).map(m => `<img src="img/market/${m}.webp" alt="" loading="lazy">`).join('')}</div>` + I('scenes/anning-near.webp', 'near', 'bottom:1%'),
    xichang: () => { const w = N ? Math.min(W * .62, 260) : clamp(W * .3, 380, 470), th = N ? 92 : 150;
      return I('scenes/anning-far.webp', 'far') + `<div class="bldw" style="right:${N ? 3 : 7}%;bottom:calc(15% + ${N ? 96 : 150}px);width:${w}px"><img src="img/art/station.webp" alt="" loading="lazy"><div class="sgn" style="font-size:${(w * .036).toFixed(1)}px"><i>西</i><i>昌</i><i>南</i></div></div>` + track(15) + `<img class="train" src="img/art/train.webp" alt="" style="bottom:calc(15% + 50px);height:${th}px;width:auto" decoding="async">`
        + `<div class="plat"></div><div class="pclock" style="left:${N ? 8 : 50}%"><b>11:28</b></div>` + I('people/p9.webp', 'ppl', `left:${N ? 30 : 58}%;bottom:12%;height:${N ? 104 : clamp(VH * .19, 140, 178)}px;width:auto`); },
    yalong: () => SC.std('yalong') + '<div class="warm"></div><div class="sun"></div>'
  };
  const scenes = [];
  const mount = (box, k) => {
    box.innerHTML = (SC[k] || (() => SC.std(k)))();
    scenes.push({ box, root: box.closest('.open') || box, k, far: $('.far', box), mid: $('.mid', box), near: $('.near', box), tr: $('.train', box), ppl: $('.ppl', box) ? $$('.ppl', box) : [], x: null });
  };
  const sky = document.createElement('div'); sky.className = 'sky'; $('#cover').prepend(sky); mount(sky, 'cover');
  $$('.open').forEach(o => mount($('.sky', o), o.dataset.scene));
  let t0 = 0;
  const drawScenes = (now) => {
    const dt = Math.min((now - t0) / 1000, .05); t0 = now; let moving = false;
    scenes.forEach(s => {
      const r = s.root.getBoundingClientRect(); if (r.bottom < -40 || r.top > VH + 40) return;
      const q = clamp((VH - r.top) / (r.height + VH), 0, 1), d = s.k === 'cover' ? clamp(-r.top / r.height, 0, 1) : q - .5;
      s.far.style.transform = `translate3d(0,${(d * 60).toFixed(1)}px,0)`;
      if (s.mid) s.mid.style.transform = `translate3d(calc(-50% + ${(-d * 70).toFixed(1)}px),${(d * 18).toFixed(1)}px,0)`;
      if (s.near) s.near.style.transform = `translate3d(calc(-50% + ${(-d * 170).toFixed(1)}px),${(-d * 24).toFixed(1)}px,0)`;
      if (s.tr) {
        const tw = s.tr.offsetWidth || 1040, stay = s.k === 'niuri', stop = s.k === 'xichang', end = s.k === 'yalong';
        if (s.x === null) s.x = s.k === 'cover' ? W * .62 : stay ? W * .8 : stop ? W * .985 : W * .3;
        if (end) s.x = lerp(W * .04, W * (N ? .9 : .7), 1 - Math.pow(1 - clamp((q - .1) / .42, 0, 1), 3));   // 到终点：越开越慢，停下
        else if (!calm && !stop) { s.x += (stay ? 8 : N ? 26 : 46) * dt; moving = true; }
        if (s.x - tw > W + 60) s.x = -40;
        s.tr.style.transform = `translate3d(${(s.x - tw).toFixed(1)}px,0,0)`;
      }
      s.ppl.forEach((p, i) => { p.style.transform = `translate3d(${(d * (60 + i * 14)).toFixed(1)}px,0,0)`; });
    });
    return moving;
  };

  /* ---------- 舞台 ---------- */
  const stages = $$('.stage').map(el => ({ el, k: el.dataset.stage, g: $('.gfx', el), li: $$('.steps li', el), up: null, n: $$('.steps li', el).length, i: -1 }));
  stages.forEach(s => {
    const real = s.li.map((l, i) => i).filter(i => !s.li[i].classList.contains('pre')); if (real.length < 2) return;
    const d = document.createElement('div'); d.className = 'sdots'; d.innerHTML = real.map((i, k) => `<button type="button" data-i="${i}" aria-label="第 ${k + 1} 步，共 ${real.length} 步"></button>`).join('');
    $('.pin', s.el).appendChild(d); s.dots = d; s.db = $$('button', d);
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (b) scrollTo({ top: s.el.offsetTop + (+b.dataset.i + .5) / s.n * (s.el.offsetHeight - VH), behavior: calm ? 'auto' : 'smooth' }); });
  });
  const build = s => { const r = s.g.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return; s.up = window.STAGE[s.k](s.g, Math.round(r.width), Math.round(r.height), r.width < 760); s.i = -1; };
  const drawStages = () => stages.forEach(s => {
    const r = s.el.getBoundingClientRect(); if (r.bottom < -VH || r.top > VH * 2) return; if (!s.up) build(s); if (!s.up) return;
    const p = clamp(-r.top / (r.height - VH), 0, .9999) * s.n, i = Math.floor(p); s.p = p; s.up(p);
    if (i !== s.i) { s.li.forEach((l, k) => l.classList.toggle('on', k === i)); s.i = i; if (s.dots) { s.db.forEach(b => b.classList.toggle('on', +b.dataset.i === i)); s.dots.classList.toggle('off', s.li[i].classList.contains('pre')); } }
  });

  /* ---------- 图表、小插画、照片 ---------- */
  const figs = $$('.fig'); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.closest('.fig').classList.add('on'); io.unobserve(e.target); } }), { threshold: .18 });
  const drawFigs = () => figs.forEach(f => { const g = $('.gfx', f); window.FIG[f.dataset.fig](g, Math.round(g.clientWidth), N); });
  figs.forEach(f => io.observe($('.gfx', f)));
  const PIC = { bus: 'gm/v-van.webp', goat: 'gm/v-goat.webp', eggs: 'gm/v-eggs.webp', stairs: 'gm/v-stairs.webp', herb: 'gm/v-herb.webp' };
  $$('.pic').forEach(p => { p.innerHTML = `<img src="img/${PIC[p.dataset.pic]}" alt="" loading="lazy">`; });
  const PH = [['01-stairs-buckets', '通往站台的台阶上，红桶和背篓'], ['00-platform-station', '普雄站'], ['03-baskets-crowd', '背着背篓排队进站'], ['08-nian-pork', '红桶里装着年肉'], ['05-aisle-sack', '候车室里，背篓压着一大袋粮食'], ['06-mother-basket', '背着背篓、带着两个孩子赶车'], ['10-green-carriage', '绿皮车厢'], ['11-rust-sign', '墙上的“5633/4”铁牌'], ['12-study-car-window', '3 号学习车厢'], ['13-bookshelf', '学习车厢里的书架'], ['07-vendor-fruit', '提着一篮零食糖果叫卖的人'], ['09-valley', '车窗外的山谷和村子']];
  $('.ph-grid').innerHTML = PH.map(p => `<figure><img src="img/photos/${p[0]}.jpg" alt="${p[1]}" loading="lazy"><figcaption>${p[1]}</figcaption></figure>`).join('');

  /* ---------- 侧边线路 ---------- */
  const rail = $('#rail'), st = D.stops; let marks = [];
  const drawRail = () => {
    const H = VH, y = km => 26 + km / 376 * (H - 52), x = e => 92 - (e - 900) / 1450 * 60;
    rail.innerHTML = `<svg width="92" height="${H}"><path d="M92 0L${st.map(s => x(s.e).toFixed(1) + ' ' + y(s.km).toFixed(1)).join('L')}L92 ${H}Z" fill="${C.relief}" opacity=".5"/><path d="M${st.map(s => x(s.e).toFixed(1) + ' ' + y(s.km).toFixed(1)).join('L')}" fill="none" stroke="${C.green}" stroke-width="2"/>${st.map(s => `<circle cx="${x(s.e).toFixed(1)}" cy="${y(s.km).toFixed(1)}" r="2.6" fill="${C.hi}" stroke="${C.green}" stroke-width="1.3"/>`).join('')}<g class="mk"><rect x="-6" y="-17" width="12" height="34" rx="5" fill="${C.green}" stroke="${C.hi}" stroke-width="1.5"/><path d="M-6 -4H6M-6 4H6" stroke="#e2b04a" stroke-width="2"/></g></svg><div class="bar"></div><div class="now"><span></span></div>`;
    rail._y = y; rail._x = x;
    const eAt = km => { let k = 0; st.forEach((s, i) => { if (s.km <= km) k = i; }); const a = st[k], b = st[Math.min(k + 1, 24)]; return b === a ? a.e : lerp(a.e, b.e, (km - a.km) / (b.km - a.km)); };
    $('svg', rail).insertAdjacentHTML('beforeend', $$('.ch').map(c => { const km = +c.dataset.km, t = $('.yf-k', c), h = $('.yf-t', c); return `<g class="hit" data-to="${c.id}" data-name="${t ? t.textContent : ''}　${h ? h.textContent : ''}" data-x="${x(eAt(km)).toFixed(1)}" data-y="${y(km).toFixed(1)}" transform="translate(${x(eAt(km)).toFixed(1)},${y(km).toFixed(1)})"><circle r="12" fill="transparent"/><rect x="-4.6" y="-4.6" width="9.2" height="9.2" transform="rotate(45)" fill="${C.red}" stroke="${C.hi}" stroke-width="1.6"/></g>`; }).join(''));
    rail.insertAdjacentHTML('beforeend', '<div class="rtip" hidden></div>');
  };
  rail.addEventListener('pointerover', e => { const h = e.target.closest('.hit'), t = $('.rtip', rail); if (!h) { t.hidden = true; return; } t.textContent = h.dataset.name; t.style.top = h.dataset.y + 'px'; t.style.right = 92 - h.dataset.x + 16 + 'px'; t.hidden = false; });
  rail.addEventListener('pointerout', e => { const to = e.relatedTarget; if (!to || !to.closest || !to.closest('.hit')) $('.rtip', rail).hidden = true; });
  rail.addEventListener('click', e => { const h = e.target.closest('.hit'); if (h) scrollTo({ top: $('#' + h.dataset.to).offsetTop, behavior: calm ? 'auto' : 'smooth' }); });
  const setMarks = () => { marks = [...$$('.ch').map(c => [c.offsetTop, +c.dataset.km])]; const e = $('#notes').offsetTop - VH; marks.push([Math.max(e, marks[marks.length - 1][0] + 1), 376]); };
  const moveRail = () => {
    const Y = scrollY + VH * .35; rail.classList.toggle('on', scrollY > VH * .8 && scrollY < $('#notes').offsetTop - VH * .3);
    let km = 0; for (let i = 0; i < marks.length - 1; i++) if (Y >= marks[i][0]) km = lerp(marks[i][1], marks[i + 1][1], clamp((Y - marks[i][0]) / (marks[i + 1][0] - marks[i][0]), 0, 1));
    let k = 0; st.forEach((s, i) => { if (s.km <= km + .5) k = i; }); const a = st[k], b = st[Math.min(k + 1, 24)], f = b === a ? 0 : clamp((km - a.km) / (b.km - a.km), 0, 1), e = lerp(a.e, b.e, f), y = rail._y(km);
    $('.mk', rail).setAttribute('transform', `translate(${rail._x(e)},${y})`); const now = $('.now', rail); now.style.top = y + 'px'; now.style.right = 92 - rail._x(e) + 14 + 'px';
    $('span', now).innerHTML = `<b>${hm(a.sa === null ? a.sd : a.sa)}</b> ${a.n}站`; $('.bar', rail).style.width = km / 376 * 100 + '%';
  };

  /* ---------- 角标：点开看出处 ---------- */
  const pop = $('#pop'); document.addEventListener('click', e => {
    const a = e.target.closest('a[data-ref]'); if (a) { e.preventDefault(); const t = $('#ref-' + a.dataset.ref + ' span'); pop.innerHTML = `<button aria-label="关闭">×</button>[${a.dataset.ref}] ${t.innerHTML}`; pop.hidden = false; return; }
    if (!e.target.closest('#pop') || e.target.closest('#pop button')) pop.hidden = true;
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') pop.hidden = true; });

  /* ---------- 图表明细：鼠标悬停或手指点一下 ---------- */
  const tip = document.createElement('div'); tip.id = 'tip'; tip.hidden = true; document.body.appendChild(tip); let tcur = null;
  const hideTip = () => { tip.hidden = true; if (tcur) tcur.classList.remove('hov'); tcur = null; };
  const showTip = (el, x, y) => { if (tcur !== el) { hideTip(); tip.innerHTML = el.dataset.tip; tcur = el; el.classList.add('hov'); } tip.hidden = false; const w = tip.offsetWidth, h = tip.offsetHeight; let L = x + 16, T = y + 16; if (L + w > innerWidth - 8) L = x - w - 16; if (T + h > innerHeight - 8) T = y - h - 16; tip.style.left = Math.max(8, L) + 'px'; tip.style.top = Math.max(8, T) + 'px'; };
  document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const el = e.target.closest && e.target.closest('[data-tip]'); if (el) showTip(el, e.clientX, e.clientY); else if (tcur) hideTip(); });
  document.addEventListener('click', e => { const el = e.target.closest('[data-tip]'); if (el) showTip(el, e.clientX, e.clientY); else if (!e.target.closest('#tip')) hideTip(); });

  /* ---------- 主循环：只在滚动或有车在动时画 ---------- */
  let dirty = true, lastY = -1, raf = 0;
  const loop = now => { raf = 0; const moving = drawScenes(now); if (dirty || scrollY !== lastY) { lastY = scrollY; dirty = false; drawStages(); moveRail(); } if (moving) kick(); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  addEventListener('scroll', () => { kick(); if (tcur) hideTip(); }, { passive: true });
  const layout = () => { W = document.documentElement.clientWidth; VH = innerHeight; N = W < 760; drawFigs(); stages.forEach(s => { s.up = null; }); drawRail(); setMarks(); dirty = true; kick(); };
  layout();
  let rw = innerWidth, rh = innerHeight, rt; addEventListener('resize', () => { if (innerWidth === rw && Math.abs(innerHeight - rh) < 130 && N) return; rw = innerWidth; rh = innerHeight; clearTimeout(rt); rt = setTimeout(layout, 160); });
  addEventListener('load', () => { setMarks(); dirty = true; kick(); }); document.addEventListener('toggle', () => setTimeout(setMarks, 0), true); new ResizeObserver(() => { setMarks(); dirty = true; kick(); }).observe(document.body);
  // 截图、复查用：#at=选择器&p=进度
  const jump = () => { const m = location.hash.match(/^#at=([^&]+)(?:&p=(-?[\d.]+))?/); if (!m) return; const el = $(decodeURIComponent(m[1])); if (!el) return; const s = stages.find(q => q.el === el); scrollTo(0, s ? el.offsetTop + (m[2] || 0) / s.n * (el.offsetHeight - VH) : el.getBoundingClientRect().top + scrollY - (m[2] ? +m[2] : 30)); figs.forEach(f => f.classList.add('on')); };
  addEventListener('hashchange', jump); addEventListener('load', () => setTimeout(jump, 60));
})();
