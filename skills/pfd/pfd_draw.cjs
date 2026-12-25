// PFDの中身（もの・作業）から、drawioと画像を作る。箱の大きさと配置は自動で決める
// 書き方の見本はexample.cjs。動かし方: npx -y --prefer-offline -p @mermaid-js/mermaid-cli node <中身を書いたファイル>.cjs
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { part, withBrowser, blankPage, check } = require('./drawio_check.cjs');

// ---------- 中身を書く関数 ----------
// titleは「種類：名前」（作業は「動詞：何をどうするか」）。文字の中ではHTMLが使える（<b>など）
const obj = (id, role, title, body = [], opt = {}) => ({ id, role, title, body: [body].flat(), ...opt });
const task = (id, title, who, from, to, opt = {}) => ({ id, role: '作業', title, who, from: [from].flat(), to: [to].flat(), back: [], ...opt });
const again = id => ({ again: id });  // 前のページのものを、もう一度出す
const group = (label, ...items) => ({ label, items });
const page = (title, ...groups) => ({ title, groups });
const table = (head, rows) => ({ head, rows });  // セルは文字か { v, fill }

// ---------- 見た目 ----------
const COLOR = {
  作業: ['#fff2cc', '#d6b656'], 入力: ['#dae8fc', '#6c8ebf'], 設定: ['#ffe6cc', '#d79b00'], 途中: ['#e1d5e7', '#9673a6'],
  最終: ['#f8cecc', '#b85450'], 使わない: ['#647687', '#314354'], 未実装: ['#f5f5f5', '#999999'],
  外部: ['#d5e8d4', '#82b366'], 映像: ['#dae8fc', '#6c8ebf'], 音声: ['#d5e8d4', '#82b366'],
};
const plan = n => n.todo || n.role === '未実装';  // これから作るもの
const ink = n => n.role === '使わない' ? '#ffffff' : plan(n) ? '#999999' : '#000000';
const sub = n => n.role === '使わない' ? '#e6e6e6' : plan(n) ? '#999999' : '#555555';  // 種類・担当などの小さい字
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\n/g, '&#10;');
const br = s => String(s).replace(/\n/g, '<br>');
const split = s => { const i = s.indexOf('：'); return i < 0 ? ['', s] : [s.slice(0, i), s.slice(i + 1)]; };

const tableHtml = ({ head, rows }, line) => {
  const td = `border:1px solid ${line};padding:2px 6px;text-align:left;color:#000000;`;
  const cell = c => { const { v, fill = '#ffffff' } = c && c.rows ? { v: tableHtml(c, line) } : c && typeof c === 'object' ? c : { v: c }; return `<td style="${td}background:${v === '' || v == null ? '#f5f5f5' : fill}">${br(v ?? '')}</td>`; };
  const top = head ? `<tr>${head.map(h => `<td style="${td}background:#f3eef6;text-align:center"><b>${br(h)}</b></td>`).join('')}</tr>` : '';
  return `<table style="border-collapse:collapse;margin:3px auto;font-size:11px;line-height:1.25">${top}${rows.map(r => `<tr>${r.map(cell).join('')}</tr>`).join('')}</table>`;
};
// 幅を決めて包む。大きさを測るときと図とで、同じ所で折り返すようにするため
const fixed = (html, width) => `<div lang="ja" style="width:${width};margin:0 auto;text-align:center;word-break:auto-phrase;text-wrap:balance">${html}</div>`;
const objHtml = o => {
  const [kind, name] = split(o.title), long = o.body.some(x => typeof x === 'string' && x.replace(/<[^>]+>/g, '').length > 26);
  const src = o.src ? `<div style="font-size:9px;margin-top:4px;overflow-wrap:anywhere">（${o.src[0]}）${o.src[1]}</div>` : '';
  const ask = o.ask ? `<div style="color:#c00000;margin-top:4px${o.role === '使わない' ? ';background:#ffffff' : ''}">${br(o.ask)}</div>` : '';
  const left = (o.align || (long ? 'left' : 'center')) === 'left' ? 'padding-left:12px;text-indent:-12px;text-align:left' : '';
  return (kind ? `<div style="font-size:11px;color:${sub(o)}">${kind}</div>` : '') + `<div style="font-size:13px"><b>${br(name)}</b></div>`
    + (o.body.length ? `<div style="font-size:11px;color:${sub(o)}">s.t.</div>` : '')
    + o.body.map(x => typeof x === 'string' ? `<div style="${left}">${br(x)}</div>` : tableHtml(x, COLOR[o.role][1])).join('') + src + ask;
};
const taskHtml = t => {
  const [verb, what] = split(t.title);
  return (verb ? `<div style="font-size:13px"><b>${verb}：</b></div>` : '') + `<div>${br(what)}</div><div style="font-size:11px;color:${sub(t)}">【${t.who}】</div>`;
};

