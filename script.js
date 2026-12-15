// =========================================================
// Jeff & Joy – script.js
// =========================================================

// ---------- Settings: edit these ----------
const WEDDING_DATE  = "2027-03-13T15:00:00+08:00";   // Davao time
const WEB3FORMS_KEY = "PASTE_YOUR_ACCESS_KEY_HERE";   // free key from web3forms.com
const EVENT_TITLE   = "Jeff & Joy – Recommitment of Vows";
const EVENT_PLACE   = "Hotel Tropika, Davao City, Philippines";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- 1. Opening envelope ----------
const gate = document.getElementById("gate");
const flaps = {
  top: gate.querySelector(".f-top"), bottom: gate.querySelector(".f-bottom"),
  left: gate.querySelector(".f-left"), right: gate.querySelector(".f-right")
};

// paper grain texture, made once
(function makeGrain() {
  const c = document.createElement("canvas"); c.width = c.height = 160;
  const x = c.getContext("2d"), img = x.createImageData(160, 160);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() < .5 ? 90 : 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = Math.random() * 16;
  }
  x.putImageData(img, 0, 0);
  gate.style.setProperty("--grain", `url(${c.toDataURL()})`);
})();

// triangle flap with a softly rounded tip: base points a, b and tip p
function flapPath(a, b, p, r) {
  const n = (q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); return [p[0] + dx / l * r, p[1] + dy / l * r]; };
  const p1 = n(a), p2 = n(b), f = v => v.toFixed(1);
  return `M${f(a[0])} ${f(a[1])} L${f(p1[0])} ${f(p1[1])} Q${f(p[0])} ${f(p[1])} ${f(p2[0])} ${f(p2[1])} L${f(b[0])} ${f(b[1])} Z`;
}
function setClip(el, d) { el.style.clipPath = el.style.webkitClipPath = `path("${d}")`; }

function drawEnvelope() {
  const W = innerWidth, H = innerHeight, m = Math.min(W, H);
  const r = m * .09;                    // roundness of the flap tips
  const apex = H * .56;                 // where the top flap ends
  const sd = Math.round(Math.max(96, Math.min(130, m * .27)));   // seal size
  const shapes = {
    top:    { a: [0, 0], b: [W, 0], p: [W / 2, apex] },
    bottom: { a: [0, H], b: [W, H], p: [W / 2, H * .40] },
    left:   { a: [0, 0], b: [0, H], p: [W * .55, H * .52] },
    right:  { a: [W, 0], b: [W, H], p: [W * .45, H * .52] }
  };
  for (const k in shapes) {
    const { a, b, p } = shapes[k];
    setClip(flaps[k].querySelector(".paper"), flapPath(a, b, p, r));
    // the inside (liner) is the same shape, mirrored, because it is seen from behind
    const mir = k === "top" || k === "bottom" ? q => [q[0], H - q[1]] : q => [W - q[0], q[1]];
    setClip(flaps[k].querySelector(".liner"), flapPath(mir(a), mir(b), mir(p), r));
  }
  gate.style.setProperty("--apex", apex + "px");
  gate.style.setProperty("--sealY", (apex - sd * .28) + "px");
  gate.style.setProperty("--sd", sd + "px");
}
drawEnvelope();
gate.classList.add("built");
addEventListener("resize", () => { if (!opened) drawEnvelope(); });

let opened = false;
function openEnvelope() {
  if (opened) return;
  opened = true;
  gate.classList.add("opening");                     // seal pressed, flaps fold away
  setTimeout(() => {
    document.body.classList.remove("locked");
    document.body.classList.add("ready");            // hero text animates in
    window.scrollTo(0, 0);
    petals.burst();
  }, reduce ? 50 : 1500);
  setTimeout(() => gate.remove(), reduce ? 300 : 2700);
}
document.getElementById("sealBtn").addEventListener("click", e => { e.stopPropagation(); openEnvelope(); });
gate.addEventListener("click", openEnvelope);         // tapping anywhere on the envelope also works

// ---------- 2. Nav turns solid on scroll ----------
const nav = document.getElementById("nav");
const onScroll = () => nav.classList.toggle("solid", window.scrollY > 60);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ---------- Mobile menu ----------
const menuBtn = document.getElementById("menuBtn");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.style.overflow = open ? "hidden" : "";
}
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.querySelectorAll("#navLinks a").forEach(a => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) setMenu(false); });
addEventListener("resize", () => { if (innerWidth > 1150 && nav.classList.contains("open")) setMenu(false); });

