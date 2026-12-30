/* 竖向版页面：手绘场景、滚动舞台、图表、侧边线路、角标 */
(function () {
  'use strict';
  const { D, C, clamp, lerp, hm } = window.KIT, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = innerWidth, VH = innerHeight, N = W <= 760;

  /* ---------- 场景 ---------- */
  const I = (src, cls, css, eager) => `<img class="${cls}" src="img/${src}" alt="" style="${css || ''}"${eager ? (src === 'art/cover.webp' ? ' fetchpriority="high"' : '') : ' loading="lazy"'} decoding="async">`;
  let tid = 0; const track = b => (tid++, `<div class="trk" style="bottom:${b}%;height:150px"><svg width="100%" height="420" style="position:absolute;top:0;left:0" aria-hidden="true"><defs><pattern id="tp${b}" width="250" height="150" patternUnits="userSpaceOnUse"><path d="M40 6V92" stroke="#57534b" stroke-width="4"/><path d="M40 16H62M40 26L60 16" stroke="#57534b" stroke-width="2.4" fill="none"/><path d="M0 16Q40 15 62 16Q150 21 250 16" stroke="#4c4841" stroke-width="1.3" fill="none"/></pattern><pattern id="ts${b}" width="13" height="8" patternUnits="userSpaceOnUse"><rect width="7" height="5" fill="#4f3c2b"/></pattern><linearGradient id="tg${b}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a08561"/><stop offset="1" stop-color="#5f5236"/></linearGradient></defs><rect width="100%" height="94" fill="url(#tp${b})"/><rect y="96" width="100%" height="324" fill="url(#tg${b})"/><rect y="93" width="100%" height="5" fill="url(#ts${b})"/><path d="M0 92.5H6000" stroke="#3b342d" stroke-width="2.5"/></svg></div>`).replace(/(tp|ts|tg)(\d+)/g, `$1$2_${tid}`);
  const train = b => `<img class="train" src="img/art/train.webp" alt="" style="bottom:calc(${b}% + 56px);height:76px;width:auto" decoding="async">`;
  const SC = {
    cover: () => I('art/cover.webp', 'far', '', 1) + track(13) + train(13) + I('scenes/pass-near.webp', 'near', 'bottom:-1%', 1),
    niuri: () => { const bw = Math.min(W, 600); return I('scenes/niuri-far.webp', 'far') + I('art/puxiong.webp', 'bld', `left:50%;bottom:calc(15% + 50px);width:${bw}px;margin-left:${-bw / 2}px`) + track(13) + train(13) + (N ? [['p2', 6], ['p1', 30], ['p3', 52]] : [['p2', 14], ['p1', 25], ['p4', 34], ['p3', 47], ['p8', 60]]).map(p => I(`people/${p[0]}.webp`, 'ppl', `left:${p[1]}%;bottom:8%;height:${N ? 108 : 158}px;width:auto`)).join(''); },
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
        if (s.x === null) s.x = s.k === 'cover' ? W * (N ? .97 : .62) : stay ? W * .8 : stop ? W * .985 : W * .3;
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
  const stages = $$('.stage').map(el => ({ el, pin: $('.pin', el), k: el.dataset.stage, g: $('.gfx', el), li: $$('.steps li', el), up: null, n: $$('.steps li', el).length, i: -1, su: el.classList.contains('st-scrollup'), lane: el.classList.contains('st-cars') || el.classList.contains('st-marey'), isMap: el.classList.contains('st-map') }));
  const travel = s => Math.max(1, s.el.offsetHeight - s.pin.offsetHeight);
  const isLaneNow = s => s.lane || (N && s.isMap);
  const focusOf = s => isLaneNow(s) ? VH * .80 : VH * .56;
  const stepTo = (s, i) => {
    if (s.su && s.li[i]) {
      const r = s.li[i].getBoundingClientRect();
      const top = scrollY + r.top - focusOf(s) + r.height / 2;
      return scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
    }
    // 让跳转落在每步稳定的读数区间，首步保留两车同时起跑的画面。
    const fraction = { hour: [.18, .58, .88], door: [.81, .65, .55, .88] }[s.k]?.[i]
      ?? (i === s.n - 1 ? .88 : .5);
    const top = scrollY + s.el.getBoundingClientRect().top + (i + fraction) / s.n * travel(s);
    scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
  };
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
        !['ArrowDown', 'ArrowUp'].includes(e.key) || !pop.hidden || (drawer && !drawer.hidden)) return;
    if (e.target !== document.body && e.target !== document.documentElement && !e.target.closest('.sdots')) return;
    const s = stages.find(s => {
      const y = -s.el.getBoundingClientRect().top;
      return y >= 0 && y <= travel(s);
    });
    if (!s) return;
    const next = s.i + (e.key === 'ArrowDown' ? 1 : -1);
    if (next < 0 || next >= s.n) return;
    e.preventDefault();
    if (!e.repeat) stepTo(s, next);
  });
  const STAGE_NAV = {
    map: ['老成昆', '新成昆', '七座小站'],
    cars: ['普通车厢', '学习车厢', '活畜专厢'],
    marey: ['南下', '北上', '往返窗口']
  };
  stages.forEach(s => {
    const real = s.li.map((l, i) => i).filter(i => !s.li[i].classList.contains('pre')); if (real.length < 2) return;
    const navLbls = STAGE_NAV[s.k] || [];
    const d = document.createElement('div'); d.className = 'sdots';
    d.innerHTML = real.map((i, k) => `<button type="button" data-i="${i}" aria-label="${navLbls[k] || `第 ${k + 1} 步`}"><span>${navLbls[k] || `0${k + 1}`}</span></button>`).join('');
    $('.pin', s.el).appendChild(d); s.dots = d; s.db = $$('button', d);
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (b) stepTo(s, +b.dataset.i); });
  });
  const build = s => { const r = s.g.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return; s.up = window.STAGE[s.k](s.g, Math.round(r.width), Math.round(r.height), r.width <= 760); s.i = -1; };
  const drawStages = () => stages.forEach(s => {
    const r = s.el.getBoundingClientRect(); if (r.bottom < -VH || r.top > VH * 2) return; if (!s.up) build(s); if (!s.up) return;
    let p, i;
    if (s.su) {
      const fy = focusOf(s);
      const cs = s.li.map(l => { const lr = l.getBoundingClientRect(); return lr.top + lr.height * .5; });
      // 用每张卡片中心相对焦点线的位置直接计算连续进度 p，确保卡片 i 停在焦点时 p 精确等于 i + 0.5（绝不图文错位）
      if (cs[0] >= fy) {
        p = clamp(.5 - (cs[0] - fy) / Math.max(120, VH * .45) * .5, 0, .5);
      } else if (cs[cs.length - 1] <= fy) {
        p = clamp(s.n - .5 + (fy - cs[cs.length - 1]) / Math.max(120, VH * .35) * .49, s.n - .5, s.n - .001);
      } else {
        p = 0;
        for (let k = 0; k < cs.length - 1; k++) {
          if (cs[k] <= fy && fy <= cs[k + 1]) {
            p = k + .5 + (fy - cs[k]) / Math.max(1, cs[k + 1] - cs[k]);
            break;
          }
        }
      }
      i = clamp(Math.floor(p), 0, s.n - 1);
      // 底部阅读槽舞台：手机端直至卡片底边滑近屏幕顶端才淡出，根治“滑到一半字没了”
      if (isLaneNow(s)) {
        if (N) {
          s.li.forEach(l => {
            const lr = l.getBoundingClientRect();
            l.classList.toggle('past', lr.bottom < 72);
          });
        } else {
          const cut = Math.max(210, VH * .32);
          s.li.forEach((l, k) => l.classList.toggle('past', cs[k] < fy - cut));
        }
      }
    } else {
      p = clamp(-r.top / travel(s), 0, .9999) * s.n;
      i = Math.floor(p);
    }
    s.p = p; s.up(p);
    if (i === s.i) return;
    s.li.forEach((l, k) => l.classList.toggle('on', k === i));
    s.i = i;
    if (s.dots) {
      s.db.forEach(b => {
        const on = +b.dataset.i === i;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
        b.tabIndex = s.li[i].classList.contains('pre') ? -1 : 0;
      });
      s.dots.classList.toggle('off', s.li[i].classList.contains('pre'));
    }
  });

  /* ---------- 图表、小插画、照片 ---------- */
  const figs = $$('.fig'); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.closest('.fig').classList.add('on'); io.unobserve(e.target); } }), { threshold: .18 });
  const drawFigs = () => figs.forEach(f => { const g = $('.gfx', f), fn = window.FIG[f.dataset.fig]; if (fn) fn(g, Math.round(g.clientWidth), N); });
  const inters = $$('.inter');
  const mountInters = () => inters.forEach(el => { const fn = window.INTER && window.INTER[el.dataset.inter]; if (fn) fn($('.ibox', el), N); });
  mountInters();
  figs.forEach(f => io.observe($('.gfx', f)));
  // 给懒加载插画和照片预留实际比例，避免长距离跳转时目标被推走。
  const PIC = { bus: ['van', 527, 361], goat: ['goat', 520, 345], eggs: ['eggs', 461, 347], stairs: ['stairs', 640, 504], herb: ['herb', 900, 506] };
  $$('.pic').forEach(p => {
    const [file, w, h] = PIC[p.dataset.pic];
    p.innerHTML = `<img src="img/gm/v-${file}.webp" width="${w}" height="${h}" alt="" loading="lazy">`;
  });
  $('.pic-stairs')?.insertAdjacentHTML('beforeend', '<small>示意插画</small>');
  $$('.gfx[role=img]').forEach(g => g.setAttribute('role', 'group'));
  const PH = [['01-stairs-buckets', '通往站台的台阶上，红桶和背篓'], ['00-platform-station', '普雄站'], ['03-baskets-crowd', '背着背篓排队进站'], ['08-nian-pork', '一只打开的红桶里装着肉'], ['05-aisle-sack', '背篓上还搁着一个鼓鼓的袋子'], ['06-mother-basket', '背着背篓、带着两个孩子'], ['10-green-carriage', '绿皮车厢'], ['11-rust-sign', '墙上的“5633/4”铁牌'], ['12-study-car-window', '3 号学习车厢'], ['13-bookshelf', '学习车厢里的书架'], ['07-vendor-fruit', '提着一篮零食糖果叫卖的人'], ['09-valley', '车窗外的山谷和村子']];
  const photoRatio = name => name.startsWith('00-') ? '1400/790' : /^(01|05|07|10|13)-/.test(name) ? '3/4' : '4/3';
  const renderFilm = dup => `<div class="film-group"${dup ? ' aria-hidden="true"' : ''}>` + PH.map((p, i) => `<button type="button" class="film-frame" data-ph="${i}"${dup ? ' tabindex="-1"' : ''} aria-label="查看大图：${p[1]}"><span class="film-img"><img src="img/photos/${p[0]}.jpg" alt="${dup ? '' : p[1]}" style="aspect-ratio:${photoRatio(p[0])}"${!dup && i < 6 ? '' : ' loading="lazy"'} decoding="async"></span><span class="film-cap"><b>${String(i + 1).padStart(2, '0')}</b>${p[1]}</span></button>`).join('') + '</div>';
  const phGrid = $('.ph-grid');
  phGrid.innerHTML = `<div class="film-wrap"><div class="film-track">${renderFilm(false)}${renderFilm(true)}</div></div><div class="film-ctrl"><p class="film-hint">${calm ? '左右滑动浏览胶片 · 点击任意一帧查看大图' : '点击任意一帧查看大图'}</p>${calm ? '' : '<button type="button" class="film-pause" aria-pressed="false">暂停滚动</button>'}</div><dialog class="film-lightbox" aria-label="现场照片大图"><button type="button" class="lb-close" aria-label="关闭大图">×</button><figure><img alt=""><figcaption><span class="lb-idx"></span><span class="lb-txt" aria-live="polite"></span></figcaption></figure><div class="lb-nav"><button type="button" class="lb-prev" aria-label="上一张">‹ 上一张</button><button type="button" class="lb-next" aria-label="下一张">下一张 ›</button></div></dialog>`;
  const filmWrap = $('.film-wrap', phGrid), lb = $('.film-lightbox', phGrid), lbImg = $('img', lb), lbIdx = $('.lb-idx', lb), lbTxt = $('.lb-txt', lb);
  const pauseBtn = $('.film-pause', phGrid);
  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      const paused = filmWrap.classList.toggle('manual-pause');
      pauseBtn.setAttribute('aria-pressed', String(paused));
      pauseBtn.textContent = paused ? '继续滚动' : '暂停滚动';
    });
  }
  let lbCur = 0, lbFrom = null;
  const openLb = i => {
    lbCur = (i + PH.length) % PH.length;
    const [file, cap] = PH[lbCur];
    lbImg.src = `img/photos/${file}.jpg`;
    lbImg.alt = cap;
    lbIdx.textContent = `${String(lbCur + 1).padStart(2, '0')} / ${PH.length}`;
    lbTxt.textContent = cap;
    if (!lb.open) {
      filmWrap.classList.add('viewing');
      if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
      $('.lb-close', lb).focus({ preventScroll: true });
    }
  };
  const restoreFilm = () => {
    filmWrap.classList.remove('viewing');
    if (lbFrom) lbFrom.focus({ preventScroll: true });
    lbFrom = null;
  };
  lb.addEventListener('close', restoreFilm);
  const closeLb = () => {
    if (lb.close) lb.close();
    else { lb.removeAttribute('open'); restoreFilm(); }
  };
  // 键盘浏览时停住胶片并将焦点帧滚入视野，避免屏外焦点。
  filmWrap.addEventListener('focusin', e => {
    if (!e.target.matches('.film-frame:focus-visible')) return;
    const frame = e.target, bounds = filmWrap.getBoundingClientRect(), r = frame.getBoundingClientRect();
    if (r.left < bounds.left || r.right > bounds.right) {
      filmWrap.classList.add('manual');
      filmWrap.scrollLeft = frame.offsetLeft + (frame.offsetWidth - filmWrap.clientWidth) / 2;
    }
  });
  filmWrap.addEventListener('focusout', e => {
    if (!filmWrap.contains(e.relatedTarget) && !filmWrap.classList.contains('viewing')) {
      filmWrap.classList.remove('manual');
      if (!calm) filmWrap.scrollLeft = 0;
    }
  });
  filmWrap.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') filmWrap.classList.add('paused'); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => filmWrap.addEventListener(ev, () => filmWrap.classList.remove('paused')));
  phGrid.addEventListener('click', e => {
    const f = e.target.closest('.film-frame');
    if (f) {
      lbFrom = $('.film-group:first-child [data-ph="' + f.dataset.ph + '"]', filmWrap);
      openLb(+f.dataset.ph);
    }
  });
  lb.addEventListener('click', e => {
    if (e.target === lb || e.target.closest('.lb-close')) return closeLb();
    if (e.target.closest('.lb-prev')) return openLb(lbCur - 1);
    if (e.target.closest('.lb-next')) return openLb(lbCur + 1);
  });
  lb.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); closeLb(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); openLb(lbCur - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); openLb(lbCur + 1); }
  });

  /* ---------- 侧边线路 ---------- */
  const rail = $('#rail'), st = D.stops; let marks = [];
  const chapters = ['cover', ...$$('.ch').map(c => c.id), 'photos', 'i-ticket', 'notes'].map(id => $('#' + id));
  const names = {
    cover: '封面', ch0: '序幕 · 为什么还要停？', ch1: '第一程 · 两分钟，够不够一只羊上车？', ch2: '第二程 · 一趟车上，到底有多少种生意？',
    ch3: '第三程 · 一张便宜的车票，能省下多少钱？', ch4: '第四程 · 路修通以后，火车还需要吗？',
    ch5: '尾声 · 换了车次，什么值得留下？', photos: '现场胶片', 'i-ticket': '纪念车票', notes: '数据说明'
  };
  const labels = chapters.map(el => names[el.id] || ['.yf-k', '.yf-t'].map(sel =>
    $(sel, el).textContent.replace(/[\u00a0\u2060]/g, ch => ch === '\u2060' ? '' : ' ').trim()).join(' · '));
  let toggle, drawer, current, jumpFixTimer;
  function menu(open) {
    if (!drawer) return;
    $('.scrim', rail).hidden = drawer.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }
  const jumpToEl = target => {
    if (!target) return;
    const offset = drawer ? 44 : 12;
    const go = smooth => {
      const top = Math.max(0, Math.round(target.getBoundingClientRect().top + scrollY - offset));
      scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
    };
    const far = Math.abs(target.getBoundingClientRect().top) > VH * 1.5;
    go(!calm && !far);
    clearTimeout(jumpFixTimer);
    jumpFixTimer = setTimeout(() => {
      if (Math.abs(target.getBoundingClientRect().top - offset) > 10) go(false);
      jumpFixTimer = setTimeout(() => {
        if (Math.abs(target.getBoundingClientRect().top - offset) > 10) go(false);
      }, 280);
    }, far || calm ? 80 : 480);
  };
  document.addEventListener('click', e => {
    if (!drawer) return;
    if (toggle.contains(e.target)) return menu(drawer.hidden);
    const link = e.target.closest('#chapters a');
    if (link) {
      e.preventDefault();
      toggle.focus({ preventScroll: true });
      menu(false);
      if (history.replaceState) history.replaceState(null, '', link.hash);
      jumpToEl($(link.hash));
      return;
    }
    menu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawer && !drawer.hidden) {
      menu(false);
      toggle.focus({ preventScroll: true });
    }
  });
  rail.addEventListener('focusout', e => { if (e.relatedTarget && !rail.contains(e.relatedTarget)) menu(false); });
  const drawRail = () => {
    const H = VH, y = km => 26 + km / 376 * (H - 52), x = e => 92 - (e - 900) / 1450 * 60;
    rail.innerHTML = `<svg width="92" height="${H}"><path d="M92 0L${st.map(s => x(s.e).toFixed(1) + ' ' + y(s.km).toFixed(1)).join('L')}L92 ${H}Z" fill="${C.relief}" opacity=".5"/><path d="M${st.map(s => x(s.e).toFixed(1) + ' ' + y(s.km).toFixed(1)).join('L')}" fill="none" stroke="${C.green}" stroke-width="2"/>${st.map(s => `<circle cx="${x(s.e).toFixed(1)}" cy="${y(s.km).toFixed(1)}" r="2.6" fill="${C.hi}" stroke="${C.green}" stroke-width="1.3"/>`).join('')}<g class="mk"><rect x="-6" y="-17" width="12" height="34" rx="5" fill="${C.green}" stroke="${C.hi}" stroke-width="1.5"/><path d="M-6 -4H6M-6 4H6" stroke="#e2b04a" stroke-width="2"/></g></svg><div class="bar"></div><div class="now"><span></span></div>`;
    if (matchMedia('(max-width: 899px)').matches) rail.insertAdjacentHTML('beforeend', `<button type="button" aria-controls="chapters" aria-expanded="false">目录 <span aria-hidden="true">▾</span></button>
      <div class="scrim" aria-hidden="true" hidden></div><div id="chapters" hidden>${chapters.map((el, i) => `<a href="#${el.id}">${labels[i]}</a>`).join('')}</div>`);
    toggle = $('button', rail);
    drawer = $('#chapters', rail);
    current = null;
    rail._y = y; rail._x = x;
    const eAt = km => { let k = 0; st.forEach((s, i) => { if (s.km <= km) k = i; }); const a = st[k], b = st[Math.min(k + 1, 24)]; return b === a ? a.e : lerp(a.e, b.e, (km - a.km) / (b.km - a.km)); };
    $('svg', rail).insertAdjacentHTML('beforeend', $$('.ch').map(c => { const km = +c.dataset.km, t = $('.yf-k', c), h = $('.yf-t', c); return `<g class="hit" data-to="${c.id}" data-name="${t ? t.textContent : ''}　${h ? h.textContent : ''}" data-x="${x(eAt(km)).toFixed(1)}" data-y="${y(km).toFixed(1)}" transform="translate(${x(eAt(km)).toFixed(1)},${y(km).toFixed(1)})"><circle r="12" fill="transparent"/><rect x="-4.6" y="-4.6" width="9.2" height="9.2" transform="rotate(45)" fill="${C.red}" stroke="${C.hi}" stroke-width="1.6"/></g>`; }).join(''));
    rail.insertAdjacentHTML('beforeend', '<div class="rtip" hidden></div>');
  };
  rail.addEventListener('pointerover', e => { const h = e.target.closest('.hit'), t = $('.rtip', rail); if (!h) { t.hidden = true; return; } t.textContent = h.dataset.name; t.style.top = h.dataset.y + 'px'; t.style.right = 92 - h.dataset.x + 16 + 'px'; t.hidden = false; });
  rail.addEventListener('pointerout', e => { const to = e.relatedTarget; if (!to || !to.closest || !to.closest('.hit')) $('.rtip', rail).hidden = true; });
  rail.addEventListener('click', e => { const h = e.target.closest('.hit'); if (h) scrollTo({ top: $('#' + h.dataset.to).offsetTop, behavior: calm ? 'auto' : 'smooth' }); });
  const stopByName = n => st.find(s => s.n === n) || st[0];
  let journalStop = '普雄';
  window.addEventListener('journal-station', e => {
    if (e.detail && e.detail.name) { journalStop = e.detail.name; dirty = true; kick(); }
  });
  const ANCHOR_SPEC = [
    ['#ch0', '普雄'],
    ['#s-map', '尼波'],
    ['#f-road', '红峰'],
    ['#ch2', '喜德'],
    ['#i-produce', '冕宁'],
    ['#s-cars', '喜德'],
    ['#s-marey', '西昌'],
    ['#i-journal', '__JOURNAL__'],
    ['#ch3', '西昌南'],
    ['#ch4', '德昌'],
    ['#i-matrix', '__POLICY__'],
    ['#i-nation81', '__POLICY__'],
    ['#ch5', '攀枝花南']
  ];
  const setMarks = () => {
    marks = ANCHOR_SPEC.map(([sel, key]) => {
      const el = $(sel);
      return el ? [el, key] : null;
    }).filter(Boolean);
  };
  const moveRail = () => {
    rail.classList.toggle('on', !!drawer || scrollY > VH * .8 && scrollY < $('#notes').offsetTop - VH * .3);
    if (drawer) {
      const active = chapters.filter(el => el.getBoundingClientRect().top <= VH * .25).pop() || chapters[0];
      if (active !== current) {
        current = active;
        $$('a', drawer).forEach(a => a.hash === '#' + active.id ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
      }
    }
    let activeKey = '普雄';
    for (const [el, key] of marks) {
      if (el.getBoundingClientRect().top <= VH * .42) activeKey = key;
    }
    const progress = clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - VH), 0, 1);
    const isPolicy = activeKey === '__POLICY__';
    const stName = activeKey === '__JOURNAL__' ? journalStop : isPolicy ? '德昌' : activeKey;
    const a = stopByName(stName);
    const y = rail._y(a.km);
    $('.mk', rail).setAttribute('transform', `translate(${rail._x(a.e)},${y})`);
    const now = $('.now', rail);
    now.style.top = y + 'px';
    now.style.right = 92 - rail._x(a.e) + 14 + 'px';
    $('span', now).innerHTML = isPolicy
      ? `<b>第四程</b> 已读 ${Math.round(progress * 100)}%`
      : `<b>${hm(a.sa === null ? a.sd : a.sa)}</b> ${a.n}站`;
    $('.bar', rail).style.width = progress * 100 + '%';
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
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
  document.addEventListener('pointerout', e => { if (!e.relatedTarget && e.pointerType === 'mouse') hideTip(); });
  const showTip = (el, x, y) => { if (tcur !== el) { hideTip(); tip.innerHTML = el.dataset.tip; tcur = el; el.classList.add('hov'); } tip.hidden = false; const w = tip.offsetWidth, h = tip.offsetHeight; let L = x + 16, T = y + 16; if (L + w > innerWidth - 8) L = x - w - 16; if (T + h > innerHeight - 8) T = y - h - 16; tip.style.left = Math.max(8, L) + 'px'; tip.style.top = Math.max(8, T) + 'px'; };
  document.addEventListener('keydown', e => {
    if (!['Enter', ' '].includes(e.key) || !e.target.matches('[data-tip]')) return;
    e.preventDefault();
    const r = e.target.getBoundingClientRect();
    e.target.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }));
  });
  document.addEventListener('focusout', e => { if (e.target === tcur) hideTip(); });
  document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const el = e.target.closest && e.target.closest('[data-tip]'); if (el) showTip(el, e.clientX, e.clientY); else if (tcur) hideTip(); });
  document.addEventListener('click', e => { const el = e.target.closest('[data-tip]'); if (el) showTip(el, e.clientX, e.clientY); else if (!e.target.closest('#tip')) hideTip(); });

  /* ---------- 主循环：只在滚动或有车在动时画 ---------- */
  let dirty = true, lastY = -1, raf = 0;
  const loop = now => { raf = 0; const moving = drawScenes(now); if (dirty || scrollY !== lastY) { lastY = scrollY; dirty = false; drawStages(); moveRail(); } if (moving) kick(); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  addEventListener('scroll', () => { kick(); if (tcur) hideTip(); }, { passive: true });
  function sizeStation() {
    const scene = $('.op-niuri'), sign = $('.yi-frame', scene), station = $('.bld', scene);
    // 新版站名已画在站房内。按标题实际高度留出屋顶以上的空隙。
    const room = .85 * scene.clientHeight - 50 - sign.offsetTop - sign.offsetHeight - 24;
    const width = Math.min(600, W, Math.max(220, room * 866 / 630));
    station.style.width = width + 'px';
    station.style.marginLeft = -width / 2 + 'px';
  }
  new ResizeObserver(sizeStation).observe($('.op-niuri .yi-frame'));
  const layout = () => { W = document.documentElement.clientWidth; VH = innerHeight; N = W <= 760; sizeStation(); drawFigs(); stages.forEach(s => { s.up = null; }); drawRail(); setMarks(); dirty = true; kick(); };
  layout();
  let rw = innerWidth, rh = innerHeight, rt; addEventListener('resize', () => { if (innerWidth === rw && Math.abs(innerHeight - rh) < 130 && N) return; rw = innerWidth; rh = innerHeight; clearTimeout(rt); rt = setTimeout(layout, 160); });
  addEventListener('load', () => { setMarks(); dirty = true; kick(); }); document.addEventListener('toggle', () => setTimeout(setMarks, 0), true); new ResizeObserver(() => { setMarks(); dirty = true; kick(); }).observe(document.body);
  // 截图、复查用：#at=选择器&p=进度
  const jump = () => { const m = location.hash.match(/^#at=([^&]+)(?:&p=(-?[\d.]+))?/); if (!m) return; const el = $(decodeURIComponent(m[1])); if (!el) return; const s = stages.find(q => q.el === el); scrollTo(0, s ? el.offsetTop + (m[2] || 0) / s.n * travel(s) : el.getBoundingClientRect().top + scrollY - (m[2] ? +m[2] : 30)); figs.forEach(f => f.classList.add('on')); };
  addEventListener('hashchange', jump); addEventListener('load', () => setTimeout(jump, 60));
})();
