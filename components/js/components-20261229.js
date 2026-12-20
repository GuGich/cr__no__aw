(() => {
  "use strict";

  const VERSION = "20261230";

  async function loadComponent(selector, path) {
    const container = document.querySelector(selector);

    if (!container) return;

    try {
      const response = await fetch(`${path}?v=${VERSION}`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      container.innerHTML = await response.text();
    } catch (error) {
      console.error(`Component loading error (${path}):`, error);
    }
  }

  function startUtility() {
    const pop = document.getElementById("utilityPop");

    if (!pop) return;

    const seenKey = "ca-utility-pop-seen-v2";

    try {
      sessionStorage.removeItem("ca-utility-pop-seen");
    } catch (error) {
      /* без сохранения */
    }

    let seen = false;

    try {
      seen = sessionStorage.getItem(seenKey) === "1";
    } catch (error) {
      /* приватный режим — показываем без сохранения */
    }

    const params = new URLSearchParams(window.location.search);
    const force = params.has("partner") || params.has("utility");

    if (seen && !force) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const narrow = window.matchMedia("(max-width: 640px)").matches;

    pop.classList.add(Math.random() < 0.5 ? "is-left" : "is-right");
    pop.style.setProperty(
      "--utility-bottom",
      `${Math.round(narrow ? 16 : 72 + Math.random() * 54)}px`,
    );

    let hideTimer = 0;
    let removeTimer = 0;

    const hide = () => {
      window.clearTimeout(hideTimer);
      pop.classList.remove("is-in");
      removeTimer = window.setTimeout(
        () => {
          pop.hidden = true;
        },
        reduceMotion ? 0 : 420,
      );
    };

    const armHide = (delay) => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(removeTimer);
      hideTimer = window.setTimeout(hide, delay);
    };

    const show = () => {
      if (!force) {
        try {
          sessionStorage.setItem(seenKey, "1");
        } catch (error) {
          /* без сохранения */
        }
      }

      pop.hidden = false;
      void pop.offsetWidth;
      window.requestAnimationFrame(() => pop.classList.add("is-in"));
      armHide(9000 + Math.random() * 4000);
    };

    window.setTimeout(show, force ? 500 : 1500 + Math.random() * 3000);

    pop.querySelector("[data-utility-close]")?.addEventListener("click", hide);
    pop.addEventListener("mouseenter", () => window.clearTimeout(hideTimer));
    pop.addEventListener("mouseleave", () => armHide(5000));
    pop.addEventListener("focusin", () => window.clearTimeout(hideTimer));
    pop.addEventListener("focusout", () => armHide(5000));
  }

  async function init() {
    await Promise.all([
      loadComponent("#site-header", "/components/header.html"),
      loadComponent("#site-footer", "/components/footer.html"),
    ]);

    const adHost = document.createElement("div");
    adHost.id = "utility-slot";
    document.body.appendChild(adHost);
    await loadComponent("#utility-slot", "/components/utility.html");
    startUtility();

    document.dispatchEvent(new CustomEvent("components:ready"));
  }

  document.addEventListener("DOMContentLoaded", init);
})();
