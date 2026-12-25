// drawioを本物の描画部品で画像にし、見た目とPFDの規則を測る
// 使い方: npx -y --prefer-offline -p @mermaid-js/mermaid-cli node drawio_check.cjs <図.drawio> [画像の名前の先頭]
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');

const RUN = 'npx -y --prefer-offline -p @mermaid-js/mermaid-cli node …';

// 「npx -p」がPATHに足した場所から部品を探す（新しく何も入れない）
const part = (name, file = '') => {
  const hit = (process.env.PATH || '').split(path.delimiter)
    .filter(p => /node_modules[\\/]\.bin$/.test(p)).map(p => path.join(p, '..', name)).find(p => fs.existsSync(p));
  if (!hit) throw new Error(`${name}が見つからない。「${RUN}」の形で動かす`);
  return require(path.join(hit, file));
};

const viewerPath = () => {
  const ext = path.join(os.homedir(), '.vscode', 'extensions');
  const dirs = fs.existsSync(ext) ? fs.readdirSync(ext).filter(d => d.startsWith('hediet.vscode-drawio-')) : [];
  const last = dirs.sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).pop();
  const file = process.env.DRAWIO_VIEWER || (last && path.join(ext, last, 'drawio/src/main/webapp/js/viewer-static.min.js'));
  if (!file || !fs.existsSync(file)) throw new Error('drawioの描画部品が無い。VS Codeの拡張hediet.vscode-drawioを入れるか、DRAWIO_VIEWERにviewer-static.min.jsの場所を渡す');
  return file;
};

const openBrowser = () => part('puppeteer').launch({ headless: true, args: ['--allow-file-access-from-files', '--disable-lcd-text'] });

// 外部通信を止めた空のページ
const blankPage = async browser => {
  const page = await browser.newPage();
  await page.setViewport({ width: 1600, height: 1200, deviceScaleFactor: 1.5 });
  await page.setRequestInterception(true);
  page.on('request', r => /^(file|data|blob|about):/.test(r.url()) ? r.continue() : r.abort());
  await page.setContent('<!doctype html><meta charset="utf-8"><body style="margin:0;background:#fff"><div id="g" style="position:absolute;left:0;top:0;width:400px;height:300px"></div></body>');
  return page;
};

// 1つずつ順に行う。同時に画像にすると、ブラウザが止まることがある
const inOrder = (xs, f) => xs.reduce(async (done, x, i) => [...await done, await f(x, i)], Promise.resolve([]));

// 縦に長い画像は、開くと縮んで字が読めない。読む用に分けて、一時フォルダに置く
const slices = (png, { h }) => {
  const n = h > 1800 ? Math.ceil(h / 1500) : 0, step = h / n, key = crypto.createHash('md5').update(path.resolve(png)).digest('hex').slice(0, 6);
  return Array.from({ length: n }, (_, k) => { const y = Math.max(0, k * step - 40); return { file: path.join(os.tmpdir(), 'pfd_look', key, `${path.basename(png, '.png')}_part${k + 1}.png`), y, h: Math.min(h - y, step + 80) }; });
};

// 1ページを描き、箱・文字・矢印の実際の位置を取り出して画像にする
const readPage = async (browser, xml, index, png) => {
  const page = await blankPage(browser);
  await page.evaluate((x, pg) => {
    document.getElementById('g').setAttribute('data-mxgraph', JSON.stringify({ xml: x, page: pg, nav: false, resize: false, toolbar: null, highlight: 'none', lightbox: false, tooltips: false, 'dark-mode': 'light' }));
    window.onDrawioViewerLoad = () => window.GraphViewer.createViewerForElement(document.getElementById('g'), v => { window.__v = v; });
  }, xml, index);
  await page.addScriptTag({ path: viewerPath() });
  await page.waitForFunction(() => window.__v && window.__v.graph, { timeout: 30000 });
  await new Promise(r => setTimeout(r, 500));
  const data = await page.evaluate(() => {
    const g = window.__v.graph;
    g.view.scaleAndTranslate(1, 0, 0);
    const textBox = n => {
      const rects = [], lines = [];
      let orphan = '';
      const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        const s = w.currentNode.data.trim();
        if (!s) continue;
        const r = document.createRange();
        r.selectNodeContents(w.currentNode);
        const q = [...r.getClientRects()];
        if (q.length > 1 && q[q.length - 1].width < 26 && !/^https?:/.test(s)) orphan = s.slice(-12);
        rects.push(...q);
        lines.push(s);
      }
      n.querySelectorAll('table,img,svg').forEach(t => rects.push(t.getBoundingClientRect()));
      return rects.length ? { rects: rects.map(q => [q.left, q.top, q.right, q.bottom]), orphan, lines } : null;
    };
    const cells = Object.values(g.model.cells).map(c => [c, g.view.getState(c)]).filter(([, s]) => s);
    return {
      boxes: cells.filter(([c]) => c.vertex).map(([c, s]) => ({ id: c.id, style: c.style || '', x: s.x, y: s.y, w: s.width, h: s.height, text: s.text && s.text.node ? textBox(s.text.node) : null })),
      arrows: cells.filter(([c]) => c.edge).map(([c, s]) => ({ id: c.id, style: c.style || '', label: c.value || '', from: c.source && c.source.id, to: c.target && c.target.id, points: s.absolutePoints.filter(Boolean).map(q => [q.x, q.y]) })),
    };
  });
  const size = await page.evaluate(() => {
    const g = window.__v.graph, el = document.getElementById('g'), b = g.getGraphBounds();
    g.view.scaleAndTranslate(1, 20 - Math.floor(b.x), 20 - Math.floor(b.y));
    const w = Math.ceil(b.width) + 40, h = Math.ceil(b.height) + 40;
    Object.assign(el.style, { width: w + 'px', height: h + 'px', overflow: 'visible' });
    g.sizeDidChange();
    Object.assign(el.querySelector('svg').style, { minWidth: w + 'px', minHeight: h + 'px', overflow: 'visible' });
    return { w, h };
  });
  await page.setViewport({ width: size.w, height: Math.min(size.h, 8000), deviceScaleFactor: 1.5 });
  await new Promise(r => setTimeout(r, 200));
  const parts = slices(png, size);
  await inOrder([{ file: png, y: 0, h: size.h }, ...parts], ({ file, y, h }) => { fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true }); return page.screenshot({ path: file, clip: { x: 0, y, width: size.w, height: h } }); });
  await page.close();
  return { ...data, size, png, parts: parts.map(p => p.file) };
};