// ---------- 書き間違いを先に見つける ----------
const validate = pages => {
  const all = pages.flatMap(p => p.groups.flatMap(g => g.items)), made = all.filter(n => !n.again), ids = made.map(n => n.id);
  const tasks = made.filter(n => n.role === '作業'), objs = new Set(made.filter(n => n.role !== '作業').map(n => n.id));
  const wrong = [
    ...ids.filter((x, i) => ids.indexOf(x) !== i).map(x => `idが重なる: ${x}`),
    ...made.filter(n => !COLOR[n.role]).map(n => `役割「${n.role}」は無い（${Object.keys(COLOR).join('・')}）: ${n.id}`),
    ...all.filter(n => n.again && !objs.has(n.again)).map(n => `again('${n.again}') の元が無い`),
    ...tasks.flatMap(t => [...t.from, ...t.to, ...t.back].filter(x => !objs.has(x)).map(x => `作業${t.id}の先に、もの「${x}」が無い（作業どうしはつなげない）`)),
    ...tasks.filter(t => !t.from.length || !t.to.length).map(t => `作業${t.id}に入力か出力が無い`),
    ...tasks.filter(t => typeof t.who !== 'string').map(t => `作業${t.id}の担当が無い（3つ目に「AI」「人」「プログラム」などを書く）`),
    ...made.filter(n => n.body && n.body.some(x => typeof x !== 'string' && !(x && x.rows))).map(n => `${n.id}の中身に、文字でもtable(…)でもないものがある`),
    ...pages.flatMap(p => p.groups.filter(g => !g.items.length).map(g => `「${p.title}」の枠「${g.label}」が空`)),
    ...made.filter(n => !String(n.title).includes('：')).map(n => `${n.id}の題「${n.title}」に「：」が無い（ものは「種類：名前」、作業は「動詞：何をどうするか」）`),
    ...pages.flatMap(p => { const here = new Set(p.groups.flatMap(g => g.items).map(n => n.again || n.id)); return p.groups.flatMap(g => g.items).filter(n => n.role === '作業').flatMap(t => [...t.from, ...t.to, ...t.back].filter(x => objs.has(x) && !here.has(x)).map(x => `「${p.title}」に${x}が無い（作業${t.id}が使う。again('${x}') で出す）`)); }),
  ];
  if (wrong.length) throw new Error('書き間違い\n' + wrong.join('\n'));
  return new Map(made.map(n => [n.id, n]));
};

// ---------- 大きさ ----------
const measure = (tab, items) => tab.evaluate(xs => xs.map(({ html, cap = 3000 }) => {
  const d = document.createElement('div');
  d.style.cssText = `position:absolute;left:0;top:0;font:12px/1.2 Helvetica;width:max-content;max-width:${cap}px`;
  d.innerHTML = html;
  document.body.appendChild(d);
  const rects = [], w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) if (w.currentNode.data.trim()) { const r = document.createRange(); r.selectNodeContents(w.currentNode); rects.push(...r.getClientRects()); }
  rects.push(...[...d.querySelectorAll('table,img,svg')].map(t => t.getBoundingClientRect()));
  const h = d.getBoundingClientRect().height, l = Math.min(...rects.map(q => q.left)), r = Math.max(...rects.map(q => q.right)), cx = (l + r) / 2;
  d.remove();
  return { w: r - l, h, rects: rects.map(q => [q.left - cx, q.top - h / 2, q.right - cx, q.bottom - h / 2]) };
}), items);

