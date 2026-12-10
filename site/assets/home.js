// The home page's live parts: the hero's player, the header, the latest release and its downloads,
// the star count and the iPhone build. Everything here enhances a page that already
// reads fine without it; reveals are CSS-only (site.css).
(() => {
  const $ = (id) => document.getElementById(id);

  /* The hero's player: a few songs in turn, the hero taking each cover's colours as the
     app does. It runs by itself while it's on screen (not with reduced motion), and the
     three buttons work. The first song is in the page already, so it reads without this. */
  (() => {
    const np = $("np"), hero = $("hero");
    if (!np || !hero) return;
    const SONGS = [
      { id: "weeknd", t: "Blinding Lights", a: "The Weeknd", alt: "The cover of After Hours by The Weeknd", c: ["#b3122a", "#d08a2e", "#5a1a2a"], at: 64, q: "Hi-Res Lossless · 24-bit/48 kHz", hr: 1 },
      { id: "aerluc", t: "Tell Me Something I Don't Know", a: "aerluc", alt: "The cover of Tell Me Something I Don't Know by aerluc", c: ["#a9ba3d", "#cfd38b", "#23261c"], at: 58, q: "Lossless · 16-bit/44.1 kHz" },
      { id: "aujla", t: "Softly", a: "Karan Aujla", alt: "The cover of Making Memories by Karan Aujla", c: ["#7d5bd1", "#c8876a", "#2f2466"], at: 47, q: "Lossless · 16-bit/44.1 kHz" },
      { id: "rockstar", t: "Kun Faya Kun", a: "A.R. Rahman", alt: "The cover of the Rockstar soundtrack", c: ["#e2532f", "#f0a03a", "#8a1c22"], at: 92, q: "Hi-Res Lossless · 24-bit/48 kHz", hr: 1 },
      { id: "sza", t: "Kill Bill", a: "SZA", alt: "The cover of SOS by SZA", c: ["#1f6fb5", "#3fb0c8", "#0b3f86"], at: 31, q: "Lossless · 16-bit/44.1 kHz" },
      { id: "dualipa", t: "Future Nostalgia", a: "Dua Lipa", alt: "The cover of Future Nostalgia by Dua Lipa", c: ["#d99a3a", "#c2453a", "#1f6a5c"], at: 75, q: "Hi-Res Lossless · 24-bit/48 kHz", hr: 1 },
    ];
    const LENGTH = 200, EVERY = 4800;
    const art = $("np-art"), title = $("np-title"), artist = $("np-artist"), fill = $("np-fill"), now = $("np-now"), left = $("np-left"), play = $("np-play");
    
    const covers = [art.querySelector("img")];
    const clock = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let at = 0, pos = SONGS[0].at, playing = !still, seen = true, timer = 0, swap = 0;
    const cover = (i) => {
      if (!covers[i]) {
        const img = new Image(560, 560);
        img.alt = SONGS[i].alt;
        img.decoding = "async";
        img.src = "img/covers/" + SONGS[i].id + ".webp";
        art.appendChild(img);
        covers[i] = img;
      }
      return covers[i];
    };
    const paint = () => {
      fill.style.width = (pos / LENGTH) * 100 + "%";
      now.textContent = clock(pos);
      left.textContent = "-" + clock(LENGTH - pos);
    };
    function show(i) {
      at = (i + SONGS.length) % SONGS.length;
      const song = SONGS[at], img = cover(at);
      const light = () => {
        covers.forEach((c) => c && c.classList.toggle("on", c === img));
        song.c.forEach((c, n) => hero.style.setProperty("--c" + (n + 1), c));
      };
      // The colours follow the cover, so they wait for it.
      if (img.complete) light(); else img.addEventListener("load", light, { once: true });
      np.classList.add("swap");
      clearTimeout(swap);
      swap = setTimeout(() => { title.textContent = song.t; artist.textContent = song.a; np.querySelectorAll(".np-q-text").forEach((el) => { el.textContent = song.q; }); np.classList.toggle("hires", !!song.hr); np.classList.remove("swap");
        // The shine starts over with the song: a fresh copy
        // of its window restarts its pass from rest, so the
        // sweep never lands mid-word on a change.
        const sh = np.querySelector(".np-q-shine");
        if (sh) sh.replaceWith(sh.cloneNode(true));
      }, 160);
      pos = song.at;
      paint();
    cover(1);
      cover(at + 1 < SONGS.length ? at + 1 : 0);
    }
    const schedule = () => {
      clearInterval(timer);
      if (!playing || !seen) return;
      let ticks = 0;
      timer = setInterval(() => {
        pos = Math.min(LENGTH, pos + 1);
        paint();
        if (++ticks * 1000 >= EVERY) { show(at + 1); ticks = 0; }
      }, 1000);
    };
    $("np-next").addEventListener("click", () => { show(at + 1); schedule(); });
    $("np-prev").addEventListener("click", () => { show(at - 1); schedule(); });
    play.addEventListener("click", () => {
      playing = !playing;
      np.classList.toggle("paused", !playing);
      play.setAttribute("aria-label", playing ? "Pause the preview" : "Play the preview");
      schedule();
    });
    if (still) { np.classList.add("paused"); play.setAttribute("aria-label", "Play the preview"); }
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { seen = e.isIntersecting; schedule(); }).observe(np);
    document.addEventListener("visibilitychange", () => { seen = !document.hidden; schedule(); });
    paint();
    schedule();
  })();

  /* Header: a little more solid once the page has moved. */
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* The Android download. download/latest.json is written at deploy time next to
     download/BlueTokai.apk, the newest APK, which this site serves itself. */
  const mb = (bytes) => (bytes / 1048576).toFixed(1) + " MB";
  const ago = (iso) => {
    const d = (Date.now() - new Date(iso)) / 864e5;
    return d < 1 ? "today" : d < 2 ? "yesterday" : d < 30 ? Math.floor(d) + " days ago" : d < 60 ? "a month ago" : Math.floor(d / 30) + " months ago";
  };

  function comingSoon() {
    document.querySelectorAll("[data-latest-apk]").forEach((link) => {
      link.removeAttribute("download");
      link.href = "#download";
      link.setAttribute("aria-disabled", "true");
      link.classList.add("is-soon");
      link.addEventListener("click", (e) => { e.preventDefault(); location.hash = "download"; });
    });
    $("android-version").textContent = "The Android app is being built. Check back soon, or listen in your browser now.";
    $("hero-meta").textContent = "Android app coming soon · Web player available now";
  }

  /* The Windows installer, download/BlueTokai-Setup.exe, described in the same file. */
  function windows(exe) {
    const link = document.querySelector("[data-latest-exe]");
    if (!link) return;
    if (exe && exe.available) {
      const el = $("win-size");
      if (exe.size) { el.textContent = mb(exe.size); el.hidden = false; }
      return;
    }
    link.removeAttribute("download");
    link.href = "player/";
    link.textContent = "Coming soon \u00b7 open the web player";
    link.classList.remove("btn-primary");
    $("win-note").textContent = "The Windows app is being built. Until then, the web player works on any computer.";
  }

  fetch("download/latest.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((apk) => {
      windows(apk && apk.windows);
      if (!apk || !apk.available) return comingSoon();
      const size = apk.size ? mb(apk.size) : "";
      ["dl-size", "dl-size2"].forEach((id) => { const el = $(id); if (el && size) { el.textContent = size; el.hidden = false; } });
      if (apk.version) {
        $("ver-badge").textContent = "v" + apk.version;
        $("ver-note").textContent = "New version" + (apk.published ? ", released " + ago(apk.published) : "");
      }
      $("android-version").textContent = "Version " + (apk.version || "latest") + (size ? " · " + size : "") + " · Android 8.0 or newer.";
      if (apk.sha256) {
        const check = $("apk-check");
        check.textContent = "SHA-256: " + apk.sha256;
        check.hidden = false;
      }
    })
    .catch(() => { comingSoon(); windows(null); });
})();
