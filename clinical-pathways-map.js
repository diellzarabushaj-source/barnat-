/* Mind-map geometry. Sizes and links in, positions out. No DOM, so the shape is testable in Node. */
(function (root, build) {
  const map = build();
  if (typeof module === 'object') module.exports = map;
  else root.DRxPathwayMap = map;
})(globalThis, () => {
  'use strict';
  const GAP = {hub:58, col:44, row:16, stack:18, branch:36, pad:22};
  const LANE = 12;

  // One branch = one subject around the disease. Links inside it are drawn, links between branches are referenced.
  function structure(branch, edges) {
    const inside = new Set(branch.nodes);
    const inner = edges.filter(e => inside.has(e.from) && inside.has(e.to));
    const into = id => inner.filter(e => e.to === id);
    // An outcome shared by three or more steps never breaks the chain of those steps.
    const shared = new Set(branch.nodes.filter(id => into(id).length > 2));
    const out = id => inner.filter(e => e.from === id);
    const next = id => out(id).filter(e => !shared.has(e.to));
    // A lone step continues below its parent instead of opening another column.
    const follows = id => {
      const p = into(id);
      return p.length === 1 && !shared.has(id) && next(p[0].from).length === 1;
    };
    const blocks = [], of = new Map();
    for (const id of branch.nodes) {
      if (follows(id)) continue;
      const block = {ids:[id]};
      for (let at = id, step; (step = next(at)[0]) && follows(step.to); at = step.to) block.ids.push(step.to);
      block.ids.forEach(x => of.set(x, block));
      blocks.push(block);
    }
    const parents = b => into(b.ids[0]).map(e => of.get(e.from));
    const depth = b => b.depth ??= Math.max(-1, ...parents(b).map(depth)) + 1;
    blocks.forEach(depth);
    // Reading order: a join waits until every step that leads to it has been shown.
    const order = [], parent = {}, level = {};
    const visit = (id, from) => {
      order.push(id);
      parent[id] = from ?? null;
      level[id] = from == null ? 0 : level[from] + (follows(id) ? 0 : 1);
      for (const e of out(id)) if (!order.includes(e.to) && into(e.to).every(p => order.includes(p.from))) visit(e.to, id);
    };
    for (const id of branch.nodes) if (!into(id).length) visit(id);
    // The first step carries the name of its branch. Only a branch with several first steps needs a title of its own.
    const roots = branch.nodes.filter(id => !into(id).length);
    return {branch, inner, blocks, of, order, parent, level, roots, pill:roots.length > 1, stacked:new Set(branch.nodes.filter(follows))};
  }

  // A closed branch is only its own card. An open one keeps that card and shows its steps beside it.
  const folded = part => ({...part, pill:true, blocks:[], inner:[]});
  const unfolded = part => ({...part, pill:true});

  // Closest positions to the wanted ones that keep the order and the free space between neighbours.
  function settle(items, want, space) {
    const shift = [0];
    for (let i = 1; i < items.length; i++) shift[i] = shift[i-1] + items[i-1].h + space(items[i-1], items[i]);
    const pools = [];
    items.forEach((_, i) => {
      let pool = {sum:want[i] - shift[i], n:1};
      while (pools.length && pools.at(-1).sum / pools.at(-1).n > pool.sum / pool.n) {
        const last = pools.pop();
        pool = {sum:last.sum + pool.sum, n:last.n + pool.n};
      }
      pools.push(pool);
    });
    let i = 0;
    for (const pool of pools) for (let k = 0; k < pool.n; k++, i++) items[i].top = pool.sum / pool.n + shift[i];
  }

  // One branch on its own: columns of cards, every card as close as possible to what it is linked with.
  function limb(part, size) {
    const cols = [], links = [];
    const put = (c, item) => { (cols[c] ??= []).push(item); return item; };
    const join = (a, aAt, b, bAt, edge) => links.push({a, aAt, b, bAt, edge});
    const pill = part.pill && put(0, {pill:part.branch.id, ...size(part.branch.id, true)});
    const shift = pill ? 1 : 0;
    const made = new Map();
    const make = block => {
      const item = {ids:block.ids, at:{}, w:0, h:0, offset:{}, first:!block.depth};
      for (const id of block.ids) {
        const s = size(id);
        if (item.h) item.h += GAP.stack;
        item.offset[id] = item.h;
        item.at[id] = item.h + s.h / 2;
        item.h += s.h;
        item.w = Math.max(item.w, s.w);
      }
      made.set(block, item);
      return put(block.depth + shift, item);
    };
    // Depth-first, so that every child stays beside its parent and lines do not cross.
    const visit = block => {
      const item = make(block);
      for (const id of block.ids) for (const edge of part.inner.filter(e => e.from === id)) {
        const to = part.of.get(edge.to);
        if (to === block) continue;
        let from = item, at = item.at[id];
        for (let c = block.depth + 1; c < to.depth; c++) {
          const lane = put(c + shift, {lane:true, w:0, h:LANE});
          join(from, at, lane, LANE / 2);
          from = lane;
          at = LANE / 2;
        }
        if (!made.has(to)) visit(to);
        join(from, at, made.get(to), made.get(to).at[to.ids[0]], edge);
      }
    };
    for (const block of part.blocks) if (!block.depth && !made.has(block)) {
      visit(block);
      const item = made.get(block);
      if (pill) join(pill, pill.h / 2, item, item.at[block.ids[0]]);
    }
    const near = new Map(cols.flat().map(item => [item, []]));
    for (const l of links) {
      near.get(l.a).push([l.b, l.bAt - l.aAt]);
      near.get(l.b).push([l.a, l.aAt - l.bAt]);
    }
    const space = (a, b) => a.lane || b.lane ? GAP.row * .6 : GAP.row;
    for (const col of cols) settle(col, col.map((_, i) => i * 10), space);
    for (let sweep = 0; sweep < 60; sweep++) {
      for (const col of sweep % 2 ? [...cols].reverse() : cols) settle(col, col.map(item => {
        const all = near.get(item);
        return all.length ? all.reduce((sum, [other, delta]) => sum + other.top + delta, 0) / all.length : item.top;
      }), space);
    }
    return {cols, links};
  }

  // The branches of one side, one below the other, as close as their outlines allow.
  function side(parts, size) {
    const cols = [], links = [], floor = [];
    for (const part of parts) {
      const branch = limb(part, size);
      let drop = -Infinity;
      branch.cols.forEach((col, c) => {
        // A deeper neighbour also counts, so that no card slips between the columns of another branch.
        const edge = Math.max(...[c - 1, c, c + 1].map(i => floor[i] ?? -Infinity));
        if (edge > -Infinity) drop = Math.max(drop, edge + GAP.branch - col[0].top);
      });
      if (drop === -Infinity) drop = 0;
      branch.cols.forEach((col, c) => {
        for (const item of col) item.top += drop;
        floor[c] = Math.max(floor[c] ?? -Infinity, col.at(-1).top + col.at(-1).h);
        (cols[c] ??= []).push(...col);
      });
      links.push(...branch.links);
    }
    const all = cols.flat();
    const top = Math.min(...all.map(i => i.top)), bottom = Math.max(...all.map(i => i.top + i.h));
    for (const i of all) i.top -= (top + bottom) / 2;
    return {cols, links, h:bottom - top};
  }

  const n = v => Math.round(v * 10) / 10;
  function curve(x1, y1, x2, y2) {
    const mid = (x1 + x2) / 2;
    return 'C'+n(mid)+' '+n(y1)+' '+n(mid)+' '+n(y2)+' '+n(x2)+' '+n(y2);
  }

  function place(right, left, hub, size) {
    const boxes = {}, pills = {}, wires = [];
    const half = {}, high = {1:0, [-1]:0};
    let tall = hub.h;
    for (const [dir, parts] of [[1, right], [-1, left]]) {
      if (!parts.length) { half[dir] = hub.w / 2; continue; }
      const plan = side(parts, size);
      tall = Math.max(tall, plan.h);
      high[dir] = plan.h;
      let x = hub.w / 2 + GAP.hub;
      plan.cols.forEach((col, c) => {
        const wide = Math.max(...col.map(i => i.w));
        for (const item of col) {
          item.x = x;
          item.end = x + wide;
          if (item.lane) item.w = wide;
          const box = (w, top, h) => ({x:dir > 0 ? x : -x - w, y:top, w, h, dir});
          if (item.pill) pills[item.pill] = box(item.w, item.top, item.h);
          for (const id of item.ids || []) {
            const s = size(id);
            boxes[id] = box(s.w, item.top + item.offset[id], s.h);
          }
        }
        x += wide + GAP.col;
      });
      half[dir] = x - GAP.col;
      const line = (from, x1, y1, end, x2, y2) =>
        from + (end > x1 ? 'H'+n(dir * end) : '') + curve(dir * Math.max(x1, end), y1, dir * x2, y2);
      for (const col of plan.cols) for (const item of col) {
        const head = item.pill ? item.h / 2 : item.first && !plan.links.some(l => l.b === item) ? item.at[item.ids[0]] : null;
        if (head != null) wires.push({trunk:true, to:item.ids?.[0], pill:item.pill, d:'M'+n(dir * (hub.w / 2 - 8))+' 0'+curve(dir * (hub.w / 2 - 8), 0, dir * item.x, item.top + head)});
        (item.ids || []).slice(1).forEach((id, i) => {
          const a = boxes[item.ids[i]], b = boxes[id], x = Math.max(a.x, b.x) + Math.min(a.w, b.w) / 2;
          wires.push({from:item.ids[i], to:id, d:'M'+n(x)+' '+n(a.y + a.h)+'V'+n(b.y + 6)});
        });
      }
      const through = l => l.a.lane ? plan.links.find(p => p.b === l.a) : null;
      for (const l of plan.links) {
        if (l.b.lane) continue;
        const chain = [l];
        for (let p; (p = through(chain[0])); ) chain.unshift(p);
        const start = chain[0].a;
        const from = start.pill ? null : start.ids.find(id => start.at[id] === chain[0].aAt);
        const w = from ? boxes[from].w : start.w;
        let d = 'M'+n(dir * (start.x + w))+' '+n(start.top + chain[0].aAt), at = start.x + w;
        for (const p of chain) {
          d = line(d, at, p.a.top + p.aAt, p.a.end, p.b.x, p.b.top + p.bAt);
          at = p.b.x;
        }
        wires.push({pill:start.pill, from, to:l.b.ids[0], d});
      }
    }
    const dx = half[-1] + GAP.pad, dy = tall / 2 + GAP.pad;
    return {boxes, pills, wires, dx, dy, w:half[1] + dx + GAP.pad, h:tall + GAP.pad * 2, lean:Math.abs(high[1] - high[-1]) / tall,
      hub:{x:-hub.w / 2, y:-hub.h / 2, w:hub.w, h:hub.h}};
  }

  // Clockwise from the top right, split where the whole map is largest inside the given view.
  // A known split is kept, so that opening a card never sends a branch to the other side.
  function arrange(parts, hub, size, view, split) {
    let best;
    for (let k = split || 1; k <= (split || parts.length); k++) {
      const map = place(parts.slice(0, k), parts.slice(k).reverse(), hub, size);
      map.fit = Math.min(view.w / map.w, view.h / map.h);
      map.right = k;
      // Large on screen first, then two sides of similar height.
      map.score = map.fit * (1 - map.lean * .3);
      if (!best || map.score > best.score) best = map;
    }
    return best;
  }

  // A link between two branches leaves from the side that faces the other card.
  function bridge(a, b) {
    const c = r => [r.x + r.w / 2, r.y + r.h / 2], [ax, ay] = c(a), [bx, by] = c(b);
    const overlap = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
    if (overlap > -40 || Math.abs(by - ay) > Math.abs(bx - ax) * .8) {
      const down = by > ay ? 1 : -1, y1 = down > 0 ? a.y + a.h : a.y, y2 = down > 0 ? b.y : b.y + b.h;
      const pull = Math.max(46, Math.abs(y2 - y1) * .5) * down;
      return 'M'+n(ax)+' '+n(y1)+'C'+n(ax)+' '+n(y1 + pull)+' '+n(bx)+' '+n(y2 - pull)+' '+n(bx)+' '+n(y2);
    }
    const right = bx > ax ? 1 : -1, x1 = right > 0 ? a.x + a.w : a.x, x2 = right > 0 ? b.x : b.x + b.w;
    const pull = Math.max(46, Math.abs(x2 - x1) * .5) * right;
    return 'M'+n(x1)+' '+n(ay)+'C'+n(x1 + pull)+' '+n(ay)+' '+n(x2 - pull)+' '+n(by)+' '+n(x2)+' '+n(by);
  }

  return {structure, folded, unfolded, arrange, bridge, GAP};
});
