(function () {
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const themeText = document.getElementById("themeText");

  // Always load in Light Mode as default
  root.setAttribute("data-theme", "light");

  function syncThemeUI() {
    const isDark = root.getAttribute("data-theme") === "dark";
    if (themeIcon) themeIcon.textContent = isDark ? "☀" : "☾";
    if (themeText) themeText.textContent = isDark ? "Light Mode" : "Dark Mode";
  }
  syncThemeUI();

  let userSwitchedTheme = false;
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      userSwitchedTheme = true;
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      syncThemeUI();
    });

    // Pop-shake the Dark Mode toggle 3 times, 5 seconds apart (5s, 10s, 15s)
    [5000, 10000, 15000].forEach((delay) => {
      setTimeout(() => {
        if (userSwitchedTheme || root.getAttribute("data-theme") === "dark") return;
        themeToggle.classList.remove("pop-shake");
        void themeToggle.offsetWidth;
        themeToggle.classList.add("pop-shake");
      }, delay);
    });
  }

  // Mobile Menu Drawer
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const open = mobileDrawer.hidden;
      mobileDrawer.hidden = !open;
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    mobileDrawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileDrawer.hidden = true;
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Duplicate Top Continuous Reel Items for Seamless Infinite Nonstop Loop
  const topReel = document.getElementById("topReel");
  if (topReel) {
    const originals = Array.from(topReel.children);
    originals.forEach((node) => {
      topReel.appendChild(node.cloneNode(true));
    });
  }

  // Category Filter
  const filterBtns = document.querySelectorAll(".filter-btn");
  const workCards = Array.from(document.querySelectorAll(".work-card"));
  const workGrid = document.querySelector(".work-grid");
  if (workGrid) {
    [...workCards].reverse().forEach((card) => workGrid.appendChild(card));
  }
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      workCards.forEach((card) => {
        const cats = (card.dataset.category || "").split(" ");
        card.classList.toggle("is-hidden", !(filter === "all" || cats.includes(filter)));
      });
    });
  });

  // Slideshow Helper
  function initSlideshow(containerId, { selector = ".slide-img", auto = false, intervalMs = 2800, progressId = null, onSlide = null } = {}) {
    const box = document.getElementById(containerId);
    if (!box) return null;
    const slides = Array.from(box.querySelectorAll(selector));
    if (!slides.length) return null;
    const progressEl = progressId ? document.getElementById(progressId) : null;
    let idx = 0;
    let timer = null;

    function restartProgress() {
      if (!progressEl) return;
      progressEl.classList.remove("animating");
      void progressEl.offsetWidth;
      progressEl.classList.add("animating");
    }

    function show(nextIdx) {
      slides[idx].classList.remove("active");
      idx = (nextIdx + slides.length) % slides.length;
      slides[idx].classList.add("active");
      if (onSlide) onSlide(idx);
      restartProgress();
    }

    function startAuto() {
      if (!auto) return;
      clearInterval(timer);
      restartProgress();
      timer = setInterval(() => show(idx + 1), intervalMs);
    }

    box.querySelector(".slide-btn.prev")?.addEventListener("click", (e) => {
      e.stopPropagation();
      show(idx - 1);
      startAuto();
    });
    box.querySelector(".slide-btn.next")?.addEventListener("click", (e) => {
      e.stopPropagation();
      show(idx + 1);
      startAuto();
    });

    if (auto) {
      box.addEventListener("mouseenter", () => clearInterval(timer));
      box.addEventListener("mouseleave", startAuto);
      startAuto();
    }

    return { show, getIndex: () => idx };
  }

  // Geek Brands 9-screen slideshow
  initSlideshow("geekSlideshow", { auto: true, intervalMs: 2800, progressId: "geekProgress" });

  // Engineering Concept (Blur Email on Slide 2)
  const engEmailBlur = document.getElementById("engEmailBlur");
  initSlideshow("engSlideshow", {
    auto: false,
    onSlide: (i) => {
      if (engEmailBlur) engEmailBlur.style.display = i === 1 ? "block" : "none";
    }
  });

  // Tunda Mobile & POS Phone Mockup + Active Screen Callout
  const MOBILE_META = [
    { title: "01. Mobile POS Home", desc: "Daily UGX sales summary, quick checkout actions, and customer debt tracking built for fast retail counters." },
    { title: "02. Inventory & Alerts", desc: "Live stock counts, low-stock threshold alerts, and instant product lookup across shelves." },
    { title: "03. Cash, MoMo & Credit", desc: "Date-filtered business reports separating Cash, Mobile Money, and Credit transactions clearly." },
    { title: "04. Fast SKU Onboarding", desc: "Streamlined add-product flow with unit selector, UGX pricing, and stock alert thresholds." },
    { title: "05. Client Portal (Dark)", desc: "Customer loyalty dashboard tracking active orders, account status, and total UGX spend." },
    { title: "06. Showroom (Dark)", desc: "Thumb-friendly category filters and clear turnaround indicators on mobile." },
    { title: "07. Client Portal (Light)", desc: "Crisp light-mode responsive client portal experience." }
  ];

  const mPills = Array.from(document.querySelectorAll("#mobileScreenCaption .m-pill"));
  const mTitle = document.getElementById("mobileActiveTitle");
  const mDesc = document.getElementById("mobileActiveDesc");

  const mobileCtrl = initSlideshow("mobileSlideshow", {
    selector: ".phone-screen img",
    auto: true,
    intervalMs: 3000,
    onSlide: (i) => {
      mPills.forEach((p) => p.classList.toggle("active", Number(p.dataset.slideTo) === i));
      const meta = MOBILE_META[i] || MOBILE_META[0];
      if (mTitle) mTitle.textContent = meta.title;
      if (mDesc) mDesc.textContent = meta.desc;
    }
  });

  mPills.forEach((pill) => {
    pill.addEventListener("click", (e) => {
      e.stopPropagation();
      const target = Number(pill.dataset.slideTo);
      if (mobileCtrl) mobileCtrl.show(target);
    });
  });

  // Ettaka AgriTech Loop Side Buttons -> Lightbox
  const soilCard = document.getElementById("soilLoopCard");
  if (soilCard) {
    let soilIdx = 0;
    soilCard.querySelector(".slide-btn.prev")?.addEventListener("click", (e) => {
      e.stopPropagation();
      soilIdx = (soilIdx + 5) % 6;
      openLightbox("agritech", soilIdx);
    });
    soilCard.querySelector(".slide-btn.next")?.addEventListener("click", (e) => {
      e.stopPropagation();
      soilIdx = (soilIdx + 1) % 6;
      openLightbox("agritech", soilIdx);
    });
  }

  // Lightbox Galleries
  const GALLERIES = {
    early: {
      title: "Early Projects (Duality UG → GoBridge UG → AI Cattle Renamer)",
      blurMode: "none",
      items: [
        { src: "assets/projects/old-portfolio/image3.png", desc: "01. Duality UG — Design and development studio pairing visual identity and software engineering." },
        { src: "assets/projects/old-portfolio/image2.png", desc: "02. GoBridge UG — Student-focused platform concept for buying, selling, and growing campus ventures." },
        { src: "assets/projects/old-portfolio/image1.png", desc: "03. AI Cattle Renamer — Offline AI utility for renaming and sorting cattle ear-tag photos into kraal folders." }
      ]
    },
    engineering: {
      title: "Structural & Civil Engineering Concept (Client Brand & URL Blurred)",
      blurMode: "engineering",
      items: [
        { src: "assets/projects/engineering website/Screenshot 2026-12-07 222356.png", desc: "Hero Concept — Structural & civil engineering layout (URL & brand name blurred)." },
        { src: "assets/projects/engineering website/Screenshot 2026-12-07 222453.png", desc: "Contact & Quote Flow — Direct project enquiry section (identity & email blurred)." },
        { src: "assets/projects/engineering website/WhatsApp Image 2026-12-07 at 10.19.12 PM.jpeg", desc: "Mobile Responsive Engineering View — Services & capability breakdown." },
        { src: "assets/projects/engineering website/WhatsApp Image 2026-12-07 at 10.19.18 PM.jpeg", desc: "Mobile Responsive Engineering View — Project highlights & navigation." }
      ]
    },
    agritech: {
      title: "Ettaka — IoT Soil Sensor & Crop Diagnosis System",
      blurMode: "none",
      items: [
        { src: "assets/projects/ettaka soil sesnor websit project/Screenshot 2026-12-07 222549.png", desc: "Landing Experience — Built for smallholder farmers with clear metrics and action flows." },
        { src: "assets/projects/ettaka soil sesnor websit project/Screenshot 2026-12-07 222604.png", desc: "Soil Sensor Diagnosis — Interactive sliders for pH, moisture, humidity & alkalinity." },
        { src: "assets/projects/ettaka soil sesnor websit project/Screenshot 2026-12-07 222620.png", desc: "AI Disease Scan & Produce Marketplace — Connecting diagnosis directly to buyers." },
        { src: "assets/projects/ettaka soil sesnor websit project/Screenshot 2026-12-07 222654.png", desc: "Produce Marketplace — Connecting verified growers and agricultural produce buyers." },
        { src: "assets/projects/ettaka soil sesnor websit project/Screenshot 2026-12-07 222712.png", desc: "Farmer Onboarding — Fast registration with offline SMS/USSD support." },
        { src: "assets/projects/ettaka soil sesnor websit project/Screenshot 2026-12-07 222733.png", desc: "Officer Consultations & Reports — Guided agronomy support and history." }
      ]
    },
    mobile: {
      title: "Mobile App Design — POS, Inventory & Client UI",
      blurMode: "none",
      items: [
        { src: "assets/projects/tunda screens/WhatsApp Image 2026-12-08 at 12.44.jpeg", desc: "Mobile POS Home — Daily sales summary, quick actions & debt tracking in UGX." },
        { src: "assets/projects/tunda screens/WhatsApp Image 2026-12-08 at 12.44.22 .jpeg", desc: "Inventory Management — Live stock counts, low-stock alerts & instant product search." },
        { src: "assets/projects/tunda screens/WhatsApp Image 2026-12-08 at 12.44.22 AM.jpeg", desc: "Business Reports — Cash, Mobile Money & Credit sales breakdown by date range." },
        { src: "assets/projects/tunda screens/WhatsApp Image 2026-12-08 at 12.44.2.jpeg", desc: "Add Product Flow — Fast SKU entry with unit selector, UGX pricing & low-stock thresholds." },
        { src: "assets/projects/geek brandsscreen shots/Screenshot 2026-12-07 221342.png", desc: "Client Portal Mobile (Dark) — Loyalty card, order stats & bottom navigation." },
        { src: "assets/projects/geek brandsscreen shots/Screenshot 2026-12-07 221404.png", desc: "Service Showroom Mobile (Dark) — Swipeable category pills & turnaround badges." },
        { src: "assets/projects/geek brandsscreen shots/Screenshot 2026-12-07 221437.png", desc: "Client Portal Mobile (Light) — Crisp light-theme mobile experience." }
      ]
    },
    ecommerce: {
      title: "Geek Brands UG — Printing & Branding Ordering Platform (9 Screens)",
      blurMode: "none",
      items: [
        { src: "assets/projects/geek brandsscreen shots/Screenshot 2026-12-07 134155.png", desc: "Dark Mode Showroom — Built-in theme switching for comfortable browsing." },
        { src: "assets/projects/geek brandsscreen shots/Screenshot 2026-12-06 203051.png", desc: "Light Mode Showroom — Filterable printing & branding services with instant cart." },
        { src: "assets/projects/geek brandsscreen shots/Screenshot 2026-12-07 134234.png", desc: "Service Catalogue — Structured service cards with clear pricing & specs." },
        { src: "assets/projects/geek brandsscreen shots/Screenshot 2026-12-07 134421.png", desc: "Instant Quote & Estimate Calculator — Transparent cost estimation before ordering." },
        { src: "assets/projects/geek brandsscreen shots/Screenshot 2026-12-07 221224.png", desc: "Live Production Deployment — Authenticated customer session & order flow." },
        { src: "assets/projects/geek brandsscreen shots/Screenshot 2026-12-07 221245.png", desc: "Client Dashboard (Dark) — Loyalty progress and UGX spend tracking." },
        { src: "assets/projects/geek brandsscreen shots/Screenshot 2026-12-07 221342.png", desc: "Mobile Client Dashboard — Loyalty card and live order statistics." },
        { src: "assets/projects/geek brandsscreen shots/Screenshot 2026-12-07 221404.png", desc: "Mobile Showroom — Thumb-friendly category pills & turnaround badges." },
        { src: "assets/projects/geek brandsscreen shots/Screenshot 2026-12-07 221437.png", desc: "Mobile Portal (Light) — Light-theme responsive client portal." }
      ]
    },
    graphics: {
      title: "Commercial Graphic Design & Promotional Campaigns (Client Details Redacted)",
      items: [
        { src: "assets/projects/graphics design client/Happy House interiors.jpg", desc: "Seasonal Campaign Poster — High-contrast pricing badge & product cutout (client details permanently redacted)." },
        { src: "assets/projects/graphics design client/EXECUTIVE OFFICE RECEPTION DESK (1.8 METERS).jpg.jpeg", desc: "Executive Product Flyer — Clean architectural framing (client details permanently redacted)." },
        { src: "assets/projects/graphics design client/STYLISH DINING TABLE.jpg.jpeg", desc: "Retail Sale Promo — Social-ready composition with clear UGX pricing (client details permanently redacted)." },
        { src: "assets/projects/graphics design client/TWO DOOR FILING CABINET.jpg.jpeg", desc: "Catalogue Social Ad — Consistent visual system across product lines (client details permanently redacted)." }
      ]
    }
  };

  const lightbox = document.getElementById("lightbox");
  const lbStage = document.getElementById("lbStage");
  const lbTitle = document.getElementById("lbTitle");
  const lbCount = document.getElementById("lbCount");
  const lbImg = document.getElementById("lbImg");
  const lbDesc = document.getElementById("lbDesc");
  const lbClose = document.getElementById("lbClose");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");

  let currentItems = [];
  let currentIndex = 0;

  function renderLightbox() {
    const item = currentItems[currentIndex];
    if (!item) return;
    lbImg.src = item.src;
    lbImg.alt = item.desc;
    lbDesc.textContent = item.desc;
    lbCount.textContent = `${currentIndex + 1} / ${currentItems.length}`;
    lbStage.classList.toggle("show-email", lbStage.classList.contains("is-redacted") && currentIndex === 1);
  }

  function openLightbox(key, index = 0) {
    const g = GALLERIES[key];
    if (!g) return;
    currentItems = g.items;
    currentIndex = index;
    lbTitle.textContent = g.title;
    lbStage.classList.toggle("is-redacted", g.blurMode === "engineering");
    renderLightbox();
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-gallery]");
    if (!trigger || trigger.classList.contains("work-card")) return;
    const key = trigger.dataset.gallery;
    const idx = parseInt(trigger.dataset.index || "0", 10);
    if (GALLERIES[key]) openLightbox(key, idx);
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", () => {
    currentIndex = (currentIndex - 1 + currentItems.length) % currentItems.length;
    renderLightbox();
  });
  if (lbNext) lbNext.addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % currentItems.length;
    renderLightbox();
  });
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target === lbStage) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft" && lbPrev) lbPrev.click();
    if (e.key === "ArrowRight" && lbNext) lbNext.click();
  });

  // Email-Only Contact Form (dualityug@gmail.com)
  const briefForm = document.getElementById("briefForm");
  if (briefForm) {
    briefForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("briefName").value.trim();
      const topic = document.getElementById("briefTopic").value;
      const details = document.getElementById("briefDetails").value.trim();
      const subject = encodeURIComponent(`Portfolio Inquiry (${topic}) — ${name}`);
      const body = encodeURIComponent(`Hello Ainebyona Destiny,\n\nFrom: ${name}\nTopic: ${topic}\n\n${details}`);
      window.location.href = `mailto:dualityug@gmail.com?subject=${subject}&body=${body}`;
    });
  }
})();
