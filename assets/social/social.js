/* Follow buttons for the app pages. Edit the handles here; null shows a "Coming soon" placeholder.
   Facebook takes the Page's username or its numeric Page ID. */
(() => {
  const SOCIAL = {
    bars:      { name: "Bars",      instagram: "barsworkout.app",  facebook: "1482021411665263", tiktok: "barsworkoutapp" },
    lull:      { name: "Lull",      instagram: "lulllavalamp.app", facebook: "1519420564583806", tiktok: null },
    keepstrip: { name: "KeepStrip", instagram: "keepstrip.app",    facebook: "1549143488276083", tiktok: "keepstrip.app" }
  };
  const ICON = {
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.6 21v-7.4h2.5l.4-2.9h-2.9V8.9c0-.8.2-1.4 1.4-1.4h1.6V4.9a21 21 0 0 0-2.3-.1c-2.3 0-3.8 1.4-3.8 3.9v2H8v2.9h2.5V21h3.1z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 3h-3.1v12.3a2.7 2.7 0 1 1-2.7-2.7c.3 0 .6 0 .8.1V9.5a5.8 5.8 0 1 0 5 5.8V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-4.3-4.4z"/></svg>'
  };
  const URL = { instagram: h => `https://www.instagram.com/${h}/`, facebook: h => `https://www.facebook.com/${h}`, tiktok: h => `https://www.tiktok.com/@${h}` };
  const LABEL = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok" };
  const css = `.soc{display:grid;justify-items:center;gap:14px;margin:34px auto 0;font:inherit;color:inherit}
.soc .soc-h{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:.22em;text-transform:uppercase;opacity:.62}
.soc .soc-r{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
.soc .sb{display:flex;align-items:center;gap:11px;padding:10px 18px 10px 12px;border-radius:16px;text-decoration:none;color:inherit;text-align:left;
  background:color-mix(in srgb,currentColor 7%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,currentColor 16%,transparent);
  transition:transform .35s cubic-bezier(.2,.9,.25,1.25),background .25s}
.soc a.sb:hover{background:color-mix(in srgb,currentColor 13%,transparent);transform:translateY(-2px)}
.soc a.sb:active{transform:scale(.96)}
.soc .sb i{width:34px;height:34px;flex:none;display:grid;place-items:center;border-radius:11px;background:color-mix(in srgb,currentColor 10%,transparent)}
.soc .sb i svg{width:19px;height:19px}
.soc .sb small{display:block;font-size:11px;letter-spacing:.06em;opacity:.6;line-height:1.2}
.soc .sb b{display:block;font-size:15px;font-weight:600;line-height:1.25;letter-spacing:0}
.soc .sb.soon{opacity:.5;cursor:default}
.soc .sb.soon b{font-weight:500}
@media (max-width:560px){.soc .soc-r{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(340px,100%)}
.soc .sb{flex-direction:column;justify-content:center;text-align:center;gap:8px;padding:14px 6px 12px}
.soc .sb i{width:42px;height:42px;border-radius:13px}.soc .sb i svg{width:22px;height:22px}
.soc .sb small{font-size:12px;letter-spacing:.02em;opacity:.85}.soc .sb b{display:none}.soc .sb.soon small::after{content:' · soon'}.soc .sb.soon small{font-size:10.5px;white-space:nowrap;letter-spacing:0}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  document.querySelectorAll("[data-social]").forEach(el => {
    const a = SOCIAL[el.dataset.social]; if (!a) return;
    el.classList.add("soc");
    const btn = k => a[k]
      ? `<a class="sb" href="${URL[k](a[k])}" target="_blank" rel="noopener" aria-label="${a.name} on ${LABEL[k]}"><i>${ICON[k]}</i><span><small>${LABEL[k]}</small><b>${k === "facebook" ? a.name : "@" + a[k]}</b></span></a>`
      : `<span class="sb soon" aria-disabled="true"><i>${ICON[k]}</i><span><small>${LABEL[k]}</small><b>Coming soon</b></span></span>`;
    el.innerHTML = `<div class="soc-h">Follow ${a.name}</div><div class="soc-r">${["instagram", "facebook", "tiktok"].map(btn).join("")}</div>`;
  });
})();