// 各行の四隅が収まる楕円のうち、平たくて小さいもの
const ellipse = rects => {
  const corners = rects.flatMap(([l, t, r, b]) => [[l - 6, t - 4], [r + 6, t - 4], [l - 6, b + 4], [r + 6, b + 4]]);
  const half = Math.max(...corners.map(([x]) => Math.abs(x)));
  const sizes = Array.from({ length: 14 }, (_, i) => half * (1.1 + i * 0.05)).map(a => ({ w: 2 * a, h: 2 * Math.max(...corners.map(([x, y]) => Math.abs(y) / Math.sqrt(1 - (x / a) ** 2))) }));
  return sizes.reduce((m, s) => s.w + 2.4 * s.h < m.w + 2.4 * m.h ? s : m);
};
const measureFixed = async (tab, items) => {
  const first = await measure(tab, items.map(({ html, cap }) => ({ html: fixed(html, 'auto'), cap })));
  const sized = items.map(({ html }, i) => fixed(html, Math.ceil(first[i].w) + 2 + 'px'));
  return (await measure(tab, sized.map(html => ({ html })))).map((m, i) => ({ ...m, html: sized[i] }));
};
const sizeOf = (n, m) => {
  const s = n.role === '作業' ? ellipse(m.rects) : { w: Math.max(140, m.w + 28), h: m.h + 18 };
  return { w: Math.ceil(s.w / 2) * 2, h: Math.ceil(s.h / 2) * 2 };
};

// ---------- 矢印の曲がりを減らす ----------
// 階段のように2回ずれている所を1本にそろえる。四角い箱では、つなぐ点を辺の上でずらしてよい
// 箱に近づきすぎる、ほかの矢印との重なりや交差が増える、のどれかなら、元のまま残す
const legs = ps => ps.slice(1).map((q, i) => [ps[i], q]);
const near = ([p, q], b, m = 10) => Math.max(p.x, q.x) > b.x - m && Math.min(p.x, q.x) < b.x + b.w + m && Math.max(p.y, q.y) > b.y - m && Math.min(p.y, q.y) < b.y + b.h + m;
const span = (a, b, k) => Math.min(Math.max(a[0][k], a[1][k]), Math.max(b[0][k], b[1][k])) - Math.max(Math.min(a[0][k], a[1][k]), Math.min(b[0][k], b[1][k]));
const along = (a, b, k, o) => a[0][k] === a[1][k] && b[0][k] === b[1][k] && Math.abs(a[0][k] - b[0][k]) < 9 && span(a, b, o) > 0;  // 並んで重なる
const cross = (h, v) => h[0].y === h[1].y && v[0].x === v[1].x && span(h, [v[0], v[0]], 'x') >= 0 && span(v, [h[0], h[0]], 'y') >= 0
  && Math.min(Math.abs(v[0].x - h[0].x), Math.abs(v[0].x - h[1].x), Math.abs(h[0].y - v[0].y), Math.abs(h[0].y - v[1].y)) > 0.5;
