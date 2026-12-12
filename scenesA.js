/* Faraday scenes, part A: analog. */
"use strict";
(function () {
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rect = (g, a, b, c, d) => [[a, b], [c, b], [c, d], [a, d], [a, b]];
  const sp = I => .05 + .55 * Math.min(1, I / .5);   // dot speed from amps

  /* ---------- circuits ---------- */
  SC.circ = p => {
    const m = p.mode || "loop";
    const R = (k, l, v, lo, hi, f) => ({ t: "range", k, l, min: lo, max: hi, step: 1, val: v, fmt: f });
    const ohm = v => D.si(v, "Ω"), kohm = v => D.num(v, 1) + " kΩ";
    let ui = [];
    if (m === "loop") ui = [{ t: "seg", k: "dir", l: "", val: p.dir || "b", opts: [["e", "Electrons"], ["c", "Conventional"], ["b", "Both"]] }, { t: "range", k: "I", l: "Current", min: .2, max: 3, step: .1, val: 1, fmt: v => D.num(v, 1) + " A" }];
    if (m === "ohm") ui = [{ t: "range", k: "V", l: "Voltage", min: 1, max: 24, step: 1, val: p.V || 9, fmt: v => v + " V" }, R("R", "Resistance", p.R || 450, 10, 1000, ohm)];
    if (m === "series") ui = [{ t: "range", k: "V", l: "Battery", min: 1, max: 12, step: 1, val: 9, fmt: v => v + " V" }, R("R1", "R1", p.R1 || 300, 100, 1000, ohm), R("R2", "R2", p.R2 || 600, 100, 1000, ohm)];
    if (m === "parallel") ui = [{ t: "range", k: "V", l: "Battery", min: 1, max: 12, step: 1, val: 9, fmt: v => v + " V" }, R("R1", "R1", p.R1 || 300, 100, 1000, ohm), R("R2", "R2", p.R2 || 600, 100, 1000, ohm)];
    if (m === "divider") ui = [{ t: "range", k: "V", l: "Vin", min: 1, max: 12, step: .5, val: p.V || 5, fmt: v => v + " V" }, R("R1", "R1 (top)", p.R1 || 10, 1, 47, kohm), R("R2", "R2 (bottom)", p.R2 || 10, 1, 47, kohm), { t: "tog", k: "load", l: "Load", val: !!p.load }, R("RL", "Load resistance", p.RL || 10, 1, 47, kohm)];
    if (m === "kcl") ui = [{ t: "range", k: "A", l: "Branch A", min: 0, max: 5, step: .5, val: 2, fmt: v => v.toFixed(1) + " mA" }];
    if (m === "kvl") ui = [R("R1", "R1", 200, 100, 600, ohm), R("R2", "R2", 400, 100, 600, ohm)];
    return {
      h: p.h || (m === "divider" ? 250 : m === "kvl" ? 230 : 210), ui,
      draw(g, t, s) {
        const W = g.W, H = g.H, xl = .16 * W, xr = .78 * W, yt = .2 * (m === "divider" ? 1 : H), yb = .68 * H; let I = 0;
        const ink = g.k.ink;
        if (m === "loop" || m === "ohm") {
          const R_ = m === "ohm" ? s.R : 0; I = m === "ohm" ? s.V / s.R : s.I; const P = D.path(rect(g, xl, yt + 10, xr, yb));
          D.ln(g, [[xl, yt + 10], [xr, yt + 10]]); D.ln(g, [[xl, yb], [xr, yb]]);
          D.part(g, "bat", xl, yb, xl, yt + 10, { label: m === "ohm" ? s.V + " V" : "", side: 1, off: -30 });
          D.part(g, m === "ohm" ? "res" : "lamp", xr, yt + 10, xr, yb, { glow: m === "ohm" ? Math.min(1, I * 1.6) * .0 : Math.min(1, I / 2.2), label: m === "ohm" ? s.R + " Ω" : "", side: -1, off: 30 });
          const dir = m === "ohm" ? "e" : s.dir, n = 14, v = sp(I) * .9;
          if (dir !== "c") D.flow(g, P, t, v, n, g.k.accent, 3.2, -1);
          if (dir !== "e") D.chev(g, P, t, v, 7, g.k.signal, 1);
          const txt = m === "ohm" ? "I = V ÷ R = " + s.V + " ÷ " + s.R + " = " + D.si(I, "A") : (dir === "e" ? "Electrons move from − to +" : dir === "c" ? "Conventional current: + to −" : "Blue: electrons. Amber: conventional current");
          D.tx(g, txt, W / 2, H - 14, { al: "center", sz: 13, w: 600, c: m === "ohm" ? g.k.accent : g.k.mute });
          if (m === "loop") { D.tx(g, "+", xl + 22, yt + 24, { sz: 12, c: g.k.mute }); }
        } else if (m === "series") {
          const rt = s.R1 + s.R2; I = s.V / rt; const P = D.path(rect(g, xl, yt, xr, yb));
          D.ln(g, [[xl, yb], [xr, yb]]);
          D.part(g, "bat", xl, yb, xl, yt, { label: s.V + " V", off: -28 }); D.part(g, "res", xl, yt, xr, yt, { label: "R1 " + s.R1 + " Ω · " + D.num(I * s.R1, 2) + " V", side: -1, off: 24, glow: I * s.R1 / s.V * .5 });
          D.part(g, "res", xr, yt, xr, yb, { label: "R2 " + s.R2 + " Ω · " + D.num(I * s.R2, 2) + " V", side: -1, off: 38, glow: I * s.R2 / s.V * .5 });
          D.flow(g, P, t, sp(I), 14, g.k.accent, 3.2, -1);
          D.tx(g, "Same current everywhere: " + D.si(I, "A"), W / 2, H - 30, { al: "center", sz: 13, w: 600, c: g.k.accent });
          D.tx(g, "R total = " + rt + " Ω (R1 + R2)", W / 2, H - 12, { al: "center", sz: 12, c: g.k.mute });
        } else if (m === "parallel") {
          const xa = .52 * W, xb = .84 * W, I1 = s.V / s.R1, I2 = s.V / s.R2; I = I1 + I2; const rt = 1 / (1 / s.R1 + 1 / s.R2);
          D.ln(g, [[xl, yt], [xb, yt]]); D.ln(g, [[xl, yb], [xb, yb]]);
          D.part(g, "bat", xl, yb, xl, yt, { label: s.V + " V", off: -28 });
          D.part(g, "res", xa, yt, xa, yb, { label: "R1 " + s.R1 + " Ω", side: -1, off: 30, glow: I1 / .04 }); D.part(g, "res", xb, yt, xb, yb, { label: "R2 " + s.R2 + " Ω", side: 1, off: -30, glow: I2 / .04 });
          D.flow(g, D.path(rect(g, xl, yt, xa, yb)), t, sp(I1), 10, g.k.accent, 3, -1); D.flow(g, D.path(rect(g, xl, yt, xb, yb)), t, sp(I2), 14, g.k.accent, 3, -1);
          D.tx(g, "I1 = " + D.si(I1, "A") + "   I2 = " + D.si(I2, "A") + "   Total = " + D.si(I, "A"), W / 2, H - 30, { al: "center", sz: 12, w: 600, c: g.k.accent });
          D.tx(g, "R total = " + D.num(rt, 0) + " Ω, less than the smaller branch", W / 2, H - 12, { al: "center", sz: 12, c: g.k.mute });
        } else if (m === "divider") {
          const x = .3 * W, y1 = 12, ym = H * .42, y2 = H - 86, rp = s.load ? 1 / (1 / s.R2 + 1 / s.RL) : s.R2, vo = s.V * rp / (s.R1 + rp), vi = s.V * s.R2 / (s.R1 + s.R2), I1 = s.V / (s.R1 + rp);
          D.ln(g, [[x, y1], [x, y1 + 8]]); D.tx(g, "Vin " + s.V + " V", x + 10, y1 + 8, { sz: 12, w: 600 });
          D.part(g, "res", x, y1 + 8, x, ym, { label: "R1 " + s.R1 + "k", side: 1, off: -26, glow: .0 }); D.part(g, "res", x, ym, x, y2, { label: "R2 " + s.R2 + "k", side: 1, off: -26 }); D.gnd(g, x, y2);
          D.dot(g, x, ym, 5, g.k.signal); D.ln(g, [[x, ym], [.58 * W, ym]], { c: g.k.signal });
          if (s.load) { const xl2 = .58 * W; D.part(g, "res", xl2, ym, xl2, y2, { label: "RL " + s.RL + "k", side: 1, off: -26 }); D.ln(g, [[x, y2], [xl2, y2]]); D.gnd(g, xl2, y2 + 0); }
          D.tx(g, "Vout", x + 12, ym - 8, { sz: 11, c: g.k.signal, w: 600 });
          D.flow(g, D.path([[x, y1 + 8], [x, ym]]), t, sp(I1 * 6), 4, g.k.accent, 3, 1); D.flow(g, D.path([[x, ym], [x, y2]]), t, sp(I1 * 6), 4, g.k.accent, 3, 1);
          const bx = W - 70, bh = y2 - y1 - 10; D.box(g, bx, y1 + 4, 36, bh, { f: g.k.soft, r: 6 }); const fh = bh * vo / s.V; D.box(g, bx, y1 + 4 + bh - fh, 36, fh, { f: g.k.signal, r: 6 });
          if (s.load) D.ln(g, [[bx - 4, y1 + 4 + bh - bh * vi / s.V], [bx + 40, y1 + 4 + bh - bh * vi / s.V]], { c: g.k.mute, w: 1.5, d: [4, 3] });
          D.tx(g, D.num(vo, 2) + " V", bx + 18, y1 + bh + 22, { al: "center", sz: 14, w: 700, mono: true });
          D.tx(g, s.load ? "Unloaded it would be " + D.num(vi, 2) + " V" : "Vout = Vin × R2 / (R1 + R2)", W / 2, H - 10, { al: "center", sz: 12, c: s.load && vo < vi * .95 ? g.k.bad : g.k.mute, w: s.load ? 600 : 400 });
        } else if (m === "kcl") {
          const A = s.A, B = 5 - s.A, cx = W * .46, cy = H * .45, cnt = v => Math.max(1, Math.round(v * 2));
          const pin = D.path([[xl, cy], [cx, cy]]), pa = D.path([[cx, cy], [xr - 30, cy - 62]]), pb = D.path([[cx, cy], [xr - 30, cy + 62]]);
          [[pin, 5, "5 mA in"], [pa, A, "A: " + A.toFixed(1) + " mA"], [pb, B, "B: " + B.toFixed(1) + " mA"]].forEach((q, i) => {
            D.ln(g, q[0].pts, { c: g.k.line, w: 3 + q[1] * 1.6 }); if (q[1] > 0) D.flow(g, q[0], t, .35, cnt(q[1] * 2), g.k.accent, 2.6 + q[1] * .3, 1);
            const e = q[0].pts[1]; D.tx(g, q[2], i === 0 ? xl : e[0] + 4, i === 0 ? cy - 14 : e[1] + (i === 1 ? -8 : 16), { sz: 12, w: 600, al: i === 0 ? "left" : "left" });
          });
          D.dot(g, cx, cy, 7, g.k.signal);
          D.tx(g, "In " + 5 + " mA = out " + A.toFixed(1) + " + " + B.toFixed(1) + " mA", W / 2, H - 14, { al: "center", sz: 13, w: 600, c: g.k.accent });
        } else if (m === "kvl") {
          const R3 = 300, rt = s.R1 + s.R2 + R3, V = 12, v1 = V * s.R1 / rt, v2 = V * s.R2 / rt, v3 = V * R3 / rt;
          const x0 = 46, w = W - 66, y0 = H - 58, hh = H - 100, Y = v => y0 - v / V * hh;
          const xs = [0, .12, .38, .64, .9, 1].map(f => x0 + f * w);
          const pts = [[xs[0], Y(0)], [xs[1], Y(V)], [xs[2], Y(V)], [xs[2], Y(V - v1)], [xs[3], Y(V - v1)], [xs[3], Y(V - v1 - v2)], [xs[4], Y(V - v1 - v2)], [xs[4], Y(0)], [xs[5], Y(0)]];
          D.ln(g, [[x0, y0], [x0 + w, y0]], { c: g.k.mute, w: 1.5 }); D.ln(g, [[x0, y0], [x0, y0 - hh]], { c: g.k.mute, w: 1.5 });
          D.tx(g, "volts", 6, y0 - hh + 4, { sz: 10, c: g.k.mute }); D.tx(g, "12 V", x0 - 6, Y(V) + 4, { al: "right", sz: 10, c: g.k.mute, mono: true }); D.tx(g, "0 V", x0 - 6, y0 + 4, { al: "right", sz: 10, c: g.k.mute, mono: true });
          D.ln(g, pts, { c: g.k.accent, w: 3.5 });
          [[(xs[1] + xs[2]) / 2, "Battery +12 V", Y(V) - 8, g.k.good], [(xs[2] + xs[3]) / 2, "R1 −" + D.num(v1, 1), Y(V - v1) - 8, g.k.bad], [(xs[3] + xs[4]) / 2, "R2 −" + D.num(v2, 1), Y(V - v1 - v2) - 8, g.k.bad], [(xs[4] + xs[5]) / 2, "R3 −" + D.num(v3, 1), y0 - 8, g.k.bad]].forEach(q => D.tx(g, q[1], q[0], q[2], { al: "center", sz: 10, w: 600, c: q[3] }));
          const P = D.path(pts), mk = D.at(P, g.rm ? .3 : (t * .12) % 1); D.dot(g, mk[0], mk[1], 7, g.k.signal);
          D.tx(g, "+12 − " + D.num(v1, 1) + " − " + D.num(v2, 1) + " − " + D.num(v3, 1) + " = 0 around the loop", W / 2, H - 14, { al: "center", sz: 13, w: 600, c: g.k.accent });
        }
      }
    };
  };

  /* ---------- water analogy ---------- */
  SC.water = p => ({
    h: 210,
    ui: [{ t: "range", k: "P", l: "Tank level (voltage)", min: .15, max: 1, step: .01, val: .7, fmt: v => Math.round(v * 12) + " V" }, { t: "range", k: "V", l: "Valve opening (1 ÷ resistance)", min: .1, max: 1, step: .01, val: .6, fmt: v => D.num(1 / v * 10, 0) + " Ω" }],
    draw(g, t, s) {
      const W = g.W, H = g.H, tx = .06 * W, tw = .26 * W, ty = 12, th = H - 52, wl = th * s.P, py = ty + th - 22, I = s.P * s.V;
      D.box(g, tx, ty, tw, th, { s: g.k.mute, w: 2.5, r: 6 }); D.box(g, tx + 2, ty + th - wl, tw - 4, wl - 2, { f: g.k.accent, fa: .4, r: 4 });
      for (let i = 0; i < 3; i++) { const wx = tx + 6 + ((t * 18 + i * 30) % (tw - 12)); D.ln(g, [[wx, ty + th - wl + 4], [wx + 10, ty + th - wl + 4]], { c: g.k.accent, w: 1.5 }); }
      const x2 = .92 * W; D.ln(g, [[tx + tw, py - 9], [x2, py - 9]], { c: g.k.mute, w: 2.5 }); D.ln(g, [[tx + tw, py + 9], [x2, py + 9]], { c: g.k.mute, w: 2.5 });
      const vx = .62 * W, gap = 2 + s.V * 7; D.box(g, vx, py - 20, 12, 20 - gap, { f: g.k.ink, r: 2 }); D.box(g, vx, py + gap, 12, 20 - gap, { f: g.k.ink, r: 2 });
      D.flow(g, D.path([[tx + tw, py], [x2, py]]), t, .12 + I * .9, Math.max(3, Math.round(4 + s.V * 8)), g.k.accent, 2.2 + I * 2.4, 1);
      D.tx(g, "Voltage = pressure", tx, H - 26, { sz: 11, c: g.k.mute }); D.tx(g, "Resistance = valve", vx - 20, py - 30, { sz: 11, c: g.k.mute }); D.tx(g, "Current = flow", x2, py + 36, { sz: 11, c: g.k.mute, al: "right" });
      D.tx(g, "More pressure or a wider valve means more flow", W / 2, H - 6, { al: "center", sz: 12, w: 600, c: g.k.accent });
    }
  });

  /* ---------- ground reference ---------- */
  SC.ref = p => ({
    h: 220, ui: [{ t: "seg", k: "gd", l: "Choose which point is ground (0 V)", val: 0, opts: [[0, "Bottom"], [1, "Middle"], [2, "Top"]] }],
    draw(g, t, s) {
      const W = g.W, H = g.H, x = W * .3, ys = [H * .8, H * .5, H * .2], pot = [0, 4.5, 9];
      D.part(g, "bat", x, ys[0], x, ys[1], { label: "4.5 V", side: -1, off: 26, body: 18 }); D.part(g, "bat", x, ys[1], x, ys[2], { label: "4.5 V", side: -1, off: 26, body: 18 });
      ["Bottom", "Middle", "Top"].forEach((n, i) => {
        const v = pot[i] - pot[s.gd], on = i === s.gd; D.dot(g, x, ys[i], on ? 7 + Math.sin(t * 5) : 5, on ? g.k.good : g.k.signal);
        D.ln(g, [[x, ys[i]], [x + 40, ys[i]]], { c: g.k.line, w: 1.5 }); if (on) D.gnd(g, x + 40, ys[i]);
        D.tx(g, (v > 0 ? "+" : v < 0 ? "−" : "") + D.num(Math.abs(v), 1) + " V", W * .62, ys[i] + 5, { sz: 18, w: 700, mono: true, c: on ? g.k.good : v < 0 ? g.k.bad : g.k.ink }); D.tx(g, n + (on ? " (ground)" : ""), W * .62, ys[i] - 14, { sz: 11, c: g.k.mute });
      });
      D.tx(g, "Between top and bottom it is always 9 V", W / 2, H - 6, { al: "center", sz: 12, w: 600, c: g.k.accent });
    }
  });

  /* ---------- wire resistance ---------- */
  SC.wire = p => ({
    h: 200, ui: [{ t: "range", k: "L", l: "Length", min: 1, max: 100, step: 1, val: 10, fmt: v => v + " m" }, { t: "range", k: "d", l: "Thickness (diameter)", min: .2, max: 2, step: .1, val: .5, fmt: v => D.num(v, 1) + " mm" }],
    draw(g, t, s) {
      const W = g.W, H = g.H, A = Math.PI * Math.pow(s.d / 2000, 2), r = 1.68e-8 * s.L / A, len = W * (.3 + s.L / 100 * .6), th = 6 + s.d / 2 * 44, x0 = (W - len) / 2, y0 = H * .4;
      D.box(g, x0, y0 - th / 2, len, th, { f: "#b87333", fa: .85, r: th / 2 }); D.box(g, x0, y0 - th / 2, len, th, { s: g.k.mute, w: 1.5, r: th / 2 });
      const n = Math.round(len / 14 * (th / 20 + .4)); for (let i = 0; i < n; i++) { const u = ((i / n) + t * (.1 / (1 + r * .6))) % 1, yy = y0 + ((i * 37) % 100 / 100 - .5) * (th - 8); D.dot(g, x0 + 6 + u * (len - 12), yy, 2.2, g.k.accent); }
      D.tx(g, "R = ρ × L ÷ A  (copper)", W / 2, H - 52, { al: "center", sz: 12, c: g.k.mute }); D.tx(g, "R = " + D.si(r, "Ω"), W / 2, H - 26, { al: "center", sz: 20, w: 700, mono: true, c: g.k.accent });
      D.tx(g, "Longer wire: more resistance. Thicker wire: less.", W / 2, H - 6, { al: "center", sz: 12, c: g.k.mute });
    }
  });

  /* ---------- colour bands ---------- */
  SC.bands = p => {
    const C = [["Black", "#151515"], ["Brown", "#7b4a2a"], ["Red", "#d33a30"], ["Orange", "#f2800f"], ["Yellow", "#eed21a"], ["Green", "#2a9d45"], ["Blue", "#2a62e0"], ["Violet", "#8a3fc0"], ["Grey", "#8c8c8c"], ["White", "#f0f0f0"]];
    const b = p.start || [1, 0, 2], bump = i => { b[i] = (b[i] + 1) % 10; };
    return {
      h: 210, ui: [{ t: "btn", l: "Band 1", k: "b0", fn: () => bump(0) }, { t: "btn", l: "Band 2", k: "b1", fn: () => bump(1) }, { t: "btn", l: "Multiplier", k: "b2", fn: () => bump(2) }],
      tap(x, y, s, g) { const bx = [.36, .46, .56].map(f => f * g.W); bx.forEach((q, i) => { if (Math.abs(x - q) < 18) bump(i); }); },
      draw(g, t) {
        const W = g.W, H = g.H, cy = H * .3, x0 = W * .2, x1 = W * .8;
        D.ln(g, [[W * .06, cy], [W * .94, cy]], { c: g.k.mute, w: 3 }); D.box(g, x0, cy - 22, x1 - x0, 44, { f: "#d9c6a0", r: 22 });
        [.36, .46, .56].forEach((f, i) => { D.box(g, f * W - 6, cy - 22, 12, 44, { f: C[b[i]][1], r: 2 }); if (i === 0 && !g.rm) D.tx(g, "tap", f * W, cy - 28, { al: "center", sz: 9, c: g.k.mute }); });
        D.box(g, .68 * W - 5, cy - 22, 10, 44, { f: "#d4af37", r: 2 });
        const v = (b[0] * 10 + b[1]) * Math.pow(10, b[2]);
        D.tx(g, C[b[0]][0] + " · " + C[b[1]][0] + " · ×10^" + b[2] + " (" + C[b[2]][0] + ")", W / 2, cy + 50, { al: "center", sz: 12, c: g.k.mute });
        D.tx(g, D.si(v, "Ω") + " ±5%", W / 2, cy + 82, { al: "center", sz: 24, w: 700, mono: true, c: g.k.accent });
        for (let i = 0; i < 10; i++) { const x = W * .1 + i * (W * .8 / 9); D.box(g, x - 13, H - 40, 26, 18, { f: C[i][1], r: 4, s: g.k.line, w: 1 }); D.tx(g, String(i), x, H - 8, { al: "center", sz: 11, mono: true, c: g.k.mute }); }
      }
    };
  };

  /* ---------- Ohm triangle ---------- */
  SC.otri = p => ({
    h: 230, ui: [{ t: "seg", k: "c", l: "Cover one to find it", val: "I", opts: [["V", "V"], ["I", "I"], ["R", "R"]] }],
    draw(g, t, s) {
      const W = g.W, H = g.H, cx = W / 2, top = 22, bot = H - 82, hw = Math.min(110, W * .3);
      g.c.beginPath(); g.c.moveTo(cx, top); g.c.lineTo(cx + hw, bot); g.c.lineTo(cx - hw, bot); g.c.closePath(); g.c.fillStyle = g.k.soft; g.c.fill(); g.c.strokeStyle = g.k.accent; g.c.lineWidth = 3; g.c.stroke();
      D.ln(g, [[cx - hw * .5, (top + bot) / 2 + 12], [cx + hw * .5, (top + bot) / 2 + 12]], { c: g.k.accent, w: 2 }); D.ln(g, [[cx, (top + bot) / 2 + 12], [cx, bot]], { c: g.k.accent, w: 2 });
      const pos = { V: [cx, top + 60], I: [cx - hw * .5, bot - 18], R: [cx + hw * .5, bot - 18] }, val = { V: "9 V", I: "20 mA", R: "450 Ω" };
      ["V", "I", "R"].forEach(k => { const c = k === s.c; D.tx(g, c ? "?" : k, pos[k][0], pos[k][1], { al: "center", sz: c ? 34 + Math.sin(t * 5) * 2 : 30, w: 800, c: c ? g.k.signal : g.k.ink }); if (!c) D.tx(g, val[k], pos[k][0], pos[k][1] + 18, { al: "center", sz: 11, c: g.k.mute, mono: true }); });
      const f = { V: "V = I × R = 0.02 × 450 = 9 V", I: "I = V ÷ R = 9 ÷ 450 = 20 mA", R: "R = V ÷ I = 9 ÷ 0.02 = 450 Ω" }[s.c];
      D.tx(g, f, cx, H - 40, { al: "center", sz: 15, w: 700, mono: true, c: g.k.accent });
    }
  });

  /* ---------- power / heating ---------- */
  SC.glow = p => {
    const rating = p.rating || .25; const sm = [];
    return {
      h: 220, ui: [{ t: "range", k: "V", l: "Voltage", min: 1, max: 24, step: 1, val: p.V || 5, fmt: v => v + " V" }, { t: "range", k: "R", l: "Resistance", min: 10, max: 1000, step: 10, val: p.R || 100, fmt: v => v + " Ω" }],
      draw(g, t, s) {
        const W = g.W, H = g.H, P = s.V * s.V / s.R, hot = P > rating, cy = H * .3;
        D.part(g, "res", W * .1, cy, W * .9, cy, { body: 120, glow: Math.min(1, P / rating * .5), c: g.k.ink });
        if (hot && !g.rm && Math.random() < .35) sm.push({ x: W * .3 + Math.random() * W * .4, y: cy - 14, a: 1 });
        for (let i = sm.length - 1; i >= 0; i--) { const q = sm[i]; q.y -= 1; q.a -= .02; if (q.a <= 0) { sm.splice(i, 1); continue; } g.c.globalAlpha = q.a * .6; D.dot(g, q.x + Math.sin(q.y * .2) * 4, q.y, 4 + (1 - q.a) * 6, g.k.mute); g.c.globalAlpha = 1; }
        D.tx(g, "Rated " + rating + " W", W * .5, cy + 34, { al: "center", sz: 11, c: g.k.mute });
        const bx = 20, bw = W - 40, by = H * .6; D.box(g, bx, by, bw, 14, { f: g.k.soft, r: 7 }); D.box(g, bx, by, Math.max(4, bw * Math.min(1, P / (rating * 2))), 14, { f: hot ? g.k.bad : g.k.good, r: 7 });
        D.ln(g, [[bx + bw / 2, by - 6], [bx + bw / 2, by + 20]], { c: g.k.ink, w: 2 }); D.tx(g, "rating", bx + bw / 2, by + 32, { al: "center", sz: 10, c: g.k.mute });
        D.tx(g, "P = V² ÷ R = " + D.num(s.V * s.V, 0) + " ÷ " + s.R + " = " + D.num(P, 2) + " W", W / 2, H - 30, { al: "center", sz: 14, w: 700, mono: true, c: hot ? g.k.bad : g.k.accent });
        D.tx(g, hot ? "Over the rating: it overheats" : "Within the rating", W / 2, H - 10, { al: "center", sz: 12, w: 600, c: hot ? g.k.bad : g.k.good });
      }
    };
  };

  /* ---------- multimeter ---------- */
  SC.meter = p => ({
    h: 270, ui: [{ t: "seg", k: "m", l: "Measure", val: p.m || "V", opts: [["V", "Volts"], ["A", "Amps"], ["R", "Ohms"]] }, { t: "seg", k: "ok", l: "Probes", val: 1, opts: [[1, "Placed correctly"], [0, "Placed wrong"]] }],
    draw(g, t, s) {
      const W = g.W, H = g.H, xl = .14 * W, xr = .86 * W, yt = 22, yb = 118, red = "#d33a30"; let reading = "", msg = "", flow = true, short = false, pts = null;
      const live = !(s.m === "R" && s.ok), I = live ? .02 : 0;
      if (s.m === "V") { if (s.ok) { reading = "9.00 V"; msg = "In parallel: probes touch both ends of the part"; pts = [[xr, yt + 20], [xr, yb - 20]]; } else { reading = "9.0 V"; msg = "In series: the meter blocks the current, circuit stops"; flow = false; pts = [[xl + 50, yt], [xl + 90, yt]]; } }
      else if (s.m === "A") { if (s.ok) { reading = "20.0 mA"; msg = "In series: the current flows through the meter"; pts = [[W / 2 - 18, yt], [W / 2 + 18, yt]]; } else { reading = "FUSE"; msg = "Across the battery is a short circuit. Never do this."; short = true; pts = [[xl, yt + 30], [xl, yb - 30]]; } }
      else { if (s.ok) { reading = "450 Ω"; msg = "Power off, probes across the resistor"; flow = false; pts = [[xr, yt + 20], [xr, yb - 20]]; } else { reading = "Err"; msg = "Never measure resistance on a live circuit"; pts = [[xr, yt + 20], [xr, yb - 20]]; } }
      const P = D.path(rect(g, xl, yt, xr, yb)), gapA = s.m === "A" && s.ok;
      if (gapA) { D.ln(g, [[xl, yt], [W / 2 - 18, yt]]); D.ln(g, [[W / 2 + 18, yt], [xr, yt]]); } else D.ln(g, [[xl, yt], [xr, yt]]);
      D.ln(g, [[xl, yb], [xr, yb]]); D.part(g, "bat", xl, yb, xl, yt, { c: live ? g.k.ink : g.k.mute, label: live ? "9 V" : "off", off: -26 }); D.part(g, "res", xr, yt, xr, yb, { label: "450 Ω", side: -1, off: 30, glow: live && !short ? .3 : 0 });
      if (flow && live) D.flow(g, P, t, short ? .9 : sp(I) * .9, 12, short ? g.k.bad : g.k.accent, 3, -1);
      const mx = W / 2 - 54, my = 152, mw = 108, mh = 84; D.box(g, mx, my, mw, mh, { f: g.k.surface, s: g.k.ink, w: 2.5, r: 12 });
      D.box(g, mx + 10, my + 10, mw - 20, 28, { f: g.k.soft, r: 5 }); D.tx(g, reading, mx + mw / 2, my + 30, { al: "center", sz: 17, w: 700, mono: true, c: short ? g.k.bad : g.k.ink });
      D.tx(g, { V: "V", A: "A", R: "Ω" }[s.m], mx + mw / 2, my + 62, { al: "center", sz: 16, w: 700, c: g.k.accent }); D.dot(g, mx + 22, my + mh, 5, red); D.dot(g, mx + mw - 22, my + mh, 5, g.k.ink);
      if (pts) { D.ln(g, [[mx + 22, my + mh], [mx + 6, my + mh + 16], [pts[0][0], pts[0][1]]], { c: red, w: 2.4 }); D.ln(g, [[mx + mw - 22, my + mh], [mx + mw - 6, my + mh + 16], [pts[1][0], pts[1][1]]], { c: g.k.ink, w: 2.4 }); pts.forEach((q, i) => D.dot(g, q[0], q[1], 4, i ? g.k.ink : red)); }
      D.tx(g, msg, W / 2, H - 6, { al: "center", sz: 12, w: 600, c: s.ok ? g.k.accent : g.k.bad });
    }
  });

  /* ---------- capacitor charge / discharge ---------- */
  SC.cap = p => {
    let vc = 0, tp = 0, charging = true, hold = 0, user = false, hist = [], v0 = 0;
    return {
      h: 270,
      ui: [{ t: "range", k: "R", l: "Resistance", min: 1, max: 100, step: 1, val: p.R || 10, fmt: v => v + " kΩ" }, { t: "range", k: "C", l: "Capacitance", min: 1, max: 470, step: 1, val: p.C || 100, fmt: v => v + " µF" }, { t: "btn", k: "ch", l: "Flip switch: charge / discharge", fn: () => { user = true; charging = !charging; tp = 0; hist = []; hold = 0; v0 = vc; } }],
      draw(g, t, s) {
        const W = g.W, H = g.H, tau = s.R * s.C / 1000, Vs = 5; tp += g.dt * (g.rm ? 0 : 1.25);
        if (tp < 5) { vc = charging ? Vs - (Vs - v0) * Math.exp(-tp) : v0 * Math.exp(-tp); hist.push([tp, vc]); } else { hold += g.dt; if (hold > 1.3 && !user) { charging = !charging; v0 = vc; tp = 0; hist = []; hold = 0; } }
        const i = (charging ? 1 : -1) * Math.exp(-Math.min(tp, 5)) * (Vs / (s.R * 1e3));
        const y = 34, xa = W * .17, xb = W * .5, xc = W * .78;
        D.part(g, "bat", xa, y + 44, xa, y, { label: "5 V", off: -26 }); D.part(g, "res", xa, y, xb, y, { label: s.R + " kΩ", side: -1, off: 22, glow: Math.abs(i) / (Vs / (s.R * 1e3)) * .0 });
        D.ln(g, [[xb, y], [xc, y]]); D.part(g, "cap", xc, y, xc, y + 44, { label: s.C + " µF", side: 1, off: -36, charge: vc > .8 });
        D.ln(g, [[xa, y + 44], [xc, y + 44]]);
        const P = D.path([[xa, y + 44], [xa, y], [xc, y], [xc, y + 44], [xa, y + 44]]), fl = Math.abs(i) / (Vs / (s.R * 1e3));
        if (fl > .03) D.flow(g, P, t, (.15 + .5 * fl) * (i >= 0 ? 1 : -1), Math.round(4 + 8 * fl), g.k.accent, 3, 1);
        const bx = W * .62, by = y + 60, bw = W * .34, bh = 12; D.tx(g, "Capacitor voltage", 14, by + 11, { sz: 11, c: g.k.mute }); D.tx(g, D.num(vc, 2) + " V", W - 14, by + 11, { al: "right", sz: 13, w: 700, mono: true });
        const gx0 = 44, gx1 = W - 14, gy0 = H - 28, gy1 = by + 38, X = q => gx0 + q / 5 * (gx1 - gx0), Y = v => gy0 - v / Vs * (gy0 - gy1);
        D.ln(g, [[gx0, gy1], [gx0, gy0], [gx1, gy0]], { c: g.k.mute, w: 1.5 });
        [0, .632 * Vs, Vs].forEach((v, k) => { D.ln(g, [[gx0, Y(v)], [gx1, Y(v)]], { c: g.k.line, w: 1 }); D.tx(g, ["0", "63%", "100%"][k], gx0 - 5, Y(v) + 4, { al: "right", sz: 10, c: g.k.mute, mono: true }); });
        for (let q = 0; q <= 5; q++) D.tx(g, q ? D.si(q * tau, "s").replace(" ", "") : "0", X(q), gy0 + 14, { al: "center", sz: 10, c: g.k.mute, mono: true });
        const ideal = []; for (let q = 0; q <= 5.001; q += .1) ideal.push([X(q), Y(charging ? Vs * (1 - Math.exp(-q)) : Vs * Math.exp(-q))]);
        if (hist.length) { D.ln(g, hist.map(h => [X(h[0]), Y(h[1])]), { c: g.k.accent, w: 3.2 }); const l = hist[hist.length - 1]; D.dot(g, X(l[0]), Y(l[1]), 5.5, g.k.signal); }
        D.tx(g, "τ = R × C = " + D.si(tau, "s"), gx1, gy1 - 6, { al: "right", sz: 12, w: 700, c: g.k.accent });
        if (p.focus === "dc" && tp > 4.5 && charging) D.tx(g, "Fully charged: no current. A capacitor blocks DC.", W / 2, by + 11, { al: "center", sz: 11, w: 700, c: g.k.good });
      }
    };
  };

  /* ---------- inductor spike ---------- */
  SC.ind = p => {
    let closed = true, tOpen = -9, I = 0, Vv = 0, hi = [], hv = [], acc = 0, spike = 0, dioded = false;
    return {
      h: 270,
      ui: [{ t: "tog", k: "d", l: "Flyback diode", val: false }, { t: "btn", k: "o", l: "Open switch", fn: () => { if (closed) { closed = false; spike = 1; } } }, { t: "btn", k: "c", l: "Close switch", fn: () => { closed = true; } }],
      draw(g, t, s) {
        const W = g.W, H = g.H, dt = g.dt; if (s.d !== dioded) { dioded = s.d; }
        if (closed) { I += (1 - I) * Math.min(1, dt / .5); Vv = 1 * Math.exp(-I * 3); Vv = (1 - I) * 1; } else { if (dioded) { I += (0 - I) * Math.min(1, dt / .6); Vv = -.1; } else { Vv = spike > .02 ? -12 * spike : 0; I = Math.max(0, I - dt * 14); } }
        spike = Math.max(0, spike - dt * 2.2); acc += dt; if (acc > .03) { acc = 0; hi.push(I); hv.push(clamp(Vv, -1.2, 1.2)); if (hi.length > 160) { hi.shift(); hv.shift(); } }
        const xa = W * .1, xs = W * .4, xi = W * .72, y = 30, yb = 96;
        D.part(g, "bat", xa, yb, xa, y, { label: "9 V", off: -26 }); D.part(g, "sw", xa, y, xs + 26, y, { on: closed, body: 44 }); D.part(g, "ind", xs + 26, y, xi + 50, y, { label: "coil", side: -1, off: 22, body: 50 });
        D.ln(g, [[xi + 50, y], [W - 16, y], [W - 16, yb], [xa, yb]]);
        if (dioded) { const dx = W * .66; D.ln(g, [[dx, y], [dx, y + 16]]); D.part(g, "diode", dx, y + 16, dx, yb - 16, { body: 24 }); D.ln(g, [[dx, yb - 16], [dx, yb]]); D.tx(g, "diode", dx + 14, (y + yb) / 2 + 4, { sz: 10, c: g.k.mute }); }
        if (!closed && !dioded && spike > .2) { for (let i = 0; i < 6; i++) { const q = xs + 10 + Math.random() * 14; D.ln(g, [[q, y - 4], [q + (Math.random() - .5) * 20, y - 20 - Math.random() * 12]], { c: g.k.signal, w: 2 }); } D.tx(g, "SPIKE", xs + 26, y - 30, { al: "center", sz: 12, w: 800, c: g.k.bad }); }
        const pl = (arr, y0, hh, col, lab) => { const x0 = 14, w = W - 28; D.ln(g, [[x0, y0 + hh], [x0 + w, y0 + hh]], { c: g.k.line, w: 1 }); D.tx(g, lab, x0, y0 - 2, { sz: 11, c: col, w: 700 }); D.ln(g, arr.map((v, i) => [x0 + i / 160 * w, y0 + hh - (v + 1.2) / 2.4 * hh]), { c: col, w: 2.6 }); };
        pl(hi.map(v => v * 1.0), 124, 56, g.k.accent, "Current"); pl(hv.map(v => v), 198, 56, g.k.signal, "Coil voltage");
        if (!closed) D.tx(g, dioded ? "The diode gives the current a safe path" : "Cutting the current makes a huge voltage", W / 2, H - 2, { al: "center", sz: 11, w: 700, c: dioded ? g.k.good : g.k.bad });
        else D.tx(g, "Current builds up slowly in the coil", W / 2, H - 2, { al: "center", sz: 11, w: 700, c: g.k.mute });
      }
    };
  };

  /* ---------- AC waveforms ---------- */
  SC.ac = p => {
    const m = p.mode || "sine";
    const ui = m === "mains" ? [{ t: "seg", k: "r", l: "Outlet", val: 230, opts: [[230, "230 V · 50 Hz"], [120, "120 V · 60 Hz"]] }] : [{ t: "range", k: "V", l: "Peak voltage", min: 1, max: 12, step: 1, val: p.V || 10, fmt: v => v + " V" }].concat(m === "sine" ? [{ t: "range", k: "f", l: "Frequency (slow motion)", min: .5, max: 3, step: .1, val: 1, fmt: v => D.num(v, 1) + " Hz" }] : [{ t: "tog", k: "dc", l: "DC with equal heating", val: true }]);
    return {
      h: 240, ui,
      draw(g, t, s) {
        const W = g.W, H = g.H, mains = m === "mains", Vp = mains ? s.r * Math.SQRT2 : s.V, f = mains ? (s.r === 230 ? 1 : 1.2) : (s.f || 1), rms = Vp / Math.SQRT2;
        const x0 = 40, x1 = W - 14, cy = H / 2 - 4, sc = (H / 2 - 40) / Math.max(12, Vp * 1.05), X = u => x0 + u * (x1 - x0), Y = v => cy - v * sc;
        D.ln(g, [[x0, cy], [x1, cy]], { c: g.k.mute, w: 1.5 }); D.ln(g, [[x0, 14], [x0, H - 40]], { c: g.k.mute, w: 1.5 });
        const pts = []; for (let i = 0; i <= 200; i++) { const u = i / 200; pts.push([X(u), Y(Vp * Math.sin(TAU * (u * 2 * f - t * .3 * f)))]); }
        if (m === "rms") { D.box(g, x0, Y(rms), x1 - x0, 2 * rms * sc, { f: g.k.signal, fa: .12, r: 0 }); }
        D.ln(g, pts, { c: g.k.accent, w: 3.2 });
        const lbl = (v, tx, col, dash) => { D.ln(g, [[x0, Y(v)], [x1, Y(v)]], { c: col, w: 1.5, d: dash ? [5, 4] : null }); D.tx(g, tx, x1 - 2, Y(v) - 5, { al: "right", sz: 11, w: 600, c: col }); };
        lbl(Vp, "peak " + D.num(Vp, 0) + " V", g.k.good, 1); lbl(-Vp, "−" + D.num(Vp, 0) + " V", g.k.good, 1);
        if (m !== "sine") { lbl(rms, "RMS " + D.num(rms, mains ? 0 : 1) + " V", g.k.signal, 0); if (m === "rms" && s.dc) { lbl(-rms, "", g.k.signal, 0); } }
        if (m === "sine") { D.arrow(g, x0 + 10, Y(Vp), x0 + 10, Y(-Vp), { c: g.k.mute, sz: 6, w: 1.2 }); D.arrow(g, x0 + 10, Y(-Vp), x0 + 10, Y(Vp), { c: g.k.mute, sz: 6, w: 1.2 }); D.tx(g, "peak-to-peak " + D.num(2 * Vp, 0) + " V", x0 + 18, cy + 34, { sz: 11, c: g.k.mute }); }
        const txt = m === "sine" ? "One cycle takes T = 1 ÷ f. Peak is the biggest voltage." : m === "rms" ? "RMS = peak ÷ √2 = " + D.num(Vp, 0) + " × 0.707 = " + D.num(rms, 2) + " V" : "A " + s.r + " V outlet really swings to " + D.num(Vp, 0) + " V";
        D.tx(g, txt, W / 2, H - 14, { al: "center", sz: 13, w: 700, c: g.k.accent });
      }
    };
  };

  /* ---------- RC filter, animated ---------- */
  SC.filt = p => {
    const hp = p.mode === "hp", fc = 1591.5;
    return {
      h: 260, ui: [{ t: "range", k: "e", l: "Signal frequency", min: 1, max: 5, step: .02, val: p.e || (hp ? 2.4 : 3.8), fmt: v => D.si(Math.pow(10, v), "Hz") }],
      draw(g, t, s) {
        const W = g.W, H = g.H, f = Math.pow(10, s.e), r = f / fc, gain = hp ? r / Math.sqrt(1 + r * r) : 1 / Math.sqrt(1 + r * r), cyc = 1.5 + (s.e - 1) * 1.1, ph = hp ? Math.PI / 2 - Math.atan(r) : -Math.atan(r);
        const x0 = 14, x1 = W - 14, hh = 38, top = 56;
        const wave = (cy, a, phs, col, lab) => { const pts = []; for (let i = 0; i <= 160; i++) { const u = i / 160; pts.push([x0 + u * (x1 - x0), cy - a * hh * Math.sin(TAU * (cyc * u - t * .4) + phs)]); } D.ln(g, [[x0, cy], [x1, cy]], { c: g.k.line, w: 1 }); D.ln(g, pts, { c: col, w: 3 }); D.tx(g, lab, x0, cy - hh - 4, { sz: 11, w: 700, c: col }); };
        wave(top, 1, 0, g.k.mute, "Input (always the same size)"); wave(top + 2 * hh + 18, gain, ph, g.k.accent, "Output: " + D.num(gain * 100, 0) + "% of the input");
        const by = top + 2 * hh + 56, bx0 = 40, bw = W - 54, bh = H - by - 18, X = e => bx0 + (e - 1) / 4 * bw, Y = v => by + bh - v * bh;
        D.ln(g, [[bx0, by], [bx0, by + bh], [bx0 + bw, by + bh]], { c: g.k.mute, w: 1.5 }); D.tx(g, "gain", 6, by + 8, { sz: 10, c: g.k.mute });
        const pts = []; for (let e = 1; e <= 5.001; e += .05) { const rr = Math.pow(10, e) / fc; pts.push([X(e), Y(hp ? rr / Math.sqrt(1 + rr * rr) : 1 / Math.sqrt(1 + rr * rr))]); } D.ln(g, pts, { c: g.k.signal, w: 2.6 });
        D.ln(g, [[X(Math.log10(fc)), by], [X(Math.log10(fc)), by + bh]], { c: g.k.good, w: 1.5, d: [4, 3] }); D.tx(g, "cutoff 1.6 kHz", X(Math.log10(fc)) + 4, by + 10, { sz: 10, c: g.k.good, w: 700 });
        D.dot(g, X(s.e), Y(gain), 6 + Math.sin(t * 5), g.k.accent);
        D.tx(g, (hp ? "High-pass: " : "Low-pass: ") + (gain > .9 ? "passes this frequency" : gain < .3 ? "blocks this frequency" : "partly passes"), W / 2, H - 2, { al: "center", sz: 12, w: 700, c: g.k.accent });
      }
    };
  };

  /* ---------- diodes and LEDs ---------- */
  SC.diode = p => {
    const m = p.mode || "valve";
    const ui = m === "valve" ? [{ t: "range", k: "V", l: "Battery voltage", min: 0, max: 3, step: .05, val: 2, fmt: v => D.num(v, 2) + " V" }, { t: "tog", k: "rev", l: "Battery", val: false, on: "reversed", off: "forward" }] : [{ t: "range", k: "R", l: "Series resistor", min: 100, max: 1000, step: 10, val: p.R || 330, fmt: v => v + " Ω" }];
    return {
      h: 230, ui,
      draw(g, t, s) {
        const W = g.W, H = g.H, xl = .14 * W, xr = .86 * W, yt = 44, yb = 130; let I = 0, VS = 5, Vf = .7, kind = "diode";
        if (m === "valve") { VS = s.V; I = s.rev ? 0 : Math.max(0, (VS - .7) / 100); } else { VS = 5; Vf = 2; kind = "led"; I = (VS - Vf) / s.R; }
        const P = D.path(rect(g, xl, yt, xr, yb)), bad = m === "led" && I > .02;
        D.ln(g, [[xl, yb], [xr, yb]]); D.ln(g, [[xr, yt], [xr, yb]]);
        if (m === "valve") { D.part(g, "bat", s.rev ? xl : xl, s.rev ? yt : yb, s.rev ? xl : xl, s.rev ? yb : yt, { label: D.num(VS, 2) + " V", off: -28 }); D.part(g, "diode", xl, yt, xr, yt, { label: "diode", side: -1, off: 24, body: 30 }); D.part(g, "res", xr, yt, xr, yb, { label: "100 Ω", side: -1, off: 30 }); }
        else { D.part(g, "bat", xl, yb, xl, yt, { label: "5 V", off: -28 }); D.part(g, "res", xl, yt, W * .55, yt, { label: s.R + " Ω", side: -1, off: 22 }); D.ln(g, [[W * .55, yt], [xr, yt]]); D.part(g, "led", xr, yt, xr, yb, { glow: bad ? 1 : I / .02 * .9, label: "LED", side: -1, off: 34, body: 34 }); }
        if (I > 0) D.flow(g, P, t, sp(I * 20), 12, bad ? g.k.bad : g.k.accent, 3, -1);
        if (m === "valve" && s.rev && VS > 0) { D.tx(g, "✕", W / 2, yt - 18, { al: "center", sz: 22, w: 800, c: g.k.bad }); }
        const txt = m === "valve" ? (s.rev ? "Reversed: the diode blocks everything" : VS < .7 ? "Below 0.7 V the diode stays off" : "On: the diode drops about 0.7 V, the rest goes to the resistor") : "R = (5 − 2) ÷ I.  Now I = " + D.num(I * 1000, 1) + " mA" + (bad ? ": too much, the LED burns out" : "");
        D.tx(g, txt, W / 2, H - 38, { al: "center", sz: 12, w: 700, c: bad || (m === "valve" && s.rev) ? g.k.bad : g.k.accent });
        if (m === "led") D.tx(g, "Safe range for a small LED is about 2 to 20 mA", W / 2, H - 16, { al: "center", sz: 11, c: g.k.mute });
      }
    };
  };

  /* ---------- rectifier ---------- */
  SC.rect = p => ({
    h: 250, ui: [{ t: "seg", k: "w", l: "", val: p.w || "f", opts: [["h", "Half-wave"], ["f", "Full-wave bridge"]] }, { t: "range", k: "C", l: "Smoothing capacitor", min: 0, max: 100, step: 1, val: p.C == null ? 40 : p.C, fmt: v => v < 1 ? "none" : v + " µF" }],
    draw(g, t, s) {
      const W = g.W, H = g.H, x0 = 14, x1 = W - 14, N = 300, cy1 = 56, cy2 = H - 80, A = 36, cyc = 3, tau = s.C > 0 ? s.C / 100 * 1.2 : 0, out = [];
      let v = 0, dtp = 1 / N * cyc * 2; for (let i = -N; i <= N; i++) { const u = i / N, a = Math.sin(TAU * (cyc * u - t * .25)), r = s.w === "f" ? Math.abs(a) : Math.max(0, a); const dec = tau > 0 ? Math.exp(-dtp / (tau * .5)) : 0; v = Math.max(r, v * dec); if (i >= 0) out.push(v); }
      D.ln(g, [[x0, cy1], [x1, cy1]], { c: g.k.line, w: 1 }); D.ln(g, [[x0, cy2], [x1, cy2]], { c: g.k.line, w: 1 });
      const pin = []; for (let i = 0; i <= N; i++) { const u = i / N; pin.push([x0 + u * (x1 - x0), cy1 - A * Math.sin(TAU * (cyc * u - t * .25))]); } D.ln(g, pin, { c: g.k.mute, w: 2.4 }); D.tx(g, "AC in", x0, cy1 - A - 4, { sz: 11, w: 700, c: g.k.mute });
      D.ln(g, out.map((q, i) => [x0 + i / N * (x1 - x0), cy2 + 0 - q * A * 1.2]), { c: g.k.accent, w: 3.2 }); D.tx(g, "DC out" + (tau > 0 ? " (smoothed)" : " (bumpy)"), x0, cy2 - A * 1.2 - 6, { sz: 11, w: 700, c: g.k.accent });
      let mn = 1, mx = 0; out.forEach(q => { mn = Math.min(mn, q); mx = Math.max(mx, q); });
      D.tx(g, "Ripple: " + D.num((mx - mn) * 100, 0) + "% of peak", W / 2, H - 26, { al: "center", sz: 13, w: 700, c: g.k.accent }); D.tx(g, s.w === "f" ? "Both halves of the wave are used: ripple at 2× line frequency" : "Only the positive half is used", W / 2, H - 8, { al: "center", sz: 11, c: g.k.mute });
    }
  });

  /* ---------- transistors ---------- */
  SC.bjt = p => {
    const m = p.mode || "bjt"; let t0 = -9;
    const ui = m === "bjt" ? [{ t: "range", k: "ib", l: "Base current", min: 0, max: .25, step: .01, val: .08, fmt: v => D.num(v, 2) + " mA" }]
      : m === "mos" ? [{ t: "range", k: "vg", l: "Gate voltage", min: 0, max: 5, step: .1, val: 0, fmt: v => D.num(v, 1) + " V" }]
        : [{ t: "tog", k: "pin", l: "MCU pin", val: false, on: "HIGH", off: "LOW" }, { t: "seg", k: "ld", l: "Load", val: "lamp", opts: [["lamp", "Lamp"], ["motor", "Motor"]] }, { t: "tog", k: "fd", l: "Flyback diode", val: false }];
    return {
      h: 260, ui, onui(s, k, g) { if (k === "pin" && !s.pin) t0 = g.t; },
      draw(g, t, s) {
        const W = g.W, H = g.H;
        if (m === "bjt") {
          const cx = W * .34, cy = H * .42, Ic = Math.min(100 * s.ib, 20), sat = 100 * s.ib > 20;
          D.ln(g, [[cx - 80, cy], [cx - 14, cy]]); D.ln(g, [[cx - 14, cy - 22], [cx - 14, cy + 22]], { w: 4 }); D.ln(g, [[cx - 14, cy - 10], [cx + 20, cy - 34], [cx + 20, cy - 70]]); D.ln(g, [[cx - 14, cy + 10], [cx + 20, cy + 34], [cx + 20, cy + 70]]);
          g.c.beginPath(); g.c.moveTo(cx + 20, cy + 34); g.c.lineTo(cx + 9, cy + 30); g.c.lineTo(cx + 15, cy + 21); g.c.fillStyle = g.k.ink; g.c.fill();
          D.tx(g, "B", cx - 84, cy - 8, { sz: 11, c: g.k.mute, al: "right" }); D.tx(g, "C", cx + 28, cy - 62, { sz: 11, c: g.k.mute }); D.tx(g, "E", cx + 28, cy + 66, { sz: 11, c: g.k.mute });
          if (s.ib > .005) D.flow(g, D.path([[cx - 80, cy], [cx - 14, cy]]), t, .5, 2, g.k.signal, 2.2, 1);
          if (Ic > .1) D.flow(g, D.path([[cx + 20, cy - 70], [cx + 20, cy - 34], [cx + 20, cy + 34], [cx + 20, cy + 70]]), t, .1 + Ic / 20 * .5, Math.round(3 + Ic / 2), g.k.accent, 2 + Ic / 7, 1);
          const bx = W * .66, bh = H * .62, by = 22; [[s.ib / .25, "Ib", g.k.signal, D.num(s.ib, 2) + " mA"], [Ic / 20, "Ic", g.k.accent, D.num(Ic, 1) + " mA"]].forEach((q, i) => { const x = bx + i * 56; D.box(g, x, by, 36, bh, { f: g.k.soft, r: 6 }); D.box(g, x, by + bh * (1 - q[0]), 36, bh * q[0], { f: q[2], r: 6 }); D.tx(g, q[1], x + 18, by + bh + 14, { al: "center", sz: 12, w: 700 }); D.tx(g, q[3], x + 18, by - 4, { al: "center", sz: 10, mono: true, c: g.k.mute }); });
          D.tx(g, sat ? "Saturated: Ic is limited by the load" : "Ic = β × Ib = 100 × " + D.num(s.ib, 2) + " mA = " + D.num(Ic, 1) + " mA", W / 2, H - 24, { al: "center", sz: 13, w: 700, c: sat ? g.k.bad : g.k.accent }); D.tx(g, s.ib < .006 ? "Cutoff: switched off" : sat ? "" : "A small base current controls a big collector current", W / 2, H - 6, { al: "center", sz: 11, c: g.k.mute });
        } else if (m === "mos") {
          const on = s.vg >= 2, k = on ? Math.min(1, (s.vg - 2) / 3 + .25) : 0, cx = W * .38, cy = H * .42;
          D.ln(g, [[cx - 90, cy], [cx - 30, cy]]); D.ln(g, [[cx - 30, cy - 26], [cx - 30, cy + 26]], { w: 4 }); D.ln(g, [[cx - 16, cy - 30], [cx - 16, cy - 14]], { w: 4, c: on ? g.k.accent : g.k.mute }); D.ln(g, [[cx - 16, cy - 8], [cx - 16, cy + 8]], { w: 4, c: on ? g.k.accent : g.k.mute }); D.ln(g, [[cx - 16, cy + 14], [cx - 16, cy + 30]], { w: 4, c: on ? g.k.accent : g.k.mute });
          D.ln(g, [[cx - 16, cy - 22], [cx + 20, cy - 22], [cx + 20, cy - 70]]); D.ln(g, [[cx - 16, cy + 22], [cx + 20, cy + 22], [cx + 20, cy + 70]]);
          D.tx(g, "G", cx - 94, cy - 8, { al: "right", sz: 11, c: g.k.mute }); D.tx(g, "D", cx + 28, cy - 62, { sz: 11, c: g.k.mute }); D.tx(g, "S", cx + 28, cy + 66, { sz: 11, c: g.k.mute });
          if (on) D.flow(g, D.path([[cx + 20, cy - 70], [cx + 20, cy + 70]]), t, .15 + k * .5, Math.round(3 + k * 8), g.k.accent, 2 + k * 3, 1);
          else D.tx(g, "✕", cx + 20, cy + 4, { al: "center", sz: 20, c: g.k.bad, w: 800 });
          const bx = W * .66, by = 22, bh = H * .62; D.box(g, bx, by, 36, bh, { f: g.k.soft, r: 6 }); D.box(g, bx, by + bh * (1 - s.vg / 5), 36, bh * s.vg / 5, { f: g.k.signal, r: 6 }); const ty = by + bh * (1 - 2 / 5); D.ln(g, [[bx - 6, ty], [bx + 42, ty]], { c: g.k.good, w: 2, d: [4, 3] }); D.tx(g, "threshold 2 V", bx + 46, ty + 4, { sz: 10, c: g.k.good, w: 700 }); D.tx(g, "Vgs", bx + 18, by + bh + 14, { al: "center", sz: 12, w: 700 });
          D.tx(g, on ? "Channel open: current flows, very low resistance" : "Below the threshold: the channel is closed", W / 2, H - 24, { al: "center", sz: 13, w: 700, c: on ? g.k.accent : g.k.bad }); D.tx(g, "No gate current: the voltage alone controls it", W / 2, H - 6, { al: "center", sz: 11, c: g.k.mute });
        } else {
          const rail = 20, xl = W * .62, ym = H * .5, mx = W * .06, on = s.pin;
          D.tx(g, "+5 V", xl + 14, rail + 4, { sz: 11, w: 700 }); D.ln(g, [[xl - 20, rail], [xl + 10, rail]]); D.ln(g, [[xl, rail], [xl, rail + 8]]);
          D.part(g, s.ld === "lamp" ? "lamp" : "ind", xl, rail + 8, xl, ym - 30, { glow: on ? 1 : 0, label: s.ld === "lamp" ? "" : "motor coil", side: 1, off: -40, body: 40 });
          if (s.fd) { const dx = xl + 46; D.ln(g, [[xl, rail + 14], [dx, rail + 14]]); D.part(g, "diode", dx, rail + 14, dx, ym - 36, { body: 22 }); D.ln(g, [[dx, ym - 36], [xl, ym - 36]]); }
          D.ln(g, [[xl, ym - 30], [xl, ym - 12]]); D.ln(g, [[xl - 14, ym - 12], [xl + 14, ym - 12]], { w: 3, c: on ? g.k.accent : g.k.mute }); D.ln(g, [[xl - 14, ym - 4], [xl + 14, ym - 4]], { w: 3 });
          D.ln(g, [[xl - 14, ym + 8], [xl, ym + 8], [xl, ym + 30]]); D.gnd(g, xl, ym + 30);
          D.box(g, mx, ym - 20, 66, 40, { f: g.k.surface, s: g.k.ink, w: 2 }); D.tx(g, "MCU", mx + 33, ym - 2, { al: "center", sz: 12, w: 700 }); D.tx(g, on ? "HIGH" : "LOW", mx + 33, ym + 13, { al: "center", sz: 10, c: on ? g.k.good : g.k.mute, w: 700 });
          D.ln(g, [[mx + 66, ym], [xl - 40, ym], [xl - 40, ym - 8], [xl - 14, ym - 8]], { c: on ? g.k.accent : g.k.ink }); D.part(g, "res", xl - 40, ym, xl - 40, ym + 64, { body: 36, label: "10k pull-down", side: -1, off: 14, sz: 10 }); D.gnd(g, xl - 40, ym + 64);
          if (on) D.flow(g, D.path([[xl, rail + 8], [xl, ym + 30]]), t, .5, 5, g.k.accent, 3, 1);
          const since = t - t0; if (!on && since < 1.3 && !g.rm) { if (s.ld === "motor" && !s.fd) { D.tx(g, "⚡ Voltage spike!", W / 2, H - 46, { al: "center", sz: 14, w: 800, c: g.k.bad }); } else if (s.ld === "motor") { D.tx(g, "The diode absorbs the spike", W / 2, H - 46, { al: "center", sz: 13, w: 800, c: g.k.good }); } }
          D.tx(g, "Low-side switch: the load sits between +5 V and the transistor", W / 2, H - 8, { al: "center", sz: 11, c: g.k.mute });
        }
      }
    };
  };

  /* ---------- op-amps ---------- */
  SC.opamp = p => {
    const m = p.mode || "inv", rail = 5;
    const ui = (m === "inv" || m === "noninv") ? [{ t: "range", k: "Rf", l: "Rf", min: 1, max: m === "inv" ? 100 : 90, step: 1, val: p.Rf || (m === "inv" ? 10 : 9), fmt: v => v + " kΩ" }, { t: "range", k: "A", l: "Input size", min: .1, max: 1.5, step: .05, val: .4, fmt: v => D.num(v, 2) + " V" }]
      : m === "open" ? [{ t: "range", k: "vp", l: "V+ input", min: 0, max: 1, step: .001, val: .52, fmt: v => D.num(v, 3) + " V" }, { t: "range", k: "vn", l: "V− input", min: 0, max: 1, step: .001, val: .5, fmt: v => D.num(v, 3) + " V" }]
        : m === "fb" ? [{ t: "range", k: "vp", l: "V+ input", min: -3, max: 3, step: .1, val: 1.5, fmt: v => D.num(v, 1) + " V" }, { t: "tog", k: "fb", l: "Feedback", val: true }]
          : m === "buffer" ? [{ t: "tog", k: "buf", l: "Buffer", val: false }]
            : m === "comp" ? [{ t: "tog", k: "hy", l: "Hysteresis", val: !!p.hy }] : [];
    return {
      h: 270, ui,
      draw(g, t, s) {
        const W = g.W, H = g.H, cx = W * .4, cy = H * .24, ink = g.k.ink;
        const tri = () => { D.ln(g, [[cx - 28, cy - 32], [cx - 28, cy + 32], [cx + 32, cy], [cx - 28, cy - 32]], { w: 2.4 }); D.tx(g, "−", cx - 22, cy - 12, { sz: 15, w: 700 }); D.tx(g, "+", cx - 22, cy + 22, { sz: 15, w: 700 }); D.ln(g, [[cx + 32, cy], [cx + 76, cy]]); };
        const plot = (vi, vo, y0, hh, lab) => {
          const x0 = 14, x1 = W - 14, sc = hh / 2 / (rail * 1.1); D.ln(g, [[x0, y0], [x1, y0]], { c: g.k.line, w: 1 }); [-rail, rail].forEach(v => D.ln(g, [[x0, y0 - v * sc], [x1, y0 - v * sc]], { c: g.k.bad, w: 1, d: [3, 4] })); D.tx(g, "+5 V rail", x1, y0 - rail * sc - 3, { al: "right", sz: 9, c: g.k.bad });
          const a = [], b = []; for (let i = 0; i <= 200; i++) { const u = i / 200, tt = (u * 3 - t * .5); a.push([x0 + u * (x1 - x0), y0 - vi(tt) * sc]); b.push([x0 + u * (x1 - x0), y0 - vo(tt, vi) * sc]); }
          D.ln(g, a, { c: g.k.mute, w: 2 }); D.ln(g, b, { c: g.k.accent, w: 3 }); D.tx(g, lab, x0, y0 - hh / 2 - 4, { sz: 11, w: 700, c: g.k.ink });
        };
        const sine = A => tt => A * Math.sin(TAU * tt);
        if (m === "inv" || m === "noninv") {
          const gain = m === "inv" ? -s.Rf / 10 : 1 + s.Rf / 10; tri();
          if (m === "inv") { D.ln(g, [[10, cy - 17], [cx - 70, cy - 17]]); D.part(g, "res", cx - 70, cy - 17, cx - 28, cy - 17, { body: 26, label: "Rin 10k", side: -1, off: 14, sz: 10 }); D.ln(g, [[cx - 28, cy + 17], [cx - 40, cy + 17], [cx - 40, cy + 40]]); D.gnd(g, cx - 40, cy + 40); D.ln(g, [[cx + 54, cy], [cx + 54, cy - 52], [cx - 44, cy - 52], [cx - 44, cy - 17]]); D.part(g, "res", cx + 54, cy - 52, cx - 44, cy - 52, { body: 40, label: "Rf " + s.Rf + "k", side: -1, off: 14, sz: 10 }); D.tx(g, "Vin", 10, cy - 24, { sz: 10, c: g.k.mute }); }
          else { D.ln(g, [[10, cy + 17], [cx - 28, cy + 17]]); D.tx(g, "Vin", 10, cy + 10, { sz: 10, c: g.k.mute }); D.ln(g, [[cx + 54, cy], [cx + 54, cy - 52], [cx - 44, cy - 52], [cx - 44, cy - 17], [cx - 28, cy - 17]]); D.part(g, "res", cx + 54, cy - 52, cx - 44, cy - 52, { body: 40, label: "Rf " + s.Rf + "k", side: -1, off: 14, sz: 10 }); D.part(g, "res", cx - 44, cy - 17, cx - 44, cy + 36, { body: 22, label: "Rg 10k", side: 1, off: -22, sz: 10 }); D.gnd(g, cx - 44, cy + 36); }
          D.tx(g, "Vout", cx + 80, cy + 4, { sz: 10, c: g.k.mute });
          plot(sine(s.A), (tt, vi) => clamp(gain * vi(tt), -rail, rail), H - 76, 100, ""); const clip = Math.abs(gain * s.A) > rail;
          D.tx(g, "gain = " + (m === "inv" ? "−Rf ÷ Rin = −" + D.num(s.Rf / 10, 1) : "1 + Rf ÷ Rg = " + D.num(gain, 1)) + (clip ? "  (clipped by the supply)" : ""), W / 2, H - 6, { al: "center", sz: 13, w: 700, c: clip ? g.k.bad : g.k.accent });
        } else if (m === "follow") {
          tri(); D.ln(g, [[10, cy + 17], [cx - 28, cy + 17]]); D.ln(g, [[cx + 54, cy], [cx + 54, cy - 44], [cx - 40, cy - 44], [cx - 40, cy - 17], [cx - 28, cy - 17]]); D.tx(g, "Vin", 10, cy + 10, { sz: 10, c: g.k.mute }); D.tx(g, "Vout", cx + 80, cy + 4, { sz: 10, c: g.k.mute });
          plot(sine(1.5), (tt, vi) => vi(tt), H - 76, 100, "Output copies the input"); D.tx(g, "Gain = 1, but with very high input and low output impedance", W / 2, H - 6, { al: "center", sz: 12, w: 700, c: g.k.accent });
        } else if (m === "buffer") {
          const src = (tt) => 1.5 * Math.sin(TAU * tt), buf = s.buf;
          D.part(g, "box", 14, cy, 90, cy, { txt: "Sensor", body: 60 }); D.part(g, "res", 90, cy, 150, cy, { label: "100 kΩ", side: -1, off: 20, sz: 10, body: 44 }); D.tx(g, "(its own resistance)", 94, cy + 38, { sz: 9, c: g.k.mute });
          if (buf) { D.part(g, "box", 150, cy, 220, cy, { txt: "Buffer", body: 54 }); D.ln(g, [[220, cy], [W - 70, cy]]); } else D.ln(g, [[150, cy], [W - 70, cy]]);
          D.part(g, "res", W - 40, cy - 28, W - 40, cy + 36, { label: "1 kΩ load", side: -1, off: 36, sz: 10, body: 30 }); D.ln(g, [[W - 70, cy], [W - 40, cy], [W - 40, cy - 28]]); D.gnd(g, W - 40, cy + 36);
          plot(src, (tt, vi) => buf ? vi(tt) : vi(tt) * 1 / 101, H - 76, 100, "Voltage at the load"); D.tx(g, buf ? "Buffered: the full signal reaches the load" : "Unbuffered: the load pulls the signal down to 1%", W / 2, H - 6, { al: "center", sz: 12, w: 700, c: buf ? g.k.good : g.k.bad });
        } else if (m === "comp") {
          tri(); D.ln(g, [[10, cy - 17], [cx - 28, cy - 17]]); D.tx(g, "Vin", 10, cy - 24, { sz: 10, c: g.k.mute }); D.ln(g, [[cx - 28, cy + 17], [cx - 50, cy + 17]]); D.tx(g, "threshold 0 V", cx - 52, cy + 34, { sz: 10, c: g.k.mute }); D.tx(g, "no feedback", cx + 30, cy - 38, { sz: 10, c: g.k.mute });
          const vin = tt => 2.6 * Math.sin(TAU * tt * .5) + .5 * Math.sin(TAU * tt * 9.1) + .35 * Math.sin(TAU * tt * 23.3), hy = s.hy ? .9 : 0, y0 = H - 76, hh = 100, x0 = 14, x1 = W - 14, sc = hh / 2 / 5.5;
          D.ln(g, [[x0, y0], [x1, y0]], { c: g.k.line, w: 1 }); if (hy) { [hy, -hy].forEach(v => D.ln(g, [[x0, y0 - v * sc], [x1, y0 - v * sc]], { c: g.k.signal, w: 1.4, d: [4, 3] })); }
          const a = [], b = []; let st = null, flips = 0; for (let i = 0; i <= 240; i++) { const u = i / 240, tt = u * 3 - t * .4, v = vin(tt); if (st === null) st = v > 0 ? 1 : -1; const ns = hy ? (v > hy ? 1 : v < -hy ? -1 : st) : (v > 0 ? 1 : -1); if (ns !== st) flips++; st = ns; a.push([x0 + u * (x1 - x0), y0 - v * sc]); b.push([x0 + u * (x1 - x0), y0 - st * 4 * sc]); }
          D.ln(g, a, { c: g.k.mute, w: 1.8 }); D.ln(g, b, { c: g.k.accent, w: 3 }); D.tx(g, flips > 6 && !hy ? "Output chatters near the threshold" : s.hy ? "Hysteresis: two thresholds, a clean output" : "Output flips whenever Vin crosses 0 V", W / 2, H - 6, { al: "center", sz: 12, w: 700, c: flips > 6 && !hy ? g.k.bad : g.k.accent });
        } else if (m === "open") {
          const d = s.vp - s.vn, vo = clamp(d * 1e5, -rail, rail); tri(); D.ln(g, [[10, cy - 17], [cx - 28, cy - 17]]); D.ln(g, [[10, cy + 17], [cx - 28, cy + 17]]);
          D.tx(g, "V− " + D.num(s.vn, 3) + " V", 10, cy - 24, { sz: 11, mono: true }); D.tx(g, "V+ " + D.num(s.vp, 3) + " V", 10, cy + 40, { sz: 11, mono: true }); D.tx(g, "Vout " + D.num(vo, 1) + " V", cx + 80, cy + 4, { sz: 13, w: 700, mono: true, c: Math.abs(vo) >= rail ? g.k.bad : g.k.accent });
          const bx = 40, by = H * .5 + 14, bw = W - 80; D.box(g, bx, by, bw, 14, { f: g.k.soft, r: 7 }); D.box(g, bx + bw / 2, by, bw / 2 * vo / rail, 14, { f: Math.abs(vo) >= rail ? g.k.bad : g.k.accent, r: 4 }); D.ln(g, [[bx + bw / 2, by - 6], [bx + bw / 2, by + 20]], { c: g.k.ink, w: 2 });
          D.tx(g, "−5 V", bx, by + 34, { sz: 10, c: g.k.mute }); D.tx(g, "+5 V", bx + bw, by + 34, { sz: 10, c: g.k.mute, al: "right" });
          D.wrap(g, "Difference " + D.num(d * 1000, 1) + " mV × gain 100,000 = " + D.num(d * 1e5, 0) + " V. The real output cannot exceed the supply, so it is stuck at the rail.", 14, H - 54, W - 28, 16, { sz: 13, w: 600, c: g.k.accent });
        } else if (m === "fb") {
          const vn = s.fb ? clamp(s.vp, -rail, rail) : 0, vo = s.fb ? clamp(s.vp, -rail, rail) : clamp((s.vp - 0) * 1e5, -rail, rail); tri(); D.ln(g, [[10, cy + 17], [cx - 28, cy + 17]]); D.tx(g, "V+ " + D.num(s.vp, 1) + " V", 10, cy + 40, { sz: 11, mono: true });
          if (s.fb) D.ln(g, [[cx + 54, cy], [cx + 54, cy - 48], [cx - 40, cy - 48], [cx - 40, cy - 17], [cx - 28, cy - 17]], { c: g.k.accent }); else { D.ln(g, [[cx - 28, cy - 17], [cx - 50, cy - 17], [cx - 50, cy - 8]]); D.gnd(g, cx - 50, cy - 8); }
          if (s.fb && !g.rm) D.flow(g, D.path([[cx + 54, cy], [cx + 54, cy - 48], [cx - 40, cy - 48], [cx - 40, cy - 17]]), t, .3, 5, g.k.accent, 2.4, 1);
          const rows = [["V+", s.vp, g.k.ink], ["V−", vn, g.k.signal], ["Vout", vo, g.k.accent]]; rows.forEach((r, i) => { const y = H * .52 + i * 30; D.tx(g, r[0], 20, y + 12, { sz: 13, w: 700 }); const bw = W - 120, x = 64, z = x + bw / 2; D.box(g, x, y, bw, 14, { f: g.k.soft, r: 7 }); D.box(g, Math.min(z, z + bw / 2 * r[1] / rail), y, Math.abs(bw / 2 * r[1] / rail), 14, { f: r[2], r: 4 }); D.tx(g, D.num(r[1], 1) + " V", W - 14, y + 12, { al: "right", sz: 12, mono: true }); });
          D.tx(g, s.fb ? "Feedback: the output adjusts until V− = V+" : "No feedback: V− stays at 0 V and the output hits a rail", W / 2, H - 6, { al: "center", sz: 12, w: 700, c: s.fb ? g.k.good : g.k.bad });
        }
      }
    };
  };
})();
