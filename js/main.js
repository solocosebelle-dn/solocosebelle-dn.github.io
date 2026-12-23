/* ==========================================================================
   SOLO COSE BELLE — Interactive Behaviors (100% Static, Zero Dependencies)
   ========================================================================== */

(() => {
  "use strict";

  const PHONE_WA = "393283524700";
  const FB_URL = "https://www.facebook.com/p/Solo-Cose-Belle-100091482611913/";

  // Mark document JS-enabled for graceful reveal transitions
  document.documentElement.classList.add("js-ready");

  // Update footer year dynamically
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* -------------------- Toast Helper -------------------- */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 3000);
  }

  /* -------------------- Sticky Header & Active Section -------------------- */
  const header = document.getElementById("site-header");
  const navLinks = Array.from(document.querySelectorAll(".nav-list a"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function updateHeaderState() {
    if (!header) return;
    const scrolled = window.scrollY > 40;
    header.classList.toggle("is-scrolled", scrolled);
  }

  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  /* -------------------- Mobile Drawer -------------------- */
  const drawer = document.getElementById("mobile-drawer");
  const navToggle = document.getElementById("nav-toggle");

  function setDrawerOpen(open) {
    if (!drawer || !navToggle) return;
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    navToggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (navToggle) {
    navToggle.addEventListener("click", () => {
      const isOpen = drawer && drawer.classList.contains("is-open");
      setDrawerOpen(!isOpen);
    });
  }

  document.querySelectorAll("[data-close-drawer]").forEach((el) => {
    el.addEventListener("click", () => setDrawerOpen(false));
  });

  /* -------------------- Scroll Reveal -------------------- */
  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && revealItems.length) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* -------------------- Product Category Filter -------------------- */
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const productCards = Array.from(document.querySelectorAll("#products-grid .product-card"));

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      productCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
        if (match) {
          card.classList.add("is-visible");
        }
      });
    });
  });

  /* -------------------- Pre-select Product Interest from CTAs -------------------- */
  document.querySelectorAll("[data-select-interest]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const interest = trigger.dataset.selectInterest;
      if (!interest) return;
      const checkboxes = document.querySelectorAll('#interest-chips input[type="checkbox"]');
      checkboxes.forEach((cb) => {
        cb.checked = cb.value === interest;
      });
      const note = document.getElementById("sender-note");
      if (note && !note.value.trim()) {
        note.placeholder = `Vorrei ricevere maggiori informazioni su: ${interest}...`;
      }
    });
  });

  /* -------------------- Copy Phone Helper -------------------- */
  const copyPhoneBtn = document.getElementById("copy-phone-btn");
  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener("click", async () => {
      const val = copyPhoneBtn.dataset.copy || "+39 328 352 4700";
      try {
        await navigator.clipboard.writeText(val);
        showToast("Numero copiato: " + val);
      } catch {
        showToast("Numero: " + val);
      }
    });
  }

  /* -------------------- Static Contact Composer (WhatsApp / Messenger) -------------------- */
  const form = document.getElementById("inquiry-form");
  const copyInquiryBtn = document.getElementById("copy-inquiry-btn");
  const feedbackEl = document.getElementById("composer-feedback");

  function buildInquiryText() {
    const selected = Array.from(
      document.querySelectorAll('#interest-chips input[type="checkbox"]:checked')
    ).map((cb) => cb.value);

    const name = (document.getElementById("sender-name")?.value || "").trim();
    const city = (document.getElementById("sender-city")?.value || "").trim();
    const note = (document.getElementById("sender-note")?.value || "").trim();

    const lines = [
      name ? `Ciao Solo Cose Belle, sono ${name}!` : "Ciao Solo Cose Belle!",
      selected.length
        ? `Vorrei ricevere informazioni su: ${selected.join(", ")}.`
        : "Vorrei ricevere informazioni sulla vostra produzione artigianale.",
    ];
    if (city) {
      lines.push(`Scrivo da: ${city}.`);
    }
    if (note) {
      lines.push(`Messaggio: ${note}`);
    }
    lines.push("Grazie mille!");
    return lines.join("\n");
  }

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = buildInquiryText();
      const url = `https://wa.me/${PHONE_WA}?text=${encodeURIComponent(text)}`;
      if (feedbackEl) {
        feedbackEl.textContent = "Apertura di WhatsApp con il messaggio pronto…";
      }
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  if (copyInquiryBtn) {
    copyInquiryBtn.addEventListener("click", async () => {
      const text = buildInquiryText();
      try {
        await navigator.clipboard.writeText(text);
        if (feedbackEl) {
          feedbackEl.innerHTML = `Messaggio copiato! Puoi incollarlo sulla <a href="${FB_URL}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">pagina Facebook ufficiale</a>.`;
        }
        showToast("Messaggio copiato negli appunti");
      } catch {
        if (feedbackEl) {
          feedbackEl.textContent = "Seleziona e invia direttamente via WhatsApp o Facebook.";
        }
      }
    });
  }

  /* -------------------- Lightbox (Photos & Videos) -------------------- */
  const lightbox = document.getElementById("lightbox");
  const stage = document.getElementById("lightbox-stage");
  const captionEl = document.getElementById("lightbox-caption");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");

  let activeGroup = [];
  let activeIndex = 0;

  function stopStageVideo() {
    if (!stage) return;
    const vid = stage.querySelector("video");
    if (vid) {
      vid.pause();
      vid.removeAttribute("src");
      vid.load();
    }
  }

  function renderLightboxItem() {
    if (!stage || !captionEl || !activeGroup.length) return;
    stopStageVideo();
    stage.innerHTML = "";

    const item = activeGroup[activeIndex];
    if (item.type === "video") {
      const video = document.createElement("video");
      video.src = item.src;
      if (item.poster) video.poster = item.poster;
      video.controls = true;
      video.playsInline = true;
      video.autoplay = true;
      video.preload = "auto";
      stage.appendChild(video);
    } else {
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.caption || "Solo Cose Belle";
      stage.appendChild(img);
    }

    captionEl.textContent = item.caption || "";
    const showNav = activeGroup.length > 1;
    if (prevBtn) prevBtn.classList.toggle("is-hidden", !showNav);
    if (nextBtn) nextBtn.classList.toggle("is-hidden", !showNav);
  }

  function openLightbox(items, index = 0) {
    if (!lightbox) return;
    activeGroup = items;
    activeIndex = index;
    renderLightboxItem();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    stopStageVideo();
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function stepLightbox(delta) {
    if (activeGroup.length <= 1) return;
    activeIndex = (activeIndex + delta + activeGroup.length) % activeGroup.length;
    renderLightboxItem();
  }

  // Bind Gallery group
  const galleryTriggers = Array.from(document.querySelectorAll(".photo-gallery [data-lightbox-img]"));
  const galleryItems = galleryTriggers.map((el) => ({
    type: "image",
    src: el.dataset.lightboxImg,
    caption: el.dataset.lightboxCaption || "",
  }));

  galleryTriggers.forEach((el, idx) => {
    el.addEventListener("click", () => openLightbox(galleryItems, idx));
  });

  // Bind Reels video group
  const reelTriggers = Array.from(document.querySelectorAll(".reels-grid [data-lightbox-video]"));
  const reelItems = reelTriggers.map((el) => ({
    type: "video",
    src: el.dataset.lightboxVideo,
    poster: el.dataset.lightboxPoster || "",
    caption: el.dataset.lightboxCaption || "",
  }));

  reelTriggers.forEach((el, idx) => {
    el.addEventListener("click", () => openLightbox(reelItems, idx));
  });

  // Bind standalone image/video triggers (e.g. inside product cards)
  document.querySelectorAll(".product-card [data-lightbox-img]").forEach((el) => {
    el.addEventListener("click", () =>
      openLightbox(
        [{ type: "image", src: el.dataset.lightboxImg, caption: el.dataset.lightboxCaption || "" }],
        0
      )
    );
  });

  document.querySelectorAll(".product-card [data-lightbox-video]").forEach((el) => {
    el.addEventListener("click", () =>
      openLightbox(
        [
          {
            type: "video",
            src: el.dataset.lightboxVideo,
            poster: el.dataset.lightboxPoster || "",
            caption: el.dataset.lightboxCaption || "",
          },
        ],
        0
      )
    );
  });

  document.querySelectorAll("[data-close-lightbox]").forEach((el) => {
    el.addEventListener("click", closeLightbox);
  });

  if (prevBtn) prevBtn.addEventListener("click", () => stepLightbox(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => stepLightbox(1));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (lightbox?.classList.contains("is-open")) closeLightbox();
      if (drawer?.classList.contains("is-open")) setDrawerOpen(false);
    } else if (lightbox?.classList.contains("is-open")) {
      if (event.key === "ArrowLeft") stepLightbox(-1);
      if (event.key === "ArrowRight") stepLightbox(1);
    }
  });
})();