const fewerTurns = (paths, boxes) => {
  const at = new Map(boxes.map(b => [b.id, b])), size = { x: 'w', y: 'h' };
  const slides = (id, k, v) => { const b = at.get(id); return !b.round && v > b[k] + 20 && v < b[k] + b[size[k]] - 20; };
  const clash = (p, ps) => {
    const mine = legs(ps), rest = paths.filter(q => q !== p).map(q => ({ legs: legs(q.ps), kin: q.a === p.a || q.b === p.b }));
    const hit = mine.some((l, i) => boxes.some(b => !(b.id === p.a && i === 0) && !(b.id === p.b && i === mine.length - 1) && near(l, b, b.id === p.a || b.id === p.b ? 0 : 10)));
    const lie = rest.filter(r => !r.kin && mine.some(l => r.legs.some(m => along(l, m, 'x', 'y') || along(l, m, 'y', 'x')))).length;
    return { hit, lie, cross: rest.reduce((n, r) => n + mine.reduce((k, l) => k + r.legs.filter(m => cross(l, m) || cross(m, l)).length, 0), 0) };
  };
  // i番目と、1つ飛ばした先の線を同じ位置にそろえ、間の線をなくす
  const joined = (p, i) => {
    const ps = p.ps, k = ps[i].x === ps[i + 1].x ? 'x' : 'y', put = v => ps.map((q, j) => j === i || j === i + 3 ? { ...q, [k]: v } : q).filter((_, j) => j !== i + 1 && j !== i + 2);
    return [...(i + 3 < ps.length - 1 || slides(p.b, k, ps[i][k]) ? [put(ps[i][k])] : []), ...(i > 0 || slides(p.a, k, ps[i + 3][k]) ? [put(ps[i + 3][k])] : [])];
  };
  const step = p => {
    const now = clash(p, p.ps);
    const next = p.ps.slice(0, -3).flatMap((_, i) => joined(p, i)).find(ps => { const c = clash(p, ps); return !c.hit && c.lie <= now.lie && c.cross <= now.cross; });
    return next ? (p.ps = next, true) : false;  // ほかの矢印を見ながら1本ずつ直すので、ここだけ書き換える
  };
  while (paths.some(step));
  return paths;
};

