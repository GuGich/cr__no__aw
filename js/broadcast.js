// ==================================================================
//  Creative Awards 2026 — Broadcast
//  Общий слой сайта: шапка, меню, видео, таймер, появление секций.
// ==================================================================

(function () {
  "use strict";

  var headerReady = false;

  function initHeader() {
    if (headerReady) return;

    var menuBtn = document.getElementById("menuBtn");
    var drawer = document.getElementById("drawer");

    if (!menuBtn || !drawer) return;

    headerReady = true;

    var closeDrawer = function () {
      drawer.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute("aria-label", "Открыть меню");
      document.body.classList.remove("menu-open");
    };

    menuBtn.addEventListener("click", function () {
      var open = drawer.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute(
        "aria-label",
        open ? "Закрыть меню" : "Открыть меню",
      );
      document.body.classList.toggle("menu-open", open);
    });

    drawer.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        closeDrawer();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeDrawer();
      }
    });

    // На главной ссылки шапки ведут на /index.html#... — не перезагружаем её.
    var here = window.location.pathname;
    var isHome = here === "/" || /\/index\.html$/.test(here);

    if (isHome) {
      drawer.querySelectorAll('a[href*="index.html#"]').forEach(function (a) {
        a.addEventListener("click", function (event) {
          var hash = a.getAttribute("href").split("#")[1];
          var target = hash && document.getElementById(hash);

          if (!target) return;

          event.preventDefault();
          closeDrawer();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          history.replaceState(null, "", "#" + hash);
        });
      });
    }

    // Активный раздел в основной навигации.
    var nav = document.querySelector(".bar .nav");

    if (nav) {
      var path = window.location.pathname.replace(/\/+$/, "");
      nav.querySelectorAll("a").forEach(function (a) {
        var href = a.getAttribute("href") || "";

        if (path.endsWith("winners.html") && href.endsWith("winners.html")) {
          a.classList.add("is-active");
        }
      });
    }

    var bar = document.querySelector(".bar");

    if (bar) {
      var syncBar = function () {
        bar.classList.toggle("is-scrolled", window.scrollY > 12);
      };

      syncBar();
      window.addEventListener("scroll", syncBar, { passive: true });
    }
  }

  function initVideo() {
    var heroVideo = document.querySelector(".hero-video");

    if (!heroVideo) return;

    var motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    var syncVideo = function () {
      if (motion.matches) {
        heroVideo.pause();
        return;
      }

      var playing = heroVideo.play();

      if (playing && typeof playing.catch === "function") {
        playing.catch(function () {
          /* автоплей может быть заблокирован — остаётся постер */
        });
      }
    };

    var clearPoster = function () {
      if (heroVideo.hasAttribute("poster")) {
        heroVideo.removeAttribute("poster");
      }
    };

    clearPoster();
    syncVideo();
    heroVideo.addEventListener("loadeddata", syncVideo);
    heroVideo.addEventListener("playing", clearPoster);
    heroVideo.addEventListener("stalled", function () {
      window.setTimeout(syncVideo, 1200);
    });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) syncVideo();
    });
    window.addEventListener("pageshow", syncVideo);
    document.addEventListener("pointerdown", syncVideo, {
      once: true,
      passive: true,
    });

    if (typeof motion.addEventListener === "function") {
      motion.addEventListener("change", syncVideo);
    }
  }

  function initCountdown() {
    var cdDays = document.getElementById("cd-days");
    var cdHours = document.getElementById("cd-hours");
    var cdMins = document.getElementById("cd-mins");
    var cdSecs = document.getElementById("cd-secs");

    if (!cdDays || !cdHours || !cdMins || !cdSecs) return;

    var target = new Date("2026-12-27T18:00:00+03:00");

    var pad = function (n) {
      return String(n).padStart(2, "0");
    };

    var tick = function () {
      var left = target.getTime() - Date.now();

      if (left < 0) left = 0;

      var sec = Math.floor(left / 1000);

      cdDays.textContent = pad(Math.floor(sec / 86400));
      cdHours.textContent = pad(Math.floor((sec % 86400) / 3600));
      cdMins.textContent = pad(Math.floor((sec % 3600) / 60));
      cdSecs.textContent = pad(sec % 60);
    };

    tick();
    setInterval(tick, 1000);
  }

  function initTicker() {
    var track = document.querySelector("[data-ticker]");
    var set = track && track.querySelector(".ticker-set");

    if (!track || !set) return;

    track.classList.remove("is-running");
    track.style.animation = "none";

    track.querySelectorAll(".ticker-set").forEach(function (copy, index) {
      if (index > 0) copy.remove();
    });

    var setWidth = set.getBoundingClientRect().width;

    if (!setWidth) return;

    var copies = Math.max(2, Math.ceil(window.innerWidth / setWidth) + 1);

    for (var i = 1; i < copies; i += 1) {
      track.appendChild(set.cloneNode(true));
    }

    track.style.setProperty("--ticker-distance", setWidth + "px");
    track.style.setProperty(
      "--ticker-duration",
      Math.max(12, setWidth / 55) + "s",
    );

    // Перезапускаем анимацию уже с точной шириной одного набора.
    void track.offsetWidth;
    track.style.animation = "";
    track.classList.add("is-running");
  }

  function initReveal() {
    var items = document.querySelectorAll("[data-reveal]");

    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (item) {
        item.classList.add("is-in");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    items.forEach(function (item) {
      observer.observe(item);
    });
  }

  document.addEventListener("components:ready", initHeader);

  var tickerResize;

  window.addEventListener("resize", function () {
    clearTimeout(tickerResize);
    tickerResize = setTimeout(initTicker, 220);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(initTicker);
  }

  // Если компоненты уже вставлены (или страница без fetch-шапки).
  document.addEventListener("DOMContentLoaded", function () {
    initHeader();
    initVideo();
    initCountdown();
    initTicker();
    initReveal();
  });
})();
