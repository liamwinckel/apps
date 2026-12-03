/* CineWidge web: a tiny darkroom.
   Paints simple scenes (the same sun-and-hills world as the app icon), then develops them on a film stock:
   colour, grain, halation, light leaks, vignette and a date stamp. Everything is drawn once and cached. */
(() => {
  const W = 480, H = 320;
  function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  const lin = (ctx, y0, y1, stops) => { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  function ridge(ctx, w, h, base, amp, freq, phase, color, r) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 6) { const y = base + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.7 + phase * 1.7) * amp * .35 + (r ? (r() - .5) * amp * .15 : 0); ctx.lineTo(x, y); }
    ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  }
  function sun(ctx, x, y, rad, core, glow) {
    const g = ctx.createRadialGradient(x, y, rad * .2, x, y, rad * 3.2); g.addColorStop(0, glow); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad * 3.2, 0, 7); ctx.fill();
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
  }

  const SCENES = {
    hills(ctx, w, h, t = 0) {
      ctx.fillStyle = lin(ctx, 0, h * .7, [[0, "#f3a25c"], [.6, "#f7c983"], [1, "#fbe1ad"]]); ctx.fillRect(0, 0, w, h);
      sun(ctx, w * .64, h * (.42 + t * .05), h * .085, "#fff3d6", "rgba(255,236,190,.55)");
      ridge(ctx, w, h, h * .6, 12, .012, 1, "#c97b4a"); ridge(ctx, w, h, h * .7, 16, .009, 3, "#8e5a3a"); ridge(ctx, w, h, h * .82, 10, .015, 5, "#5a3a2a");
    },
    coast(ctx, w, h, t = 0) {
      ctx.fillStyle = lin(ctx, 0, h * .58, [[0, "#7fb3d8"], [.75, "#f3c79b"], [1, "#f8dcb4"]]); ctx.fillRect(0, 0, w, h);
      const sy = h * (.5 + t * .06); sun(ctx, w * .36, sy, h * .07, "#fff6e2", "rgba(255,230,190,.6)");
      ctx.fillStyle = lin(ctx, h * .58, h, [[0, "#3d7a94"], [1, "#163b52"]]); ctx.fillRect(0, h * .58, w, h);
      ctx.fillStyle = "rgba(255,236,200,.75)";
      for (let i = 0; i < 16; i++) { const y = h * .6 + i * i * .9, ww = 26 + i * 5, o = Math.sin(t * 6.283 * 2 + i) * 6; ctx.fillRect(w * .36 - ww / 2 + o, y, ww, 1.6 + i * .12); }
      ctx.fillStyle = "#2b2a33"; ctx.beginPath(); ctx.moveTo(w * .7, h * .58); ctx.quadraticCurveTo(w * .82, h * .4, w, h * .44); ctx.lineTo(w, h * .58); ctx.fill();
    },
    city(ctx, w, h) {
      const r = rng(7);
      ctx.fillStyle = lin(ctx, 0, h, [[0, "#0a1430"], [.7, "#243a6a"], [1, "#3b4f80"]]); ctx.fillRect(0, 0, w, h);
      sun(ctx, w * .8, h * .2, h * .045, "#fbf6e6", "rgba(220,230,255,.25)");
      for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${.3 + r() * .5})`; ctx.fillRect(r() * w, r() * h * .45, 1.2, 1.2); }
      let x = 0; while (x < w) { const bw = 24 + r() * 44, bh = h * (.25 + r() * .45); ctx.fillStyle = r() > .5 ? "#0b0f1d" : "#121832"; ctx.fillRect(x, h - bh, bw, bh);
        for (let wy = h - bh + 8; wy < h - 10; wy += 9) for (let wx = x + 5; wx < x + bw - 5; wx += 8) if (r() > .55) { ctx.fillStyle = r() > .3 ? "#ffcf7a" : "#ff9e5a"; ctx.fillRect(wx, wy, 3, 4); }
        x += bw + 2; }
    },
    desert(ctx, w, h) {
      ctx.fillStyle = lin(ctx, 0, h * .6, [[0, "#f0b088"], [1, "#fbe2b4"]]); ctx.fillRect(0, 0, w, h);
      sun(ctx, w * .5, h * .46, h * .13, "#fff1d0", "rgba(255,220,170,.5)");
      ridge(ctx, w, h, h * .62, 18, .008, 2, "#e09a5c"); ridge(ctx, w, h, h * .72, 22, .006, 4, "#c2733f"); ridge(ctx, w, h, h * .86, 14, .01, 1, "#8f4d2a");
    },
    peaks(ctx, w, h) {
      ctx.fillStyle = lin(ctx, 0, h * .7, [[0, "#7fa9d6"], [1, "#e4edf4"]]); ctx.fillRect(0, 0, w, h);
      const mt = (x0, x1, peak, col, snow) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, h * .78); ctx.lineTo((x0 + x1) / 2, peak); ctx.lineTo(x1, h * .78); ctx.fill();
        ctx.fillStyle = snow; ctx.beginPath(); const mx = (x0 + x1) / 2, d = (h * .78 - peak) * .28, sl = (x1 - x0) / 2 / (h * .78 - peak) * d; ctx.moveTo(mx, peak); ctx.lineTo(mx + sl, peak + d); ctx.lineTo(mx + sl * .3, peak + d * .8); ctx.lineTo(mx - sl * .2, peak + d * 1.05); ctx.lineTo(mx - sl, peak + d); ctx.fill(); };
      mt(-40, w * .55, h * .22, "#5c708a", "#f4f7fa"); mt(w * .35, w * 1.1, h * .3, "#475a73", "#e9eef3");
      ctx.fillStyle = "#1f3a2e"; ctx.fillRect(0, h * .78, w, h);
      const r = rng(3); for (let i = 0; i < 46; i++) { const x = r() * w, th = 18 + r() * 30, y = h * .8 + r() * h * .14; ctx.fillStyle = r() > .5 ? "#183026" : "#244536"; ctx.beginPath(); ctx.moveTo(x, y - th); ctx.lineTo(x + th * .28, y); ctx.lineTo(x - th * .28, y); ctx.fill(); }
    },
    palms(ctx, w, h) {
      ctx.fillStyle = lin(ctx, 0, h * .65, [[0, "#e98aa0"], [.7, "#f9c3a0"], [1, "#fbdcb0"]]); ctx.fillRect(0, 0, w, h);
      sun(ctx, w * .55, h * .58, h * .09, "#fff0d4", "rgba(255,215,180,.55)");
      ctx.fillStyle = lin(ctx, h * .64, h, [[0, "#7a5a86"], [1, "#3d2c4f"]]); ctx.fillRect(0, h * .64, w, h);
      ctx.fillStyle = "#e8c9a0"; ctx.beginPath(); ctx.moveTo(0, h * .86); ctx.quadraticCurveTo(w * .5, h * .78, w, h * .9); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
      const palm = (x, y, s, lean) => { ctx.strokeStyle = "#2a1c24"; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + lean * .5, y - 70 * s, x + lean, y - 130 * s); ctx.stroke();
        ctx.fillStyle = "#2a1c24"; const tx = x + lean, ty = y - 130 * s;
        for (let a = 0; a < 7; a++) { const ang = -Math.PI + a * Math.PI / 6 + .1; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(ang) * 40 * s, ty + Math.sin(ang) * 30 * s - 12 * s, tx + Math.cos(ang) * 62 * s, ty + Math.sin(ang) * 20 * s + 14 * s); ctx.quadraticCurveTo(tx + Math.cos(ang) * 36 * s, ty + Math.sin(ang) * 24 * s, tx, ty); ctx.fill(); } };
      palm(w * .18, h * .95, 1.05, 22); palm(w * .3, h * .97, .8, -14); palm(w * .86, h * .98, .95, -28);
    },
    lake(ctx, w, h) {
      ctx.fillStyle = lin(ctx, 0, h * .55, [[0, "#3c4f7c"], [.6, "#c98d8a"], [1, "#f1b98a"]]); ctx.fillRect(0, 0, w, h * .55);
      sun(ctx, w * .7, h * .47, h * .05, "#ffe9c8", "rgba(255,210,170,.5)");
      ctx.fillStyle = lin(ctx, h * .55, h, [[0, "#e6a988"], [.5, "#9a7f8e"], [1, "#3c4f7c"]]); ctx.fillRect(0, h * .55, w, h);
      const r = rng(11); ctx.fillStyle = "#1d2433";
      ctx.beginPath(); ctx.moveTo(0, h * .55); for (let x = 0; x <= w; x += 8) ctx.lineTo(x, h * .55 - 12 - r() * 26); ctx.lineTo(w, h * .55); ctx.fill();
      ctx.save(); ctx.translate(0, h * 1.1); ctx.scale(1, -1); ctx.globalAlpha = .55; ctx.drawImage(ctx.canvas, 0, 0, w, h * .55, 0, 0, w, h * .55); ctx.restore();
      ctx.fillStyle = "rgba(20,30,50,.35)"; ctx.fillRect(0, h * .55, w, h);
      ctx.fillStyle = "rgba(255,225,190,.35)"; for (let i = 0; i < 12; i++) ctx.fillRect(w * .7 - 20 - i * 2, h * .6 + i * 7, 40 + i * 4, 1.4);
    },
    road(ctx, w, h) {
      ctx.fillStyle = lin(ctx, 0, h * .55, [[0, "#93b9df"], [1, "#f3dfbd"]]); ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#c9a56a"; ctx.fillRect(0, h * .55, w, h);
      ridge(ctx, w, h, h * .55, 6, .02, 0, "#8a7a5a");
      ctx.fillStyle = "#3a3a40"; ctx.beginPath(); ctx.moveTo(w * .47, h * .55); ctx.lineTo(w * .53, h * .55); ctx.lineTo(w * .95, h); ctx.lineTo(w * .05, h); ctx.fill();
      ctx.fillStyle = "#f3d27a"; for (let i = 0; i < 8; i++) { const t0 = Math.pow(i / 8, 1.8), t1 = Math.pow((i + .5) / 8, 1.8); const y0 = h * .55 + (h * .45) * t0, y1 = h * .55 + (h * .45) * t1; const hw0 = 1 + 7 * t0, hw1 = 1 + 7 * t1;
        ctx.beginPath(); ctx.moveTo(w / 2 - hw0 / 2, y0); ctx.lineTo(w / 2 + hw0 / 2, y0); ctx.lineTo(w / 2 + hw1 / 2, y1); ctx.lineTo(w / 2 - hw1 / 2, y1); ctx.fill(); }
      ctx.strokeStyle = "#3b2f2a"; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { const t = Math.pow(i / 6, 1.6), x = w * .58 + (w * .38) * t, y = h * .55 + h * .45 * t, ph = 12 + 70 * t; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - ph); ctx.moveTo(x - ph * .15, y - ph * .9); ctx.lineTo(x + ph * .15, y - ph * .9); ctx.stroke(); }
    }
  };
  const SCENE_IDS = Object.keys(SCENES);

  // stock: tint shadows (sh) and highlights (hi), saturation, contrast, lifted blacks, faded whites, halation strength, grain
  const STOCKS = {
    honey200:    { name: "Honey", speed: "200", code: "HNY 200-5", blurb: "Warm, golden everyday colour", sh: [.05, .02, -.04], hi: [.06, .03, -.07], s: 1.06, c: 1.06, lift: .03, fade: 1, hal: .5 },
    portrait400: { name: "Portrait", speed: "400", code: "PRT 400-2", blurb: "Soft pastels, kind to skin", sh: [.03, .0, .04], hi: [.05, .01, .02], s: .84, c: .9, lift: .06, fade: .97, hal: .4 },
    night800t:   { name: "Night", speed: "800T", code: "NGT 800T-7", blurb: "Tungsten blues, glowing lights", sh: [-.05, .02, .12], hi: [-.03, .01, .08], s: .95, c: 1.1, lift: .02, fade: 1, hal: 1 },
    chrome100:   { name: "Chrome", speed: "100", code: "CHR 100 E", blurb: "Punchy slide film, deep blacks", sh: [-.02, 0, .03], hi: [.02, .01, 0], s: 1.32, c: 1.28, lift: 0, fade: 1, hal: .2 },
    mono400:     { name: "Mono", speed: "400", code: "MNO 400", blurb: "Classic black and white", mono: true, c: 1.22, lift: .02, fade: .98, hal: 0 },
    expired98:   { name: "Expired '98", speed: "200", code: "EXP 200-98", blurb: "Faded, shifted, a little lost", sh: [.07, -.01, .07], hi: [.05, .05, -.09], s: .7, c: .84, lift: .1, fade: .9, hal: .6 },
    reel500t:    { name: "Reel", speed: "500T", code: "REEL 500T 5219", blurb: "Motion-picture tungsten: soft, wide, cinematic", sh: [-.06, .03, .07], hi: [.08, .02, -.06], s: 1, c: 1.08, lift: .03, fade: 1, hal: .9 },
    reel50d:     { name: "Reel", speed: "50D", code: "REEL 50D 5203", blurb: "Daylight cinema stock, clean and fine", sh: [-.02, .01, .02], hi: [.03, .02, 0], s: 1.04, c: 1.04, lift: .02, fade: 1, hal: .3 },
    sunny100:    { name: "Sunny", speed: "100", code: "SNY 100-1", blurb: "Bright holiday colour, blue skies", sh: [-.02, 0, .05], hi: [.04, .03, -.02], s: 1.2, c: 1.08, lift: .02, fade: 1, hal: .3 },
    verde400:    { name: "Verde", speed: "400", code: "VRD 400-4", blurb: "Green-leaning shadows, cool and crisp", sh: [-.04, .05, .01], hi: [0, .02, 0], s: .95, c: 1.06, lift: .03, fade: 1, hal: .3 },
    vivid50:     { name: "Vivid", speed: "50", code: "VVD 50 E", blurb: "Saturated landscape slide film", sh: [-.02, 0, .04], hi: [.02, .01, -.02], s: 1.45, c: 1.22, lift: 0, fade: 1, hal: .2 },
    pastel160:   { name: "Pastel", speed: "160", code: "PST 160-3", blurb: "Airy, overexposed and soft", sh: [.04, .03, .05], hi: [.04, .03, .03], s: .78, c: .82, lift: .14, fade: 1, hal: .5 },
    instant600:  { name: "Instant", speed: "600", code: "INSTANT 600", blurb: "Instant-print chemistry: cyan shadows, creamy whites", sh: [-.06, .04, .07], hi: [.05, .04, 0], s: .9, c: .95, lift: .07, fade: .95, hal: .4 },
    flash800:    { name: "Flash", speed: "800", code: "FLS 800-X", blurb: "Disposable camera at a party: punchy, gritty", sh: [-.02, .02, -.02], hi: [.03, .02, -.02], s: 1.2, c: 1.32, lift: .02, fade: 1, hal: .5 },
    violet400:   { name: "Violet", speed: "400", code: "VLT 400-P", blurb: "Purple-shifted experimental colour", sh: [.06, -.04, .1], hi: [.05, -.03, .08], s: 1.1, c: 1.06, lift: .04, fade: 1, hal: .6 },
    grit400:     { name: "Grit", speed: "400", code: "GRT 400 TX", blurb: "Gritty reportage black and white, pushed", mono: true, c: 1.45, lift: 0, fade: 1, hal: 0 },
    silk100:     { name: "Silk", speed: "100", code: "SLK 100", blurb: "Smooth, silvery black and white", mono: true, c: 1.02, lift: .06, fade: .97, hal: 0, tone: [.0, .0, .02] },
    sunset1974:  { name: "Lab '74", speed: "100", code: "LAB 100-74", blurb: "A decades-old print, faded to warm red", sh: [.12, -.03, -.05], hi: [.1, .01, -.09], s: .55, c: .86, lift: .1, fade: .92, hal: .5 },
    frost160:    { name: "Frost", speed: "160", code: "FRS 160-W", blurb: "Pale, cool snow light with soft lifted blacks", sh: [-.02, .02, .07], hi: [0, .02, .05], s: .8, c: .9, lift: .1, fade: 1, hal: .3, pack: "Winter '26" },
    hearth800t:  { name: "Hearth", speed: "800T", code: "HRT 800T-W", blurb: "Candle-lit tungsten: amber glow, deep shadows", sh: [.04, 0, -.03], hi: [.1, .04, -.08], s: 1.05, c: 1.18, lift: 0, fade: 1, hal: 1, pack: "Winter '26" },
    tinsel400:   { name: "Tinsel", speed: "400", code: "TNS 400-W", blurb: "Rich reds and greens, sparkling highlights", sh: [.02, .03, -.01], hi: [.05, .03, 0], s: 1.3, c: 1.12, lift: .02, fade: 1, hal: .8, pack: "Winter '26" }
  };
  const FREE = ["honey200", "portrait400", "night800t", "chrome100", "mono400", "expired98"];

  const base = {};
  // Real photographs can stand in for the painted scenes: register them with photos(),
  // then await ready(id) before developing. If a photo can't load, its fallback scene is used.
  const PH = {};
  function photos(map) {
    for (const id in map) if (!PH[id]) { const [url, fb] = map[id]; PH[id] = { url, img: null, fb: fb || "hills", p: null }; }
  }
  // photos load the first time they're needed
  const ready = id => { const e = PH[id]; if (!e) return Promise.resolve(true);
    return e.p || (e.p = new Promise(res => { const im = new Image(); im.crossOrigin = "anonymous"; im.decoding = "async";
      im.onload = () => { e.img = im; res(true); }; im.onerror = () => res(false); im.src = e.url; })); };
  function sceneCanvas(id, t = 0, w = W, h = H) {
    const key = id + "|" + t + "|" + w + "|" + h;
    if (base[key]) return base[key];
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const ctx = c.getContext("2d"), ph = PH[id];
    if (ph && ph.img) {
      const im = ph.img, r = Math.max(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * r, dh = im.naturalHeight * r;
      ctx.imageSmoothingQuality = "high"; ctx.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else { const sid = SCENES[id] ? id : (ph ? ph.fb : "hills"); ctx.save(); ctx.scale(w / W, h / H); SCENES[sid](ctx, W, H, t); ctx.restore(); }
    if (t === 0) base[key] = c;
    return c;
  }

  /** Develops a scene on a stock. Returns a canvas. */
  function develop(sceneId, stockId, o = {}) {
    const w = o.w || W, h = o.h || H, st = STOCKS[stockId];
    const grain = o.grain ?? 1, seed = o.seed ?? 1;
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    ctx.drawImage(sceneCanvas(sceneId, o.t || 0, w, h), 0, 0, w, h);
    const img = ctx.getImageData(0, 0, w, h), d = img.data, r = rng(seed * 9301 + 17);
    const sh = st.sh || [0, 0, 0], hi = st.hi || [0, 0, 0], s = st.s ?? 1, k = st.c ?? 1, lift = st.lift || 0, fade = st.fade ?? 1;
    const gAmt = grain * .085 * (st.mono ? 1.2 : 1);
    for (let i = 0; i < d.length; i += 4) {
      let R = d[i] / 255, G = d[i + 1] / 255, B = d[i + 2] / 255;
      let y = .299 * R + .587 * G + .114 * B;
      if (st.mono) { R = G = B = y; const t = st.tone || [0, 0, 0]; R += t[0]; G += t[1]; B += t[2]; }
      else {
        const a = (1 - y) * (1 - y), b = y * y;
        R += sh[0] * a + hi[0] * b; G += sh[1] * a + hi[1] * b; B += sh[2] * a + hi[2] * b;
        y = .299 * R + .587 * G + .114 * B;
        R = y + (R - y) * s; G = y + (G - y) * s; B = y + (B - y) * s;
      }
      R = (R - .5) * k + .5; G = (G - .5) * k + .5; B = (B - .5) * k + .5;
      R = R * (fade - lift) + lift; G = G * (fade - lift) + lift; B = B * (fade - lift) + lift;
      if (gAmt) { const m = (y * (1 - y)) * 4 * .7 + .3, n = (r() - .5) * gAmt * m * 2; R += n; G += n; B += n; }
      d[i] = R * 255; d[i + 1] = G * 255; d[i + 2] = B * 255;
    }
    ctx.putImageData(img, 0, 0);
    // halation: a red-orange bloom around the brightest parts
    const hal = (o.halation === false ? 0 : 1) * (st.hal || 0);
    if (hal > 0) {
      const sw = Math.max(8, w / 12 | 0), shh = Math.max(6, h / 12 | 0), sm = document.createElement("canvas"); sm.width = sw; sm.height = shh;
      const sx = sm.getContext("2d"); sx.drawImage(c, 0, 0, sw, shh);
      const sd = sx.getImageData(0, 0, sw, shh), q = sd.data;
      for (let i = 0; i < q.length; i += 4) { const y = (.299 * q[i] + .587 * q[i + 1] + .114 * q[i + 2]) / 255, m = Math.max(0, (y - .72) / .28); q[i] = 255 * m; q[i + 1] = 90 * m; q[i + 2] = 40 * m; q[i + 3] = 255 * m; }
      sx.putImageData(sd, 0, 0);
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .55 * hal; ctx.imageSmoothingQuality = "high";
      ctx.drawImage(sm, -w * .02, -h * .02, w * 1.04, h * 1.04); ctx.restore();
    }
    // light leak from one edge
    if (o.leaks) {
      const side = (seed % 2) ? 0 : w, g = ctx.createRadialGradient(side, h * (.3 + (seed % 3) * .2), 0, side, h * .5, w * .55);
      g.addColorStop(0, "rgba(255,120,40,.85)"); g.addColorStop(.35, "rgba(255,70,20,.35)"); g.addColorStop(1, "rgba(255,60,0,0)");
      ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.restore();
    }
    // vignette
    const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .72);
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.42)"); ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
    // date stamp, in glowing orange
    if (o.date) {
      ctx.save(); ctx.font = `600 ${Math.round(h * .07)}px "Courier New", monospace`; ctx.textAlign = "right";
      ctx.shadowColor = "rgba(255,120,30,.9)"; ctx.shadowBlur = h * .025; ctx.fillStyle = "#ffae4a";
      ctx.fillText(o.date, w * .93, h * .9); ctx.restore();
    }
    return c;
  }

  /** A canvas → an object URL, so the same frame can be reused in many <img> tags cheaply. */
  function toURL(c) { return new Promise(res => c.toBlob(b => res(URL.createObjectURL(b)), "image/jpeg", .86)); }

  window.CineFilm = { SCENES: SCENE_IDS, STOCKS, FREE, develop, toURL, sceneCanvas, photos, ready, W, H };
})();
