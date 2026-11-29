(() => {
    "use strict";

    async function loadComponent(selector, path) {
        const container = document.querySelector(selector);

        if (!container) return;

        try {
            const response = await fetch(path);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            container.innerHTML = await response.text();

        } catch (error) {
            console.error(`Component loading error (${path}):`, error);
        }
    }

    function initMobileMenu() {
        const header = document.querySelector("#site-header");

        if (!header) return;

        const menu = header.querySelector(".mobile-menu");
        const openButton = header.querySelector(".menu-toggle");
        const closeButton = header.querySelector(".mobile-close");

        if (!menu || !openButton) return;

        openButton.addEventListener("click", () => {
            menu.classList.add("active");
        });

        closeButton?.addEventListener("click", () => {
            menu.classList.remove("active");
        });

        menu.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                menu.classList.remove("active");
            });
        });
    }

    async function init() {
        await Promise.all([
            loadComponent("#site-header", "components/header.html"),
            loadComponent("#site-footer", "components/footer.html")
        ]);

        initMobileMenu();
    }

    document.addEventListener("DOMContentLoaded", init);
})();