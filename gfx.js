/* Faraday graphics engine: canvas scenes with controls. Scenes register in SC. */
"use strict";
const SC = {}, D = {};
(function () {
  const TAU = Math.PI * 2;
  D.k = function () {
    const s = getComputedStyle(document.documentElement), v = n => s.getPropertyValue(n).trim();
    return { accent: v("--accent"), ink: v("--ink"), mute: v("--mute"), line: v("--line"), signal: v("--signal"), good: v("--good"), bad: v("--bad"), surface: v("--surface"), soft: v("--soft"), bg: v("--bg") };
  };
  D.col = (g, k) => ({ a: g.k.accent, s: g.k.signal, g: g.k.good, b: g.k.bad, m: g.k.mute, i: g.k.ink })[k] || k || g.k.accent;
  D.tx = function (g, s, x, y, o) {
    o = o || {}; const c = g.c;
    c.font = (o.w || 400) + " " + (o.sz || 12) + "px " + (o.mono ? g.mono : g.f);
    c.fillStyle = o.c || g.k.ink; c.textAlign = o.al || "left"; c.textBaseline = o.bl || "alphabetic"; c.fillText(s, x, y);
  };
  D.wrap = function (g, s, x, y, maxW, lh, o) {
    o = o || {}; const c = g.c; c.font = (o.w || 400) + " " + (o.sz || 13) + "px " + g.f;
    const words = String(s).split(" "); let line = "", n = 0;
    words.forEach(w => {
      const t = line ? line + " " + w : w;
      if (c.measureText(t).width > maxW && line) { D.tx(g, line, x, y + n * lh, o); n++; line = w; } else line = t;
    });
    if (line) { D.tx(g, line, x, y + n * lh, o); n++; }
    return n;
  };
  D.ln = function (g, pts, o) {
    o = o || {}; const c = g.c; c.beginPath();
    pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    c.strokeStyle = o.c || g.k.ink; c.lineWidth = o.w || 2; c.lineJoin = "round"; c.lineCap = "round"; c.setLineDash(o.d || []); c.stroke(); c.setLineDash([]);
  };
  D.dot = function (g, x, y, r, col) { const c = g.c; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); };
  D.box = function (g, x, y, w, h, o) {
    o = o || {}; const c = g.c, r = o.r == null ? 8 : o.r; c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    if (o.f) { c.globalAlpha = o.fa == null ? 1 : o.fa; c.fillStyle = o.f; c.fill(); c.globalAlpha = 1; }
    if (o.s) { c.strokeStyle = o.s; c.lineWidth = o.w || 2; c.stroke(); }
  };
  D.arrow = function (g, x1, y1, x2, y2, o) {
    o = o || {}; const a = Math.atan2(y2 - y1, x2 - x1), c = g.c, s = o.sz || 8;
    D.ln(g, [[x1, y1], [x2, y2]], { c: o.c, w: o.w || 2, d: o.d });
    c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - s * Math.cos(a - .45), y2 - s * Math.sin(a - .45)); c.lineTo(x2 - s * Math.cos(a + .45), y2 - s * Math.sin(a + .45)); c.closePath(); c.fillStyle = o.c || g.k.ink; c.fill();
  };
  D.path = function (pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, L, len: L[L.length - 1] || 1 }; };
  D.at = function (P, u) {
    u = ((u % 1) + 1) % 1; const d = u * P.len; let i = 1; while (i < P.L.length - 1 && P.L[i] < d) i++;
    const a = P.pts[i - 1], b = P.pts[i], f = (d - P.L[i - 1]) / ((P.L[i] - P.L[i - 1]) || 1);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
  };
  D.flow = function (g, P, t, speed, n, col, r, dir) {
    for (let i = 0; i < n; i++) { const p = D.at(P, i / n + t * speed * (dir || 1)); D.dot(g, p[0], p[1], r || 3, col || g.k.accent); }
  };
  D.chev = function (g, P, t, speed, n, col, dir) {
    const c = g.c; for (let i = 0; i < n; i++) {
      const p = D.at(P, i / n + t * speed * (dir || 1)), a = p[2] + ((dir || 1) < 0 ? Math.PI : 0);
      c.save(); c.translate(p[0], p[1]); c.rotate(a); c.beginPath(); c.moveTo(-4, -5); c.lineTo(3, 0); c.lineTo(-4, 5); c.strokeStyle = col || g.k.signal; c.lineWidth = 2.4; c.lineCap = "round"; c.stroke(); c.restore();
    }
  };
  D.num = function (v, d) { d = d == null ? 2 : d; const a = Math.abs(v); return (a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(Math.min(d, 1)) : v.toFixed(d)).replace(/\.0+$/, "").replace(/(\.\d*[1-9])0+$/, "$1"); };
  D.si = function (v, u) {
    const a = Math.abs(v); const P = [[1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"]];
    if (!a) return "0 " + u; for (const p of P) if (a >= p[0] * .9995) return D.num(v / p[0], 2) + " " + p[1] + u; return D.num(v / 1e-12, 2) + " p" + u;
  };
  D.DEF = { res: 46, bat: 16, cap: 14, ind: 48, diode: 24, led: 28, sw: 40, lamp: 32, zener: 24 };
  D.part = function (g, kind, x1, y1, x2, y2, o) {
    o = o || {}; const c = g.c, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const B = Math.min(o.body || D.DEF[kind] || 30, L * .8), h = B / 2, m = L / 2, col = o.c || g.k.ink, gl = o.glow || 0;
    c.save(); c.translate(x1, y1); c.rotate(a); c.strokeStyle = col; c.lineWidth = 2.2; c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath(); c.moveTo(0, 0); c.lineTo(m - h, 0); c.moveTo(m + h, 0); c.lineTo(L, 0); c.stroke(); c.translate(m, 0);
    if (kind === "res") {
      if (gl > 0) { c.fillStyle = "rgba(255,120,0," + Math.min(.9, gl) + ")"; c.fillRect(-h, -11, B, 22); }
      c.beginPath(); c.moveTo(-h, 0); for (let i = 0; i < 7; i++) c.lineTo(-h + (i + .5) * B / 7, i % 2 ? 7 : -7); c.lineTo(h, 0); c.stroke();
    } else if (kind === "bat") {
      c.lineWidth = 4; c.beginPath(); c.moveTo(-4, -8); c.lineTo(-4, 8); c.stroke(); c.lineWidth = 2.2; c.beginPath(); c.moveTo(4, -15); c.lineTo(4, 15); c.stroke();
      c.fillStyle = col; c.font = "700 12px " + g.f; c.textAlign = "center"; c.fillText("+", 15, -9);
    } else if (kind === "cap") {
      c.beginPath(); c.moveTo(-4, -13); c.lineTo(-4, 13); c.moveTo(4, -13); c.lineTo(4, 13); c.stroke();
      if (o.charge) { c.fillStyle = g.k.signal; for (let i = 0; i < 3; i++) { c.fillRect(-12, -9 + i * 8, 5, 3); } c.fillStyle = g.k.accent; for (let i = 0; i < 3; i++) c.fillRect(7, -9 + i * 8, 5, 3); }
    } else if (kind === "ind") {
      c.beginPath(); for (let i = 0; i < 4; i++) { const cx = -h + (i + .5) * B / 4; c.moveTo(cx - B / 8, 0); c.arc(cx, 0, B / 8, Math.PI, 0); } c.stroke();
    } else if (kind === "diode" || kind === "led" || kind === "zener") {
      if (kind === "led" && gl > 0) { const gr = c.createRadialGradient(0, 0, 2, 0, 0, 30); gr.addColorStop(0, "rgba(255,200,0," + Math.min(.95, gl) + ")"); gr.addColorStop(1, "rgba(255,200,0,0)"); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.fill(); }
      c.fillStyle = g.k.surface; c.beginPath(); c.moveTo(-8, -10); c.lineTo(-8, 10); c.lineTo(8, 0); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(8, -10); c.lineTo(8, 10); c.stroke();
      if (kind === "led") { c.beginPath(); c.moveTo(0, -12); c.lineTo(8, -20); c.moveTo(6, -20); c.lineTo(8, -20); c.lineTo(8, -18); c.moveTo(7, -7); c.lineTo(15, -15); c.moveTo(13, -15); c.lineTo(15, -15); c.lineTo(15, -13); c.stroke(); }
    } else if (kind === "sw") {
      c.beginPath(); c.arc(-h, 0, 3, 0, TAU); c.arc(h, 0, 3, 0, TAU); c.fillStyle = g.k.surface; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-h, 0); if (o.on) c.lineTo(h, 0); else c.lineTo(h - 3, -17); c.stroke();
    } else if (kind === "lamp") {
      if (gl > 0) { const gr = c.createRadialGradient(0, 0, 3, 0, 0, 38); gr.addColorStop(0, "rgba(255,210,40," + Math.min(.95, gl) + ")"); gr.addColorStop(1, "rgba(255,210,40,0)"); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, 38, 0, TAU); c.fill(); }
      c.fillStyle = g.k.surface; c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-9, -9); c.lineTo(9, 9); c.moveTo(-9, 9); c.lineTo(9, -9); c.stroke();
    } else if (kind === "box") {
      D.box(g, -h, -13, B, 26, { f: g.k.surface, s: col, w: 2 }); if (o.txt) D.tx(g, o.txt, 0, 4, { al: "center", sz: 11, w: 600 });
    }
    c.restore();
    if (o.label) {
      const nx = -Math.sin(a), ny = Math.cos(a), s = o.side || 1, off = o.off || 26;
      D.tx(g, o.label, x1 + dx / 2 + nx * s * off, y1 + dy / 2 + ny * s * off + 4, { al: "center", sz: o.sz || 12, c: o.lc || g.k.mute, w: o.lw });
    }
  };
  D.gnd = function (g, x, y) { D.ln(g, [[x, y], [x, y + 6]]); D.ln(g, [[x - 10, y + 6], [x + 10, y + 6]]); D.ln(g, [[x - 6, y + 11], [x + 6, y + 11]]); D.ln(g, [[x - 2.5, y + 16], [x + 2.5, y + 16]]); };

  /* ---------- mount / lifecycle ---------- */
  let cur = null;
  D.unmount = function () { if (cur) { cur.dead = true; cancelAnimationFrame(cur.raf); cur = null; } };
  D.mount = function (el, spec) {
    D.unmount();
    const name = spec[0], p = spec[1] || {}, make = SC[name];
    if (!make) { el.innerHTML = ""; return; }
    const o = make(p), st = {}, inst = { dead: false }; cur = inst;
    (o.ui || []).forEach(u => { st[u.k] = u.val; });
    el.innerHTML = '<div class="gfx"><canvas aria-label="' + (p.alt || o.alt || "Interactive diagram") + '"></canvas><div class="ctl"></div>' + (p.cap ? '<p class="cap">' + p.cap + '</p>' : "") + "</div>";
    const cv = el.querySelector("canvas"), ctl = el.querySelector(".ctl"), c = cv.getContext("2d");
    cv.style.height = (o.h || p.h || 190) + "px"; cv.style.touchAction = (o.drag ? "none" : "pan-y");
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const g = { c, k: D.k(), f: getComputedStyle(document.body).fontFamily, mono: '"IBM Plex Mono",ui-monospace,monospace', W: 0, H: 0, t: 0, dt: .016, rm: reduce, st };
    function fmtv(u, v) { return u.fmt ? u.fmt(+v) : D.num(+v, 2); }
    (o.ui || []).forEach((u, i) => {
      const id = "g" + Math.random().toString(36).slice(2, 7);
      if (u.t === "range" || !u.t) {
        const w = document.createElement("label"); w.className = "rg";
        w.innerHTML = "<span>" + u.l + "<b></b></span>";
        const inp = document.createElement("input"); inp.type = "range"; inp.min = u.min; inp.max = u.max; inp.step = u.step || .01; inp.value = u.val; inp.id = id; inp.setAttribute("aria-label", u.l);
        const b = w.querySelector("b"); b.textContent = fmtv(u, u.val);
        inp.addEventListener("input", () => { st[u.k] = +inp.value; b.textContent = fmtv(u, inp.value); if (o.onui) o.onui(st, u.k, g); });
        w.appendChild(inp); ctl.appendChild(w);
      } else if (u.t === "seg") {
        const w = document.createElement("div"); w.className = "seg"; w.setAttribute("role", "group"); w.setAttribute("aria-label", u.l || "Options");
        u.opts.forEach(op => {
          const b = document.createElement("button"); b.type = "button"; b.textContent = op[1]; b.setAttribute("aria-pressed", String(st[u.k] === op[0]));
          b.addEventListener("click", () => { st[u.k] = op[0]; [].forEach.call(w.children, x => x.setAttribute("aria-pressed", "false")); b.setAttribute("aria-pressed", "true"); if (o.onui) o.onui(st, u.k, g); });
          w.appendChild(b);
        });
        if (u.l) { const l = document.createElement("div"); l.className = "sl"; l.textContent = u.l; ctl.appendChild(l); }
        ctl.appendChild(w);
      } else if (u.t === "tog") {
        const b = document.createElement("button"); b.type = "button"; b.className = "tg"; const set = () => { b.textContent = u.l + ": " + (st[u.k] ? (u.on || "On") : (u.off || "Off")); b.setAttribute("aria-pressed", String(!!st[u.k])); }; set();
        b.addEventListener("click", () => { st[u.k] = !st[u.k]; set(); if (o.onui) o.onui(st, u.k, g); }); ctl.appendChild(b);
      } else if (u.t === "btn") {
        const b = document.createElement("button"); b.type = "button"; b.className = "tg act"; b.textContent = u.l;
        b.addEventListener("click", () => { if (u.fn) u.fn(st, g); if (o.onui) o.onui(st, u.k, g); }); ctl.appendChild(b);
      }
    });
    function size() {
      const r = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
      if (w === g.W && h === g.H) return; g.W = w; g.H = h; cv.width = Math.round(w * r); cv.height = Math.round(h * r); c.setTransform(r, 0, 0, r, 0, 0);
    }
    function pt(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    let down = false;
    cv.addEventListener("pointerdown", e => { const q = pt(e); down = true; try { cv.setPointerCapture(e.pointerId); } catch (_) { } if (o.tap) o.tap(q[0], q[1], st, g); if (o.drag) o.drag(q[0], q[1], st, g); });
    cv.addEventListener("pointermove", e => { if (down && o.drag) { const q = pt(e); o.drag(q[0], q[1], st, g); } });
    cv.addEventListener("pointerup", () => { down = false; });
    cv.addEventListener("pointercancel", () => { down = false; });
    let last = 0, n = 0;
    function frame(ts) {
      if (inst.dead || !cv.isConnected) return;
      size(); if (!(n++ % 90)) g.k = D.k();
      g.t = reduce ? 1.3 : ts / 1000; g.dt = last ? Math.min(.05, (ts - last) / 1000) : .016; last = ts;
      c.clearRect(0, 0, g.W, g.H);
      try { o.draw(g, g.t, st); } catch (err) { if (!inst.err) { inst.err = 1; console.error("scene " + name, err); } }
      inst.raf = requestAnimationFrame(frame);
    }
    inst.raf = requestAnimationFrame(frame);
  };

  /* ---------- generic scene: log ruler ---------- */
  SC.ruler = p => {
    let sel = -1, tapped = false;
    const items = p.items, lo = p.min, hi = p.max;
    const X = (g, v) => 22 + (Math.log10(v) - lo) / (hi - lo) * (g.W - 44);
    return {
      h: p.h || 190,
      tap(x, y, s, g) { let best = -1, bd = 1e9; items.forEach((it, i) => { const d = Math.abs(X(g, it.v) - x); if (d < bd) { bd = d; best = i; } }); if (bd < 40) { sel = best; tapped = true; } },
      draw(g, t) {
        const W = g.W, H = g.H, ay = H * .56;
        if (!tapped) sel = Math.floor(t / 2.4) % items.length;
        D.ln(g, [[22, ay], [W - 22, ay]], { c: g.k.mute, w: 2 });
        for (let e = Math.ceil(lo); e <= Math.floor(hi); e++) {
          const x = X(g, Math.pow(10, e)); D.ln(g, [[x, ay - 5], [x, ay + 5]], { c: g.k.mute, w: 1.5 });
          if ((e - Math.ceil(lo)) % (p.every || 1) === 0) D.tx(g, D.si(Math.pow(10, e), p.unit).replace(/ /, ""), x, ay + 22, { al: "center", sz: 10, c: g.k.mute, mono: true });
        }
        items.forEach((it, i) => {
          const x = X(g, it.v), on = i === sel, up = i % 2 ? 1 : 0, ty = up ? ay - 54 : ay - 26;
          D.ln(g, [[x, ay], [x, up ? ay - 44 : ay - 18]], { c: on ? g.k.accent : g.k.line, w: on ? 2.5 : 1.5 });
          D.dot(g, x, ay, on ? 7 + Math.sin(t * 6) * 1.2 : 5, on ? g.k.accent : g.k.mute);
          D.tx(g, it.l, Math.max(34, Math.min(W - 34, x)), ty, { al: "center", sz: 11, c: on ? g.k.accent : g.k.ink, w: on ? 600 : 400 });
        });
        const it = items[sel]; if (it) { D.tx(g, it.l + " · " + D.si(it.v, p.unit), W / 2, H - 38, { al: "center", sz: 14, w: 600, c: g.k.accent }); D.wrap(g, it.d || "", 20, H - 18, W - 40, 15, { sz: 12, c: g.k.mute }); }
      }
    };
  };

  /* ---------- generic scene: function plot ---------- */
  SC.fplot = p => {
    const ui = (p.sliders || []).map(s => ({ t: "range", k: s.k, l: s.l, min: s.min, max: s.max, step: s.step || .01, val: s.val, fmt: s.fmt }));
    return {
      h: p.h || 210, ui,
      draw(g, t, s) {
        const W = g.W, H = g.H, b = { l: p.yl ? 50 : 40, r: 14, t: 14, b: 34 }, x0 = b.l, y0 = H - b.b, w = W - b.l - b.r, h = H - b.t - b.b;
        const xr = typeof p.xr === "function" ? p.xr(s) : p.xr, yr = typeof p.yr === "function" ? p.yr(s) : p.yr;
        const lx = v => p.xlog ? Math.log10(v) : v, ly = v => p.ylog ? Math.log10(v) : v;
        const X = x => x0 + (lx(x) - lx(xr[0])) / (lx(xr[1]) - lx(xr[0])) * w, Y = y => y0 - (ly(y) - ly(yr[0])) / (ly(yr[1]) - ly(yr[0])) * h;
        const xt = (typeof p.xt === "function" ? p.xt(s) : p.xt) || [[xr[0], D.num(xr[0])], [xr[1], D.num(xr[1])]], yt = (typeof p.yt === "function" ? p.yt(s) : p.yt) || [[yr[0], D.num(yr[0])], [yr[1], D.num(yr[1])]];
        yt.forEach(q => { const y = Y(q[0]); D.ln(g, [[x0, y], [x0 + w, y]], { c: g.k.line, w: 1 }); D.tx(g, q[1], x0 - 6, y + 4, { al: "right", sz: 10, c: g.k.mute, mono: true }); });
        xt.forEach(q => { const x = X(q[0]); D.ln(g, [[x, y0], [x, y0 + 4]], { c: g.k.mute, w: 1 }); D.tx(g, q[1], x, y0 + 16, { al: "center", sz: 10, c: g.k.mute, mono: true }); });
        D.ln(g, [[x0, b.t], [x0, y0], [x0 + w, y0]], { c: g.k.mute, w: 1.5 });
        if (p.xlab) D.tx(g, p.xlab, x0 + w, H - 4, { al: "right", sz: 11, c: g.k.mute });
        if (p.ylab) D.tx(g, p.ylab, 6, b.t + 4, { sz: 11, c: g.k.mute });
        g.c.save(); g.c.beginPath(); g.c.rect(x0, b.t - 4, w, h + 8); g.c.clip();
        [].concat(p.vl || []).forEach(f => { const v = f(s); if (v != null) { D.ln(g, [[X(v[0]), b.t], [X(v[0]), y0]], { c: g.k.signal, w: 1.5, d: [5, 4] }); if (v[1]) D.tx(g, v[1], X(v[0]) + 4, b.t + 10, { sz: 10, c: g.k.signal, w: 600 }); } });
        [].concat(p.hl || []).forEach(f => { const v = f(s); if (v != null) { D.ln(g, [[x0, Y(v[0])], [x0 + w, Y(v[0])]], { c: g.k.signal, w: 1.5, d: [5, 4] }); if (v[1]) D.tx(g, v[1], x0 + w - 4, Y(v[0]) - 4, { al: "right", sz: 10, c: g.k.signal, w: 600 }); } });
        p.curves.forEach((cv, ci) => {
          const pts = []; for (let i = 0; i <= 160; i++) { const f = i / 160, x = p.xlog ? xr[0] * Math.pow(xr[1] / xr[0], f) : xr[0] + (xr[1] - xr[0]) * f, y = cv.f(x, s); if (isFinite(y)) pts.push([X(x), Y(y)]); }
          D.ln(g, pts, { c: D.col(g, cv.c || (ci ? "s" : "a")), w: 3, d: cv.dash ? [6, 4] : null });
        });
        g.c.restore();
        let mx = null; if (p.mk) mx = p.mk(s); else if (p.sweep) mx = xr[0] + (xr[1] - xr[0]) * ((t * .12) % 1);
        if (mx != null) {
          const cv0 = p.curves[0], my = cv0.f(mx, s);
          if (isFinite(my)) { D.ln(g, [[X(mx), y0], [X(mx), Y(my)]], { c: g.k.accent, w: 1, d: [3, 3] }); D.dot(g, X(mx), Y(my), 6 + Math.sin(t * 5), g.k.signal); }
          if (p.read) D.tx(g, p.read(s, mx, my), W - 14, b.t + 8, { al: "right", sz: 12, w: 600, mono: true, c: g.k.ink });
        }
        if (p.draw) p.draw(g, s, { X, Y, x0, y0, w, h, t });
      }
    };
  };

  /* ---------- generic scene: calculator bars ---------- */
  SC.calc = p => ({
    h: p.h || 170,
    ui: (p.sliders || []).map(s => ({ t: "range", k: s.k, l: s.l, min: s.min, max: s.max, step: s.step || .01, val: s.val, fmt: s.fmt })),
    draw(g, t, s) {
      const rows = p.f(s), W = g.W, rh = Math.min(46, (g.H - 10) / rows.length);
      rows.forEach((r, i) => {
        const y = 10 + i * rh, bw = W - 40;
        D.tx(g, r.l, 20, y + 12, { sz: 12, c: g.k.mute });
        D.tx(g, r.v, W - 20, y + 12, { al: "right", sz: 14, w: 600, mono: true, c: r.bad ? g.k.bad : g.k.ink });
        D.box(g, 20, y + 20, bw, 9, { f: g.k.soft, r: 5 });
        const f = Math.max(0.01, Math.min(1, r.f)); D.box(g, 20, y + 20, bw * f, 9, { f: r.bad ? g.k.bad : D.col(g, r.c || "a"), r: 5 });
        if (r.f > 0.02 && !g.rm) { const px = 20 + bw * f, pulse = (Math.sin(t * 4 + i) + 1) / 2; D.dot(g, px - 4, y + 24.5, 2 + pulse, "#fff"); }
      });
    }
  });

  /* ---------- generic scene: block diagram ---------- */
  SC.diagram = p => {
    let sel = -1, tapped = false;
    const vars = p.variants || [{ n: "", nodes: p.nodes, edges: p.edges, note: p.note }];
    const ui = vars.length > 1 ? [{ t: "seg", k: "v", l: p.vl || "", val: 0, opts: vars.map((v, i) => [i, v.n]) }] : [];
    let hits = [], lastV = -1;
    const edgePt = (a, b) => {
      const dx = b.cx - a.cx, dy = b.cy - a.cy; const sx = Math.abs(dx) < 1e-6 ? 1e9 : (a.w / 2 + 3) / Math.abs(dx), sy = Math.abs(dy) < 1e-6 ? 1e9 : (a.h / 2 + 3) / Math.abs(dy), k = Math.min(sx, sy);
      return [a.cx + dx * k, a.cy + dy * k];
    };
    return {
      h: p.h || 230, ui,
      tap(x, y, s) { hits.forEach((h, i) => { if (x > h.x && x < h.x + h.w && y > h.y && y < h.y + h.h) { sel = i; tapped = true; } }); },
      draw(g, t, s) {
        const v = vars[s.v || 0], W = g.W, hasNote = vars.some(q => q.note) || (v.nodes || []).some(n => n.d), ph = g.H - (hasNote ? 46 : 8);
        if ((s.v || 0) !== lastV) { lastV = s.v || 0; tapped = false; sel = -1; }
        const ns = v.nodes.map(n => { g.c.font = '600 12px sans-serif'; const tw = Math.max(g.c.measureText(n.t || '').width, n.s ? g.c.measureText(n.s).width * .85 : 0) + 20, w = Math.min(W - 8, Math.max((n.w || 22) / 100 * W, tw)), h = n.h || 36; return { ...n, w, h, cx: Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, n.x / 100 * W)), cy: 14 + n.y / 100 * (ph - 28) }; });
        const byId = {}; ns.forEach(n => { byId[n.id] = n; });
        const clickable = ns.map((n, i) => n.d ? i : -1).filter(i => i >= 0);
        if (!tapped && clickable.length) sel = clickable[Math.floor(t / 3) % clickable.length];
        (v.edges || []).forEach((e, ei) => {
          const a = byId[e[0]], b = byId[e[1]], o = e[3] || {}; if (!a || !b) return;
          const A = edgePt(a, b), B = edgePt(b, a), col = D.col(g, o.c || "m");
          if (o.bi) { D.arrow(g, A[0], A[1], B[0], B[1], { c: col, d: o.d ? [5, 4] : null, sz: 7 }); const q = edgePt(b, a); D.arrow(g, B[0], B[1], A[0], A[1], { c: col, sz: 7 }); }
          else D.arrow(g, A[0], A[1], B[0], B[1], { c: col, d: o.d ? [5, 4] : null });
          if (o.f !== false && !g.rm) { const P = D.path([A, B]); D.flow(g, P, t + ei * .17, .35, Math.max(1, Math.round(P.len / 60)), D.col(g, o.c === "m" || !o.c ? "a" : o.c), 2.6); }
          if (e[2]) { const lx = (A[0] + B[0]) / 2, ly = (A[1] + B[1]) / 2; D.tx(g, e[2], lx, ly - 6, { al: "center", sz: 10, c: g.k.mute }); }
        });
        hits = [];
        ns.forEach((n, i) => {
          const on = i === sel, col = D.col(g, n.k || "a"); hits.push({ x: n.cx - n.w / 2, y: n.cy - n.h / 2, w: n.w, h: n.h });
          D.box(g, n.cx - n.w / 2, n.cy - n.h / 2, n.w, n.h, { f: on ? col : g.k.surface, fa: on ? .16 : 1, s: col, w: on ? 3 : 1.8 });
          if (n.s) { D.tx(g, n.t, n.cx, n.cy - 3, { al: "center", sz: 12, w: 600 }); D.tx(g, n.s, n.cx, n.cy + 11, { al: "center", sz: 10, c: g.k.mute }); }
          else D.tx(g, n.t, n.cx, n.cy + 4, { al: "center", sz: 12, w: 600 });
        });
        const txt = (sel >= 0 && ns[sel] && ns[sel].d) || v.note || ""; if (txt) D.wrap(g, txt, 14, g.H - 30, W - 28, 15, { sz: 12, c: g.k.mute });
      }
    };
  };

  /* ---------- generic scene: timeline / waveforms ---------- */
  SC.tl = p => {
    const vars = p.variants || [{ n: "", lanes: p.lanes, marks: p.marks, note: p.note }], T = p.len;
    const ui = vars.length > 1 ? [{ t: "seg", k: "v", l: "", val: 0, opts: vars.map((v, i) => [i, v.n]) }] : [];
    return {
      h: p.h || 230, ui,
      draw(g, t, s) {
        const v = vars[s.v || 0], W = g.W, lab = p.lw || 52, x0 = lab + 8, x1 = W - 12, hasNote = !!v.note, top = 18, bot = g.H - (hasNote ? 48 : 26) - 4;
        const n = v.lanes.length, lh = Math.min(40, (bot - top) / n), X = tt => x0 + tt / T * (x1 - x0);
        const ph = g.rm ? T * .55 : ((t % (T * 0.9 + 1.6)) / (T * 0.9 + 1.6)) * (T * 1.15); const head = Math.min(ph, T);
        const step = p.step || T / 8;
        for (let tt = 0; tt <= T + 1e-9; tt += step) { const x = X(tt); D.ln(g, [[x, top], [x, bot]], { c: g.k.line, w: 1 }); D.tx(g, D.num(tt, 1) + (p.u || ""), x, bot + 12, { al: "center", sz: 9, c: g.k.mute, mono: true }); }
        v.lanes.forEach((L, i) => {
          const y = top + i * lh, cy = y + lh / 2; D.tx(g, L.n, 4, cy + 4, { sz: 11, w: 600, c: g.k.ink });
          if (L.segs) L.segs.forEach(sg => {
            const xa = X(sg[0]), xb = X(sg[1]), col = D.col(g, sg[3] || "a"), done = Math.max(0, Math.min(1, (head - sg[0]) / (sg[1] - sg[0] || 1)));
            D.box(g, xa, y + 4, xb - xa, lh - 8, { f: col, fa: .18, r: 4 }); if (done > 0) D.box(g, xa, y + 4, Math.max(2, (xb - xa) * done), lh - 8, { f: col, fa: .95, r: 4 });
            if (sg[2] && xb - xa > 18) { g.c.save(); g.c.beginPath(); g.c.rect(xa, y, xb - xa, lh); g.c.clip(); D.tx(g, sg[2], (xa + xb) / 2, cy + 4, { al: "center", sz: 10, w: 600, c: done > .5 ? "#fff" : g.k.ink }); g.c.restore(); }
          });
          if (L.wave) {
            const pts = [], hi = y + 6, lo = y + lh - 6, wv = L.wave, an = L.an;
            const yv = val => an ? lo - (val - (L.lo || 0)) / ((L.hi || 1) - (L.lo || 0)) * (lo - hi) : (val ? hi : lo);
            const draw = (until, col, w) => {
              const q = []; for (let k = 0; k < wv.length; k++) { const a = wv[k]; if (a[0] > until) { const pv = k ? wv[k - 1] : a; q.push([X(until), yv(pv[1])]); break; } if (!an && k) q.push([X(a[0]), yv(wv[k - 1][1])]); q.push([X(a[0]), yv(a[1])]); if (k === wv.length - 1) q.push([X(Math.min(T, until)), yv(a[1])]); }
              if (q.length > 1) D.ln(g, q, { c: col, w });
            };
            draw(T, D.col(g, L.c || "a") + "55", 2); draw(head, D.col(g, L.c || "a"), 2.6);
          }
        });
        (v.marks || []).forEach(m => { const x = X(m[0]), c = D.col(g, m[2] || "b"); D.ln(g, [[x, top - 4], [x, bot]], { c, w: 1.6, d: [4, 3] }); D.tx(g, m[1], Math.min(W - 6, x + 3), top - 6, { sz: 10, w: 600, c, al: x > W - 60 ? "right" : "left" }); });
        D.ln(g, [[X(head), top - 4], [X(head), bot]], { c: g.k.signal, w: 2.2 });
        if (hasNote) D.wrap(g, v.note, 12, g.H - 28, W - 24, 15, { sz: 12, c: g.k.mute });
      }
    };
  };

  /* ---------- generic scene: finite state machine ---------- */
  SC.fsm = p => {
    let cur = p.start || 0, from = -1, prog = 1, msg = "", tmsg = 0, last = 0;
    const evs = []; p.trans.forEach(t => { if (evs.indexOf(t[2]) < 0) evs.push(t[2]); });
    (p.events || []).forEach(e => { if (evs.indexOf(e) < 0) evs.push(e); });
    function fire(e, tnow) {
      const t = p.trans.filter(x => x[0] === cur && x[2] === e)[0];
      if (t) { from = cur; cur = t[1]; prog = 0; msg = e + " → " + p.states[cur].t; } else { msg = e + ": ignored in " + p.states[cur].t; }
      tmsg = tnow;
    }
    const ui = evs.map(e => ({ t: "btn", k: "e_" + e, l: e, fn: () => fire(e, last) }));
    return {
      h: p.h || 230, ui,
      draw(g, t, s) {
        last = t; const W = g.W, H = g.H - 36, ST = p.states.map(q => { g.c.font = '600 13px sans-serif'; const w = Math.max((q.w || 26) / 100 * W, g.c.measureText(q.t).width + 22); return { ...q, cx: Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, q.x / 100 * W)), cy: 18 + q.y / 100 * (H - 36), w, h: 38 }; });
        if (p.auto && !g.rm && Math.floor(t / (p.every || 2.2)) !== Math.floor((t - g.dt) / (p.every || 2.2))) fire(p.auto[Math.floor(t / (p.every || 2.2)) % p.auto.length], t);
        prog = Math.min(1, prog + g.dt * 2.2);
        const edgeP = (a, b, off) => { const dx = b.cx - a.cx, dy = b.cy - a.cy, L = Math.hypot(dx, dy) || 1, nx = -dy / L * off, ny = dx / L * off; const sx = Math.abs(dx) < 1e-6 ? 1e9 : (a.w / 2 + 2) / Math.abs(dx), sy = Math.abs(dy) < 1e-6 ? 1e9 : (a.h / 2 + 2) / Math.abs(dy), k = Math.min(sx, sy); return [a.cx + dx * k + nx, a.cy + dy * k + ny]; };
        p.trans.forEach(tr => {
          const a = ST[tr[0]], b = ST[tr[1]]; if (a === b) { D.tx(g, "↺ " + tr[2], a.cx, a.cy - 26, { al: "center", sz: 10, c: g.k.mute }); return; }
          const both = p.trans.some(q => q[0] === tr[1] && q[1] === tr[0]), off = both ? 7 : 0, A = edgeP(a, b, off), B = edgeP(b, a, off);
          D.arrow(g, A[0], A[1], B[0], B[1], { c: g.k.mute, w: 1.6, sz: 7 }); D.tx(g, tr[2], (A[0] + B[0]) / 2 + (both ? (off > 0 ? 0 : 0) : 0), (A[1] + B[1]) / 2 - 5 + off * 1.2, { al: "center", sz: 10, c: g.k.mute });
        });
        ST.forEach((q, i) => {
          const on = i === cur, col = D.col(g, q.k || "a"); D.box(g, q.cx - q.w / 2, q.cy - q.h / 2, q.w, q.h, { f: on ? col : g.k.surface, fa: on ? .22 : 1, s: on ? col : g.k.line, w: on ? 3 : 1.8 });
          D.tx(g, q.t, q.cx, q.cy + 4, { al: "center", sz: 12, w: 600 }); if (q.s && on) D.tx(g, q.s, q.cx, q.cy + q.h / 2 + 13, { al: "center", sz: 10, c: col, w: 600 });
        });
        if (prog < 1 && from >= 0 && ST[from] !== ST[cur]) { const A = ST[from], B = ST[cur], x = A.cx + (B.cx - A.cx) * prog, y = A.cy + (B.cy - A.cy) * prog; D.dot(g, x, y, 6, g.k.signal); }
        D.tx(g, msg || "Tap an event below", 14, g.H - 12, { sz: 12, c: t - tmsg < 3 || !msg ? g.k.accent : g.k.mute, w: 600 });
      }
    };
  };
})();