// ---------- 3. Countdown (updates every second) ----------
const cd = document.getElementById("countdown");
const target = new Date(WEDDING_DATE).getTime();
function tick() {
  const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
  if (s === 0) { cd.classList.add("done"); cd.textContent = "Today is the day"; return; }
  const vals = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
  cd.querySelectorAll("b").forEach(b => {
    const v = String(vals[b.dataset.u]).padStart(b.dataset.u === "d" ? 1 : 2, "0");
    if (b.textContent !== v) {
      b.textContent = v;
      if (!reduce) { b.classList.remove("tick"); void b.offsetWidth; b.classList.add("tick"); }
    }
  });
}
tick();
setInterval(tick, 1000);

// ---------- 4. Add to calendar ----------
const utc = d => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const start = utc(new Date(WEDDING_DATE));
document.getElementById("gcal").href =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  "&text=" + encodeURIComponent(EVENT_TITLE) +
  "&dates=" + start + "/" + start +
  "&location=" + encodeURIComponent(EVENT_PLACE);
const ics = [
  "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Jeff and Joy//Wedding//EN", "BEGIN:VEVENT",
  "UID:jeff-joy-" + start + "@wedding", "DTSTAMP:" + utc(new Date()), "DTSTART:" + start,
  "SUMMARY:" + EVENT_TITLE, "LOCATION:" + EVENT_PLACE.replace(/,/g, "\\,"),
  "END:VEVENT", "END:VCALENDAR"
].join("\r\n");
document.getElementById("ical").href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);

// ---------- 5. Reveal sections as you scroll ----------
const revealEls = document.querySelectorAll("[data-reveal]");
revealEls.forEach(el => {
  // small delay between neighbours so they appear one after another
  const sibs = [...el.parentElement.children].filter(c => c.hasAttribute("data-reveal"));
  el.style.setProperty("--d", Math.min(sibs.indexOf(el) * 0.12, 0.5) + "s");
});
if ("IntersectionObserver" in window && !reduce) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add("in"));
}

// ---------- 6. Ceremony timeline line fills as you scroll ----------
const tl = document.getElementById("timeline");
function fillTimeline() {
  const r = tl.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
  tl.style.setProperty("--p", p.toFixed(3));
}
addEventListener("scroll", fillTimeline, { passive: true });
addEventListener("resize", fillTimeline);
fillTimeline();

// ---------- 7. Falling petals ----------
const petals = (() => {
  const cv = document.getElementById("petals");
  const ctx = cv.getContext("2d");
  const colors = ["#d9b8b4", "#f0e3e0", "#f7f4ef", "#e7cbc7", "#c9a29d"];
  const calm = innerWidth < 700 ? 6 : 11;   // petals that keep drifting after the burst
  let list = [], w = 0, h = 0, running = false;

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function make(x, y, vx, vy) {
    return { x, y, vx, vy, t: .45 + Math.random() * .9, r: 5 + Math.random() * 7, a: Math.random() * 6.28, va: (Math.random() - .5) * .05,
             f: Math.random() * 6.28, c: colors[(Math.random() * colors.length) | 0], o: .55 + Math.random() * .3 };
  }
  function topPetal() { return make(Math.random() * w, -20, (Math.random() - .5) * .4, .5 + Math.random() * .7); }
  function draw(p) {
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(Math.cos(p.f), 1);   // flutter
    ctx.globalAlpha = p.o; ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.moveTo(0, -p.r);
    ctx.bezierCurveTo(p.r * .9, -p.r * .6, p.r * .7, p.r * .7, 0, p.r);
    ctx.bezierCurveTo(-p.r * .7, p.r * .7, -p.r * .9, -p.r * .6, 0, -p.r);
    ctx.fill();
    ctx.restore();
  }
  function frame() {
    if (document.hidden) { requestAnimationFrame(frame); return; }
    ctx.clearRect(0, 0, w, h);
    list.forEach(p => {
      p.vx *= .985; p.vy = p.vy * .985 + .02;                       // air drag + light gravity
      if (p.vy > p.t) p.vy = p.t;                                   // each petal falls at its own speed
      p.x += p.vx + Math.sin(p.f) * .35; p.y += p.vy;
      p.a += p.va; p.f += .03;
      draw(p);
    });
    // remove petals that fell off screen, keep a calm number drifting
    list = list.filter(p => p.y < h + 30);
    if (list.length < calm && Math.random() < .03) list.push(topPetal());
    requestAnimationFrame(frame);
  }
  return {
    burst() {
      if (reduce) return;
      size(); addEventListener("resize", size);
      for (let i = 0; i < 46; i++) {
        const ang = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 7;
        list.push(make(w / 2, h / 2, Math.cos(ang) * sp, Math.sin(ang) * sp - 2));
      }
      if (!running) { running = true; requestAnimationFrame(frame); }
    }
  };
})();

