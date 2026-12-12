/* 图 7–12 */
(function () {
  'use strict';
  const { C, clamp, sm, div, svg, T, trig, pop, ref, I } = window.FIGKIT;
  const FIGS = window.FIGS;

  /* ===== 图 7：每盒 100 枚硬币 ===== */
  FIGS[7] = (b, o = {}) => {
    const N = o.narrow;
    const R = [
      ['甘洛', 16, 23, 61, 1], ['越西', 22, 9, 69, 1], ['喜德', 23, 12, 65, 1], ['冕宁', 25, 35, 40, 0],
      ['西昌', 9, 35, 56, 0], ['德昌', 27, 26, 47, 0], ['凉山州', 21, 32, 47, 0]
    ];
    const W = N ? 360 : 1000, H = N ? 660 : 352;
    const sp = N ? 9.6 : 12, r = N ? 4.1 : 5.1, box = sp * 10 + 10;
    const cols = N ? 3 : 7, gapX = N ? (W - 24 - cols * box) / (cols - 1) : (W - 16 - cols * box) / (cols - 1);
    let s = `<defs><pattern id="f7h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="rgba(236,228,210,.4)"/><line x1="0" y1="0" x2="0" y2="7" stroke="#8a5a2b" stroke-width="1.6" opacity=".6"/></pattern></defs>`;
    // 图例
    const lg = [[C.red, '工业和建筑业', 'chim'], ['#d9a03a', '农业', 'wheat'], ['#e6dccb', '服务业（商贸、交通，也含学校、医院、政府）', 'roof']];
    const LP = N ? [[12, 22], [140, 22], [12, 48]] : [[10, 28], [160, 28], [238, 28]];
    lg.forEach(([c, t, g], i) => {
      const cx = LP[i][0] + 10, ly = LP[i][1];
      s += `<circle cx="${cx}" cy="${ly - 5}" r="9" fill="${c}" stroke="${i === 2 ? '#a08a62' : 'rgba(0,0,0,.25)'}" stroke-width="1.4"/>`;
      s += g === 'chim' ? `<path d="M${cx - 4},${ly} v-6 h3 v-4 h2 v4 h3 v6z" fill="#fff"/>` : g === 'wheat' ? `<path d="M${cx},${ly + 1} v-12 M${cx},${ly - 4} l-3,-3 M${cx},${ly - 4} l3,-3 M${cx},${ly - 8} l-3,-3 M${cx},${ly - 8} l3,-3" stroke="#2f5a1e" stroke-width="1.5" fill="none"/>` : `<path d="M${cx - 5},${ly - 4} l5,-5 5,5 M${cx - 3},${ly - 4} v4 h6 v-4" stroke="#7a5a2a" stroke-width="1.6" fill="none"/>`;
      s += T(cx + 15, ly, t, { s: N ? 13 : 15, w: 700 });
    });
    const top = N ? 104 : 86;
    R.forEach(([n, ag, ind, sv, help], i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const bx = (N ? 12 : 8) + col * (box + gapX) + (N && i === 6 ? box + gapX : 0), by = top + row * (box + (N ? 70 : 92));
      if (help) s += `<rect x="${bx - 6}" y="${by - 6}" width="${box + 12}" height="${box + 12}" rx="6" fill="url(#f7h)"/>`;
      s += `<rect x="${bx}" y="${by}" width="${box}" height="${box}" rx="2" fill="rgba(236,228,210,.55)" stroke="${n === '越西' ? C.red : 'rgba(31,24,19,.25)'}" stroke-width="${n === '越西' ? 2.6 : 1}"/>`;
      let g = '';
      for (let k = 0; k < 100; k++) {
        const c = k % 10, rr = 9 - Math.floor(k / 10);
        const kind = k < ind ? 0 : k < ind + ag ? 1 : 2;
        const fill = [C.red, '#d9a03a', '#e6dccb'][kind];
        g += `<circle class="f7-c" style="--k:${k}" cx="${(bx + 5 + c * sp + sp / 2).toFixed(1)}" cy="${(by + 5 + rr * sp + sp / 2).toFixed(1)}" r="${r}" fill="${fill}"${kind === 2 ? ' stroke="#a8977a" stroke-width=".8"' : ''}/>`;
      }
      s += g;
      const tx = bx + box / 2;
      s += T(tx, by + box + (N ? 22 : 26), n, { a: 'middle', s: N ? 15 : 19, w: 900, f: n === '越西' ? C.red : C.lac });
      s += T(tx, by + box + (N ? 40 : 47), N ? `${ind} 枚` : `工业和建筑业 ${ind} 枚`, { a: 'middle', s: N ? 12 : 14, w: 700, f: C.red });
    });
    { // 前三盒（甘洛、越西、喜德）是帮扶县，用一条括线统一标出
      const bx0 = N ? 12 : 8, bx1 = bx0 + 2 * (box + gapX) + box, yb = top - 14;
      s += `<path d="M${bx0},${yb + 6} V${yb} H${bx1} V${yb + 6}" fill="none" stroke="#7a4a1a" stroke-width="1.6"/>` + T((bx0 + bx1) / 2, yb - 5, '国家乡村振兴重点帮扶县（斜线底）', { a: 'middle', s: 13, w: 700, f: '#7a4a1a' });
    }
    if (!N) s += T(10, H - 6, '每盒 100 枚 = 全县经济总量里的每 100 元；2025 年，由北往南按铁路沿线排列，最后一盒是凉山州合计', { s: 13.5, f: C.muted });
    else s += T(12, H - 8, '每盒 100 枚 = 全县经济总量里的每 100 元（2025 年）', { s: 12, f: C.muted });
    const root = div('f-boxes', svg(W, H, s));
    return { el: root, w: 1000, update(p, vis) { trig(root, vis); } };
  };

  /* ===== 图 8：2026 年 11 月赶集日历 ===== */
  FIGS[8] = (b, o = {}) => {
    const N = o.narrow;
    const cal = window.DATA.markets.calendar;
    const KEYS = [
      ['普雄站·普雄镇', '普雄', '农历逢三、八'], ['喜德站·光明镇（原拉克乡集）', '喜德', '周三、周日'], ['冕山站·冕山镇', '冕山', '天天有集'],
      ['冕宁站·泸沽镇', '泸沽（冕宁站）', '天天有集'], ['月华站·月华', '月华', '每周日'], ['乐跃站·乐跃镇', '乐跃', '农历双日'], ['永郎站·永郎镇', '永郎', '农历双日']
    ];
    const CN = '〇一二三四五六七八九十';
    const lunar = s => { const [m, d] = s.split('月').map(Number); const dd = d <= 10 ? '初' + CN[d] : d < 20 ? '十' + CN[d - 10] : d === 20 ? '二十' : d < 30 ? '廿' + CN[d - 20] : '三十'; return '农历' + (m === 10 ? '十' : CN[m]) + '月' + dd; };
    const W = N ? 360 : 1000;
    const cw = N ? 48 : 140, ch = N ? 58 : 74, gx = N ? 12 : 10, gy = N ? 30 : 34;
    const H = N ? 662 : 600;
    let s = '';
    '日一二三四五六'.split('').forEach((d, i) => { s += T(gx + i * cw + cw / 2, gy - 10, d, { a: 'middle', s: N ? 13 : 15, w: 800, f: i === 0 || i === 6 ? C.red : C.muted }); });
    cal.forEach((r, k) => {
      const d = k + 1, col = k % 7, row = Math.floor(k / 7);
      const x = gx + col * cw, y = gy + row * ch, n = +r.当天有集的车站数, stu = !!r.学生乘车潮;
      s += `<g class="f8-day hot" data-k="${k}"><rect class="f8-cell" x="${x + 2}" y="${y + 2}" width="${cw - 4}" height="${ch - 4}" rx="5" fill="#fffaf0" stroke="#e3d2ad" stroke-width="1.2"/>`;
      s += T(x + (N ? 6 : 10), y + (N ? 16 : 22), d, { s: N ? 13 : 17, w: 900, f: col === 0 || col === 6 ? C.red : C.lac });
      if (N) {
        const cx = x + 6, cy = y + 24;
        s += `<rect x="${cx}" y="${cy}" width="${cw - 12}" height="16" rx="3" fill="${C.green}"/><rect x="${cx}" y="${cy + 11}" width="${cw - 12}" height="2" fill="${C.gold}"/>`;
        for (let j = 0; j < 7; j++) s += `<circle cx="${cx + 3.6 + j * 4.8}" cy="${cy + 6}" r="1.9" fill="${r[KEYS[j][0]] === '1' ? '#ffe8a8' : '#0f4a2c'}"/>`;
        if (stu) s += `<circle cx="${x + cw - 10}" cy="${y + 12}" r="4" fill="${C.red}"/>`;
        s += T(x + cw / 2, y + ch - 7, n + ' 个集', { a: 'middle', s: 12, w: 700, f: n >= 6 ? C.red : '#6b5848' });
      } else {
        const cx = x + 10, cy = y + 32;
        s += `<rect x="${cx}" y="${cy}" width="${cw - 24}" height="28" rx="5" fill="${C.green}" stroke="${C.green2}" stroke-width="1.2"/><rect x="${cx}" y="${cy + 19}" width="${cw - 24}" height="3" fill="${C.gold}"/>`;
        for (let j = 0; j < 7; j++) {
          const wx = cx + 4 + j * 15.7;
          s += `<rect x="${wx}" y="${cy + 4}" width="13.6" height="13" rx="2" fill="${r[KEYS[j][0]] === '1' ? '#ffe8a8' : '#0f4a2c'}"/>`;
          if (r[KEYS[j][0]] === '1') s += `<circle cx="${wx + 6}" cy="${cy + 9}" r="2.6" fill="#3a2414"/><path d="M${wx + 3},${cy + 17} q3,-6 6,0z" fill="#3a2414"/><rect x="${wx + 9}" y="${cy + 9}" width="4" height="6" rx="1" fill="#c8924a"/>`;
        }
        s += T(x + 40, y + 22, n + ' 个集', { s: 13, w: 700, f: n >= 6 ? C.red : '#6b5848' });
        if (stu) s += I.student(x + cw - 26, y + 26, .7) + I.student(x + cw - 14, y + 26, .7);
      }
      s += `</g>`;
      if (n >= 6) s += `<rect x="${x + 1}" y="${y + 1}" width="${cw - 2}" height="${ch - 2}" rx="6" fill="none" stroke="#3a2414" stroke-width="2"/>`;
    });
    // 选中日期说明 + 摊位
    const iy = gy + 5 * ch + (N ? 24 : 30);
    s += T(gx, iy, '', { s: N ? 13.5 : 16, w: 800, c: 'f8-info' }) + (N ? T(gx, iy + 19, '', { s: 12.5, f: C.muted, c: 'f8-info2' }) : '');
    const sw = N ? 84 : 136, sh = N ? 92 : 102;
    KEYS.forEach(([k, n, rule], i) => {
      const col = N ? i % 4 : i, row = N ? Math.floor(i / 4) : 0;
      const x = gx + col * (sw + (N ? 0 : 4)), y = iy + (N ? 34 : 14) + row * (sh + 8);
      let g = `<g class="f8-stall" data-i="${i}">`;
      const aw = 8; let scal = '';
      for (let j = 0; j < aw; j++) scal += `<path d="M${x + 4 + j * (sw - 8) / aw},${y + 18} q${(sw - 8) / aw / 2},12 ${(sw - 8) / aw},0" fill="${j % 2 ? '#fff6e0' : C.red}"/>`;
      g += `<rect class="f8-tent" x="${x + 4}" y="${y}" width="${sw - 8}" height="18" fill="${C.red}"/>${scal}`;
      for (let j = 0; j < aw; j += 2) g += `<rect x="${x + 4 + (j + 1) * (sw - 8) / aw}" y="${y}" width="${(sw - 8) / aw}" height="18" fill="#fff6e0"/>`;
      g += `<line x1="${x + 8}" y1="${y + 18}" x2="${x + 8}" y2="${y + sh - 6}" stroke="#6b4b2a" stroke-width="2"/><line x1="${x + sw - 8}" y1="${y + 18}" x2="${x + sw - 8}" y2="${y + sh - 6}" stroke="#6b4b2a" stroke-width="2"/>`;
      g += `<rect x="${x + 6}" y="${y + (N ? 48 : sh - 30)}" width="${sw - 12}" height="8" rx="2" fill="#8a5a2b"/>`;
      const nm = N && n.startsWith('泸沽') ? '泸沽' : n;
      g += T(x + sw / 2, y + (N ? 42 : 46), nm, { a: 'middle', s: N ? 13 : (n.length > 3 ? 14 : 17), w: 900 });
      if (N) {
        const rl = n.startsWith('泸沽') ? ['冕宁站', rule] : rule.startsWith('农历逢') ? ['农历', rule.slice(2)] : rule.includes('（') ? [rule.slice(0, rule.indexOf('（')), rule.slice(rule.indexOf('（'))] : [rule];
        rl.forEach((q, m) => { g += T(x + sw / 2, y + 70 + m * 15, q, { a: 'middle', s: 12, f: '#6b5848' }); });
      } else g += T(x + sw / 2, y + sh - 6, rule, { a: 'middle', s: 12.5, f: '#6b5848' });
      g += `</g>`;
      s += g;
    });
    const key8 = N ? ['一格一天；7 扇车窗从左到右，对应下面 7 个场镇。', '黑框：6 处以上有集；红点：平时学生回家或返校的日子。', '喜德用的是原拉克乡的集期。'] : ['一格是一天，车上 7 扇窗从左到右对应下面 7 个车站场镇，亮着的当天有集；黑框：6 处以上有集；小人：平时学生回家或返校的日子。喜德用的是原拉克乡的集期。'];
    key8.forEach((q, m) => { s += T(gx, H - 8 - (key8.length - 1 - m) * 17, q, { s: N ? 12 : 14, f: C.muted }); });
    const root = div('f-cal', svg(W, H, s));
    const info = root.querySelector('.f8-info'), info2 = root.querySelector('.f8-info2'), stalls = root.querySelectorAll('.f8-stall'), days = root.querySelectorAll('.f8-day');
    const pick = k => {
      const r = cal[k];
      days.forEach((d, j) => d.classList.toggle('sel', j === k));
      KEYS.forEach(([key], i) => stalls[i].classList.toggle('open', r[key] === '1'));
      const stu = r.学生乘车潮 ? (r.学生乘车潮 === '周日返校' ? '平时是学生返校日' : '平时是学生回家日') : '';
      if (N) { info.textContent = `11 月 ${k + 1} 日 ${r.星期} · ${r.当天有集的车站数} 个车站场镇有集${k === 21 ? '（我们坐车这天）' : ''}`; info2.textContent = lunar(r.农历) + (stu ? ' · ' + stu : ''); }
      else info.textContent = `11 月 ${k + 1} 日 · ${r.星期} · ${lunar(r.农历)}：${r.当天有集的车站数} 个车站场镇有集${stu ? '；' + stu : ''}${k === 21 ? '（我们坐车这天）' : ''}`;
    };
    pick(21);
    root.addEventListener('click', e => { const d = e.target.closest('.f8-day'); if (d) pick(+d.dataset.k); });
    return { el: root, w: 1000, update(p, vis) { trig(root, vis); } };
  };

  /* ===== 图 9：三只挂钟 ===== */
  FIGS[9] = (b, o = {}) => {
    const N = o.narrow;
    const D = [['喜德', '9:48', '14:53', '5 小时 05 分'], ['冕宁', '10:22', '14:17', '3 小时 55 分'], ['西昌', '11:10', '13:22', '2 小时 12 分']];
    const toM = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
    const W = N ? 360 : 1000, H = N ? 560 : 420;
    const R = N ? 66 : 118;
    const pt = (cx, cy, r, m) => { const a = (m % 720) / 720 * Math.PI * 2 - Math.PI / 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    let s = '';
    D.forEach(([n, a, d, lab], i) => {
      const cx = N ? 84 : 170 + i * 330, cy = N ? 96 + i * 168 : 212;
      const hi = n === '西昌';
      s += `<g class="f9-clock" data-i="${i}">`;
      s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="rgba(236,228,210,.6)" stroke="${C.lac}" stroke-width="1.8"/><circle cx="${cx}" cy="${cy}" r="${R + 7}" fill="none" stroke="${C.lac}" stroke-width=".8" opacity=".45"/>`;
      s += `<path class="f9-sec" d="" fill="${hi ? C.red : '#c8912f'}" opacity="${hi ? .62 : .5}"/>`;
      for (let k = 0; k < 12; k++) { const p1 = pt(cx, cy, R - 3, k * 60), p2 = pt(cx, cy, R - (k % 3 ? 9 : 15), k * 60); s += `<line x1="${p1[0].toFixed(1)}" y1="${p1[1].toFixed(1)}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}" stroke="${C.lac}" stroke-width="${k % 3 ? 1.4 : 2.4}"/>`; }
      for (const h of [12, 3, 6, 9]) { const p = pt(cx, cy, R - (N ? 24 : 32), h * 60); s += T(p[0].toFixed(1), (p[1] + (N ? 4.5 : 7)).toFixed(1), h, { a: 'middle', s: N ? 13 : 20, w: 700, f: C.lac, extra: ' style="font-family:var(--serif)"' }); }
      s += `<line class="f9-h" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - R * .5}" stroke="${C.lac}" stroke-width="${N ? 3 : 4}" stroke-linecap="round"/><line class="f9-m" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - R * .78}" stroke="${C.lac}" stroke-width="${N ? 1.8 : 2.2}" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="${N ? 3 : 4}" fill="${C.lac}"/><circle cx="${cx}" cy="${cy}" r="${N ? 4 : 6}" fill="${C.red}"/>`;
      if (!N) {
        s += T(cx, 52, n, { a: 'middle', s: 26, w: 900, f: hi ? C.red : C.lac });
        s += T(cx, 362, `南下 ${a} 到 → 北上 ${d} 开`, { a: 'middle', s: 16, f: C.muted });
        s += T(cx, 396, '能待 ' + lab, { a: 'middle', s: hi ? 24 : 20, w: 900, f: hi ? C.red : C.ink });
      } else {
        s += T(176, cy - 34, n, { s: 22, w: 900, f: hi ? C.red : C.lac });
        s += T(176, cy - 6, `南下 ${a} 到`, { s: 13.5, f: C.muted }) + T(176, cy + 13, `北上 ${d} 开`, { s: 13.5, f: C.muted });
        s += T(176, cy + 42, '能待 ' + lab, { s: hi ? 19 : 17, w: 900, f: hi ? C.red : C.ink });
      }
      s += `</g>`;
    });
    const root = div('f-clocks', svg(W, H, s));
    const cl = root.querySelectorAll('.f9-clock');
    let last = -1;
    return {
      el: root, w: 1000,
      update(p) {
        const t = sm((p - .16) / .30);
        if (Math.abs(t - last) < .002) return; last = t;
        D.forEach(([n, a, d], i) => {
          const g = cl[i], cx = N ? 84 : 170 + i * 330, cy = N ? 96 + i * 168 : 212;
          const m0 = toM(a), m1 = m0 + (toM(d) - m0) * t, r = R - 2;
          const p0 = pt(cx, cy, r, m0), p1 = pt(cx, cy, r, m1), large = (m1 - m0) > 360 ? 1 : 0;
          g.querySelector('.f9-sec').setAttribute('d', t < .005 ? '' : `M${cx},${cy} L${p0[0].toFixed(1)},${p0[1].toFixed(1)} A${r},${r} 0 ${large} 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)}Z`);
          const hm = pt(cx, cy, R * .5, m1), mm = pt(cx, cy, R * .78, (m1 % 60) * 12);
          const hEl = g.querySelector('.f9-h'), mEl = g.querySelector('.f9-m');
          hEl.setAttribute('x2', hm[0].toFixed(1)); hEl.setAttribute('y2', hm[1].toFixed(1));
          mEl.setAttribute('x2', mm[0].toFixed(1)); mEl.setAttribute('y2', mm[1].toFixed(1));
        });
      }
    };
  };

  /* ===== 图 10：列车长的手账（示意） ===== */
  FIGS[10] = (b, o = {}) => {
    const N = o.narrow;
    const pic = {
      cover: `<svg viewBox="0 0 220 170"><g opacity=".85"><circle cx="72" cy="52" r="16" fill="#3a2a22"/><path d="M48,150 L52,80 Q72,66 92,80 L96,150Z" fill="#3a2a22"/><circle cx="150" cy="56" r="15" fill="#5a3f30"/><path d="M128,150 L132,84 Q150,70 168,84 L172,150Z" fill="#5a3f30"/><rect x="96" y="98" width="34" height="26" rx="2" fill="#c8924a" stroke="#6e4719" stroke-width="2" transform="rotate(-8 113 111)"/></g><text x="110" y="166" text-anchor="middle" font-size="11" fill="#7a6656">剪影为示意</text></svg>`,
      puxiong: `<svg viewBox="0 0 220 170">${I.chicken(70, 120, 2.6)}<g transform="translate(150,140)"><path d="M-40,-30 h80 l-8,30 h-64z" fill="#c8924a" stroke="#6e4719" stroke-width="2"/>${[[-24, -36], [-6, -40], [12, -37], [28, -33], [-14, -46], [6, -50], [20, -44]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="10" fill="#fbf1de" stroke="#c9a879" stroke-width="1.2"/>`).join('')}</g></svg>`,
      nibo: `<svg viewBox="0 0 220 170">${I.goat(140, 140, 2.3)}<g transform="translate(55,135)">${[[-20, 0, 16], [6, -4, 14], [-6, -20, 13], [22, -14, 12], [-28, -16, 11]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .78}" fill="#c99a5a" stroke="#7a5326" stroke-width="1.4"/><circle cx="${x - 3}" cy="${y - 2}" r="1.4" fill="#7a5326"/>`).join('')}</g></svg>`,
      yanxian: `<svg viewBox="0 0 220 170">${I.goat(70, 120, 1.8)}${I.goat(150, 110, 1.5)}${I.goat(120, 160, 1.7)}<path d="M0,165 q60,-20 110,-6 t110,-4" stroke="#7fae5a" stroke-width="3" fill="none"/></svg>`,
      lugu: `<svg viewBox="0 0 220 170">${I.basket(150, 150, 2.6, '#8a6a3a')}<g transform="translate(60,120)" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round" fill="none"><path d="M0,-50 q6,30 -2,60"/><path d="M-14,-46 q2,34 -10,58"/><path d="M14,-46 q10,28 6,58"/></g><g transform="translate(60,70)">${[-14, 0, 14].map(x => `<path d="M${x},0 q-8,-18 0,-26 q8,8 0,26" fill="#6f9a3a"/>`).join('')}</g></svg>`,
      last: `<svg viewBox="0 0 220 170"><rect x="70" y="24" width="80" height="130" rx="12" fill="#3a3a40"/><rect x="78" y="38" width="64" height="96" rx="4" fill="#cfe0e6"/><circle cx="110" cy="144" r="5" fill="#777"/></svg>`
    };
    const pages = [
      { k: 'cover', title: '扉页', stamp: '', lines: ['<b>V6533 · 手账（示意）</b>', '师傅阿西阿呷传下来的本子 ' + ref(22), '列车长吉布日哈接过它，上面记着沿线小贩、手艺人、村支书和包工头。'], notes: [] },
      { k: 'puxiong', title: '普雄', stamp: '普雄站', lines: ['阿尔阿支、伟色阿妈 · 家禽 ' + ref(22)], notes: [['note', '老列车长阿西阿呷说起一位阿妈（没说是哪一站）：“她的手是凉的，但鸡蛋是温的”', 22], ['tag', '鸡蛋收 1—1.5 元，西昌卖 2 元以上（2021）', 17], ['slip', '普雄的菜贩吉克惹沙木，几乎每天去泸沽（2021）', 17]] },
      { k: 'nibo', title: '尼波', stamp: '尼波站', lines: ['依火五沙、阿西木果、阿西五且 · 土豆和土特产 ' + ref(22)], notes: [['note', '69 岁的依火达拉牵羊上车（2025）', 11]] },
      { k: 'yanxian', title: '沿线', stamp: '', lines: ['吉克木果 · 羊 ' + ref(22)], notes: [['note', '翁古木且坐慢车去买种羊，车费 10 元，雇车要 500—600 元（2019）', 13]] },
      { k: 'lugu', title: '泸沽', stamp: '冕宁站', lines: ['<small>新华社报道里的手账没写这一站，下面的贴纸来自《人民日报》的报道。</small>'], notes: [['note', '阿依阿呷：“这一篓子能卖 400 块钱”（2025）', 11]] },
      { k: 'last', title: '最后一页', stamp: '', lines: ['手艺人、村党组织书记、招揽劳务的包工头……', '谁有活干，谁要找人，都记在这里。 ' + ref(22), '<small>原手账记着联系方式；这本示意手账不写任何号码。</small>'], notes: [] }
    ];
    const root = div('f-nb' + (N ? ' narrow' : ''), `
      <div class="nb-book"><div class="nb-spread"><div class="nb-l"></div><div class="nb-r"></div></div><div class="nb-leaf"></div></div>
      <div class="ctrl nb-nav"><button type="button" class="nb-prev" aria-label="上一页">‹ 上一页</button><span class="nb-tabs">${pages.map((p, i) => `<button type="button" data-i="${i}">${p.title}</button>`).join('')}</span><button type="button" class="nb-next" aria-label="下一页">下一页 ›</button></div>`);
    const L = root.querySelector('.nb-l'), Rr = root.querySelector('.nb-r'), leaf = root.querySelector('.nb-leaf');
    let cur = 1, busy = false; // 先翻到“普雄”那页：扉页上没什么可读的
    const render = i => {
      const p = pages[i];
      L.innerHTML = `<div class="nb-pic">${pic[p.k]}</div>${p.stamp ? `<div class="nb-stamp">${p.stamp}</div>` : ''}<div class="nb-pg">${i + 1} / ${pages.length}</div>`;
      Rr.innerHTML = `<h4>${p.title}</h4>${p.lines.map(l => `<p class="nb-line">${l}</p>`).join('')}<div class="nb-notes">${p.notes.map(([t, x, n]) => `<button type="button" class="nb-${t}" data-ref="${n}">${x}<sup>${n}</sup></button>`).join('')}</div>`;
      root.querySelectorAll('.nb-tabs button').forEach((bt, j) => bt.classList.toggle('on', j === i));
    };
    const go = i => {
      i = (i + pages.length) % pages.length; if (i === cur || busy) return;
      busy = true; leaf.className = 'nb-leaf ' + (i > cur ? 'fwd' : 'back');
      setTimeout(() => { cur = i; render(i); }, 260);
      setTimeout(() => { leaf.className = 'nb-leaf'; busy = false; }, 600);
    };
    render(cur);
    root.addEventListener('click', e => {
      const t = e.target;
      if (t.closest('.nb-next')) go(cur + 1);
      else if (t.closest('.nb-prev')) go(cur - 1);
      else if (t.closest('.nb-tabs button')) go(+t.closest('button').dataset.i);
      else if (t.closest('.nb-notes button')) {
        e.stopPropagation();
        const n = +t.closest('button').dataset.ref, r = window.APP.REFS[n];
        if (r) pop(`<b>[${n}]</b> ${r.text.replace(/https?:\/\/\S+/g, '')}${r.url ? `<br><a href="${r.url}" target="_blank" rel="noopener">打开原文 ↗</a>` : ''}`, e);
      }
    });
    return { el: root, w: 940, update(p, vis) { trig(root, vis); } };
  };

  /* ===== 图 11：两只 24 小时钟 ===== */
  FIGS[11] = (b, o = {}) => {
    const N = o.narrow;
    // 12.5 ÷（全年收入 ÷ 365）= 占一天收入的比例；× 24 = 相当于几小时
    const D = [[2020, 11967, 9.2, 38], [2025, 16135, 6.8, 28]];
    const W = N ? 360 : 1000, H = N ? 900 : 530, R = N ? 84 : 112;
    const G = i => N ? { cx: 180, ty: 10 + i * 448, cy: 10 + i * 448 + 182 } : { cx: 250 + i * 500, ty: 10, cy: 252 };
    let s = '';
    const pt = (cx, cy, r, h) => { const a = h / 24 * Math.PI * 2 - Math.PI / 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    D.forEach(([y, inc, h, pc], i) => {
      const { cx, ty, cy } = G(i);
      // 硬纸板车票
      const tw = N ? 230 : 250, tx = cx - tw / 2, th = N ? 60 : 70;
      s += `<g><rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="6" fill="#ecd29a" stroke="#b08a48" stroke-width="1.5"/><line x1="${tx + tw * .7}" y1="${ty + 6}" x2="${tx + tw * .7}" y2="${ty + th - 6}" stroke="#b08a48" stroke-dasharray="4 3"/>` +
        T(tx + 14, ty + (N ? 25 : 28), '普雄 → 西昌', { s: N ? 16 : 18, w: 900, f: '#3a2414' }) + T(tx + 14, ty + (N ? 48 : 54), y + ' 年', { s: N ? 14 : 15, f: '#8a5a2a', w: 700 }) + T(tx + tw * .85, ty + th / 2 + 6, '12.5 元', { a: 'middle', s: N ? 15 : 17, w: 900, f: C.green2 }) + `</g>`;
      s += `<line x1="${cx}" y1="${ty + th}" x2="${cx}" y2="${cy - R - 30}" stroke="#8a7a66" stroke-width="2" stroke-dasharray="2 3"/>`;
      // 钟面 = 一天的收入
      s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="rgba(236,228,210,.6)" stroke="${C.lac}" stroke-width="1.8"/><circle cx="${cx}" cy="${cy}" r="${R + 7}" fill="none" stroke="${C.lac}" stroke-width=".8" opacity=".45"/>`;
      s += `<path class="f11-sec" data-h="${h}" d="" fill="${C.red}" opacity=".62"/>`;
      for (let k = 0; k < 24; k++) { const p1 = pt(cx, cy, R - 2, k), p2 = pt(cx, cy, R - (k % 6 ? 8 : 15), k); s += `<line x1="${p1[0].toFixed(1)}" y1="${p1[1].toFixed(1)}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}" stroke="${C.lac}" stroke-width="${k % 6 ? 1.3 : 2.6}"/>`; }
      const o8 = R + 8, fs = N ? 12.5 : 13.5, hc = '#6b5848';
      s += T(cx, cy - o8 - 9, '0时', { a: 'middle', s: fs, f: hc, w: 700 }) + T(cx, cy + o8 + 20, '12时', { a: 'middle', s: fs, f: hc, w: 700 }) +
        T(cx + o8 + 6, cy + 5, '6时', { s: fs, f: hc, w: 700 }) + T(cx - o8 - 6, cy + 5, '18时', { a: 'end', s: fs, f: hc, w: 700 });
      // 钟下面的数值
      const vy = cy + o8 + (N ? 58 : 66);
      s += `<g class="f11-lab" opacity="0">` + T(cx, vy, '一天收入的 ' + pc + '%', { a: 'middle', s: N ? 22 : 27, w: 900, f: C.red }) +
        T(cx, vy + (N ? 24 : 28), `约合 ${h} 个小时的收入`, { a: 'middle', s: N ? 14 : 16, w: 800, f: C.red }) + `</g>`;
      s += T(cx, vy + (N ? 54 : 62), `全年收入 ${inc.toLocaleString('zh-CN')} 元`, { a: 'middle', s: N ? 14 : 15, w: 800 });
      s += T(cx, vy + (N ? 73 : 82), '越西县农村居民人均可支配收入', { a: 'middle', s: N ? 12 : 13, f: C.muted });
    });
    if (!N) s += `<path d="M430,252 h140" stroke="${C.muted}" stroke-width="2" marker-end="url(#f11a)"/><defs><marker id="f11a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="${C.muted}"/></marker></defs>` + T(500, 236, '收入涨了，票价没动', { a: 'middle', s: 14, f: '#6b5848', w: 700 }) + T(500, 280, '整个钟面 = 一天的收入', { a: 'middle', s: 13, f: '#6b5848' });
    else s += T(180, H - 6, '整个钟面 = 一天的收入，红色 = 这张票占掉的部分', { a: 'middle', s: 12, f: '#6b5848' });
    const root = div('f-dials', svg(W, H, s));
    const secs = root.querySelectorAll('.f11-sec'), labs = root.querySelectorAll('.f11-lab');
    let last = -1;
    return {
      el: root, w: 1000,
      update(p) {
        const t = sm((p - .16) / .30);
        if (Math.abs(t - last) < .002) return; last = t;
        D.forEach(([y, inc, h], i) => {
          const { cx, cy } = G(i), r = R - 2;
          const hh = h * t, p0 = pt(cx, cy, r, 0), p1 = pt(cx, cy, r, hh);
          secs[i].setAttribute('d', t < .005 ? '' : `M${cx},${cy} L${p0[0].toFixed(1)},${p0[1].toFixed(1)} A${r},${r} 0 ${hh > 12 ? 1 : 0} 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)}Z`);
          labs[i].setAttribute('opacity', sm((t - .7) / .3).toFixed(2));
        });
      }
    };
  };

  /* ===== 图 12：一张 100 元剪车票 ===== */
  FIGS[12] = (b, o = {}) => {
    const N = o.narrow;
    const W = N ? 360 : 1000, H = N ? 420 : 448;
    const x0 = N ? 14 : 60, pw = N ? 332 : 880, ph = N ? 92 : 122;
    const y1 = N ? 54 : 50, y2 = N ? 236 : 248;
    let s = `<defs><pattern id="f12p" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0,12 L12,0" stroke="#e6d6b0" stroke-width="1"/></pattern></defs>`;
    const paper = (y, lab) => `<rect x="${x0 - 6}" y="${y - 6}" width="${pw + 12}" height="${ph + 12}" rx="6" fill="#f6eed8" stroke="#b59a6a" stroke-width="1.5" stroke-dasharray="5 4"/>` + T(x0 - 2, y - 14, lab, { s: N ? 14.5 : 18, w: 900 });
    s += paper(y1, '坐慢车：一张 100 元，正好剪出 8 张票');
    s += paper(y2, '换动车：同样 100 元，只够 3 张，还剩个零头');
    const tw1 = pw / 8;
    for (let k = 0; k < 8; k++) {
      const x = x0 + k * tw1;
      s += `<g class="f12-t f12-s" style="--k:${k};--dx:${(k - 3.5) * (N ? 2 : 5)}px"><rect x="${x + 2}" y="${y1}" width="${tw1 - 4}" height="${ph}" rx="4" fill="#ecd29a" stroke="#b08a48" stroke-width="1.4"/>` +
        (N ? T(x + tw1 / 2, y1 + 40, '12.5', { a: 'middle', s: 13.5, w: 900, f: C.green2 }) + T(x + tw1 / 2, y1 + 58, '元', { a: 'middle', s: 12, f: '#8a5a2a' })
          : T(x + tw1 / 2, y1 + 44, '普雄→西昌', { a: 'middle', s: 14, w: 700, f: '#3a2414' }) + T(x + tw1 / 2, y1 + 80, '12.5 元', { a: 'middle', s: 20, w: 900, f: C.green2 })) + `</g>`;
      if (k) s += `<line class="f12-cut" x1="${x}" y1="${y1 - 4}" x2="${x}" y2="${y1 + ph + 4}" stroke="${C.ink}" stroke-width="1.2" stroke-dasharray="4 3"/>`;
    }
    const tw2 = pw * .32;
    for (let k = 0; k < 3; k++) {
      const x = x0 + k * tw2;
      s += `<g class="f12-t f12-f" style="--k:${k};--dx:${(k - 1) * (N ? 3 : 8)}px"><rect x="${x + 2}" y="${y2}" width="${tw2 - 4}" height="${ph}" rx="4" fill="#d8e3ef" stroke="${C.blue2}" stroke-width="1.4"/>` +
        T(x + tw2 / 2, y2 + (N ? 38 : 46), '越西→西昌西', { a: 'middle', s: N ? 13 : 16, w: 700, f: C.blue2 }) + T(x + tw2 / 2, y2 + (N ? 66 : 86), '32 元起', { a: 'middle', s: N ? 17 : 24, w: 900, f: C.blue2 }) + `</g>`;
      s += `<line class="f12-cut" x1="${x + tw2}" y1="${y2 - 4}" x2="${x + tw2}" y2="${y2 + ph + 4}" stroke="${C.ink}" stroke-width="1.2" stroke-dasharray="4 3"/>`;
    }
    const lx = x0 + 3 * tw2;
    s += `<g class="f12-left"><rect x="${lx + 3}" y="${y2}" width="${pw - 3 * tw2 - 4}" height="${ph}" rx="3" fill="url(#f12p)" stroke="${C.red}" stroke-width="1.4"/>` + (N ? '' : T(lx + (pw - 3 * tw2) / 2, y2 + ph / 2 + 6, '4 元', { a: 'middle', s: 15, w: 900, f: C.red })) + `</g>`;
    s += `<path d="M${lx + (pw - 3 * tw2) / 2},${y2 + ph + 6} V${y2 + ph + (N ? 26 : 30)} H${N ? lx - 110 : lx - 280}" fill="none" stroke="${C.red}" stroke-width="1.4"/>`;
    s += N ? T(W - 12, y2 + ph + 46, '剩 4 元，还没算普雄到越西站 35 公里公路的车费', { a: 'end', s: 12.5, w: 700, f: C.red })
      : T(lx - 290, y2 + ph + 36, '剩下的 4 元，还没算普雄到越西站那 35 公里公路的车费', { a: 'end', s: 15, w: 700, f: C.red });
    s += T(x0 - 2, H - 8, N ? '示意：不是真实人民币。动车票价查自 12306' : '示意：只画纸的轮廓，不是真实人民币。动车票价是 12306 上 2026 年 12 月 10 日车次的二等座最低价', { s: N ? 12 : 13, f: C.muted });
    const root = div('f-cut', svg(W, H, s));
    return { el: root, w: 1000, update(p, vis) { trig(root, vis); } };
  };
})();