// ---------- 配置（elkjs）。グループは上から順に積む ----------
const TITLE = 42, LINE = 18, PAD = 18;  // 枠の題の高さ、題が1行増えるごとに足す高さ、枠の内側の余白
const layout = async (elk, groups, size) => {
  const nodes = groups.flatMap((g, k) => g.items.map(n => ({ n, k })));
  // 主な流れをまっすぐ下ろす: つなぎ目がいちばん、次に、前の作業から来て次の作業へ続くもの。ほかは真ん中に寄る
  const tasks = nodes.map(x => x.n).filter(n => n.role === '作業'), info = new Map(nodes.map(({ n }) => [n.id, n]));
  const made = new Set(tasks.flatMap(n => n.to)), used = new Set(tasks.flatMap(n => n.from));
  const weight = (id, main) => info.get(id).neck ? 30 : id === main ? 10 : 1;
  const links = tasks.flatMap(n => {
    const mainIn = n.from.find(x => made.has(x)), mainOut = n.to.find(x => used.has(x) && info.get(x).role !== '使わない');
    return [...n.from.map(x => ({ a: x, b: n.id, weight: weight(x, mainIn) })), ...n.to.map(x => ({ a: n.id, b: x, weight: weight(x, mainOut) })), ...n.back.map(x => ({ a: x, b: n.id, back: true, weight: 1 }))];
  });
  const port = (id, side, x, y) => ({ id: `${id}.${side}`, x, y, width: 0, height: 0, layoutOptions: { 'elk.port.side': { in: 'NORTH', out: 'SOUTH', right: 'EAST' }[side] } });
  const res = await elk.layout({
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered', 'elk.direction': 'DOWN', 'elk.edgeRouting': 'ORTHOGONAL', 'elk.partitioning.activate': 'true',
      'elk.layered.considerModelOrder.strategy': 'NODES_AND_EDGES', 'elk.layered.considerModelOrder.crossingCounterNodeInfluence': '0.001',  // 左右は書いた順。交差が減るときだけ入れ替える
      'elk.layered.nodePlacement.strategy': 'NETWORK_SIMPLEX', 'elk.separateConnectedComponents': 'false',
      'elk.layered.spacing.nodeNodeBetweenLayers': '34', 'elk.layered.spacing.edgeNodeBetweenLayers': '16', 'elk.layered.spacing.edgeEdgeBetweenLayers': '12',
      'elk.spacing.nodeNode': '32', 'elk.spacing.edgeNode': '22', 'elk.spacing.edgeEdge': '14', 'elk.layered.thoroughness': '30',
    },
    children: nodes.map(({ n, k }) => { const s = size.get(n.id); return { id: n.id, width: s.w, height: s.h, ports: [port(n.id, 'in', s.w / 2, 0), port(n.id, 'out', s.w / 2, s.h), port(n.id, 'right', s.w, s.h / 2)],
      layoutOptions: { 'elk.partitioning.partition': String(k), 'elk.portConstraints': 'FIXED_POS', 'elk.alignment': n.role === '作業' ? 'CENTER' : 'TOP' } }; }),
    edges: links.map((l, i) => ({ id: 'e' + i, layoutOptions: { 'elk.layered.priority.straightness': String(l.weight) }, sources: [l.back ? `${l.b}.right` : `${l.a}.out`], targets: [l.back ? `${l.a}.right` : `${l.b}.in`] })),
  });
  const raw = new Map(res.children.map(c => [c.id, c]));
  const top = k => Math.min(...groups[k].items.map(n => raw.get(n.id).y)), bottom = k => Math.max(...groups[k].items.map(n => raw.get(n.id).y + raw.get(n.id).height));
  const gaps = groups.slice(1).map((_, k) => ({ from: bottom(k) + 0.5, to: top(k + 1) - 0.5 }));
  // heads: グループごとの題の高さ
  const place = heads => {
    // グループの間に、枠の題と余白の分だけすき間を足す。間を横に走る矢印は、枠と枠のすき間を通す（題に重ねない）
    const shift = y => heads[0] + y + gaps.reduce((s, g, k) => s + (y > g.from ? PAD : 0) + (y > g.to ? heads[k + 1] : 0), 0);
    const box = new Map(nodes.map(({ n }) => { const c = raw.get(n.id); return [n.id, { x: c.x, y: shift(c.y), w: c.width, h: c.height }]; }));
    const pin = (id, side) => { const b = box.get(id); return side === 'right' ? { x: b.x + b.w, y: b.y + b.h / 2 } : { x: b.x + b.w / 2, y: side === 'out' ? b.y + b.h : b.y }; };
    const bends = (l, i) => { const ps = (res.edges[i].sections || []).flatMap(s => s.bendPoints || []).map(p => ({ x: p.x, y: shift(p.y) })); return l.back ? ps.reverse() : ps; };
    const tidy = ps => ps.map(q => ({ x: Math.round(q.x * 10) / 10, y: Math.round(q.y * 10) / 10 }));  // 小数の誤差で「まっすぐ」を見落とさないように
    const paths = links.map((l, i) => ({ ...l, ps: tidy([pin(l.a, l.back ? 'right' : 'out'), ...bends(l, i), pin(l.b, l.back ? 'right' : 'in')]) }));
    const arrows = fewerTurns(paths, [...box].map(([id, b]) => ({ id, round: info.get(id).role === '作業', ...b })));
    const xs = [...box.values()].flatMap(b => [b.x, b.x + b.w]).concat(arrows.flatMap(a => a.ps.map(p => p.x)));
    const left = Math.min(...xs) - PAD, right = Math.max(...xs) + PAD;
    // 題は、縦に通る矢印と矢印の間に置く。1行で入る所が無ければ、いちばん広い所で折る
    const titleAt = (label, y) => {
      const wide = [...label].reduce((n, c) => n + (/[ -~]/.test(c) ? 9 : 15.5), 0);
      const lines = arrows.flatMap(a => legs(a.ps)).filter(([p, q]) => p.x === q.x && Math.min(p.y, q.y) < y + TITLE && Math.max(p.y, q.y) > y).map(([p]) => p.x).sort((a, b) => a - b);
      const free = [left, ...lines].map((x, i) => ({ from: x + 10, to: [...lines, right][i] - 8 })), room = s => s.to - s.from;
      const at = free.find(s => room(s) >= wide) || free.reduce((m, s) => room(s) > room(m) ? s : m);
      return { indent: at.from - left, trim: right - at.to, rows: Math.ceil(wide / room(at)) };
    };
    const frames = groups.map((g, k) => { const y = shift(top(k)) - heads[k]; return { label: g.label, x: left, y, w: right - left, h: shift(bottom(k)) + PAD - y, ...titleAt(g.label, y) }; });
    return { box, arrows, frames, left, right };
  };
  const once = place(groups.map(() => TITLE));
  return once.frames.some(f => f.rows > 1) ? place(once.frames.map(f => TITLE + LINE * (f.rows - 1))) : once;
};

