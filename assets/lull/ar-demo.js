/* Lull 1.2 "View in your room": a phone you can move around a real room photo.
   Through the phone the lamp stands on the table, its lava rising, poppable and swirlable. */
(() => {
  const stage = document.getElementById("arStage");
  if (!stage) return;
  const $ = s => stage.querySelector(s);
  const scr = $(".ar-scr"), bg = $(".ar-bg"), phone = $(".ar-phone"), world = $(".ar-world"), wimg = $(".ar-world img"), cv = $(".ar-lamp"), ctx = cv.getContext("2d");
  const glowWall = $(".ar-wall"), glowPool = $(".ar-pool"), shadow = $(".ar-shadow"), halo = $(".ar-halo");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // the room photo (Unsplash, 2400 × 3601) and where the lamp stands on the table, in photo fractions
  const PHOTO = { w: 2400, h: 3601, focusX: .49, focusY: .6 }, BASE = { x: .4917, y: .6248 }, LAMP_H = .262;
  // the lamp picture is 738 × 2293; its glass, traced from the picture, in picture fractions
  const IW = 738, IH = 2293;
  const G = [.2995,.1513,.2940,.1622,.2886,.1731,.2832,.1840,.2778,.1949,.2724,.2058,.2656,.2167,.2602,.2276,.2547,.2386,.2493,.2495,.2439,.2604,.2398,.2713,.2344,.2822,.2290,.2931,.2236,.3040,.2182,.3149,.2141,.3258,.2100,.3367,.2046,.3476,.1992,.3585,.1951,.3694,.1911,.3803,.1856,.3912,.1816,.4021,.1775,.4130,.1734,.4239,.1694,.4348,.1653,.4457,.1612,.4566,.1585,.4675,.1545,.4784,.1504,.4893,.1477,.5002,.1450,.5111,.1423,.5220,.1396,.5329,.1369,.5438,.1355,.5547,.1369,.5656,.1382,.5765,.1409,.5874,.1436,.5983,.1477,.6092,.1518,.6201,.1572,.6311,.1640,.6420,.1694,.6529,.1762,.6638,.1843,.6747,.1924,.6856,.1992,.6965,.2073,.7074,
    .7913,.7074,.7995,.6965,.8062,.6856,.8144,.6747,.8225,.6638,.8293,.6529,.8347,.6420,.8415,.6311,.8469,.6201,.8509,.6092,.8550,.5983,.8577,.5874,.8604,.5765,.8618,.5656,.8631,.5547,.8618,.5438,.8591,.5329,.8564,.5220,.8537,.5111,.8509,.5002,.8482,.4893,.8442,.4784,.8401,.4675,.8374,.4566,.8333,.4457,.8293,.4348,.8252,.4239,.8211,.4130,.8171,.4021,.8117,.3912,.8076,.3803,.8035,.3694,.7995,.3585,.7940,.3476,.7886,.3367,.7846,.3258,.7805,.3149,.7751,.3040,.7696,.2931,.7642,.2822,.7588,.2713,.7547,.2604,.7493,.2495,.7439,.2386,.7385,.2276,.7331,.2167,.7263,.2058,.7209,.1949,.7154,.1840,.7100,.1731,.7046,.1622,.6992,.1513];
  const GP = []; for (let i = 0; i < G.length; i += 2) GP.push([G[i] * IW, G[i + 1] * IH]);
  const GTOP = .1513 * IH, GBOT = .7074 * IH, GX0 = .1355 * IW, GX1 = .8631 * IW;
  const leftPts = GP.slice(0, GP.length / 2);
  const halfAt = y => { // glass left and right edge at height y (picture px)
    for (let i = 1; i < leftPts.length; i++) if (leftPts[i][1] >= y) { const a = leftPts[i - 1], b = leftPts[i], t = (y - a[1]) / (b[1] - a[1] || 1);
      const l = a[0] + (b[0] - a[0]) * t; return [l, IW - l]; }
    return [leftPts.at(-1)[0], IW - leftPts.at(-1)[0]];
  };

  const lampImg = new Image(); lampImg.src = "/assets/lull/ar-lamp.png";

  /* ---------- lava: blobs of wax that warm at the bottom, rise, cool and sink ---------- */
  const blobs = [];
  const add = (x, y, r, t = Math.random()) => blobs.push({ x, y, r, vx: 0, vy: 0, t, ph: Math.random() * 6.28 });
  [[330, 720, 78], [420, 1000, 96], [320, 1260, 84], [430, 1460, 70], [370, 540, 52], [300, 1080, 46]].forEach(([x, y, r]) => add(x, y, r));
  const pool = [[300, GBOT + 28, 150], [440, GBOT + 40, 150]]; // the melted wax at the bottom, never moves
  function step(dt) {
    for (const b of blobs) {
      // heat at the bottom, cooling at the top
      const h = (b.y - GTOP) / (GBOT - GTOP);
      b.t += ((h > .86 ? 1 : h < .3 ? 0 : b.t) - b.t) * dt * (h > .86 || h < .3 ? .55 : .05);
      const lift = (b.t - .48) * 95;
      b.vy -= lift * dt; b.ph += dt * .6;
      b.vx += Math.sin(b.ph + b.y * .004) * 6 * dt;
      b.vx *= 1 - 1.6 * dt; b.vy *= 1 - 1.2 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      const [l, r] = halfAt(b.y), m = b.r * .62;
      if (b.x < l + m) { b.x = l + m; b.vx = Math.abs(b.vx) * .4; } if (b.x > r - m) { b.x = r - m; b.vx = -Math.abs(b.vx) * .4; }
      if (b.y < GTOP + b.r * .7) { b.y = GTOP + b.r * .7; b.vy = Math.abs(b.vy) * .3; b.t = Math.min(b.t, .3); }
      if (b.y > GBOT - b.r * .25) { b.y = GBOT - b.r * .25; b.vy = -Math.abs(b.vy) * .3; }
    }
    // little ones that touch slowly melt back together
    for (let i = 0; i < blobs.length; i++) for (let j = i + 1; j < blobs.length; j++) {
      const a = blobs[i], b = blobs[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (blobs.length > 7 && d < (a.r + b.r) * .42 && Math.hypot(a.vx - b.vx, a.vy - b.vy) < 60) {
        const r = Math.sqrt(a.r * a.r + b.r * b.r), w = a.r * a.r / (r * r);
        Object.assign(a, { x: a.x * w + b.x * (1 - w), y: a.y * w + b.y * (1 - w), vx: a.vx * w + b.vx * (1 - w), vy: a.vy * w + b.vy * (1 - w), r: Math.min(r, 100), t: (a.t + b.t) / 2 });
        blobs.splice(j, 1); j--;
      }
    }
  }
  function split(px, py) {
    let best = null, bd = 1e9;
    for (const b of blobs) { const d = Math.hypot(b.x - px, b.y - py) - b.r * 1.25; if (d < bd) { bd = d; best = b; } }
    if (!best || bd > 30) return false;
    const n = best.r > 30 ? 2 : 3, r = best.r / Math.sqrt(n), a0 = Math.random() * 6.28;
    blobs.splice(blobs.indexOf(best), 1);
    for (let i = 0; i < n && blobs.length < 20; i++) { const a = a0 + i * 6.28 / n;
      blobs.push({ x: best.x + Math.cos(a) * r * .9, y: best.y + Math.sin(a) * r * .9, r: Math.max(r, 12), vx: Math.cos(a) * 140 + best.vx, vy: Math.sin(a) * 140 + best.vy, t: best.t, ph: Math.random() * 6.28 }); }
    return true;
  }
  function stir(px, py, dx, dy, dt) {
    for (const b of blobs) { const d = Math.hypot(b.x - px, b.y - py), f = Math.max(0, 1 - d / 230); if (!f) continue;
      b.vx += dx / dt * f * .55; b.vy += dy / dt * f * .55; b.t = Math.min(1, b.t + f * .02); }
  }

  /* ---------- drawing the wax: a soft metaball field, coloured warm, at a fraction of the canvas resolution ---------- */
  const FW = 128, FH = Math.round(FW * (GBOT - GTOP) / (GX1 - GX0)), field = document.createElement("canvas");
  field.width = FW; field.height = FH; const fctx = field.getContext("2d"), fimg = fctx.createImageData(FW, FH), fd = fimg.data;
  const sx = (GX1 - GX0) / FW, sy = (GBOT - GTOP) / FH;
  function paintField() {
    const all = blobs.concat(pool.map(([x, y, r]) => ({ x, y, r })));
    for (let j = 0; j < FH; j++) { const y = GTOP + (j + .5) * sy;
      for (let i = 0; i < FW; i++) { const x = GX0 + (i + .5) * sx; let f = 0;
        for (const b of all) { const dx = x - b.x, dy = (y - b.y) * 1.08, d2 = dx * dx + dy * dy; f += b.r * b.r / (d2 + 1); }
        const k = (j * FW + i) * 4, e = Math.min(1, Math.max(0, (f - .82) / .36)), c = Math.min(1, Math.max(0, (f - 1) / 2.4)), heat = j / FH;
        fd[k] = 255; fd[k + 1] = 96 + 120 * c + 30 * heat; fd[k + 2] = 46 + 80 * c * c; fd[k + 3] = e * 255;
      } }
    fctx.putImageData(fimg, 0, 0);
  }
  function drawLamp() {
    const w = cv.width, h = cv.height, s = w / IW;
    ctx.clearRect(0, 0, w, h);
    if (lampImg.complete && lampImg.naturalWidth) ctx.drawImage(lampImg, 0, 0, w, h);
    ctx.save(); ctx.scale(s, s);
    ctx.beginPath(); GP.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.clip();
    const lg = ctx.createLinearGradient(0, GTOP, 0, GBOT); lg.addColorStop(0, "#2a0f0d"); lg.addColorStop(.55, "#5a2216"); lg.addColorStop(1, "#c4652f");
    ctx.fillStyle = lg; ctx.fillRect(GX0 - 4, GTOP - 4, GX1 - GX0 + 8, GBOT - GTOP + 8);
    paintField();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha = .22; ctx.globalCompositeOperation = "lighter"; ctx.drawImage(field, GX0 - 14, GTOP - 14, GX1 - GX0 + 28, GBOT - GTOP + 28);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.drawImage(field, GX0, GTOP, GX1 - GX0, GBOT - GTOP);
    // glass: darker sides, a long highlight
    const sg = ctx.createLinearGradient(GX0, 0, GX1, 0);
    sg.addColorStop(0, "rgba(0,0,0,.55)"); sg.addColorStop(.16, "rgba(0,0,0,0)"); sg.addColorStop(.24, "rgba(255,240,220,.16)"); sg.addColorStop(.3, "rgba(255,240,220,0)"); sg.addColorStop(.84, "rgba(0,0,0,0)"); sg.addColorStop(1, "rgba(0,0,0,.6)");
    ctx.fillStyle = sg; ctx.fillRect(GX0, GTOP, GX1 - GX0, GBOT - GTOP);
    ctx.restore();
  }

  /* ---------- layout: the photo covers the stage; the world inside the phone is the same photo, a touch closer ---------- */
  let W = 0, H = 0, sc = 1, ox = 0, oy = 0, bx = 0, by = 0, lw = 0, lh = 0, K = 1.12, PW = 0, PH = 0;
  const st = { x: 0, y: 0, tx: 0, ty: 0, rot: 0, vx: 0 }; let placed = false;
  function layout() {
    W = stage.clientWidth; H = stage.clientHeight;
    sc = Math.max(W / PHOTO.w, H / PHOTO.h); const rw = PHOTO.w * sc, rh = PHOTO.h * sc;
    ox = (W - rw) * PHOTO.focusX; oy = (H - rh) * PHOTO.focusY;
    for (const im of [bg, wimg]) Object.assign(im.style, { width: rw + "px", height: rh + "px", left: ox + "px", top: oy + "px" });
    world.style.width = W + "px"; world.style.height = H + "px";
    bx = ox + BASE.x * rw; by = oy + BASE.y * rh; lh = LAMP_H * rh; lw = lh * IW / IH;
    Object.assign(cv.style, { width: lw + "px", height: lh + "px", left: bx - lw / 2 + "px", top: by - lh + "px" });
    const dpr = Math.min(2.5, devicePixelRatio || 1); cv.width = Math.round(lw * K * dpr); cv.height = Math.round(lh * K * dpr);
    const box = (el, x, y, w, h) => Object.assign(el.style, { left: x - w / 2 + "px", top: y - h / 2 + "px", width: w + "px", height: h + "px" });
    const gy = by - lh * .55;
    box(glowWall, bx, gy, lw * 7, lh * 1.7); box(halo, bx, gy, lw * 2.3, lh * .95); box(glowPool, bx, by, lw * 5.4, lw * 1.3); box(shadow, bx + lw * .06, by - lw * .02, lw * 1.4, lw * .24);
    PH = Math.min(H * .8, W * (W < 620 ? 1.05 : .62)); PW = PH * 402 / 874;
    Object.assign(phone.style, { width: PW + "px", height: PH + "px" });
    phone.style.setProperty("--pk", (PH / 874).toFixed(4));
    if (!placed) { st.x = st.tx = bx + (W < 620 ? 0 : -W * .02); st.y = st.ty = H / 2; placed = true; }
    clampTarget();
  }
  const clampTarget = () => { st.tx = Math.min(W - PW * .28, Math.max(PW * .28, st.tx)); st.ty = Math.min(H - PH * .3, Math.max(PH * .3, st.ty)); };
  function place() {
    phone.style.transform = `translate3d(${(st.x - PW / 2).toFixed(1)}px,${(st.y - PH / 2).toFixed(1)}px,0) rotate(${st.rot.toFixed(2)}deg)`;
    // screen centre in stage coords = phone centre; the world shows the stage around it, K× closer, kept level
    const sw = scr.clientWidth, sh = scr.clientHeight;
    world.style.transform = `translate3d(${(sw / 2).toFixed(1)}px,${(sh / 2).toFixed(1)}px,0) rotate(${(-st.rot).toFixed(2)}deg) scale(${K}) translate3d(${(-st.x).toFixed(1)}px,${(-st.y).toFixed(1)}px,0)`;
  }

  /* ---------- input: drag the phone; inside the glass, stir and tap ---------- */
  let mode = null, last = null, downAt = 0, moved = 0, idleUntil = 0, pid = null;
  const toStage = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const toLamp = ([x, y]) => { const wx = st.x + (x - st.x) / K, wy = st.y + (y - st.y) / K; return [(wx - (bx - lw / 2)) / lw * IW, (wy - (by - lh)) / lh * IH]; };
  const inGlass = ([x, y]) => { if (y < GTOP || y > GBOT) return false; const [l, r] = halfAt(y); return x > l - 10 && x < r + 10; };
  phone.addEventListener("pointerdown", e => {
    const p = toStage(e), lp = toLamp(p); pid = e.pointerId; phone.setPointerCapture(pid);
    mode = inGlass(lp) ? "lava" : "move"; last = { p, lp, t: performance.now() }; downAt = last.t; moved = 0; idleUntil = 1e15;
    stage.classList.add("touched"); e.preventDefault();
  });
  phone.addEventListener("pointermove", e => {
    if (e.pointerId !== pid || !mode) return; const p = toStage(e), now = performance.now(), dt = Math.max(.008, (now - last.t) / 1000);
    moved += Math.hypot(p[0] - last.p[0], p[1] - last.p[1]);
    if (mode === "move") { st.tx += p[0] - last.p[0]; st.ty += p[1] - last.p[1]; clampTarget(); }
    else { const lp = toLamp(p); stir(lp[0], lp[1], lp[0] - last.lp[0], lp[1] - last.lp[1], dt); last.lp = lp; }
    last.p = p; last.t = now;
  });
  const up = e => { if (e.pointerId !== pid) return;
    if (mode === "lava" && moved < 8 && performance.now() - downAt < 350) split(...last.lp);
    mode = null; pid = null; idleUntil = performance.now() + 6000; };
  phone.addEventListener("pointerup", up); phone.addEventListener("pointercancel", up);
  // tapping the room sends the phone there
  stage.addEventListener("click", e => { if (phone.contains(e.target)) return; const p = toStage(e); st.tx = p[0]; st.ty = p[1]; clampTarget(); idleUntil = performance.now() + 6000; stage.classList.add("touched"); });

  /* ---------- the loop ---------- */
  let vis = false, t0 = 0, wander = 0;
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) { layout(); requestAnimationFrame(tick); } }, { rootMargin: "120px 0px" }).observe(stage);
  addEventListener("resize", () => { if (vis) layout(); });
  function tick(t) {
    if (!vis) { t0 = 0; return; }
    requestAnimationFrame(tick);
    const dt = t0 ? Math.min(.04, (t - t0) / 1000) : .016; t0 = t;
    // left alone, the phone wanders: over the table, then away from it, so the lamp comes and goes
    if (t > idleUntil && !reduce) { wander += dt * .16;
      st.tx = bx + Math.sin(wander * 1.3) * W * .3 + (W < 620 ? 0 : -W * .03); st.ty = H * .5 + Math.sin(wander * 2.1 + 1) * H * .08; clampTarget(); }
    const px = st.x; st.x += (st.tx - st.x) * Math.min(1, dt * 7); st.y += (st.ty - st.y) * Math.min(1, dt * 7);
    st.vx += ((st.x - px) / dt - st.vx) * .2; st.rot += (Math.max(-7, Math.min(7, st.vx * .012)) - 2.5 - st.rot) * Math.min(1, dt * 5);
    place();
    step(dt);
    // only draw the lamp while it's in the phone's view
    const sx0 = st.x - PW * .55, sx1 = st.x + PW * .55, sy0 = st.y - PH * .55, sy1 = st.y + PH * .55;
    if (bx + lw / 2 > sx0 && bx - lw / 2 < sx1 && by > sy0 && by - lh < sy1) drawLamp();
  }
  lampImg.onload = () => { if (vis) drawLamp(); };
  if (document.readyState !== "loading") layout(); else addEventListener("DOMContentLoaded", layout);
  bg.addEventListener("load", layout);
})();