const isFrame = b => /fillColor=none/.test(b.style) && /dashed=1/.test(b.style);
const isNote = b => /^text;/.test(b.style);
const isTask = b => /^ellipse/.test(b.style);
const name = b => (b && b.text ? b.text.lines.slice(0, 2).join(' ').slice(0, 24) : b ? b.id : '？');
const segments = a => a.points.slice(1).map((q, i) => [a.points[i], q]);
const pairs = xs => xs.flatMap((a, i) => xs.slice(i + 1).map(b => [a, b]));

// はみ出した長さ（px）。楕円は、各行の四隅が曲線の内側にあるかで見る
const over = b => {
  const worst = isTask(b)
    ? Math.max(...b.text.rects.flatMap(([l, t, r, u]) => [[l, t], [r, t], [l, u], [r, u]].map(([x, y]) => (Math.hypot((x - b.x - b.w / 2) / (b.w / 2), (y - b.y - b.h / 2) / (b.h / 2)) - 1.03) * b.h / 2)))
    : Math.max(...b.text.rects.flatMap(([l, t, r, u]) => [b.x - l, r - b.x - b.w, b.y - t, u - b.y - b.h]));
  return worst > 0.5 ? Math.ceil(worst) : 0;
};
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const inside = (a, f) => a.x >= f.x && a.y >= f.y && a.x + a.w <= f.x + f.w && a.y + a.h <= f.y + f.h;
const passes = ([a, b], v, m = 3) => Math.max(a[0], b[0]) > v.x + m && Math.min(a[0], b[0]) < v.x + v.w - m && Math.max(a[1], b[1]) > v.y + m && Math.min(a[1], b[1]) < v.y + v.h - m;
const crossing = ([p, q], [r, s]) => {
  const hv = (h, v) => Math.abs(h[0][1] - h[1][1]) < 0.5 && Math.abs(v[0][0] - v[1][0]) < 0.5
    && v[0][0] > Math.min(h[0][0], h[1][0]) + 1 && v[0][0] < Math.max(h[0][0], h[1][0]) - 1 && h[0][1] > Math.min(v[0][1], v[1][1]) + 1 && h[0][1] < Math.max(v[0][1], v[1][1]) - 1;
  return hv([p, q], [r, s]) || hv([r, s], [p, q]);
};
const SPACE = /[ぁ-んァ-ヶー一-龥々] [A-Za-z0-9]|[A-Za-z0-9] [ぁ-んァ-ヶー一-龥々]/;

