/* Elasticity, TR, MR — explains one finite move along demand (from M.explainChange).
   strips() and labels() draw the revenue gained and given up on the demand graph; explain() fills the
   section under a checked prediction: picture, two effects, percentages, and ever smaller moves.
   No activity state. */
(function (root) {
  'use strict';
  var M = root.ElasticityModel;
  var NS = 'http://www.w3.org/2000/svg';
  var WIDTH = 416, L = 58, W = 300, T = 10, H = 150;

  function $(id) { return document.getElementById(id); }
  function el(name, attrs, text) {
    var n = document.createElementNS(NS, name);
    for (var a in attrs) n.setAttribute(a, attrs[a]);
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- The two strips ---------- */

  // The parts of the P × Q rectangle that differ between the ends of the move, in SVG units.
  // map = { x: quantity → x, y: price → y }.
  function geometry(map, change) {
    var a = change.from, b = change.to;
    var x0 = map.x(0), x1 = map.x(Math.min(a.q, b.q)), x2 = map.x(Math.max(a.q, b.q));
    var base = map.y(0), low = map.y(Math.min(a.p, b.p)), high = map.y(Math.max(a.p, b.p));
    return {
      x0: x0, x1: x1, x2: x2, base: base, low: low, high: high,
      price: { x: x0, y: high, width: x1 - x0, height: low - high, value: change.priceEffect },
      quantity: { x: x1, y: low, width: x2 - x1, height: base - low, value: change.quantityEffect }
    };
  }

  // Solid for revenue gained, hatched for revenue given up. id keeps the hatch pattern unique to each graph.
  function strips(group, map, change, id) {
    var g = geometry(map, change);
    var hatch = el('pattern', { id: id + '-hatch', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
    hatch.appendChild(el('rect', { width: 6, height: 6, fill: '#fff' }));
    hatch.appendChild(el('line', { x1: 3, y1: 0, x2: 3, y2: 6, 'class': 'hatch-line' }));
    group.appendChild(hatch);
    [g.price, g.quantity].forEach(function (s) {
      if (!(s.width > 0 && s.height > 0)) return;
      var attrs = { x: s.x, y: s.y, width: s.width, height: s.height, 'class': 'strip strip--' + (s.value > 0 ? 'gain' : 'loss') };
      if (s.value <= 0) attrs.fill = 'url(#' + id + '-hatch)';
      group.appendChild(el('rect', attrs));
    });
  }

  // Signed amounts. Each goes inside its strip when it fits, otherwise to the first spot nearby that is clear of
  // the demand curve and its handles. A strip too small for any of them is left to the table.
  // size = font size in SVG units; right = the last x a label may reach.
  function labels(group, map, change, curve, size, right) {
    var g = geometry(map, change), keptWidth = g.x1 - g.x0, keptHeight = g.base - g.low;
    // Is demand, with its handles, above a label that ends at x on baseline y? It slopes down, so the right end decides.
    function clear(x, y) {
      return x <= right && map.y(M.priceAt(curve, (x - g.x0) / (map.x(1) - g.x0))) <= y - size * 0.75 - 7;
    }
    // The revenue kept either way is always below demand. Does it have room for this label, or for both?
    function room(width) { return keptWidth >= width + 8 && keptHeight >= size + 8; }
    function roomForBoth(width) { return room(width) && (keptHeight >= 2 * size + 12 || keptWidth >= 2 * width + 24); }
    function put(strip, spots) {
      if (Math.abs(strip.value) < 0.005) return;
      var text = M.signedMoney(strip.value), width = text.length * size * 0.6, middle = strip.y + strip.height / 2 + size * 0.36;
      var fits = strip.width >= width + 6 && strip.height >= size + 5;
      var spot = fits ? [true, strip.x + strip.width / 2, middle, 'middle'] : spots(width, middle).filter(function (s) { return s[0]; })[0];
      if (spot) group.appendChild(el('text', { x: spot[1], y: spot[2], 'text-anchor': spot[3] || 'start', 'class': 'strip-label' }, text));
    }
    put(g.price, function (width, middle) {
      return [
        [room(width), g.x0 + 6, g.low + size + 3],                     // just under the strip
        [clear(g.x0 + 6 + width, g.high - 5), g.x0 + 6, g.high - 5],   // just above it
        [clear(g.x1 + 6 + width, middle), g.x1 + 6, middle]            // to its right
      ];
    });
    put(g.quantity, function (width) {
      return [
        [clear(g.x2 + 6 + width, g.base - 5), g.x2 + 6, g.base - 5],   // to its right
        [roomForBoth(width), g.x1 - 6, g.base - 5, 'end'],             // to its left
        [clear(g.x1 + 6 + width, g.low - 5), g.x1 + 6, g.low - 5]      // just above it
      ];
    });
  }

  /* ---------- The picture beside the explanation, scaled to the move ---------- */

  // Move two axis labels apart when the ends of the move are close together (a <= b).
  function spread(a, b, gap) {
    var extra = Math.max(0, gap - (b - a)) / 2;
    return [a - extra, b + extra];
  }

  function figure(svg, curve, change) {
    var scale = Math.max(1, WIDTH / (svg.getBoundingClientRect().width || WIDTH)), size = 11 * scale;
    var a = change.from, b = change.to, q = [Math.min(a.q, b.q), Math.max(a.q, b.q)], p = [Math.max(a.p, b.p), Math.min(a.p, b.p)];
    var qTop = q[1] * 1.3, pTop = p[0] * 1.3, base = T + H, titleY = base + size * 3.2;
    var map = { x: function (v) { return L + v / qTop * W; }, y: function (v) { return base - v / pTop * H; } };
    var g = geometry(map, change), marks = el('g', { 'aria-hidden': 'true' }), clip = el('clipPath', { id: svg.id + '-clip' }), plot;
    svg.setAttribute('viewBox', '0 0 ' + WIDTH + ' ' + Math.ceil(titleY + size * 0.6));
    svg.style.setProperty('--tick-size', size + 'px');
    svg.style.setProperty('--axis-size', (11.5 * scale) + 'px');
    svg.replaceChildren(marks);
    clip.appendChild(el('rect', { x: L, y: T, width: W, height: H }));
    marks.appendChild(clip);
    plot = marks.appendChild(el('g', { 'clip-path': 'url(#' + svg.id + '-clip)' }));
    plot.appendChild(el('rect', { x: L, y: T, width: W, height: H, fill: '#fff' }));

    if (g.x1 > g.x0 && g.base > g.low) plot.appendChild(el('rect', { x: g.x0, y: g.low, width: g.x1 - g.x0, height: g.base - g.low, 'class': 'revenue-kept' }));
    strips(plot, map, change, svg.id);
    var last = Math.min(curve.q1, qTop), qs = curve.points.map(function (o) { return o.q; }).filter(function (v) { return v < last; }).concat(q);
    for (var i = 0; i <= 160; i++) qs.push(curve.q0 + (last - curve.q0) * i / 160);
    qs.sort(function (m, n) { return m - n; });
    plot.appendChild(el('path', { d: qs.map(function (v, k) { return (k ? 'L' : 'M') + map.x(v).toFixed(2) + ' ' + map.y(M.priceAt(curve, v)).toFixed(2); }).join(''), 'class': 'series series--demand' }));
    marks.appendChild(el('path', { d: 'M' + L + ' ' + T + 'V' + base + 'H' + (L + W), 'class': 'axis' }));
    marks.appendChild(el('circle', { cx: map.x(b.q), cy: map.y(b.p), r: 4.5, 'class': 'move-end' }));
    marks.appendChild(el('circle', { cx: map.x(a.q), cy: map.y(a.p), r: 4.5, 'class': 'sel-mark' }));
    labels(marks, map, change, curve, size, WIDTH);

    // The axes carry only the two quantities and the two prices.
    var names = q.map(M.qty), xs = spread(g.x1, g.x2, (names[0].length + names[1].length) * size * 0.3 + size * 0.7), ys = spread(g.high, g.low, size * 1.15);
    names.forEach(function (text, k) { marks.appendChild(el('text', { x: xs[k], y: base + size * 1.45, 'class': 'tick', 'text-anchor': 'middle' }, text)); });
    p.forEach(function (v, k) { marks.appendChild(el('text', { x: L - 6, y: ys[k] + size * 0.36, 'class': 'tick', 'text-anchor': 'end' }, M.money(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 2))); });
    marks.appendChild(el('text', { x: L + W / 2, y: titleY, 'class': 'axis-title', 'text-anchor': 'middle' }, 'Quantity (units per week)'));
  }

  /* ---------- The explanation in words and numbers ---------- */

  // One sentence for text alternatives and announcements.
  function describe(change) {
    return 'Moving from quantity ' + M.qty(change.from.q) + ' to ' + M.qty(change.to.q) + ': price effect ' + M.signedMoney(change.priceEffect) + ', quantity effect ' + M.signedMoney(change.quantityEffect) + ', change in total revenue ' + M.signedMoney(change.delta) + ' per week.';
  }

  // Working is shown to four significant digits, and to tenths of a cent where a price needs them, so it can be checked by hand.
  function qty(v) { return Number(v.toPrecision(4)).toLocaleString('en-US', { maximumFractionDigits: 8 }).replace('-', '−'); }
  function signedQty(v) { return (v > 0 ? '+' : '') + qty(v); }
  function decimals(v) { return Math.abs(v * 100 - Math.round(v * 100)) < 1e-6 ? 2 : 3; }
  function price(v) { return M.money(v, decimals(v)); }
  function signedPrice(v) { return M.signedMoney(v, decimals(v)); }
  function plainPercent(v) { return M.percent(Math.abs(v)).replace('+', ''); }

  // Browsers may break a line between "−" and "$". This lets a sum wrap at its spaces only.
  function sum(text) {
    var out = document.createDocumentFragment();
    text.split(' ').forEach(function (word, i) {
      var span = document.createElement('span');
      span.className = 'nowrap';
      span.textContent = word;
      out.append(i ? ' ' : '', word.indexOf('−$') < 0 ? word : span);
    });
    return out;
  }

  // rows = [[row header, cell, …], …]. A row header can carry a legend swatch: { text, value }.
  function fillRows(body, rows) {
    body.replaceChildren();
    rows.forEach(function (cells) {
      var tr = body.insertRow(), th = tr.appendChild(document.createElement('th')), head = cells[0];
      th.scope = 'row';
      if (head.value) {
        var swatch = document.createElement('span');
        swatch.className = 'swatch swatch--' + (head.value > 0 ? 'gain' : 'loss');
        swatch.setAttribute('aria-hidden', 'true');
        th.append(swatch, ' ');
      }
      th.append(head.text || head);
      cells.slice(1).forEach(function (text) { tr.insertCell().append(sum(text)); });
    });
  }

  function working(box, name, text) {
    var p = document.createElement('p'), strong = document.createElement('strong');
    strong.textContent = name;
    p.append(strong, ' ', sum(text));
    box.appendChild(p);
  }

  function note(box, text, className) {
    var p = document.createElement('p');
    p.textContent = text;
    if (className) p.className = className;
    box.appendChild(p);
  }

  function verdict(change) {
    var up = change.delta > 0 ? 'up.' : 'down.';
    if (change.direction === 'same') return 'The two percentages are equal, so the two effects cancel and revenue stays the same.';
    if (Math.abs(change.e - 1) < 0.005) return 'The two percentages are almost equal, so revenue barely changes.';
    if (change.e > 1) return 'Above 1, quantity changes by the larger percentage, so revenue moves the same way as quantity: ' + up;
    return 'Below 1, price changes by the larger percentage, so revenue moves the same way as price: ' + up;
  }

  function explain(curve, change) {
    var a = change.from, b = change.to, sold = Math.min(a.q, b.q), at = 'Q\u00a0=\u00a0' + M.qty(a.q), calc = $('why-calc'), table = $('why-steps').querySelector('table');
    $('why-heading').textContent = 'Why revenue ' + { same: 'stays the same', increase: 'increases', decrease: 'decreases' }[change.direction];
    figure($('why-graph'), curve, change);
    $('why-desc').textContent = 'Demand curve with the price and quantity at both ends of the move. ' + describe(change) + ' The table below has the working.';

    fillRows($('why-effects').tBodies[0], [
      [{ text: 'Price effect: ' + qty(sold) + ' units sold either way', value: change.priceEffect }, qty(sold) + ' × ' + signedPrice(change.dp), M.signedMoney(change.priceEffect)],
      [{ text: 'Quantity effect: ' + qty(Math.abs(change.dq)) + (change.dq > 0 ? ' more' : ' fewer') + ' units', value: change.quantityEffect }, signedQty(change.dq) + ' × ' + price(Math.min(a.p, b.p)), M.signedMoney(change.quantityEffect)],
      ['Change in TR', '', M.signedMoney(change.delta)]
    ]);

    calc.replaceChildren();
    working(calc, 'Quantity:', signedQty(change.dq) + ' ÷ ' + qty(change.averageQ) + ' = ' + M.percent(change.pctQ));
    working(calc, 'Price:', signedPrice(change.dp) + ' ÷ ' + price(change.averageP) + ' = ' + M.percent(change.pctP));
    working(calc, 'Elasticity over this move:', plainPercent(change.pctQ) + ' ÷ ' + plainPercent(change.pctP) + ' = ' + M.elasticity(change.e));
    note(calc, verdict(change));
    note(calc, 'This is the midpoint method: each change is divided by the average of its start and end values, so the reverse move has the same elasticity.', 'small muted');

    table.caption.textContent = 'Smaller and smaller moves from ' + at;
    fillRows(table.tBodies[0], M.shrinkingMoves(curve, a.q, b.q).map(function (m) {
      return [m.dq ? signedQty(m.dq) : 'Limit: the values at ' + at, M.elasticity(m.e), M.money(m.averageMr)];
    }));
    $('why-limit').textContent = 'As the move shrinks, the ratio of percentages settles on the elasticity at ' + at + '. Change in TR ÷ change in Q is the slope of the line through both ends on the total revenue graph. It settles on MR, the slope of the curve itself at ' + at + '.';
    $('why-mr').replaceChildren(sum('MR = P + Q × slope = ' + M.money(a.p) + ' + ' + qty(a.q) + ' × (' + M.money(a.slope, 3) + ') = ' + M.money(a.mr) + '. '),
      a.q <= 0 ? 'No units are being sold yet, so MR starts at the price.'
        : a.slope > -1e-9 ? 'Demand is flat at this point, so MR equals the price.'
        : 'The next unit brings in its price, but the lower price also applies to the units already being sold. That is why MR lies below demand.');
  }

  root.ElasticityChange = { strips: strips, labels: labels, describe: describe, explain: explain };
})(this);