// ---------- 書き出し ----------
const WHO = { AI: '読む・書く', プログラム: '数える・選ぶ', 人: '決める・確かめる' };
const legend = (title, nodes, note) => {  // このページに出てくるものだけを書く
  const chip = r => `<span style="display:inline-block;width:9px;height:9px;background:${COLOR[r][0]};border:1px solid ${COLOR[r][1]}"></span>${r}`;
  const roles = Object.keys(COLOR).filter(r => r !== '作業' && nodes.some(n => n.role === r && !plan(n)));
  const who = Object.keys(WHO).filter(w => nodes.some(n => n.who && n.who.includes(w))).map(w => `${w}＝${WHO[w]}`);
  const items = ['丸：作業', `四角：作業に使うもの・作業でできるもの（${roles.map(chip).join('　')}）`, ...(nodes.some(n => (n.body || []).length) ? ['s.t.：その中身'] : []),
    `【　】：その作業をするもの${who.length ? `（${who.join('、')}）` : ''}`,
    ...(nodes.some(n => n.neck) ? ['太枠：前半と後半のつなぎ目'] : []), ...(nodes.some(n => n.back && n.back.length) ? ['点線の矢印：やり直し'] : []), ...(nodes.some(plan) ? ['灰色の破線：これから作るもの'] : [])];
  return `<div style="font-size:16px"><b>${title}</b></div>凡例　${items.map((x, i) => `<span style="display:inline-block">${x}${i < items.length - 1 ? '　／　' : ''}</span>`).join('')}${note ? `<div>${br(note)}</div>` : ''}`;
};
const num = v => String(Math.round(v * 10) / 10);
const cell = (id, style, value, b) => `<mxCell id="${id}" value="${esc(value)}" style="${style}" vertex="1" parent="1"><mxGeometry x="${num(b.x)}" y="${num(b.y)}" width="${num(b.w)}" height="${num(b.h)}" as="geometry"/></mxCell>`;
const pageXml = ({ title, groups }, { box, arrows, frames, left, right }, html, head) => {
  const nodes = groups.flatMap(g => g.items), dim = new Set(nodes.filter(plan).map(n => n.id));
  const style = n => {
    const [fill, line] = COLOR[n.todo ? '未実装' : n.role];
    return `${n.role === '作業' ? 'ellipse' : 'rounded=0'};whiteSpace=wrap;html=1;fillColor=${fill};strokeColor=${line};fontColor=${ink(n)};fontSize=12;spacing=0;${n.neck ? 'strokeWidth=4;' : ''}${dim.has(n.id) ? 'dashed=1;' : ''}`;
  };
  const down = b => ({ ...b, y: b.y + head.h + 14 });
  const end = (k, id, p) => { const b = box.get(id), part = v => Math.round(v * 1e5) / 1e5; return `${k}X=${part((p.x - b.x) / b.w)};${k}Y=${part((p.y - b.y) / b.h)};${k}Dx=0;${k}Dy=0;`; };
  const cells = [
    ...frames.map((f, i) => cell('frame' + (i + 1), `rounded=1;absoluteArcSize=1;arcSize=20;dashed=1;fillColor=none;strokeColor=#666666;html=1;whiteSpace=wrap;fontSize=15;fontStyle=1;fontColor=#333333;verticalAlign=top;align=left;spacingLeft=${num(f.indent)};spacingRight=${num(f.trim)};spacingTop=4;`, f.rows > 1 ? `<div lang="ja" style="word-break:auto-phrase">${f.label}</div>` : f.label, down(f))),
    cell('legend', 'text;html=1;whiteSpace=wrap;align=left;verticalAlign=top;fontSize=12;fontColor=#333333;spacing=0;', head.html, { x: left, y: 0, w: head.w, h: head.h }),
    ...nodes.map(n => cell(n.id, style(n), html.get(n.id), down(box.get(n.id)))),
    ...arrows.map((a, i) => `<mxCell id="arrow${i + 1}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;endArrow=classic;strokeColor=${dim.has(a.a) || dim.has(a.b) ? '#999999' : '#333333'};${a.back ? 'dashed=1;' : ''}${end('exit', a.a, a.ps[0])}${end('entry', a.b, a.ps[a.ps.length - 1])}" edge="1" parent="1" source="${a.a}" target="${a.b}"><mxGeometry relative="1" as="geometry">${a.ps.length > 2 ? `<Array as="points">${a.ps.slice(1, -1).map(down).map(p => `<mxPoint x="${num(p.x)}" y="${num(p.y)}"/>`).join('')}</Array>` : ''}</mxGeometry></mxCell>`),
  ];
  return `<diagram id="${esc(title)}" name="${esc(title)}"><mxGraphModel grid="1" gridSize="10" page="0" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells.join('')}</root></mxGraphModel></diagram>`;
};

