/* Shared engine for About / Projects / Contact: background, parked portrait, nav, transitions. */
(function () {
  const S = window.SITE, A = window.VINAY_ASSETS, $ = id => document.getElementById(id);
  const stage = $("stage"), content = $("content"), cur = document.body.dataset.page;
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let mobile = false, leaving = false, started = false;

  stage.insertAdjacentHTML("afterbegin", `
    <div id="glowG"></div><div id="glowR"></div><div class="smoke" id="smG"></div><div class="smoke" id="smR"></div>
    <canvas id="fxc" width="1672" height="941" aria-hidden="true"></canvas>
    <div id="pw"><img class="l ch" id="pr" alt="" aria-hidden="true" style="filter:sepia(1) hue-rotate(-50deg) saturate(8)">
      <img class="l ch" id="pg" alt="" aria-hidden="true" style="filter:sepia(1) hue-rotate(70deg) saturate(8)">
      <img class="l" id="pbase" alt="Vinay"><div class="l" id="psweep"></div><div class="l" id="pscan"></div><div class="l" id="pbar"></div></div>
    <div id="vig"></div>`);
  ["pbase", "pr", "pg"].forEach(i => $(i).src = A.portrait);
  ["psweep", "pscan", "pbar"].forEach(i => { const e = $(i); e.style.webkitMaskImage = e.style.maskImage = `url(${A.portrait})`; });
  const NAV = [["home", "HOME"], ["about", "ABOUT"], ["projects", "PROJECTS"], ["contact", "CONTACT"]];
  content.insertAdjacentHTML("beforeend", `<nav id="snav" aria-label="Scenes">${NAV.map(([k, l]) => `<a data-go href="${S.PAGES[k]}"${k === cur ? ' class="on" aria-current="page"' : ""}>${l}</a>`).join("")}</nav>`);

  const fc = $("fxc"), cx = fc.getContext("2d");
  function fit() {
    mobile = innerWidth / innerHeight < 0.85; stage.classList.toggle("m", mobile);
    const w = mobile ? 540 : 1672, h = mobile ? 960 : 941, s = Math.min(innerWidth / w, innerHeight / h);
    stage.style.width = w + "px"; stage.style.height = h + "px";
    stage.style.transform = `translate(${-w * s / 2}px,${-h * s / 2}px) scale(${s})`; fc.width = w; fc.height = h;
  }
  const P = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), v: .15 + Math.random() * .6, s: .6 + Math.random() * 1.8, g: Math.random() < .5, d: Math.random() * 6 }));
  (function loop(t) {
    cx.clearRect(0, 0, fc.width, fc.height);
    if (S.FX.particles > 0) P.forEach(p => { p.y -= p.v * .0008 * S.FX.particles; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
      const a = .6 * (.4 + .4 * Math.sin(t / 700 + p.d)); cx.fillStyle = p.g ? `rgba(45,255,74,${a})` : `rgba(255,42,61,${a})`;
      cx.beginPath(); cx.arc(p.x * fc.width + Math.sin(t / 1500 + p.d) * 14, p.y * fc.height, p.s, 0, 7); cx.fill(); });
    requestAnimationFrame(loop);
  })(0);

  function idle() {
    if (reduce) return; const k = S.FX.camera;
    gsap.to("#pw", { rotationY: 3 * k, duration: 7, ease: "sine.inOut", yoyo: true, repeat: -1 });
    gsap.to("#pw", { y: -6 * k, duration: 5, ease: "sine.inOut", yoyo: true, repeat: -1 });
    gsap.fromTo("#psweep", { backgroundPosition: "150% 0" }, { backgroundPosition: "-50% 0", duration: 4.5, ease: "power1.inOut", repeat: -1, repeatDelay: 3 });
    gsap.fromTo("#pbar", { y: 0 }, { y: 820, duration: 5, ease: "none", repeat: -1 });
    gsap.to("#smG", { x: 60, scale: 1.15, duration: 8, yoyo: true, repeat: -1, ease: "sine.inOut" });
    gsap.to("#smR", { x: -60, scale: 1.15, duration: 9, yoyo: true, repeat: -1, ease: "sine.inOut" });
    (function distort() {
      const bit = () => { const y = Math.random() * 85, h = 3 + Math.random() * 10, dx = (Math.random() - .5) * 22;
        ["pr", "pg"].forEach((id, n) => { const e = $(id); e.style.clipPath = `inset(${y}% 0 ${100 - y - h}% 0)`; gsap.fromTo(e, { opacity: .7, x: dx * (n ? -1 : 1) }, { opacity: 0, duration: .25 }); }); };
      bit(); if (Math.random() < .5) setTimeout(bit, 90); setTimeout(distort, 1400 + Math.random() * 2400);
    })();
    const qt = [["#pw", 14], ["#smG", 18], ["#smR", 18]].map(([s, d]) => [gsap.quickTo(s, "xPercent", { duration: 1.2 }), gsap.quickTo(s, "yPercent", { duration: 1.2 }), d]);
    addEventListener("pointermove", e => { if (mobile || leaving) return;
      const nx = (e.clientX / innerWidth - .5) * k, ny = (e.clientY / innerHeight - .5) * k; qt.forEach(([qx, qy, d]) => { qx(nx * d * .12); qy(ny * d * .08); }); });
  }
  function enter() {
    const rv = content.querySelectorAll(".rv");
    gsap.set(rv, { opacity: 0, x: 60 });
    gsap.to(rv, { opacity: 1, x: 0, duration: .9, stagger: .12, ease: "power3.out", delay: .25 });
    if (mobile) gsap.from("#pw", { opacity: 0, duration: .8 });
  }
  function leave(url) {
    if (leaving) return; leaving = true;
    gsap.to(content, { opacity: 0, x: -30, duration: .5, ease: "power2.in", onComplete: () => { location.href = url; } });
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("a[data-go]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault(); if (!a.classList.contains("on")) leave(a.href);
  });
  addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
  addEventListener("resize", fit);
  const hrefOf = (k, v) => { if (!v) return null; if (k === "email") return /^[^\s@]+@[^\s@]+$/.test(v) ? "mailto:" + v : null; try { const u = new URL(v); return /^https?:$/.test(u.protocol) ? u.href : null; } catch { return null; } };
  const ICON = {
    github: '<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>',
    linkedin: '<path d="M4 9h4v12H4zM6 3a2.2 2.2 0 1 1 0 4.4A2.2 2.2 0 0 1 6 3zm4.5 6h3.8v1.7c.6-1 1.9-2 3.9-2 4 0 4.8 2.6 4.8 6V21h-4v-5.4c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21h-4z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="17.5" cy="6.5" r="1.2"/>',
    whatsapp: '<path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 8.5c.3-.5.7-.5 1-.2l1 1.4c.2.3.2.6-.1.9l-.6.7c.8 1.5 1.7 2.4 3.2 3.2l.7-.6c.3-.3.6-.3.9-.1l1.4 1c.3.2.3.7 0 1-.5.6-1.2.9-2 .8-3.2-.5-6-3.3-6.5-6.5-.1-.7.2-1.4.8-1.8Z"/>',
    email: '<path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2v.5l8 5.5 8-5.5V7zm16 3-8 5.5L4 10v7h16z"/>'
  };
  window.Vinay = { start() { if (started) return; started = true; fit(); enter(); idle(); }, leave, hrefOf, ICON, mobile: () => mobile, refit: fit };
})();
