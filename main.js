(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Portrait image graceful fallback if profile.jpg is missing
  const portraitFrame = document.getElementById("portrait-frame");
  const portraitImg = document.getElementById("portrait-img");

  if (portraitFrame && portraitImg) {
    const showFallback = () => portraitFrame.classList.add("is-fallback");

    portraitImg.addEventListener("error", showFallback);

    if (portraitImg.complete && portraitImg.naturalWidth === 0) {
      showFallback();
    }
  }

  // 2. Mobile navigation drawer
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  if (menuToggle && mobileDrawer) {
    const setDrawerState = (open) => {
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      mobileDrawer.hidden = !open;
    };

    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawerState(!isExpanded);
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerState(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setDrawerState(false);
        menuToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 768 && !mobileDrawer.hidden) {
        setDrawerState(false);
      }
    });
  }

  // 3. Scroll-reveal animations & skill progress bar fills
  const revealElements = document.querySelectorAll("[data-reveal]");
  const skillItems = document.querySelectorAll(".skill-item");

  const animateSkillItem = (item) => {
    const level = item.getAttribute("data-skill-level");
    const fill = item.querySelector(".skill-fill");
    if (fill && level) {
      fill.style.width = `${level}%`;
    }
  };

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
    skillItems.forEach(animateSkillItem);
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    revealElements.forEach((el) => revealObserver.observe(el));

    const skillObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateSkillItem(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.25 }
    );

    skillItems.forEach((item) => skillObserver.observe(item));
  }

  // 4. Copy email to clipboard with subtle toast notification
  const copyBtn = document.getElementById("copy-email-btn");
  const toast = document.getElementById("toast");
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  };

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.getAttribute("data-email") || "yashrajgurejani@gmail.com";

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
        } else {
          const tempInput = document.createElement("input");
          tempInput.value = email;
          tempInput.setAttribute("readonly", "");
          tempInput.style.position = "absolute";
          tempInput.style.left = "-9999px";
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand("copy");
          document.body.removeChild(tempInput);
        }
        showToast("Email copied to clipboard");
      } catch {
        showToast("Could not copy email — use the mail link");
      }
    });
  }
})();