// file: 書き出すdrawio。画像は同じ名前に _1 _2 … を付けたPNG
// opt.name: 何の図か（各ページの題の前に付く）、opt.note: 図に含めていないもの、opt.all: 全体を1枚にしたページも足すときの題
// 書き出した中身の照合値を、先頭に付ける。ほかのアプリで保存しても、ファイルを直接書き換えても、値が合わなくなる
const seal = body => `<mxfile host="pfd_draw" etag="${crypto.createHash('sha1').update(body).digest('hex').slice(0, 16)}">${body}</mxfile>`;
const untouched = text => text === seal(text.replace(/^<mxfile[^>]*>|<\/mxfile>$/g, ''));
const draw = (file, pages, opt = {}) => withBrowser(async browser => {
  const by = validate(pages);
  if (!String(file).endsWith('.drawio')) throw new Error('drawの1つ目に、書き出すファイルの名前（….drawio）を書く');
  if (fs.existsSync(file) && !untouched(fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'))) throw new Error(`${file} は、道具で描いたあとに直されている（または、道具で描いたものではない）ので、上書きしない。別の名前で書き出すか、by_hand.mdのやり方で直接直す`);
  const full = p => ({ ...p, groups: p.groups.map(g => ({ ...g, items: g.items.map(n => n.again ? by.get(n.again) : n) })) });
  const merged = opt.all ? [{ title: opt.all, groups: pages.flatMap(p => p.groups).map(g => ({ ...g, items: g.items.filter(n => !n.again) })).filter(g => g.items.length) }] : [];
  const nodes = [...by.values()], tab = await blankPage(browser);
  const cap = n => n.w || (n.role === '作業' ? 200 : n.body.some(x => typeof x === 'object') ? 1200 : 380);
  const sized = await measureFixed(tab, nodes.map(n => ({ html: n.role === '作業' ? taskHtml(n) : objHtml(n), cap: cap(n) })));
  const html = new Map(nodes.map((n, i) => [n.id, sized[i].html])), size = new Map(nodes.map((n, i) => [n.id, sizeOf(n, sized[i])]));
  const elk = new (part('elkjs', 'lib/elk.bundled.js'))();
  const xml = await Promise.all([...pages.map(full), ...merged].map(async p => {
    const at = await layout(elk, p.groups, size), w = Math.max(680, at.right - at.left), top = `<div style="width:${Math.floor(w) - 4}px">${legend((opt.name ? opt.name + '　' : '') + p.title, p.groups.flatMap(g => g.items), opt.note)}</div>`;
    const [{ h }] = await measure(tab, [{ html: top }]);
    return pageXml(p, at, html, { html: top, w, h: Math.ceil(h) + 8 });
  }));
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  fs.writeFileSync(file, seal(xml.join('').replace(/\r\n/g, '\n')));
  await tab.close();
  const r = await check(browser, fs.readFileSync(file, 'utf8'), file.replace(/\.drawio$/, ''));
  console.log(r.text);
  process.exitCode = r.ok ? 0 : 1;
}).catch(e => { console.error(String(e.message || e)); process.exitCode = 1; });

module.exports = { obj, task, again, group, page, table, draw };
