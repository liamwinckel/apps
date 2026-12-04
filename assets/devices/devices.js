/* "Made for every screen": a line-up of drawn Apple devices, each showing the app.
   Devices.mount(el, [{ kind, label, status, soon, note, img | video | html, fit, pos }]) */
(() => {
  const css = `
.dv-row{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-end;gap:56px clamp(28px,3.4vw,50px);padding:44px 0 10px}
.dv-row::-webkit-scrollbar{display:none}
.dv-row>figure{flex:none;margin:0;scroll-snap-align:center;display:grid;justify-items:center;gap:0;text-align:center}
.dv{position:relative;flex:none}
.dv .dv-s{position:absolute;overflow:hidden;background:#000}
.dv .dv-s img,.dv .dv-s video{width:100%;height:100%;object-fit:cover;display:block}
.dv-cap{margin-top:18px;display:grid;justify-items:center;gap:6px;max-width:220px}
.dv-cap b{font-size:16px;font-weight:700;letter-spacing:-.01em}
.dv-cap em{font-style:normal;font-size:10.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;padding:4px 9px;border-radius:9px;background:rgba(80,220,140,.16);color:#7ef0ad}
.dv-cap em.soon{background:rgba(255,190,90,.16);color:#ffc768}
.dv-cap span{font-size:13px;line-height:1.45;opacity:.68}
/* iPhone */
.dv.iphone{width:150px;height:318px;border-radius:34px;padding:5px;background:linear-gradient(135deg,#8c857d,#3b3733 12%,#1e1c1a 35%,#2a2724 65%,#958d84);box-shadow:0 30px 60px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.25)}
.dv.iphone .dv-bz{position:absolute;inset:5px;border-radius:30px;background:#030303}
.dv.iphone .dv-s{inset:9px;border-radius:26px}
.dv.iphone .dv-isl{position:absolute;left:50%;top:15px;width:44px;height:13px;margin-left:-22px;border-radius:7px;background:#000;z-index:2}
/* iPhone Duo, unfolded */
.dv.duo{width:300px;height:224px;border-radius:26px;padding:4px;background:linear-gradient(135deg,#8c857d,#3b3733 12%,#1e1c1a 35%,#2a2724 65%,#958d84);box-shadow:0 30px 60px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.25)}
.dv.duo .dv-bz{position:absolute;inset:4px;border-radius:22px;background:#030303}
.dv.duo .dv-s{inset:9px;border-radius:17px}
.dv.duo .dv-crease{position:absolute;left:50%;top:9px;bottom:9px;width:10px;margin-left:-5px;z-index:2;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.07) 40%,rgba(0,0,0,.18) 60%,rgba(0,0,0,0));pointer-events:none}
.dv.duo .dv-cam{position:absolute;right:22px;top:16px;width:8px;height:8px;border-radius:50%;background:#050505;box-shadow:0 0 0 1.5px #111;z-index:2}
/* iPad */
.dv.ipad{width:236px;height:316px;border-radius:24px;padding:4px;background:linear-gradient(135deg,#d0ccc6,#8d8983 30%,#6d6a66 70%,#cfcac3);box-shadow:0 30px 60px rgba(0,0,0,.5)}
.dv.ipad.land{width:330px;height:248px}
.dv.ipad .dv-bz{position:absolute;inset:4px;border-radius:20px;background:#050505}
.dv.ipad .dv-s{inset:13px;border-radius:10px}
/* Mac */
.dv.mac{width:380px;height:262px}
.dv.mac .dv-lid{position:absolute;left:24px;right:24px;top:0;height:244px;border-radius:16px 16px 4px 4px;background:#0b0b0c;box-shadow:inset 0 0 0 2px #2c2c2f,0 30px 60px rgba(0,0,0,.45)}
.dv.mac .dv-s{left:36px;right:36px;top:12px;height:220px;border-radius:6px}
.dv.mac .dv-notch{position:absolute;left:50%;top:12px;width:44px;height:9px;margin-left:-22px;border-radius:0 0 6px 6px;background:#0b0b0c;z-index:2}
.dv.mac .dv-base{position:absolute;left:0;right:0;bottom:0;height:18px;border-radius:2px 2px 14px 14px;background:linear-gradient(180deg,#d9d6d1,#a8a49e 45%,#77736d)}
.dv.mac .dv-base::before{content:"";position:absolute;left:50%;top:0;width:62px;height:6px;margin-left:-31px;border-radius:0 0 6px 6px;background:#8a8681}
.dv.mac .dv-win{position:absolute;inset:0;background:radial-gradient(120% 90% at 30% 10%,#3b3f5a,#1b1a26)}
.dv.mac .dv-win>div{position:absolute;left:12%;right:12%;top:12%;bottom:8%;border-radius:8px;overflow:hidden;box-shadow:0 10px 24px rgba(0,0,0,.5),0 0 0 .5px rgba(255,255,255,.15)}
.dv.mac .dv-win>div::before{content:"";position:absolute;left:0;right:0;top:0;height:14px;z-index:2;background:rgba(30,30,32,.92);background-image:radial-gradient(circle at 8px 7px,#ff5f57 3px,transparent 3.5px),radial-gradient(circle at 18px 7px,#febc2e 3px,transparent 3.5px),radial-gradient(circle at 28px 7px,#28c840 3px,transparent 3.5px)}
.dv.mac .dv-win img,.dv.mac .dv-win video{position:absolute;left:0;top:14px;width:100%;height:calc(100% - 14px);object-fit:cover}
/* Apple Watch */
.dv.watch{width:128px;height:236px}
.dv.watch .dv-band{position:absolute;left:24px;right:24px;height:62px;background:linear-gradient(90deg,#2a2a2d,#3e3e42 50%,#2a2a2d)}
.dv.watch .dv-band.t{top:0;border-radius:14px 14px 4px 4px}.dv.watch .dv-band.b{bottom:0;border-radius:4px 4px 14px 14px}
.dv.watch .dv-case{position:absolute;left:4px;right:4px;top:50px;height:136px;border-radius:38px;background:linear-gradient(135deg,#5c5c60,#1d1d20 40%,#3a3a3e);box-shadow:0 24px 40px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.2)}
.dv.watch .dv-crown{position:absolute;right:-1px;top:86px;width:7px;height:24px;border-radius:3px;background:linear-gradient(90deg,#77777b,#2b2b2e)}
.dv.watch .dv-s{left:12px;right:12px;top:58px;height:120px;border-radius:30px}
/* Apple TV */
.dv.tv{width:400px;height:262px}
.dv.tv .dv-panel{position:absolute;left:0;right:0;top:0;height:228px;border-radius:6px;background:#0a0a0b;box-shadow:inset 0 0 0 1px #2d2d30,0 30px 60px rgba(0,0,0,.45)}
.dv.tv .dv-s{left:5px;right:5px;top:5px;height:218px;border-radius:2px}
.dv.tv .dv-stand{position:absolute;left:50%;bottom:0;width:150px;height:30px;margin-left:-75px;background:linear-gradient(180deg,#2a2a2d 0 12px,transparent 12px),linear-gradient(90deg,transparent 64px,#3a3a3e 64px 86px,transparent 86px);border-bottom:6px solid #2e2e31;border-radius:0 0 4px 4px}
.dv.tv .dv-box{position:absolute;right:16px;bottom:0;width:46px;height:14px;border-radius:5px;background:linear-gradient(180deg,#2d2d30,#121214);box-shadow:0 6px 10px rgba(0,0,0,.4)}
/* Apple Vision Pro: an app window floating in a room */
.dv.vision{width:360px;height:262px;border-radius:26px;overflow:hidden;background:linear-gradient(180deg,#5a5047,#2f2a26);box-shadow:0 30px 60px rgba(0,0,0,.45)}
.dv.vision .dv-room{position:absolute;inset:0;background:radial-gradient(60% 40% at 50% 105%,rgba(255,220,180,.25),transparent),linear-gradient(180deg,#6b6259 0 62%,#4a3f36 62%);filter:blur(1.5px)}
.dv.vision .dv-s{left:70px;right:70px;top:30px;height:170px;border-radius:18px;box-shadow:0 20px 40px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.25)}
.dv.vision .dv-bar{position:absolute;left:50%;top:212px;width:56px;height:6px;margin-left:-28px;border-radius:3px;background:rgba(255,255,255,.55)}
@media (max-width:760px){.dv-row{flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding:36px 24px 10px;margin:0 -26px;gap:30px}.dv-row::-webkit-scrollbar{display:none}.dv-row>figure{zoom:.86}}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const media = d => d.html ? d.html : d.video
    ? `<video data-src="${d.video}" ${d.poster ? `poster="${d.poster}"` : ""} muted loop playsinline preload="none" style="${d.pos ? `object-position:${d.pos}` : ""}"></video>`
    : `<img src="${d.img}" alt="${d.alt || d.label}" loading="lazy" decoding="async" style="${d.pos ? `object-position:${d.pos};` : ""}${d.fit ? `object-fit:${d.fit};` : ""}">`;
  const shell = d => {
    const m = media(d);
    switch (d.kind) {
      case "iphone": return `<div class="dv iphone"><div class="dv-bz"></div><div class="dv-s">${m}</div><span class="dv-isl"></span></div>`;
      case "duo": return `<div class="dv duo"><div class="dv-bz"></div><div class="dv-s">${m}</div><span class="dv-crease"></span><span class="dv-cam"></span></div>`;
      case "ipad": return `<div class="dv ipad${d.land ? " land" : ""}"><div class="dv-bz"></div><div class="dv-s">${m}</div></div>`;
      case "mac": return `<div class="dv mac"><div class="dv-lid"></div><div class="dv-s"><div class="dv-win"><div>${m}</div></div></div><span class="dv-notch"></span><div class="dv-base"></div></div>`;
      case "watch": return `<div class="dv watch"><div class="dv-band t"></div><div class="dv-band b"></div><div class="dv-case"><span class="dv-crown"></span></div><div class="dv-s">${m}</div></div>`;
      case "tv": return `<div class="dv tv"><div class="dv-panel"></div><div class="dv-s">${m}</div><div class="dv-stand"></div><div class="dv-box"></div></div>`;
      case "vision": return `<div class="dv vision"><div class="dv-room"></div><div class="dv-s">${m}</div><span class="dv-bar"></span></div>`;
    }
  };
  window.Devices = {
    mount(el, list) {
      el = typeof el === "string" ? document.querySelector(el) : el;
      el.classList.add("dv-row");
      el.innerHTML = list.map(d => `<figure>${shell(d)}<figcaption class="dv-cap"><b>${d.label}</b><em class="${d.soon ? "soon" : ""}">${d.status}</em>${d.note ? `<span>${d.note}</span>` : ""}</figcaption></figure>`).join("");
      const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target;
        if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); }), { threshold: .2 });
      el.querySelectorAll("video[data-src]").forEach(v => io.observe(v));
      // start the row on the first device; on wide screens centre it if it fits
      return el;
    }
  };
})();
