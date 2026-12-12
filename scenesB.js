/* Faraday scenes, part B: digital, microcontrollers, embedded software. */
"use strict";
(function () {
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- binary / hex ---------- */
  SC.bits = p => {
    const m = p.mode || "bin"; let b = p.bits ? p.bits.slice() : [0, 0, 0, 0, 1, 0, 1, 1], auto = 0, last = 0;
    const val = () => b.reduce((a, x) => a * 2 + x, 0);
    const ui = m === "range" ? [{ t: "range", k: "n", l: "Number of bits", min: 1, max: 16, step: 1, val: 8, fmt: v => v + " bits" }] : [{ t: "tog", k: "auto", l: "Count up", val: false }, { t: "btn", k: "clr", l: "Clear", fn: () => { b = [0, 0, 0, 0, 0, 0, 0, 0]; } }];
    return {
      h: m === "range" ? 210 : 220, ui,
      tap(x, y, s, g) { if (m === "range") return; const bw = (g.W - 28) / 8, i = Math.floor((x - 14) / bw); if (i >= 0 && i < 8 && y > 40 && y < 130) b[i] ^= 1; },
      draw(g, t, s) {
        const W = g.W, H = g.H;
        if (m === "range") {
          const n = s.n, N = Math.pow(2, n), cell = (W - 28) / 16;
          for (let i = 0; i < 16; i++) { const on = i < n; D.box(g, 14 + i * cell + 1, 22, cell - 3, 34, { f: on ? g.k.accent : g.k.soft, r: 5 }); D.tx(g, on ? "1" : "", 14 + i * cell + cell / 2, 44, { al: "center", sz: 12, w: 700, c: "#fff", mono: true }); }
          D.tx(g, N.toLocaleString() + " values", W / 2, 104, { al: "center", sz: 28, w: 800, c: g.k.accent, mono: true }); D.tx(g, "0 to " + (N - 1).toLocaleString(), W / 2, 128, { al: "center", sz: 14, c: g.k.mute, mono: true });
          const ex = { 8: "one byte", 10: "a typical ADC", 12: "a good ADC", 16: "a high-end ADC or a timer" }[n]; if (ex) D.tx(g, "Common: " + ex, W / 2, 156, { al: "center", sz: 12, c: g.k.good, w: 700 });
          D.tx(g, "N bits give 2ᴺ values", W / 2, H - 10, { al: "center", sz: 12, c: g.k.mute }); return;
        }
        if (s.auto && !g.rm) { auto += g.dt; if (auto > .45) { auto = 0; let v = (val() + 1) % 256; for (let i = 7; i >= 0; i--) { b[i] = v & 1; v >>= 1; } } }
        const bw = (W - 28) / 8, v = val();
        for (let i = 0; i < 8; i++) {
          const x = 14 + i * bw, on = b[i]; D.box(g, x + 2, 40, bw - 4, 64, { f: on ? g.k.accent : g.k.soft, r: 8 }); D.tx(g, String(on), x + bw / 2, 82, { al: "center", sz: 26, w: 800, c: on ? "#fff" : g.k.mute, mono: true }); D.tx(g, String(Math.pow(2, 7 - i)), x + bw / 2, 124, { al: "center", sz: 11, c: g.k.mute, mono: true });
          if (m === "hex" && i % 4 === 0) { D.ln(g, [[x + 4, 30], [x + bw * 4 - 4, 30]], { c: g.k.signal, w: 3 }); D.tx(g, "0x" + ((v >> (i === 0 ? 4 : 0)) & 15).toString(16).toUpperCase(), x + bw * 2, 22, { al: "center", sz: 14, w: 800, c: g.k.signal, mono: true }); }
        }
        D.tx(g, "tap a bit to flip it", W / 2, 148, { al: "center", sz: 10, c: g.k.mute });
        D.tx(g, "Decimal " + v + "   ·   Hex 0x" + v.toString(16).toUpperCase().padStart(2, "0") + "   ·   Binary " + b.join(""), W / 2, H - 14, { al: "center", sz: 13, w: 700, mono: true, c: g.k.accent });
      }
    };
  };

  /* ---------- logic gates ---------- */
  SC.gate = p => {
    const m = p.mode || "gates"; let A = 1, B = 0;
    const F = { AND: (a, b) => a & b, OR: (a, b) => a | b, NOT: a => 1 - a, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b };
    const ui = [{ t: "tog", k: "a", l: "A", val: true, on: "1", off: "0" }].concat(m !== "cmos" ? [{ t: "tog", k: "b", l: "B", val: false, on: "1", off: "0" }] : []);
    if (m === "gates") ui.push({ t: "seg", k: "g", l: "", val: p.gate || "AND", opts: (p.gates || ["AND", "OR", "NOT", "NAND", "NOR", "XOR"]).map(x => [x, x]) });
    if (m === "cmos") { ui.length = 0; ui.push({ t: "tog", k: "a", l: "Input", val: false, on: "HIGH", off: "LOW" }); }
    const lamp = (g, x, y, on, lab) => { D.dot(g, x, y, 14, on ? g.k.signal : g.k.soft); D.dot(g, x, y, 14, "rgba(0,0,0,0)"); g.c.beginPath(); g.c.arc(x, y, 14, 0, TAU); g.c.strokeStyle = g.k.ink; g.c.lineWidth = 2; g.c.stroke(); D.tx(g, on ? "1" : "0", x, y + 5, { al: "center", sz: 14, w: 800, mono: true, c: on ? "#1a1200" : g.k.mute }); if (lab) D.tx(g, lab, x, y + 30, { al: "center", sz: 10, c: g.k.mute }); };
    return {
      h: m === "gates" ? 250 : 230, ui,
      draw(g, t, s) {
        const W = g.W, H = g.H, a = s.a ? 1 : 0, b = s.b ? 1 : 0;
        if (m === "gates") {
          const gt = s.g, o = gt === "NOT" ? F.NOT(a) : F[gt](a, b), cx = W * .42, cy = 70;
          D.ln(g, [[W * .08, cy - (gt === "NOT" ? 0 : 18)], [cx - 36, cy - (gt === "NOT" ? 0 : 18)]], { c: a ? g.k.accent : g.k.mute, w: 3 }); if (gt !== "NOT") D.ln(g, [[W * .08, cy + 18], [cx - 36, cy + 18]], { c: b ? g.k.accent : g.k.mute, w: 3 });
          D.box(g, cx - 36, cy - 32, 72, 64, { f: g.k.surface, s: g.k.ink, w: 2.4 }); D.tx(g, gt, cx, cy + 5, { al: "center", sz: 16, w: 800 });
          D.ln(g, [[cx + 36, cy], [W * .74, cy]], { c: o ? g.k.signal : g.k.mute, w: 3 }); lamp(g, W * .8, cy, o, "output"); D.tx(g, "A " + a, W * .08, cy - (gt === "NOT" ? 8 : 26), { sz: 12, w: 800, mono: true, c: g.k.accent }); if (gt !== "NOT") D.tx(g, "B " + b, W * .08, cy + 38, { sz: 12, w: 800, mono: true, c: g.k.accent });
          const rows = gt === "NOT" ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]], ty = 124, rh = 21; D.tx(g, gt === "NOT" ? "A  out" : "A  B  out", W / 2, ty - 6, { al: "center", sz: 11, c: g.k.mute, mono: true });
          rows.forEach((r, i) => { const on = gt === "NOT" ? r[0] === a : r[0] === a && r[1] === b, ov = gt === "NOT" ? F.NOT(r[0]) : F[gt](r[0], r[1]); if (on) D.box(g, W / 2 - 54, ty + i * rh, 108, rh - 3, { f: g.k.accent, fa: .18, r: 5 }); D.tx(g, r.join("  ") + "   " + ov, W / 2, ty + 14 + i * rh, { al: "center", sz: 13, w: on ? 800 : 400, mono: true }); });
          D.tx(g, { AND: "Output is 1 only when all inputs are 1", OR: "Output is 1 when any input is 1", NOT: "Flips the bit", NAND: "AND, then flipped. Builds every other gate", NOR: "OR, then flipped", XOR: "Output is 1 when the inputs differ" }[gt], W / 2, H - 6, { al: "center", sz: 12, w: 700, c: g.k.accent });
        } else if (m === "demorgan") {
          const l = F.NAND(a, b), r = F.OR(1 - a, 1 - b), eq = l === r;
          D.tx(g, "NOT(A AND B)", W * .08, 44, { sz: 14, w: 800 }); D.tx(g, "A=" + a + ", B=" + b + " → " + "NOT(" + (a & b) + ") = " + l, W * .08, 66, { sz: 12, mono: true, c: g.k.mute }); lamp(g, W * .86, 52, l, "");
          D.tx(g, "(NOT A) OR (NOT B)", W * .08, 118, { sz: 14, w: 800 }); D.tx(g, (1 - a) + " OR " + (1 - b) + " = " + r, W * .08, 140, { sz: 12, mono: true, c: g.k.mute }); lamp(g, W * .86, 126, r, "");
          D.box(g, W * .3, 168, W * .4, 28, { f: eq ? g.k.good : g.k.bad, fa: .2, s: eq ? g.k.good : g.k.bad, r: 14 }); D.tx(g, eq ? "Always equal" : "different", W / 2, 187, { al: "center", sz: 13, w: 800, c: eq ? g.k.good : g.k.bad }); D.tx(g, "De Morgan: invert the inputs, swap AND with OR, invert the output", W / 2, H - 6, { al: "center", sz: 11, c: g.k.mute });
        } else if (m === "simplify") {
          const l = (a & b) | (a & (1 - b)); D.tx(g, "A·B + A·B'", W * .08, 44, { sz: 15, w: 800 }); D.tx(g, "(" + a + "·" + b + ") + (" + a + "·" + (1 - b) + ") = " + ((a & b)) + " + " + (a & (1 - b)) + " = " + l, W * .08, 66, { sz: 12, mono: true, c: g.k.mute }); lamp(g, W * .86, 52, l, "");
          D.tx(g, "A", W * .08, 118, { sz: 15, w: 800 }); D.tx(g, "A = " + a, W * .08, 140, { sz: 12, mono: true, c: g.k.mute }); lamp(g, W * .86, 126, a, "");
          D.tx(g, "Factor out A: A·(B + B') = A·1 = A", W / 2, 186, { al: "center", sz: 13, w: 800, c: g.k.good }); D.tx(g, "Toggle A and B: the two circuits always agree", W / 2, H - 6, { al: "center", sz: 11, c: g.k.mute });
        } else {
          const hi = a === 1, cx = W * .46; D.tx(g, "VDD", cx + 30, 20, { sz: 11, w: 700 }); D.ln(g, [[cx, 24], [cx, 40]]);
          const box = (y, lab, on) => { D.box(g, cx - 34, y, 68, 40, { f: on ? g.k.accent : g.k.soft, fa: on ? .25 : 1, s: on ? g.k.accent : g.k.mute, w: 2.4 }); D.tx(g, lab, cx, y + 24, { al: "center", sz: 12, w: 700 }); D.tx(g, on ? "ON" : "OFF", cx + 44, y + 24, { sz: 11, w: 800, c: on ? g.k.good : g.k.bad }); };
          box(40, "P-type", !hi); D.ln(g, [[cx, 80], [cx, 100]]); box(100, "N-type", hi); D.ln(g, [[cx, 140], [cx, 154]]); D.gnd(g, cx, 154);
          D.ln(g, [[cx, 90], [W - 60, 90]], { c: g.k.signal, w: 2.6 }); lamp(g, W - 40, 90, !hi, "out"); D.ln(g, [[24, 90], [cx - 50, 90], [cx - 50, 60], [cx - 34, 60]], { w: 2 }); D.ln(g, [[cx - 50, 90], [cx - 50, 120], [cx - 34, 120]], { w: 2 }); D.tx(g, hi ? "HIGH" : "LOW", 24, 82, { sz: 11, w: 700, c: g.k.accent });
          if (!g.rm) D.flow(g, D.path(hi ? [[cx, 90], [cx, 154]] : [[cx, 24], [cx, 90]]), t, .5, 3, g.k.accent, 3, 1);
          D.tx(g, "Only one transistor conducts, so no steady current flows", W / 2, H - 6, { al: "center", sz: 12, w: 700, c: g.k.accent });
        }
      }
    };
  };

  /* ---------- sequential logic ---------- */
  SC.seq = p => {
    const m = p.mode || "dff"; let Q = 0, Dv = 0, hist = [], acc = 0, ctr = 0, tk = 0, sh = [0, 0, 0, 0, 0, 0, 0, 0], sin = 1, lastEdge = -1;
    const ui = m === "latch" ? [{ t: "btn", k: "s", l: "Press SET", fn: () => { Q = 1; } }, { t: "btn", k: "r", l: "Press RESET", fn: () => { Q = 0; } }]
      : m === "dff" ? [{ t: "btn", k: "d", l: "Flip D", fn: () => { Dv ^= 1; } }]
        : m === "counter" ? [{ t: "range", k: "hz", l: "Clock speed", min: .5, max: 6, step: .5, val: 2, fmt: v => v + " Hz" }]
          : m === "shift" ? [{ t: "btn", k: "si", l: "Flip serial input", fn: () => { sin ^= 1; } }]
            : m === "setup" ? [{ t: "range", k: "d", l: "Data changes (before / after the edge)", min: -6, max: 4, step: .5, val: p.d == null ? -4 : p.d, fmt: v => v < 0 ? Math.abs(v) + " ns before" : v + " ns after" }]
              : [{ t: "range", k: "dl", l: "Slowest logic path", min: 1, max: 12, step: .5, val: 5, fmt: v => v + " ns" }, { t: "range", k: "f", l: "Clock frequency", min: 20, max: 400, step: 10, val: 100, fmt: v => v + " MHz" }];
    return {
      h: m === "dff" ? 240 : 230, ui,
      draw(g, t, s) {
        const W = g.W, H = g.H;
        if (m === "latch") {
          D.box(g, W * .3, 34, W * .4, 70, { f: g.k.surface, s: g.k.ink, w: 2.4 }); D.tx(g, "SR latch", W / 2, 62, { al: "center", sz: 14, w: 800 }); D.tx(g, "feedback loop", W / 2, 82, { al: "center", sz: 11, c: g.k.mute }); D.ln(g, [[W * .3, 54], [W * .1, 54]], { c: g.k.mute, w: 2.4 }); D.ln(g, [[W * .3, 86], [W * .1, 86]], { c: g.k.mute, w: 2.4 }); D.tx(g, "S", W * .1, 48, { sz: 11 }); D.tx(g, "R", W * .1, 80, { sz: 11 });
          D.ln(g, [[W * .7, 70], [W * .86, 70]], { c: Q ? g.k.signal : g.k.mute, w: 3 }); D.dot(g, W * .9, 70, 16, Q ? g.k.signal : g.k.soft); D.tx(g, "Q=" + Q, W * .9, 75, { al: "center", sz: 12, w: 800, c: Q ? "#1a1200" : g.k.mute, mono: true });
          D.wrap(g, "SET makes Q = 1. RESET makes Q = 0. Release both and the loop keeps its last value. That is one bit of memory.", 16, 150, W - 32, 18, { sz: 13, w: 600, c: g.k.accent }); return;
        }
        if (m === "dff") {
          const per = 1.6; acc += g.dt; const clk = (t % per) < per / 2 ? 1 : 0; if (clk && lastEdge !== Math.floor(t / per)) { lastEdge = Math.floor(t / per); Q = Dv; }
          if (acc > .04) { acc = 0; hist.push([clk, Dv, Q]); if (hist.length > 150) hist.shift(); }
          const lanes = [["CLK", 0, g.k.mute], ["D", 1, g.k.signal], ["Q", 2, g.k.accent]], x0 = 40, x1 = W - 10, top = 24, lh = 58;
          lanes.forEach((L, i) => { const y = top + i * lh, hi = y + 8, lo = y + lh - 16; D.tx(g, L[0], 6, y + lh / 2, { sz: 12, w: 800, c: L[2] }); D.ln(g, hist.map((h, k) => [x0 + k / 150 * (x1 - x0), h[L[1]] ? hi : lo]).reduce((a, q, k, arr) => { if (k && arr[k - 1][1] !== q[1]) a.push([q[0], arr[k - 1][1]]); a.push(q); return a; }, []), { c: L[2], w: 2.8 }); });
          D.tx(g, "Q only changes on the rising edge of CLK", W / 2, H - 28, { al: "center", sz: 13, w: 700, c: g.k.accent }); D.tx(g, "Flip D any time: Q waits for the next rising edge", W / 2, H - 8, { al: "center", sz: 11, c: g.k.mute }); return;
        }
        if (m === "counter") {
          tk += g.dt * s.hz; if (tk >= 1) { tk -= 1; ctr = (ctr + 1) % 16; }
          for (let i = 0; i < 4; i++) { const on = (ctr >> (3 - i)) & 1, x = W * .12 + i * (W * .19); D.box(g, x, 44, W * .16, 62, { f: on ? g.k.accent : g.k.soft, r: 10 }); D.tx(g, String(on), x + W * .08, 85, { al: "center", sz: 28, w: 800, c: on ? "#fff" : g.k.mute, mono: true }); D.tx(g, "×" + (8 >> i), x + W * .08, 124, { al: "center", sz: 11, c: g.k.mute, mono: true }); }
          D.dot(g, W * .9, 76, 12 + (tk < .2 ? 4 : 0), tk < .2 ? g.k.signal : g.k.soft); D.tx(g, "CLK", W * .9, 106, { al: "center", sz: 10, c: g.k.mute });
          D.tx(g, "Count = " + ctr, W / 2, 168, { al: "center", sz: 24, w: 800, mono: true, c: g.k.accent }); D.tx(g, ctr === 15 ? "Next pulse wraps back to 0" : "A 4-bit counter goes 0 to 15, then wraps", W / 2, H - 8, { al: "center", sz: 12, c: g.k.mute });
          return;
        }
        if (m === "shift") {
          tk += g.dt * 1.4; if (tk >= 1) { tk -= 1; sh.unshift(sin); sh.pop(); }
          const bw = (W - 40) / 8; D.tx(g, "Serial in: " + sin, 14, 30, { sz: 13, w: 700, c: g.k.signal, mono: true }); D.arrow(g, 18, 42, 18 + 18, 60, { c: g.k.signal, sz: 6 });
          sh.forEach((v, i) => { const x = 20 + i * bw; D.box(g, x + 2, 66, bw - 6, 46, { f: v ? g.k.accent : g.k.soft, r: 8 }); D.tx(g, String(v), x + bw / 2 - 1, 96, { al: "center", sz: 20, w: 800, c: v ? "#fff" : g.k.mute, mono: true }); D.tx(g, "Q" + i, x + bw / 2 - 1, 128, { al: "center", sz: 10, c: g.k.mute, mono: true }); });
          D.tx(g, "Each clock pulse moves every bit one place right", W / 2, 170, { al: "center", sz: 13, w: 700, c: g.k.accent }); D.tx(g, "Serial in, parallel out: 1 wire becomes 8", W / 2, H - 8, { al: "center", sz: 12, c: g.k.mute });
          return;
        }
        if (m === "setup") {
          const d = s.d, bad = d >= -2 && d <= 1, x0 = 30, x1 = W - 20, X = ns => x0 + (ns + 8) / 14 * (x1 - x0), cy = 60, dy = 130;
          D.box(g, X(-2), 20, X(1) - X(-2), 140, { f: g.k.signal, fa: .16, r: 0 }); D.tx(g, "setup", X(-1), 34, { al: "center", sz: 10, w: 700, c: g.k.signal }); D.tx(g, "hold", X(.5) + 4, 34, { al: "center", sz: 10, w: 700, c: g.k.signal });
          D.ln(g, [[x0, cy + 18], [X(0), cy + 18], [X(0), cy - 18], [x1, cy - 18]], { c: g.k.mute, w: 2.8 }); D.tx(g, "CLK", 4, cy + 4, { sz: 11, w: 800, c: g.k.mute }); D.ln(g, [[X(0), 20], [X(0), 160]], { c: g.k.ink, w: 1.5, d: [4, 3] });
          const a = [[x0, dy + 18], [X(d), dy + 18], [X(d), dy - 18], [x1, dy - 18]]; D.ln(g, a, { c: bad ? g.k.bad : g.k.accent, w: 3 }); D.tx(g, "D", 10, dy + 4, { sz: 11, w: 800, c: g.k.accent });
          if (bad && !g.rm) { const q = []; for (let i = 0; i <= 30; i++) q.push([X(0) + i * 3.4, dy + Math.sin(i * 1.3 + t * 18) * 16 * (1 - i / 30)]); D.ln(g, q, { c: g.k.bad, w: 2 }); }
          D.tx(g, bad ? "Violation: the output can wobble (metastable)" : "Data is stable around the edge: safe", W / 2, H - 28, { al: "center", sz: 13, w: 800, c: bad ? g.k.bad : g.k.good }); D.tx(g, "This chip needs 2 ns of setup and 1 ns of hold", W / 2, H - 8, { al: "center", sz: 11, c: g.k.mute });
          return;
        }
        if (m === "path") {
          const T = 1000 / s.f, need = s.dl + 2, ok = T >= need, bw = W - 40, sc = bw / Math.max(T, need, 12);
          D.tx(g, "Clock period", 20, 34, { sz: 12, c: g.k.mute }); D.box(g, 20, 42, T * sc, 22, { f: g.k.accent, fa: .85, r: 6 }); D.tx(g, D.num(T, 1) + " ns", 28, 58, { sz: 12, w: 700, c: "#fff" });
          D.tx(g, "Logic delay + setup time", 20, 98, { sz: 12, c: g.k.mute }); D.box(g, 20, 106, s.dl * sc, 22, { f: g.k.signal, r: 6 }); D.box(g, 20 + s.dl * sc, 106, 2 * sc, 22, { f: g.k.mute, r: 4 }); D.tx(g, D.num(need, 1) + " ns", 28, 122, { sz: 12, w: 700, c: "#1a1200" });
          D.ln(g, [[20 + T * sc, 36], [20 + T * sc, 134]], { c: ok ? g.k.good : g.k.bad, w: 2, d: [4, 3] });
          D.tx(g, ok ? "Fits: the logic settles before the next edge" : "Too fast: the logic does not settle in time", W / 2, 168, { al: "center", sz: 14, w: 800, c: ok ? g.k.good : g.k.bad }); D.tx(g, "Fastest possible clock here: " + D.num(1000 / need, 0) + " MHz", W / 2, H - 8, { al: "center", sz: 12, c: g.k.mute, mono: true });
        }
      }
    };
  };

  /* ---------- microcontroller scenes ---------- */
  SC.mcu = p => {
    const m = p.mode || "pullup"; let tp = -9, press = 0, raw = [], hist = [], acc = 0, taps = 0;
    const ui = m === "pullup" ? [{ t: "tog", k: "pu", l: "Pull-up resistor", val: true }, { t: "tog", k: "bt", l: "Button", val: false, on: "pressed", off: "released" }]
      : m === "bounce" ? [{ t: "btn", k: "pr", l: "Press button", fn: (s, g) => { tp = g.t; taps++; } }, { t: "tog", k: "db", l: "Debounce", val: !!p.db }]
        : m === "gpio" ? [{ t: "tog", k: "pin", l: "Pin", val: true, on: "HIGH", off: "LOW" }, { t: "range", k: "R", l: "LED resistor", min: 0, max: 1000, step: 10, val: p.R == null ? 330 : p.R, fmt: v => v + " Ω" }]
          : m === "mem" ? [{ t: "range", k: "n", l: "Function call depth", min: 0, max: 40, step: 1, val: p.n || 8, fmt: v => v + " nested calls" }]
            : [{ t: "range", k: "v", l: "Sensor output", min: 0, max: 5.5, step: .1, val: 5, fmt: v => D.num(v, 1) + " V" }, { t: "tog", k: "dv", l: "Voltage divider", val: false }];
    return {
      h: m === "pullup" || m === "bounce" ? 250 : 230, ui,
      draw(g, t, s) {
        const W = g.W, H = g.H;
        if (m === "pullup") {
          const x = W * .3; D.tx(g, "3.3 V", x + 10, 14, { sz: 11, w: 700 }); D.ln(g, [[x - 14, 20], [x + 8, 20]]); if (s.pu) D.part(g, "res", x, 20, x, 76, { label: "10 kΩ", side: -1, off: 24, sz: 10, body: 34 }); else D.ln(g, [[x, 20], [x, 30]], { c: g.k.line, d: [3, 3] });
          D.ln(g, [[x, 76], [x, 110]]); D.dot(g, x, 76, 4, g.k.signal); D.ln(g, [[x, 76], [x + 50, 76]], { c: g.k.signal }); D.box(g, x + 50, 62, 64, 28, { f: g.k.surface, s: g.k.ink, w: 2 }); D.tx(g, "MCU pin", x + 82, 80, { al: "center", sz: 11, w: 700 });
          D.part(g, "sw", x, 110, x, 160, { on: s.bt, body: 36 }); D.gnd(g, x, 160);
          acc += g.dt; let v; if (s.bt) v = 0; else if (s.pu) v = 1; else v = Math.random() < .5 ? 1 : 0; if (acc > .06) { acc = 0; hist.push([v, !s.bt && !s.pu]); if (hist.length > 60) hist.shift(); }
          const x0 = W * .52, x1 = W - 14, y0 = 176, hi = y0 - 36; D.tx(g, "pin reads:", x0, y0 - 44, { sz: 11, c: g.k.mute }); D.ln(g, hist.reduce((a, h, k) => { const px = x0 + k / 60 * (x1 - x0), py = h[0] ? hi : y0; if (k && hist[k - 1][0] !== h[0]) a.push([px, hist[k - 1][0] ? hi : y0]); a.push([px, py]); return a; }, []), { c: g.k.accent, w: 2.6 });
          const fl = !s.bt && !s.pu; D.tx(g, s.bt ? "Pressed: pin pulled to 0" : s.pu ? "Released: the pull-up holds it at 1" : "Floating: reads random noise", W / 2, H - 28, { al: "center", sz: 13, w: 800, c: fl ? g.k.bad : g.k.accent }); D.tx(g, "Without a pull-up the open button leaves the pin undefined", W / 2, H - 8, { al: "center", sz: 11, c: g.k.mute });
        } else if (m === "bounce") {
          const x0 = 20, x1 = W - 20, T = 1.8, el = (t - tp) / T, ed = [0, .08, .14, .26, .34, .5], X = u => x0 + u * (x1 - x0) * .9;
          const rawSig = u => { let v = 1; ed.forEach(e => { if (u >= e) v ^= 1; }); return v; }; const pts = []; let last = 1;
          if (!(el < 0 || el > 3)) { const lim = Math.min(el, 1); for (let u = 0; u <= lim + 1e-9; u += .004) { const v = rawSig(u); if (v !== last) { pts.push([X(u), last ? 70 : 110]); last = v; } pts.push([X(u), v ? 70 : 110]); } }
          D.tx(g, "Raw pin signal", x0, 54, { sz: 12, w: 700, c: g.k.signal }); D.ln(g, [[x0, 110], [x1, 110]], { c: g.k.line, w: 1 }); D.ln(g, [[x0, 70], [x1, 70]], { c: g.k.line, w: 1 }); if (pts.length > 1) D.ln(g, pts, { c: g.k.signal, w: 2.8 }); else D.ln(g, [[x0, 70], [x1, 70]], { c: g.k.signal, w: 2.8 });
          const nraw = el < 0 ? 0 : ed.filter(e => e <= Math.min(el, 1)).length, edges = nraw;
          const dstart = .08; D.tx(g, "After debounce", x0, 138, { sz: 12, w: 700, c: g.k.accent }); D.ln(g, [[x0, 190], [x1, 190]], { c: g.k.line, w: 1 }); D.ln(g, [[x0, 154], [x1, 154]], { c: g.k.line, w: 1 });
          const ux = Math.min(Math.max(el, 0), 1); const dp = s.db ? (el > dstart + .1 ? [[x0, 154], [X(ed[0]), 154], [X(ed[0]), 190], [X(Math.min(1, ux)), 190]] : [[x0, 154], [X(ed[0]), 154]]) : pts.map(q => [q[0], q[1] === 70 ? 154 : 190]); if (el >= 0 && el < 3 && dp.length > 1) D.ln(g, dp, { c: g.k.accent, w: 2.8 });
          if (el >= 0 && el < 3) D.ln(g, [[X(Math.min(el, 1)), 50], [X(Math.min(el, 1)), 196]], { c: g.k.signal, w: 1.5, d: [3, 3] });
          const counted = el < 0 ? 0 : s.db ? (el > .1 ? 1 : 0) : Math.max(0, Math.ceil(nraw / 2));
          D.tx(g, "Presses counted: " + counted + "   (you pressed once)", W / 2, H - 28, { al: "center", sz: 13, w: 800, c: !s.db && counted > 1 ? g.k.bad : g.k.accent }); D.tx(g, el < 0 ? "Tap Press button to watch the contacts bounce (slow motion)" : "Real bounce lasts only a few milliseconds", W / 2, H - 8, { al: "center", sz: 11, c: g.k.mute });
        } else if (m === "gpio") {
          const I = s.pin ? (3.3 - 1.8) / Math.max(s.R, 1) : 0, bad = I > .02; D.box(g, 18, 40, 76, 80, { f: g.k.surface, s: g.k.ink, w: 2.4 }); D.tx(g, "MCU", 56, 70, { al: "center", sz: 13, w: 800 }); D.tx(g, "GPIO pin: " + (s.pin ? "HIGH 3.3 V" : "LOW 0 V"), 56, 92, { al: "center", sz: 9, c: s.pin ? g.k.good : g.k.mute, w: 700 });
          const y = 80; D.ln(g, [[94, y], [118, y]], { c: s.pin ? g.k.accent : g.k.ink }); D.part(g, "res", 118, y, 200, y, { label: s.R + " Ω", side: -1, off: 20, sz: 10, body: 44 }); D.part(g, "led", 200, y, 268, y, { glow: bad ? 1 : I / .02 * .9, body: 34 }); D.ln(g, [[268, y], [W - 20, y], [W - 20, y + 40]]); D.gnd(g, W - 20, y + 40);
          if (I > 0) D.flow(g, D.path([[94, y], [W - 20, y]]), t, .15 + I * 12, 6, bad ? g.k.bad : g.k.accent, 2.8, 1);
          const bx = 20, bw = W - 40, by = 150; D.box(g, bx, by, bw, 14, { f: g.k.soft, r: 7 }); D.box(g, bx, by, Math.min(bw, Math.max(4, bw * I / .04)), 14, { f: bad ? g.k.bad : g.k.good, r: 7 }); D.ln(g, [[bx + bw / 2, by - 6], [bx + bw / 2, by + 20]], { c: g.k.ink, w: 2 }); D.tx(g, "pin limit ~20 mA", bx + bw / 2, by + 34, { al: "center", sz: 10, c: g.k.mute });
          D.tx(g, "Current: " + D.num(I * 1000, 1) + " mA" + (bad ? ": too much for the pin" : ""), W / 2, H - 8, { al: "center", sz: 13, w: 800, c: bad ? g.k.bad : g.k.accent });
        } else if (m === "mem") {
          const bw = W - 40, x0 = 20, y0 = 56, h = 54, tot = 2048, glob = 300, heap = 500, st = s.n * 32 + 64, free = tot - glob - heap, over = st > free;
          const F = v => v / tot * bw; D.box(g, x0, y0, bw, h, { f: g.k.soft, r: 8 });
          D.box(g, x0, y0, F(glob), h, { f: g.k.mute, r: 8 }); D.box(g, x0 + F(glob), y0, F(heap), h, { f: g.k.signal, r: 0 }); D.box(g, x0 + bw - F(Math.min(st, tot)), y0, F(Math.min(st, tot)), h, { f: over ? g.k.bad : g.k.accent, r: 8 });
          D.tx(g, "globals", x0 + F(glob) / 2, y0 + 32, { al: "center", sz: 10, c: "#fff", w: 700 }); D.tx(g, "heap →", x0 + F(glob) + F(heap) / 2, y0 + 32, { al: "center", sz: 10, c: "#1a1200", w: 700 }); D.tx(g, "← stack", x0 + bw - F(st) / 2, y0 + 32, { al: "center", sz: 10, c: "#fff", w: 700 });
          D.tx(g, "RAM: 2 KB", x0, y0 - 10, { sz: 11, c: g.k.mute }); D.tx(g, "stack " + st + " bytes", x0 + bw, y0 - 10, { al: "end", sz: 11, c: over ? g.k.bad : g.k.accent, w: 700 });
          D.wrap(g, over ? "Stack overflow! The stack has run into the heap and silently corrupts data." : "Each nested function call uses stack space for its local variables and return address.", 20, 150, W - 40, 18, { sz: 13, w: 700, c: over ? g.k.bad : g.k.accent });
        } else {
          const raw = s.v, pin = s.dv ? raw * 2 / 3 : raw, bad = pin > 3.6, bx = 60, bw = W - 120, y = 110; D.box(g, bx, y, bw, 22, { f: g.k.soft, r: 11 }); D.box(g, bx + bw * 3.3 / 5.5, y, bw * (5.5 - 3.3) / 5.5, 22, { f: g.k.bad, fa: .25, r: 0 }); D.box(g, bx, y, Math.max(4, bw * pin / 5.5), 22, { f: bad ? g.k.bad : g.k.good, r: 11 });
          D.tx(g, "Voltage at the 3.3 V MCU pin: " + D.num(pin, 2) + " V", W / 2, 60, { al: "center", sz: 15, w: 800, c: bad ? g.k.bad : g.k.accent, mono: true }); D.tx(g, "max 3.6 V", bx + bw * 3.6 / 5.5, y + 40, { al: "center", sz: 10, c: g.k.bad }); D.tx(g, "0 V", bx, y + 40, { sz: 10, c: g.k.mute }); D.tx(g, "5.5 V", bx + bw, y + 40, { al: "right", sz: 10, c: g.k.mute });
          D.tx(g, bad ? "Too high: this can damage the pin" : s.dv ? "A 1 kΩ / 2 kΩ divider scales 5 V down to 3.3 V" : "Safe", W / 2, H - 14, { al: "center", sz: 13, w: 800, c: bad ? g.k.bad : g.k.good });
        }
      }
    };
  };

  /* ---------- PWM average ---------- */
  SC.pwmavg = p => ({
    h: 230, ui: [{ t: "range", k: "d", l: "Duty cycle", min: 0, max: 100, step: 5, val: 30, fmt: v => v + "%" }],
    draw(g, t, s) {
      const W = g.W, H = g.H, x0 = 14, x1 = W - 70, top = 28, bot = 80, per = (x1 - x0) / 6, D_ = s.d / 100;
      D.tx(g, "Pin output (5 V)", x0, 18, { sz: 11, c: g.k.mute }); const pts = [[x0, bot]]; for (let k = 0; k < 6; k++) { const a = x0 + k * per, b = a + per * D_; if (D_ > 0) { pts.push([a, top], [b, top]); } pts.push([b, bot], [a + per, bot]); } D.ln(g, pts, { c: g.k.accent, w: 3 });
      const ay = bot - (bot - top) * D_; D.ln(g, [[x0, ay], [x1, ay]], { c: g.k.signal, w: 2, d: [6, 4] }); D.tx(g, "average " + D.num(5 * D_, 2) + " V", x1 - 2, ay - 5, { al: "right", sz: 11, w: 700, c: g.k.signal });
      const cx = W - 36, cy = 54; const gr = g.c.createRadialGradient(cx, cy, 2, cx, cy, 34); gr.addColorStop(0, "rgba(255,200,0," + (D_ * .95) + ")"); gr.addColorStop(1, "rgba(255,200,0,0)"); g.c.fillStyle = gr; g.c.beginPath(); g.c.arc(cx, cy, 34, 0, TAU); g.c.fill(); D.dot(g, cx, cy, 11, "rgba(255,190,0," + (.25 + D_ * .75) + ")"); g.c.beginPath(); g.c.arc(cx, cy, 11, 0, TAU); g.c.strokeStyle = g.k.ink; g.c.lineWidth = 2; g.c.stroke(); D.tx(g, "LED", cx, cy + 34, { al: "center", sz: 10, c: g.k.mute });
      D.tx(g, "A slow load such as an LED or motor sees only the average", W / 2, 130, { al: "center", sz: 13, w: 700, c: g.k.accent });
      const bw = W - 40; D.box(g, 20, 150, bw, 14, { f: g.k.soft, r: 7 }); D.box(g, 20, 150, Math.max(4, bw * D_), 14, { f: g.k.accent, r: 7 }); D.tx(g, "brightness / speed: " + s.d + "%", W / 2, 188, { al: "center", sz: 12, c: g.k.mute });
      D.tx(g, "Fast switching wastes almost no energy in the transistor", W / 2, H - 8, { al: "center", sz: 11, c: g.k.mute });
    }
  });

  /* ---------- ADC quantisation and aliasing ---------- */
  SC.adcq = p => ({
    h: 230, ui: [{ t: "range", k: "n", l: "ADC resolution", min: 1, max: 6, step: 1, val: 3, fmt: v => v + " bits" }],
    draw(g, t, s) {
      const W = g.W, H = g.H, x0 = 40, x1 = W - 14, y0 = 20, y1 = H - 56, N = Math.pow(2, s.n), X = u => x0 + u * (x1 - x0), Y = v => y1 - v * (y1 - y0);
      for (let i = 0; i <= N; i++) D.ln(g, [[x0, Y(i / N)], [x1, Y(i / N)]], { c: g.k.line, w: 1 }); D.ln(g, [[x0, y0], [x0, y1], [x1, y1]], { c: g.k.mute, w: 1.5 });
      const f = u => .5 + .45 * Math.sin(TAU * (u * 1.2 - t * .1)); const a = [], b = []; for (let i = 0; i <= 160; i++) { const u = i / 160, v = f(u), q = Math.min(N - 1, Math.floor(v * N)) / (N - 1 || 1); a.push([X(u), Y(v)]); b.push([X(u), Y((Math.floor(v * N) + .5) / N)]); }
      D.ln(g, a, { c: g.k.mute, w: 2 }); D.ln(g, b, { c: g.k.accent, w: 3 });
      D.tx(g, N + " levels", W / 2, H - 30, { al: "center", sz: 14, w: 800, c: g.k.accent, mono: true }); D.tx(g, "Grey: the real voltage. Blue: what the ADC can report.", W / 2, H - 10, { al: "center", sz: 12, c: g.k.mute });
    }
  });
  SC.alias = p => ({
    h: 240, ui: [{ t: "range", k: "f", l: "Signal frequency", min: 2, max: 78, step: 1, val: 10, fmt: v => v + " Hz" }],
    draw(g, t, s) {
      const W = g.W, H = g.H, fs = 40, x0 = 14, x1 = W - 14, cy = 70, A = 44, T = 1, X = tt => x0 + tt / T * (x1 - x0), f = s.f, fa = Math.abs(f - Math.round(f / fs) * fs), ok = f < fs / 2;
      D.ln(g, [[x0, cy], [x1, cy]], { c: g.k.line, w: 1 }); const a = [], b = []; for (let i = 0; i <= 400; i++) { const tt = i / 400; a.push([X(tt), cy - A * Math.sin(TAU * f * tt)]); b.push([X(tt), cy - A * Math.sin(TAU * fa * tt * (Math.round(f / fs) * fs > f ? -1 : 1) * 1)]); }
      D.ln(g, a, { c: g.k.mute, w: 2 }); if (!ok) D.ln(g, b, { c: g.k.bad, w: 2.4, d: [6, 4] });
      for (let k = 0; k < fs; k++) { const tt = k / fs; D.dot(g, X(tt), cy - A * Math.sin(TAU * f * tt), 3.6, g.k.accent); }
      D.tx(g, "Samples at " + fs + " Hz (dots). Nyquist limit: " + fs / 2 + " Hz", W / 2, 150, { al: "center", sz: 12, c: g.k.mute });
      D.tx(g, ok ? "The dots capture the signal correctly" : "Aliasing: the dots look like a " + D.num(fa, 0) + " Hz signal", W / 2, 180, { al: "center", sz: 14, w: 800, c: ok ? g.k.good : g.k.bad });
      D.tx(g, "Sample faster than twice the highest frequency", W / 2, H - 8, { al: "center", sz: 11, c: g.k.mute });
    }
  });

  /* ---------- hardware timer ---------- */
  SC.timer = p => {
    const ovf = p.mode === "ovf"; let cnt = 0, ev = 0;
    return {
      h: 230, ui: ovf ? [{ t: "range", k: "mhz", l: "Timer clock", min: .5, max: 4, step: .5, val: 1, fmt: v => v + " MHz" }] : [{ t: "seg", k: "pre", l: "Prescaler", val: p.pre || 64, opts: [[1, "÷1"], [8, "÷8"], [64, "÷64"], [256, "÷256"]] }, { t: "range", k: "cmp", l: "Compare value", min: 50, max: 250, step: 10, val: p.cmp || 250, fmt: v => String(v) }],
      draw(g, t, s) {
        const W = g.W, H = g.H, x0 = 40, x1 = W - 14, y0 = 20, y1 = 120, per = ovf ? 65536 / (s.mhz * 1e6) : s.pre * s.cmp / 16e6, vis = 1.8; cnt = (t % vis) / vis;
        D.ln(g, [[x0, y0], [x0, y1], [x1, y1]], { c: g.k.mute, w: 1.5 }); D.tx(g, ovf ? "65,535" : String(s.cmp), x0 - 4, y0 + 6, { al: "right", sz: 10, c: g.k.mute, mono: true }); D.tx(g, "0", x0 - 4, y1 + 4, { al: "right", sz: 10, c: g.k.mute, mono: true });
        const pts = []; for (let k = 0; k < 3; k++) { pts.push([x0 + k * (x1 - x0) / 3, y1], [x0 + (k + 1) * (x1 - x0) / 3, y0]); if (k < 2) pts.push([x0 + (k + 1) * (x1 - x0) / 3, y1]); } D.ln(g, pts, { c: g.k.mute, w: 2, d: [4, 4] });
        const cyc = Math.floor(t / vis) % 3, px = x0 + (cyc + cnt) * (x1 - x0) / 3; D.dot(g, px, y1 - cnt * (y1 - y0), 7, g.k.signal); D.ln(g, [[x0 + cyc * (x1 - x0) / 3, y1], [px, y1 - cnt * (y1 - y0)]], { c: g.k.accent, w: 3.4 });
        if (cnt > .93 || cnt < .06) { D.box(g, px - 30, y0 - 18, 60, 18, { f: g.k.signal, r: 9 }); D.tx(g, ovf ? "OVERFLOW" : "TICK", px, y0 - 5, { al: "center", sz: 10, w: 800, c: "#1a1200" }); }
        D.tx(g, ovf ? "A 16-bit counter fed by " + s.mhz + " MHz" : "16 MHz ÷ " + s.pre + " ÷ " + s.cmp, W / 2, 152, { al: "center", sz: 13, c: g.k.mute, mono: true });
        D.tx(g, (ovf ? "Overflow every " : "Interrupt every ") + D.si(per, "s"), W / 2, 184, { al: "center", sz: 24, w: 800, c: g.k.accent, mono: true }); D.tx(g, "The animation is slowed down so you can watch it count", W / 2, H - 8, { al: "center", sz: 11, c: g.k.mute });
      }
    };
  };

  /* ---------- open-drain bus ---------- */
  SC.i2cpull = p => ({
    h: 230, ui: [{ t: "tog", k: "a", l: "Sensor", val: false, on: "pulls LOW", off: "released" }, { t: "tog", k: "b", l: "Display", val: false, on: "pulls LOW", off: "released" }],
    draw(g, t, s) {
      const W = g.W, H = g.H, low = s.a || s.b, y = 100, xl = 36, xr = W - 24; D.tx(g, "+3.3 V", xl + 10, 20, { sz: 11, w: 700 }); D.ln(g, [[xl - 12, 26], [xl + 8, 26]]); D.part(g, "res", xl, 26, xl, y, { label: "4.7 kΩ pull-up", side: 1, off: -52, sz: 10, body: 36 });
      D.ln(g, [[xl, y], [xr, y]], { c: low ? g.k.bad : g.k.good, w: 4 }); [[.5, "Sensor", s.a], [.8, "Display", s.b]].forEach(q => { const x = xl + (xr - xl) * q[0]; D.box(g, x - 34, y + 50, 68, 30, { f: g.k.surface, s: g.k.ink, w: 2 }); D.tx(g, q[1], x, y + 70, { al: "center", sz: 11, w: 700 }); D.part(g, "sw", x, y, x, y + 50, { on: q[2], body: 24 }); });
      if (!low && !g.rm) D.flow(g, D.path([[xl, 26], [xl, y], [xr, y]]), t, .3, 5, g.k.good, 2.8, 1);
      D.tx(g, "Bus line: " + (low ? "LOW" : "HIGH"), W / 2, H - 28, { al: "center", sz: 16, w: 800, c: low ? g.k.bad : g.k.good, mono: true }); D.tx(g, "Any device can pull it low. Only the resistor pulls it high.", W / 2, H - 8, { al: "center", sz: 11, c: g.k.mute });
    }
  });

  /* ---------- bit operations ---------- */
  SC.bitops = p => {
    const m = p.mode || "ops"; let reg = 0b00100100;
    const ui = m === "shift" ? [{ t: "range", k: "n", l: "Shift left by", min: 0, max: 5, step: 1, val: 3, fmt: v => v + " places" }]
      : [{ t: "seg", k: "op", l: "", val: p.op || "set", opts: [["set", "Set"], ["clr", "Clear"], ["tog", "Toggle"], ["tst", "Test"]] }, { t: "range", k: "bit", l: "Bit number", min: 0, max: 7, step: 1, val: p.bit == null ? 5 : p.bit, fmt: v => String(v) }, { t: "btn", k: "ap", l: "Apply to register", fn: s => { const mk = 1 << s.bit; if (s.op === "set") reg |= mk; else if (s.op === "clr") reg &= ~mk & 255; else if (s.op === "tog") reg ^= mk; } }, { t: "btn", k: "rs", l: "Reset", fn: () => { reg = 0b00100100; } }];
    const row = (g, y, v, lab, hi) => { const bw = (g.W - 60) / 8; D.tx(g, lab, 6, y + 20, { sz: 10, c: g.k.mute, w: 700 }); for (let i = 0; i < 8; i++) { const on = (v >> (7 - i)) & 1, x = 54 + i * bw, hl = hi === 7 - i; D.box(g, x + 1, y, bw - 4, 28, { f: on ? g.k.accent : g.k.soft, r: 6, s: hl ? g.k.signal : null, w: 3 }); D.tx(g, String(on), x + bw / 2 - 1, y + 20, { al: "center", sz: 14, w: 800, c: on ? "#fff" : g.k.mute, mono: true }); } };
    return {
      h: m === "shift" ? 210 : 250, ui,
      draw(g, t, s) {
        const W = g.W, H = g.H;
        if (m === "shift") { const x = 1, v = (x << s.n) & 255; row(g, 30, x, "x = 1", -1); row(g, 90, v, "x << " + s.n, s.n); D.arrow(g, W / 2, 62, W / 2, 86, { c: g.k.signal, sz: 7 }); D.tx(g, "= " + v + "  (×" + (1 << s.n) + ")", W / 2, 148, { al: "center", sz: 22, w: 800, c: g.k.accent, mono: true }); D.tx(g, "Each shift left doubles the value", W / 2, H - 10, { al: "center", sz: 12, c: g.k.mute }); return; }
        const mk = 1 << s.bit; const code = { set: "reg |= (1 << " + s.bit + ");", clr: "reg &= ~(1 << " + s.bit + ");", tog: "reg ^= (1 << " + s.bit + ");", tst: "if (reg & (1 << " + s.bit + "))" }[s.op];
        D.tx(g, code, W / 2, 24, { al: "center", sz: 15, w: 800, mono: true, c: g.k.accent });
        row(g, 40, reg, "reg", s.bit); row(g, 82, mk, "mask", s.bit); const after = s.op === "set" ? reg | mk : s.op === "clr" ? reg & ~mk & 255 : s.op === "tog" ? reg ^ mk : reg; row(g, 124, s.op === "tst" ? reg & mk : after, s.op === "tst" ? "reg&mask" : "after", s.bit);
        D.tx(g, s.op === "tst" ? ((reg & mk) ? "Result is non-zero: the bit is 1" : "Result is zero: the bit is 0") : "The other seven bits are untouched", W / 2, 186, { al: "center", sz: 13, w: 700, c: g.k.good }); D.tx(g, "Pick an operation and a bit, then Apply", W / 2, H - 10, { al: "center", sz: 11, c: g.k.mute });
      }
    };
  };

  /* ---------- ring buffer ---------- */
  SC.ring = p => {
    const N = 8; let buf = new Array(N).fill(null), head = 0, tail = 0, cnt = 0, nxt = 65, lost = 0, acc = 0, msg = "";
    const put = () => { if (cnt === N) { lost++; msg = "Full! A byte was lost"; return; } buf[head] = String.fromCharCode(nxt); nxt = nxt >= 90 ? 65 : nxt + 1; head = (head + 1) % N; cnt++; msg = ""; };
    const get = () => { if (cnt === 0) { msg = "Empty: nothing to read"; return; } buf[tail] = null; tail = (tail + 1) % N; cnt--; msg = ""; };
    return {
      h: 250, ui: [{ t: "btn", k: "w", l: "ISR writes a byte", fn: put }, { t: "btn", k: "r", l: "Main loop reads a byte", fn: get }],
      draw(g, t, s) {
        const W = g.W, H = g.H, cx = W / 2, cy = 96, R = 62;
        for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + i / N * TAU, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, full = buf[i] != null; D.box(g, x - 15, y - 15, 30, 30, { f: full ? g.k.accent : g.k.soft, r: 7 }); D.tx(g, full ? buf[i] : "", x, y + 5, { al: "center", sz: 14, w: 800, c: "#fff", mono: true });
          if (i === head) { D.tx(g, "head", cx + Math.cos(a) * (R + 34), cy + Math.sin(a) * (R + 34) + 4, { al: "center", sz: 10, w: 700, c: g.k.signal }); } if (i === tail) { D.tx(g, "tail", cx + Math.cos(a) * (R + 34), cy + Math.sin(a) * (R + 34) + (i === head ? 16 : 4), { al: "center", sz: 10, w: 700, c: g.k.good }); } }
        D.tx(g, cnt + " / " + N, cx, cy + 6, { al: "center", sz: 16, w: 800, mono: true }); D.tx(g, "Head: where the ISR writes. Tail: where the main loop reads.", W / 2, H - 28, { al: "center", sz: 11, c: g.k.mute }); D.tx(g, msg || "The ISR stays tiny; the main loop does the real work", W / 2, H - 8, { al: "center", sz: 12, w: 700, c: msg ? g.k.bad : g.k.accent });
      }
    };
  };

  /* ---------- RTOS queue / semaphore ---------- */
  SC.queue = p => {
    const m = p.mode || "queue", N = m === "count" ? 6 : 5; let items = m === "count" ? 0 : 1, pa = 0, ca = 0, pb = false, cb = false, sent = 0, got = 0, t_ = 0;
    const ui = m === "count" ? [{ t: "btn", k: "g", l: "ISR gives a token", fn: () => { items = Math.min(N, items + 1); } }, { t: "btn", k: "t", l: "Task takes a token", fn: () => { if (items > 0) items--; } }]
      : [{ t: "range", k: "ps", l: "Producer speed", min: .2, max: 2.5, step: .1, val: 1.2, fmt: v => D.num(v, 1) + "/s" }, { t: "range", k: "cs", l: "Consumer speed", min: .2, max: 2.5, step: .1, val: .7, fmt: v => D.num(v, 1) + "/s" }];
    return {
      h: 250, ui,
      draw(g, t, s) {
        const W = g.W, H = g.H, y = 90;
        if (m === "queue") {
          pa += g.dt * s.ps; ca += g.dt * s.cs; pb = false; cb = false;
          if (pa >= 1) { if (items < N) { items++; sent++; pa = 0; } else { pb = true; pa = 1; } } if (ca >= 1) { if (items > 0) { items--; got++; ca = 0; } else { cb = true; ca = 1; } }
          const bw = Math.min(40, (W * .5) / N), x0 = W / 2 - N * bw / 2;
          D.box(g, 8, y - 26, 62, 52, { f: pb ? g.k.bad : g.k.accent, fa: .2, s: pb ? g.k.bad : g.k.accent, w: 2.4 }); D.tx(g, "Sender", 39, y - 4, { al: "center", sz: 11, w: 800 }); D.tx(g, pb ? "BLOCKED" : "running", 39, y + 12, { al: "center", sz: 9, w: 700, c: pb ? g.k.bad : g.k.good });
          D.box(g, W - 70, y - 26, 62, 52, { f: cb ? g.k.bad : g.k.signal, fa: .2, s: cb ? g.k.bad : g.k.signal, w: 2.4 }); D.tx(g, "Receiver", W - 39, y - 4, { al: "center", sz: 11, w: 800 }); D.tx(g, cb ? "BLOCKED" : "running", W - 39, y + 12, { al: "center", sz: 9, w: 700, c: cb ? g.k.bad : g.k.good });
          for (let i = 0; i < N; i++) { const on = i < items; D.box(g, x0 + i * bw + 2, y - 18, bw - 4, 36, { f: on ? g.k.accent : g.k.soft, r: 6 }); if (on) D.tx(g, String(i + 1), x0 + i * bw + bw / 2, y + 5, { al: "center", sz: 12, w: 800, c: "#fff", mono: true }); }
          D.arrow(g, 72, y, x0 - 4, y, { c: g.k.mute, sz: 6 }); D.arrow(g, x0 + N * bw + 4, y, W - 72, y, { c: g.k.mute, sz: 6 }); D.tx(g, "queue (" + items + " of " + N + ")", W / 2, y - 30, { al: "center", sz: 11, c: g.k.mute });
          D.tx(g, items === N ? "Full: the sender blocks and uses no CPU" : items === 0 ? "Empty: the receiver blocks and uses no CPU" : "Both tasks run: " + sent + " sent, " + got + " received", W / 2, 170, { al: "center", sz: 13, w: 800, c: items === 0 || items === N ? g.k.bad : g.k.accent }); D.tx(g, "Change the speeds to make it fill up or run dry", W / 2, H - 8, { al: "center", sz: 11, c: g.k.mute });
        } else {
          D.tx(g, "Semaphore count", W / 2, 30, { al: "center", sz: 12, c: g.k.mute }); D.tx(g, String(items), W / 2, 84, { al: "center", sz: 46, w: 800, mono: true, c: items ? g.k.accent : g.k.mute });
          for (let i = 0; i < N; i++) { const x = W / 2 - N * 18 + i * 36 + 18; D.dot(g, x, 124, 12, i < items ? g.k.signal : g.k.soft); }
          D.tx(g, items ? "Each give adds one. Each take removes one, so no event is lost." : "Zero: a task that tries to take now would block until an event arrives", W / 2, 170, { al: "center", sz: 12, w: 700, c: g.k.accent });
        }
      }
    };
  };
})();
