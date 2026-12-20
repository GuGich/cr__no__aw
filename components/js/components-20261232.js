(() => {
  "use strict";

  const VERSION = "20261232";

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

  async function init() {
    await Promise.all([
      loadComponent("#site-header", "/components/header.html"),
      loadComponent("#site-footer", "/components/footer.html"),
    ]);

    document.dispatchEvent(new CustomEvent("components:ready"));
  }

  document.addEventListener("DOMContentLoaded", init);
})();