// ---------- Map (Leaflet: drag, pinch and scroll to move/zoom, no zoom buttons) ----------
const VENUE = [7.10456, 125.64250];                   // Hotel Tropika, Km. 7 Lanang, Davao City
const mapbox = document.getElementById("mapbox");
let map = null;
// backup: Google's map, used only if the main map can't load
function googleFallback() {
  if (map) { map.remove(); map = null; }
  const el = document.getElementById("venueMap");
  el.className = "map";
  el.innerHTML = '<iframe title="Map of Hotel Tropika" style="width:100%;height:100%;border:0" loading="lazy" src="https://www.google.com/maps?q=Hotel+Tropika+Davao+City&output=embed"></iframe>';
}
function buildMap() {
  if (!window.L) { googleFallback(); return; }        // map library didn't load
  map = L.map("venueMap", { zoomControl: false, scrollWheelZoom: true }).setView(VENUE, 16);
  map.attributionControl.setPrefix(false);
  // OpenStreetMap tiles: free, no key needed
  const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);
  // if the map pictures keep failing (no internet, blocked), switch to the Google map
  let loaded = 0, failed = 0;
  tiles.on("tileload", () => loaded++);
  tiles.on("tileerror", () => { if (++failed >= 4 && loaded === 0) googleFallback(); });
  // standard red map pin, like Google Maps
  const pinSvg = '<svg width="27" height="43" viewBox="0 0 27 43" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M13.5 1C6.6 1 1 6.6 1 13.5c0 9.4 12.5 28 12.5 28S26 22.9 26 13.5C26 6.6 20.4 1 13.5 1z" fill="#EA4335" stroke="#B31412" stroke-width="1.2"/>' +
    '<circle cx="13.5" cy="13.5" r="4.6" fill="#B31412"/></svg>';
  const icon = L.divIcon({ className: "map-pin", html: pinSvg, iconSize: [27, 43], iconAnchor: [13.5, 42] });
  L.marker(VENUE, { icon, keyboard: false }).addTo(map)
    .bindTooltip("Hotel Tropika", { permanent: true, direction: "right", offset: [8, -24], className: "venue-tip" });
}
// build the map when it is close to the screen (keeps the first load fast)
if ("IntersectionObserver" in window) {
  const mo = new IntersectionObserver(es => { if (es[0].isIntersecting) { buildMap(); mo.disconnect(); } }, { rootMargin: "600px" });
  mo.observe(mapbox);
} else buildMap();

// full-screen button
const fullBtn = document.getElementById("mapFull");
const canNativeFull = !!(mapbox.requestFullscreen && document.fullscreenEnabled);
function setFull(on) {
  mapbox.classList.toggle("full", on);
  document.body.classList.toggle("map-open", on);
  fullBtn.setAttribute("aria-label", on ? "Exit full screen" : "View map in full screen");
  if (map) {
    setTimeout(() => { map.invalidateSize(); map.panTo(VENUE); }, 120);
  }
}
fullBtn.addEventListener("click", () => {
  const on = !mapbox.classList.contains("full");
  if (canNativeFull) {
    if (on) mapbox.requestFullscreen().then(() => setFull(true)).catch(() => setFull(true));
    else if (document.fullscreenElement) document.exitFullscreen(); else setFull(false);
  } else setFull(on);                                 // iPhone: fills the screen with CSS instead
});
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && mapbox.classList.contains("full")) setFull(false); });
addEventListener("keydown", e => { if (e.key === "Escape" && mapbox.classList.contains("full") && !document.fullscreenElement) setFull(false); });

// directions button → warning pop-up → Google Maps
const leaveModal = document.getElementById("leaveModal");
document.getElementById("mapGo").addEventListener("click", () => {
  if (leaveModal.showModal) leaveModal.showModal();
  else if (confirm("This will open Google Maps and leave the invitation. Continue?")) window.open(document.getElementById("leaveGo").href, "_blank", "noopener");
});
document.getElementById("leaveCancel").addEventListener("click", () => leaveModal.close());
document.getElementById("leaveGo").addEventListener("click", () => leaveModal.close());
leaveModal.addEventListener("click", e => { if (e.target === leaveModal) leaveModal.close(); });   // tap outside to close

// ---------- 8. Message form (Web3Forms, works on GitHub Pages) ----------
const form = document.getElementById("form");
const statusEl = document.getElementById("status");
const btn = document.getElementById("send");
form.addEventListener("submit", async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (data.botcheck) return;
  if (!data.name.trim() || !data.message.trim()) { statusEl.textContent = "Please add your name and a message."; return; }
  if (WEB3FORMS_KEY.startsWith("PASTE")) { statusEl.textContent = "Messages will open soon. Thank you for your patience!"; return; }
  btn.disabled = true; statusEl.textContent = "Sending…";
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject: "Message from the wedding website", name: data.name, email: data.email, message: data.message })
    });
    const out = await res.json();
    if (out.success) { statusEl.textContent = "Thank you! Your message was sent."; form.reset(); }
    else throw new Error();
  } catch { statusEl.textContent = "Sorry, that didn't send. Please try again."; }
  btn.disabled = false;
});
