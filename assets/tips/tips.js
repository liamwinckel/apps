/* "Get tips by email" box for the app pages. Email sign-ups live here on the website only:
   the apps themselves never ask for or send an email (Dec 12 2026).
   Usage: <div data-tips="bars"></div> + <script src="/assets/tips/tips.js" defer></script>
   Posts to HQ (hq.trifocalmedia.com/api/apps/subscribe), which sends the welcome email.
   Sent as a simple text/plain request so no CORS preflight is needed; HQ reads the JSON body. */
(() => {
  const APPS = { bars: "Bars", keepstrip: "KeepStrip", lull: "Lull", stamped: "Stamped" };
  const API = "https://hq.trifocalmedia.com/api/apps/subscribe";
  const css = `.tips{max-width:460px;margin:34px auto 0;text-align:center;font:inherit;color:inherit}
.tips .tips-h{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:.22em;text-transform:uppercase;opacity:.62}
.tips form{display:flex;gap:8px;margin-top:14px}
.tips input{flex:1;min-width:0;height:48px;padding:0 16px;border:0;border-radius:14px;font:inherit;font-size:16px;color:inherit;
  background:color-mix(in srgb,currentColor 7%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,currentColor 18%,transparent);outline:none}
.tips input:focus{box-shadow:inset 0 0 0 1.5px var(--tips-acc,currentColor)}
.tips input::placeholder{color:inherit;opacity:.45}
.tips button{height:48px;padding:0 20px;border:0;border-radius:14px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;
  background:var(--tips-acc,currentColor);color:var(--tips-on,#000);transition:transform .3s cubic-bezier(.2,.9,.25,1.25),opacity .2s}
.tips button:active{transform:scale(.96)}.tips button:disabled{opacity:.5}
.tips p{font-size:12.5px;line-height:1.45;opacity:.6;margin:10px 0 0}
.tips .tips-msg{font-size:14px;opacity:.9;margin-top:12px;min-height:1px}
.tips .tips-done{font-size:16px;font-weight:600;margin-top:14px}`;
  function mount(el) {
    const key = el.dataset.tips, name = APPS[key];
    if (!name) return;
    if (el.dataset.accent) el.style.setProperty("--tips-acc", el.dataset.accent);
    if (el.dataset.on) el.style.setProperty("--tips-on", el.dataset.on);
    const consent = `Email me a welcome and the odd tip about ${name}, from Trifocal Media. I can unsubscribe any time.`;
    el.className = (el.className + " tips").trim();
    el.innerHTML = `<div class="tips-h">Get tips by email</div>
      <form novalidate><input type="email" name="email" autocomplete="email" inputmode="email" placeholder="you@example.com" aria-label="Your email" required><button type="submit">Sign me up</button></form>
      <p>${consent} Only on this website. The app never asks for your email.</p><div class="tips-msg" role="status" aria-live="polite"></div>`;
    const form = el.querySelector("form"), input = el.querySelector("input"), btn = el.querySelector("button"), msg = el.querySelector(".tips-msg");
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = "That email address doesn't look right."; input.focus(); return; }
      btn.disabled = true; msg.textContent = "";
      try {
        await fetch(API, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body: JSON.stringify({ app: key, email, consent, source: "web" }) });
        form.remove();
        msg.className = "tips-done"; msg.textContent = `You're in. Watch your inbox for a welcome from ${name}.`;
      } catch {
        btn.disabled = false; msg.textContent = "Couldn't reach the server. Check your connection and try again.";
      }
    });
  }
  const run = () => {
    const els = document.querySelectorAll("[data-tips]");
    if (!els.length) return;
    if (!document.getElementById("tips-css")) { const s = document.createElement("style"); s.id = "tips-css"; s.textContent = css; document.head.appendChild(s); }
    els.forEach(mount);
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", run) : run();
})();
