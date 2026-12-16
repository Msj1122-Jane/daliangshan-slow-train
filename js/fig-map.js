/* 图 2：真实地图——慢车跑的两段、新老成昆、沿线河流
   底图：Esri 晕渲地形（无行政界线、无文字），可换天地图（在 index.html 里填 window.TDT_KEY）。
   线路、车站、河流：OpenStreetMap（geo.js，由 OSM 线路几何算出慢车实际路径）。
   Leaflet 没加载成功时，退回一张用同样坐标画的 SVG 静态图。 */
(function () {
  'use strict';
  if (!window.FIGS || !window.GEO) return;
  const G = window.GEO;
  const C = { green: '#2f5a45', olive: '#6d7a3f', blue: '#3b546b', river: '#5f87a3', old: '#8d8170', red: '#ad2a22', ink: '#1f1813' };
  const ref = n => `\u2060<sup class="ref"><a href="#ref-${n}" data-ref="${n}">${n}</a></sup>`;
  // Leaflet 按需加载，不挡页面渲染：依次试 jsDelivr、国内镜像、unpkg；同一个 npm 文件，SRI 一样
  const LF = { js: 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=', css: 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=' };
  const SRC = ['https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/', 'https://registry.npmmirror.com/leaflet/1.9.4/files/dist/', 'https://unpkg.com/leaflet@1.9.4/dist/'];
  let lfState = window.L ? 'ok' : '', lfWait = [];
  function loadLeaflet(cb) {
    if (lfState === 'ok' || lfState === 'fail') return cb();
    lfWait.push(cb); if (lfState) return; lfState = 'loading';
    const done = st => { lfState = st; lfWait.splice(0).forEach(f => f()); };
    const tryN = i => {
      if (i >= SRC.length) return done('fail');
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = SRC[i] + 'leaflet.css'; css.integrity = LF.css; css.crossOrigin = '';
      const js = document.createElement('script'); js.src = SRC[i] + 'leaflet.js'; js.integrity = LF.js; js.crossOrigin = ''; js.async = true;
      let over = false;
      const t = setTimeout(() => { if (over) return; over = true; js.remove(); css.remove(); tryN(i + 1); }, 9000);
      js.onload = () => { if (over) return; over = true; clearTimeout(t); done(window.L ? 'ok' : 'fail'); };
      js.onerror = () => { if (over) return; over = true; clearTimeout(t); js.remove(); css.remove(); tryN(i + 1); };
      document.head.append(css, js);
    };
    tryN(0);
  }

  // 页面打开后就先把地图程序和底图取回来，滑到图 2 时不用再等
  const warm = () => setTimeout(() => { loadLeaflet(() => {}); if (!window.TDT_KEY) new Image().src = 'img/ui/relief.webp'; }, 600);
  if (document.readyState === 'complete') warm(); else window.addEventListener('load', warm);

  // 标出来的车站：[站名, 最小缩放级, 文字放哪边]
  const KEY = { 峨眉: [0, 'r'], 金口河: [8.6, 'r'], 汉源: [8.6, 'l'], 甘洛: [0, 'r'], 普雄: [0, 'r'], 沙马拉达: [0, 'r'], 喜德: [window.innerWidth < 760 ? 7.6 : 0, 'b'], 冕宁: [0, 'l'], 西昌: [0, 'l'], 西昌南: [9.2, 'r'], 德昌: [0, 'l'], 米易: [0, 'l'], 攀枝花南: [0, 'l'] };
  const FAST = ['越西', '西昌西']; // 12306 截图里能核到的新线站（冕宁、攀枝花南是新老共用站）
  const NOTES = [
    { n: 1, at: '普雄', html: `<b>普雄：两对慢车在这里接力。</b>北段（原 5619/5620 次，现为 V6531 次）从峨眉开来，南段 V6533/V6534 次从这里开往攀枝花南。1989 年 2 月起成昆线上的慢车以普雄为界分成两段${ref(3)}${ref(4)}。` },
    { n: 2, at: '沙马拉达', html: `<b>沙马拉达：成昆铁路的最高点</b>，隧道一带海拔两千二百多米${ref(8)}。翻过去，铁路就从牛日河谷转进孙水河谷。` },
    { n: 3, at: '德昌', html: `<b>安宁河谷：</b>从冕宁起，老线顺着安宁河一路往南，到桐子林汇进雅砻江。车窗外的河，就是地图上这几条。` },
    { n: 4, at: '攀枝花南', dy: 1, html: `<b>再往南的老线已经改线</b>，给乌东德水电站水库让路${ref(5)}。慢车现在开到攀枝花南为止。` }
  ];

  function legend() {
    return `<ul class="f2m-key">
      <li><i class="k-s"></i><span><b>V6533/V6534 次</b> 普雄—攀枝花南，25 站，沿老线约 ${G.km.S} 公里</span></li>
      <li><i class="k-n"></i><span><b>北段慢车</b>（原 5619/5620 次，现 V6531 次）峨眉—普雄，沿老线约 ${G.km.N} 公里</span></li>
      <li><i class="k-new"></i><span><b>新成昆</b>：2022 年 12 月全线通车，燕岗到冕宁段九成在隧道和桥上${ref(6)}</span></li>
      <li><i class="k-old"></i><span>老成昆其余路段</span></li>
      <li><i class="k-riv"></i><span>河流</span></li>
    </ul><p class="f2m-hint">${window.innerWidth < 760 ? '点 + − 缩放，点车站看站名' : '地图可以拖动、缩放；点车站看站名'}</p>`;
  }

  window.FIGS[2] = (b, o = {}) => {
    const N = o.narrow;
    const root = document.createElement('div');
    root.className = 'f2m' + (N ? ' narrow' : '');
    root.innerHTML = `<div class="f2m-map"><div class="f2m-btns"><button type="button" data-v="all" class="on">看全线</button><button type="button" data-v="ride">我们坐过的普雄—西昌南</button></div></div>
      <div class="f2m-side">${legend()}<ol class="f2m-notes">${NOTES.map(x => `<li><span class="f2m-no">${x.n}</span><p>${x.html}</p></li>`).join('')}</ol></div>`;
    const box = root.querySelector('.f2m-map');
    let map = null, tried = 0, started = false, animLayers = [], labels = [];

    // 河道取点较疏，切两遍角让线条圆润一点（Chaikin）
    const soft = (l, n = 2) => { for (; n; n--) { const o = [l[0]]; for (let i = 0; i < l.length - 1; i++) { const [a, b] = [l[i], l[i + 1]]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } o.push(l[l.length - 1]); l = o; } return l; };

    function buildLeaflet() {
      const tkey = window.TDT_KEY;
      const ride = G.slowS.slice(0, G.slowS.findIndex(p => Math.abs(p[0] - 27.84) < .02 && Math.abs(p[1] - 102.21) < .03) + 1);
      map = L.map(box, {
        zoomSnap: .25, zoomDelta: .5, minZoom: 6.5, maxZoom: tkey ? 13 : 10, maxBounds: [[25.5, 100], [30.5, 105.2]], maxBoundsViscosity: .8, scrollWheelZoom: false, attributionControl: true,
        dragging: !N, touchZoom: !N, tap: false, doubleClickZoom: true, boxZoom: false, keyboard: true, zoomControl: true
      });
      map.attributionControl.setPrefix('');
      const tk = window.TDT_KEY;
      if (tk) {
        L.tileLayer('https://t{s}.tianditu.gov.cn/ter_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ter&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=' + tk,
          { subdomains: '01234567', maxNativeZoom: 14, attribution: '底图 &copy; 天地图' }).addTo(map);
      } else {
        // 自己用 SRTM 高程画的晕渲底图（_tools/hillshade.py），边缘像水彩一样化进纸里
        L.imageOverlay('img/ui/relief.webp', [[25.90, 100.50], [30.10, 104.70]], { opacity: 1, interactive: false, attribution: '高程 SRTM' }).addTo(map);
      }
      map.attributionControl.addAttribution('&copy; <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener\">OpenStreetMap</a> 贡献者');
      const R = L.svg({ padding: .3 });
      const pl = (lls, opt) => L.polyline(lls, Object.assign({ renderer: R, interactive: false, lineCap: 'round', lineJoin: 'round' }, opt)).addTo(map);
      Object.entries(G.rivers).forEach(([n, parts]) => parts.forEach(p => pl(soft(p), { color: C.river, weight: /江|大渡/.test(n) ? 3.2 : 2.2, opacity: .85 })));
      G.old.forEach(p => pl(p, { color: C.old, weight: 2.2, opacity: .9 }));
      pl(G.slowN, { color: '#fffaf0', weight: 9, opacity: .9 });
      pl(G.slowS, { color: '#fffaf0', weight: 10, opacity: .9 });
      // 新成昆上下行是两条几乎重合的线，只画一条。它和老线常常只隔一两公里，照实画会被慢车线盖住，
      // 所以挨得近的地方按屏幕像素往旁边错开一点（图注里写明）
      const slowAll = G.slowN.concat(G.slowS), DN = N ? 7 : 8.5;
      const aside = line => {
        const S = slowAll.map(q => map.latLngToLayerPoint(q));
        const o = line.map(ll => {
          const p = map.latLngToLayerPoint(ll); let best = 1e9, q = null;
          for (const c of S) { const d = (c.x - p.x) ** 2 + (c.y - p.y) ** 2; if (d < best) { best = d; q = c; } }
          const dir = ll[0] > 29.21 ? [0, 1] : ll[0] > 28.62 ? [1, 0] : [-1, 0]; // 北段往南、往东，普雄以南往西
          const comp = (p.x - q.x) * dir[0] + (p.y - q.y) * dir[1];
          return best < DN * DN * 1.6 && comp < DN ? [p.x + dir[0] * (DN - comp), p.y + dir[1] * (DN - comp)] : [p.x, p.y];
        });
        return o.map((v, i) => { const w = [-2, -1, 0, 1, 2].map(k => o[Math.max(0, Math.min(o.length - 1, i + k))]); return map.layerPointToLatLng([w.reduce((t, r) => t + r[0], 0) / 5, w.reduce((t, r) => t + r[1], 0) / 5]); });
      };
      const neu = G.neu[2].slice(0, -1).concat(G.neu[1]), neuL = [pl([], { color: '#fffaf0', weight: 6, opacity: .9 }), pl([], { color: C.blue, weight: 3, dashArray: '8 7', opacity: 1 })];
      const drawNeu = () => { const l = aside(neu); neuL.forEach(x => x.setLatLngs(l)); };
      animLayers = [pl(G.slowN, { color: C.olive, weight: 5.5, className: 'f2m-draw' }), pl(G.slowS, { color: C.green, weight: 6.5, className: 'f2m-draw f2m-d2' })];
      const rideLine = pl(ride, { color: C.red, weight: 2, dashArray: '2 6', opacity: 0, className: 'f2m-ride' });
      // 河名：位置手工摆过，避开线路和站名；v = 竖排
      const RIV = { 大渡河: [29.38, 102.52, 8, 0], 牛日河: [28.79, 103.2, 0, 0], 安宁河: [27.75, 102.39, 'v', 0], 雅砻江: [27.62, 101.76, 'v', 0], 金沙江: [27.05, 103.19, 'v', 0], 孙水河: [28.36, 102.28, 0, 8.4] };
      Object.entries(RIV).forEach(([n, [la, lo, d, mz]]) => {
        if (!G.rivers[n]) return;
        labels.push([L.marker([la, lo], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'f2m-riv' + (d === 'v' ? ' v' : ''), html: `<span style="transform:translate(-50%,-50%) rotate(${d === 'v' ? 0 : d}deg)">${n}</span>`, iconSize: [0, 0] }) }).addTo(map), mz]);
      });
      // 慢车站
      G.stops.forEach(([n, lat, lon, seg]) => {
        const big = n === '普雄';
        L.circleMarker([lat, lon], { renderer: R, radius: big ? 6.5 : 3.6, color: big ? C.red : (seg === 'N' ? C.olive : C.green), weight: big ? 3 : 2, fillColor: '#fff', fillOpacity: 1 })
          .bindTooltip(`${n}<small>${seg === 'N' ? '北段慢车停靠' : 'V6533 停靠'}</small>`, { direction: 'top', offset: [0, -4], className: 'f2m-tip' }).addTo(map);
        const k = KEY[n] || [9.6, 'r'];
        labels.push([L.marker([lat, lon], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'f2m-st f2m-' + k[1] + (big ? ' big' : '') + (KEY[n] ? '' : ' minor'), html: `<span>${n}</span>`, iconSize: [0, 0] }) }).addTo(map), k[0]]);
      });
      G.fast.filter(f => FAST.includes(f[0])).forEach(([n, lat, lon]) => {
        L.circleMarker([lat, lon], { renderer: R, radius: 4, color: C.blue, weight: 2, fillColor: '#e9f0f7', fillOpacity: 1 }).bindTooltip(`${n}<small>新成昆动车站</small>`, { direction: 'top', className: 'f2m-tip' }).addTo(map);
        labels.push([L.marker([lat, lon], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'f2m-st f2m-fast f2m-' + (n === '西昌西' ? 'l' : 'l'), html: `<span>${n}</span>`, iconSize: [0, 0] }) }).addTo(map), n === '西昌西' ? 9.2 : 0]);
      });
      // 编号注记
      const PIN = { 普雄: [60, 0], 沙马拉达: [80, 2], 德昌: [24, 0], 攀枝花南: [26, 4] };
      NOTES.forEach(x => {
        const s = G.stops.find(r => r[0] === x.at); if (!s) return;
        const [dx, dy] = PIN[x.at] || [22, 0];
        L.marker([s[1], s[2]], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'f2m-pin', html: `<b style="left:${dx}px;top:${dy}px"><span>${x.n}</span>${x.dy ? '<i>↓ 往元谋的老线</i>' : ''}</b>`, iconSize: [0, 0] }) }).addTo(map);
      });
      const all = L.latLngBounds(G.slowN.concat(G.slowS));
      const fitAll = () => map.fitBounds(all, { paddingTopLeft: [20, N ? 46 : 50], paddingBottomRight: [20, N ? 64 : 70] });
      fitAll();
      const zl = () => { const z = map.getZoom(); labels.forEach(([m, mz]) => { const e = m.getElement(); if (e) e.style.display = z + .01 >= mz ? '' : 'none'; }); };
      map.on('zoomend', () => { zl(); drawNeu(); }); zl(); drawNeu();
      root.querySelectorAll('.f2m-btns button').forEach(bt => bt.addEventListener('click', e => {
        e.stopPropagation();
        root.querySelectorAll('.f2m-btns button').forEach(x => x.classList.toggle('on', x === bt));
        if (bt.dataset.v === 'ride') { map.flyToBounds(L.latLngBounds(ride), { padding: [30, 30], duration: .9 }); rideLine.setStyle({ opacity: .95 }); }
        else { map.flyToBounds(all, { paddingTopLeft: [20, 50], paddingBottomRight: [20, 70], duration: .9 }); rideLine.setStyle({ opacity: 0 }); }
      }));
      let rt = 0;
      window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (!document.body.contains(box)) return; map.invalidateSize(); fitAll(); }, 260); });
    }

    function animate() {
      animLayers.forEach(l => {
        const p = l.getElement(); if (!p) return;
        const len = p.getTotalLength();
        p.style.transition = 'none'; p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
        p.getBoundingClientRect();
        p.style.transition = ''; p.style.strokeDashoffset = 0;
        setTimeout(() => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; }, 2600);
      });
    }

    // Leaflet 加载失败时：用同一批坐标画一张静态 SVG
    function buildSvg() {
      const all = G.slowN.concat(G.slowS);
      const la = all.map(p => p[0]), lo = all.map(p => p[1]);
      const lat0 = Math.min(...la) - .12, lat1 = Math.max(...la) + .12, lon0 = Math.min(...lo) - .2, lon1 = Math.max(...lo) + .2;
      const kx = Math.cos(28.1 * Math.PI / 180), W = 520, sc = W / ((lon1 - lon0) * kx), H = Math.round((lat1 - lat0) * sc);
      const P = ([a, b]) => `${((b - lon0) * kx * sc).toFixed(1)},${((lat1 - a) * sc).toFixed(1)}`;
      const path = (pts, st) => `<polyline points="${pts.map(P).join(' ')}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${st}/>`;
      let s = '';
      Object.values(G.rivers).forEach(ps => ps.forEach(p => { s += path(p, `stroke="${C.river}" stroke-width="2" opacity=".8"`); }));
      G.old.forEach(p => { s += path(p, `stroke="${C.old}" stroke-width="1.6"`); });
      G.neu.forEach(p => { s += path(p, `stroke="${C.blue}" stroke-width="2.2" stroke-dasharray="6 5"`); });
      s += path(G.slowN, `stroke="${C.olive}" stroke-width="5"`) + path(G.slowS, `stroke="${C.green}" stroke-width="6"`);
      G.stops.forEach(([n, a, b2]) => { const [x, y] = P([a, b2]).split(','); s += `<circle cx="${x}" cy="${y}" r="${n === '普雄' ? 6 : 3}" fill="#fff" stroke="${n === '普雄' ? C.red : C.green}" stroke-width="2"/>`; if (KEY[n] && KEY[n][0] === 0) s += `<text x="${+x + (KEY[n][1] === 'r' ? 9 : -9)}" y="${+y + 5}" font-size="15" font-weight="700" text-anchor="${KEY[n][1] === 'r' ? 'start' : 'end'}" fill="${C.ink}">${n}</text>`; });
      box.innerHTML = `<svg class="f2m-svg" viewBox="-60 -10 ${W + 120} ${H + 20}" role="img" aria-label="成昆线慢车线路图"><rect x="-60" y="-10" width="${W + 120}" height="${H + 20}" fill="#efe6d2"/>${s}</svg>`;
    }

    function init() {
      if (started || tried) return; tried = 1;
      loadLeaflet(() => {
        started = true;
        if (window.L && L.map) { try { buildLeaflet(); return; } catch (e) { console.warn(e); box.innerHTML = ''; } }
        buildSvg();
      });
    }

    let shown = false;
    return {
      el: root, w: 1000,
      update(p, vis) {
        if (vis > 0) init();
        if (vis > .35 && !shown && map) { shown = true; root.classList.add('on'); animate(); }
        else if (vis < .02 && shown) { shown = false; root.classList.remove('on'); }
      }
    };
  };
})();
