{
const $ = id => document.getElementById(id);
const still = matchMedia("(prefers-reduced-motion:reduce)").matches;

// ---------- Work carousels ----------
// The middle card plays silently; tapping it turns the sound on. Tapping a side
// card, an arrow or swiping brings another card to the middle.
const el = (tag, cls, text = "") => Object.assign(document.createElement(tag), { className: cls, textContent: text });
function carousel(root, list) {
  const reels = root.querySelector(".reels"), count = list.length;
  let now = 0, inView = false;
  root.classList.toggle("single", count < 2);
  const cards = list.map((p, i) => {
    const card = el("div", "card"), hit = el("button", "hit");
    hit.type = "button";
    if (p.video) {
      const v = document.createElement("video");
      Object.assign(v, { src: p.video, muted: true, loop: true, playsInline: true, preload: i ? "none" : "metadata" });
      if (p.poster) v.poster = p.poster;
      card.append(v, hit, el("span", "sound"));
    } else if (p.poster && p.link) {
      // No file to play here: the cover opens the video where it lives.
      const cover = Object.assign(el("a", "cover"), { href: p.link, target: "_blank", rel: "noopener", tabIndex: -1 });
      cover.setAttribute("aria-hidden", "true");
      card.append(Object.assign(new Image(), { src: p.poster, alt: "" }), hit, cover);
    } else {
      card.append(el("p", "soon", "Video coming soon"), hit);
    }
    if (p.link) card.append(Object.assign(el("a", "credit", `${p.linkText} ↗`), { href: p.link, target: "_blank", rel: "noopener" }));
    if (p.stats) card.append(el("p", "stats", p.stats));
    hit.onclick = () => {
      const v = card.querySelector("video");
      if (i !== now) return show(i);
      if (!v) return;
      v.muted = !v.muted;
      v.play().catch(() => {});
      label(i);
    };
    reels.append(card);
    return card;
  });
  function label(i) {
    const v = cards[i].querySelector("video"), hit = cards[i].querySelector(".hit"), sound = cards[i].querySelector(".sound");
    if (sound) sound.textContent = v.muted ? "Tap for sound" : "Sound on";
    hit.disabled = i === now && !v;
    hit.setAttribute("aria-label", i !== now ? `Show ${list[i].name}` : v?.muted === false ? "Turn sound off" : "Turn sound on");
  }
  function show(i) {
    now = (i + count) % count;
    cards.forEach((c, n) => {
      // Shortest way round the loop: 0 is the middle, -1 and 1 the sides.
      let o = (n - now + count) % count;
      if (o > count / 2) o -= count;
      const was = +c.dataset.o;
      c.classList.toggle("jump", Math.abs(o - was) > 1);
      c.dataset.o = o;
      c.style.setProperty("--o", o);
      c.inert = Math.abs(o) > 1;
      const v = c.querySelector("video");
      if (v) {
        if (o) { v.pause(); v.muted = true; }
        else if (inView && !still) v.play().catch(() => {});
      }
      label(n);
    });
    root.querySelector(".now b").textContent = list[now].name;
    root.querySelector(".now span").textContent = list[now].type;
  }
  root.querySelector(".back").onclick = () => show(now - 1);
  root.querySelector(".fwd").onclick = () => show(now + 1);
  reels.onkeydown = e => {
    const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (n) { e.preventDefault(); show(now + n); }
  };
  let startX = 0;
  reels.addEventListener("touchstart", e => { startX = e.touches[0].clientX; }, { passive: true });
  reels.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) { e.preventDefault(); show(now + (dx < 0 ? 1 : -1)); }
  });
  show(0);
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    const v = cards[now].querySelector("video");
    if (!v) return;
    if (!inView) v.pause(); else if (!still) v.play().catch(() => {});
  }, { threshold: .3 }).observe(reels);
}
carousel($("short"), SHORT);
carousel($("long"), LONG);
}