// 直す＝図として壊れている、見直す＝中身が足りないかもしれない
const judge = ({ boxes, arrows, size }) => {
  const real = boxes.filter(b => !isFrame(b) && !isNote(b)), frames = boxes.filter(isFrame);
  const by = new Map(boxes.map(b => [b.id, b])), tasks = real.filter(isTask), objs = real.filter(b => !isTask(b));
  const list = (label, xs) => xs.length ? [`${label}: ${xs.join('／')}`] : [];
  const ends = a => `${name(by.get(a.from))}→${name(by.get(a.to))}`;
  const whole = arrows.filter(a => by.has(a.from) && by.has(a.to));
  return {
    fix: [
      ...list('文字が箱からはみ出す', boxes.filter(b => b.text && over(b)).map(b => `${name(b)}（${over(b)}px）`)),
      ...list('箱が重なる', pairs(real).filter(([a, b]) => overlap(a, b)).map(([a, b]) => `${name(a)}と${name(b)}`)),
      ...list('枠から出ている箱', real.filter(b => frames.some(f => overlap(b, f) && !inside(b, f))).map(name)),
      ...list('矢印が箱を通る', whole.flatMap(a => real.filter(b => b.id !== a.from && b.id !== a.to && segments(a).some(s => passes(s, b))).map(b => `${ends(a)}が${name(b)}`))),
      ...list('矢印が枠の題に重なる', frames.filter(f => f.text && arrows.some(a => segments(a).some(s => f.text.rects.some(([l, t, r, u]) => passes(s, { x: l, y: t, w: r - l, h: u - t }, 0))))).map(name)),
      ...list('端がつながっていない矢印', arrows.filter(a => !by.has(a.from) || !by.has(a.to)).map(ends)),
      ...list('作業どうし・ものどうしの直結', whole.filter(a => isTask(by.get(a.from)) === isTask(by.get(a.to))).map(ends)),
      ...list('矢印に文字', arrows.filter(a => a.label).map(ends)),
      ...list('入力の無い作業', tasks.filter(t => !arrows.some(a => a.to === t.id)).map(name)),
      ...list('出力の無い作業', tasks.filter(t => !arrows.some(a => a.from === t.id)).map(name)),
      ...list('どこにもつながらない箱', real.filter(b => !arrows.some(a => a.from === b.id || a.to === b.id)).map(name)),
    ],
    look: [
      ...list('名前だけの箱（中身を書けないか）', objs.filter(b => b.text && b.text.lines.length <= 2).map(name)),
      ...list('「決める」で済ませた作業（開けないか）', tasks.filter(t => t.text && /^(定義|決定|設計|検討)する|^決める/.test(t.text.lines[0])).map(name)),
      ...list('矢印の交差', pairs(whole).filter(([a, b]) => a.from !== b.from && a.to !== b.to && segments(a).some(s => segments(b).some(u => crossing(s, u)))).map(([a, b]) => `${ends(a)}と${ends(b)}`)),
      ...list('日本語と英数字の間の半角スペース（画面の文などの写しでなければ消す）', boxes.filter(b => b.text).flatMap(b => b.text.lines.filter(l => SPACE.test(l)))),
      ...list('行の終わりに1〜2文字だけ残る', boxes.filter(b => b.text && b.text.orphan).map(b => `${name(b)}…${b.text.orphan}`)),
      ...(size.w > 1600 || size.h > 3000 ? [`大きすぎて1枚で読めない: 幅${size.w}・高さ${size.h}（目安は幅1600・高さ3000まで）`] : []),
    ],
    count: `作業${tasks.length}・もの${objs.length}・矢印${arrows.length}`,
    objs: objs.map(b => b.id),
  };
};

const check = async (browser, xml, prefix) => {
  const names = [...xml.matchAll(/<diagram[^>]*?name="([^"]*)"/g)].map(m => m[1]);
  const pages = await inOrder(names, (_, i) => readPage(browser, xml, i, `${prefix}_${i + 1}.png`));
  const results = pages.map(judge);
  const split = names.map((n, i) => i).filter(i => !/^全体/.test(names[i]));  // 全体のページは、両方に出る箱の数えに入れない
  const shared = split.length > 1 ? results[split[0]].objs.filter(id => split.slice(1).some(i => results[i].objs.includes(id))) : [];
  const lines = pages.flatMap((p, i) => [
    `== ${names[i]}（${results[i].count}） ${p.png} ${p.size.w}x${p.size.h}`,
    ...(p.parts.length ? [`読む用に分けた画像: ${p.parts.join('、')}`] : []),
    ...(results[i].fix.length ? results[i].fix.map(s => '直す　 ' + s) : ['直す　 なし']),
    ...results[i].look.map(s => '見直す ' + s),
  ]);
  if (shared.length > 2) lines.push(`見直す 前半と後半の両方に出る箱が${shared.length}つ（つなぎ目と、例の元の文章だけにする）: ${shared.join('、')}`);
  return { ok: results.every(r => !r.fix.length), text: lines.join('\n') };
};

// ブラウザを1つ開いて使い、必ず閉じる。止まっても待ち続けないよう、60秒で打ち切る
const withBrowser = async work => {
  const timer = setTimeout(() => { console.error('60秒で終わらなかった。もう一度動かす'); process.exit(1); }, 60000);
  const browser = await openBrowser();
  return work(browser).finally(() => browser.close()).finally(() => clearTimeout(timer));
};

module.exports = { part, withBrowser, blankPage, check };

if (require.main === module) (async () => {
  const [src, prefix = src.replace(/\.drawio$/, '')] = process.argv.slice(2);
  const r = await withBrowser(b => check(b, fs.readFileSync(src, 'utf8'), prefix));
  console.log(r.text);
  process.exitCode = r.ok ? 0 : 1;
})().catch(e => { console.error(String(e.message || e)); process.exitCode = 1; });
