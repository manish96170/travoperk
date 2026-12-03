(() => {
  "use strict";

  // Replace with your Formspree endpoint (e.g. "https://formspree.io/f/yourFormId")
  // or Web3Forms endpoint to receive real email leads on GitHub Pages.
  const FORMSPREE_ENDPOINT = "";
  const WHATSAPP_NUMBER = "918800858300";

  const packages = window.TRAVOPERK_PACKAGES || [];

  const THEME_LABELS = {
    "Hill-Station-Holiday": "Hill Station Holiday",
    "Beach-Holiday": "Beach & Island Holidays",
    "Heritage-Holiday": "Heritage & Culture",
    "Adventure-Holiday": "Adventure & Trekking"
  };

  function formatINR(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initMobileNav() {
    const toggle = document.querySelector("[data-menu-toggle]");
    const nav = document.querySelector("[data-nav-links]");
    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        const expanded = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!expanded));
        nav.classList.toggle("open", !expanded);
      });
    }

    const dropdowns = Array.from(document.querySelectorAll("[data-nav-dropdown]"));
    if (!dropdowns.length) return;

    function closeAllDropdowns(except) {
      dropdowns.forEach((dd) => {
        if (dd === except) return;
        dd.classList.remove("is-open");
        const trigger = dd.querySelector("[data-dropdown-trigger]");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      });
    }

    dropdowns.forEach((dd) => {
      const trigger = dd.querySelector("[data-dropdown-trigger]");
      if (!trigger) return;
      trigger.addEventListener("click", (event) => {
        event.stopPropagation();
        const willOpen = !dd.classList.contains("is-open");
        closeAllDropdowns(dd);
        dd.classList.toggle("is-open", willOpen);
        trigger.setAttribute("aria-expanded", String(willOpen));
      });
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest("[data-nav-dropdown]")) {
        closeAllDropdowns();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeAllDropdowns();
      }
    });
  }

  function createPackageCard(pkg) {
    const highlightsHtml = pkg.highlights
      .slice(0, 3)
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("");

    return `
      <article class="package-card">
        <a class="package-media" href="package.html?slug=${encodeURIComponent(pkg.slug)}">
          <img src="${escapeHtml(pkg.image)}" alt="${escapeHtml(pkg.title)}" loading="lazy" />
          ${pkg.badge ? `<span class="badge">${escapeHtml(pkg.badge)}</span>` : ""}
          <span class="duration-pill">${escapeHtml(pkg.durationLabel)}</span>
        </a>
        <div class="package-body">
          <div class="package-meta">
            <span>${escapeHtml(pkg.themeLabel)}</span>
            <span>★ ${pkg.rating} (${pkg.reviews})</span>
          </div>
          <h3 class="package-title">
            <a href="package.html?slug=${encodeURIComponent(pkg.slug)}">${escapeHtml(pkg.title)}</a>
          </h3>
          <div class="package-cities">${escapeHtml(pkg.cities.join(" • "))}</div>
          <ul class="package-highlights">${highlightsHtml}</ul>
          <div class="package-footer">
            <div class="price-block">
              <span class="price-label">Starting from</span>
              <span class="price-value">${formatINR(pkg.price)}</span>
              ${pkg.originalPrice ? `<span class="price-old">${formatINR(pkg.originalPrice)}</span>` : ""}
            </div>
            <div class="card-actions">
              <a class="btn btn-outline btn-sm" href="package.html?slug=${encodeURIComponent(pkg.slug)}">Details</a>
              <button
                type="button"
                class="btn btn-accent btn-sm"
                data-enquire-btn
                data-package-title="${escapeHtml(pkg.title)}"
              >
                Enquire
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function initEnquiryDialog() {
    const dialog = document.getElementById("enquiry-dialog");
    if (!dialog) return;

    const form = dialog.querySelector("#enquiry-form");
    const pkgInput = dialog.querySelector("#enquiry-package");
    const statusBox = dialog.querySelector("#enquiry-status");
    const whatsappLink = dialog.querySelector("#enquiry-whatsapp");

    function updateWhatsAppHref(pkgTitle) {
      if (!whatsappLink) return;
      const text = encodeURIComponent(
        `Hi Travoperk! I would like a quote for: ${pkgTitle || "a custom holiday package"}.`
      );
      whatsappLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
    }

    function openEnquiry(packageTitle) {
      if (statusBox) {
        statusBox.className = "form-status";
        statusBox.textContent = "";
      }
      if (pkgInput) {
        pkgInput.value = packageTitle || "Custom Holiday Package";
      }
      updateWhatsAppHref(packageTitle);
      dialog.showModal();
    }

    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-enquire-btn]");
      if (trigger) {
        openEnquiry(trigger.getAttribute("data-package-title"));
        return;
      }
      if (event.target === dialog) {
        dialog.close();
      }
    });

    if (form) {
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        const formData = new FormData(form);
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;

        try {
          if (FORMSPREE_ENDPOINT) {
            const res = await fetch(FORMSPREE_ENDPOINT, {
              method: "POST",
              body: formData,
              headers: { Accept: "application/json" }
            });
            if (!res.ok) throw new Error("Submission failed");
          }

          if (statusBox) {
            statusBox.className = "form-status show success";
            statusBox.textContent = FORMSPREE_ENDPOINT
              ? "Thank you! Your enquiry has been sent. Our travel specialist will reach out shortly."
              : "Enquiry captured! Connect your Formspree endpoint in assets/js/app.js to receive email notifications directly.";
          }
          form.reset();
          if (pkgInput) pkgInput.value = formData.get("package") || "Custom Holiday Package";
        } catch (err) {
          if (statusBox) {
            statusBox.className = "form-status show error";
            statusBox.textContent =
              "Could not send right now. Please try WhatsApp or email support@travoperk.com.";
          }
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    }
  }

  function initHomePage() {
    const featuredGrid = document.getElementById("featured-packages");
    if (featuredGrid) {
      featuredGrid.innerHTML = packages.slice(0, 6).map(createPackageCard).join("");
    }

    const heroSearch = document.getElementById("hero-search-form");
    if (heroSearch) {
      heroSearch.addEventListener("submit", (event) => {
        event.preventDefault();
        const params = new URLSearchParams();
        const theme = heroSearch.theme.value;
        const dest = heroSearch.dest.value;
        const duration = heroSearch.duration.value;
        if (theme) params.set("ThemeName", theme);
        if (dest) params.set("dest", dest);
        if (duration) params.set("duration", duration);
        window.location.href = `packages.html?${params.toString()}`;
      });
    }
  }

  function matchesBudget(price, budgetKey) {
    if (!budgetKey) return true;
    if (budgetKey === "under-15k") return price < 15000;
    if (budgetKey === "15k-30k") return price >= 15000 && price <= 30000;
    if (budgetKey === "30k-50k") return price > 30000 && price <= 50000;
    if (budgetKey === "above-50k") return price > 50000;
    return true;
  }

  function matchesDuration(days, durationKey) {
    if (!durationKey) return true;
    if (durationKey === "short") return days <= 3;
    if (durationKey === "medium") return days >= 4 && days <= 6;
    if (durationKey === "long") return days >= 7;
    return true;
  }

  function initPackagesPage() {
    const grid = document.getElementById("packages-grid");
    if (!grid) return;

    const params = new URLSearchParams(window.location.search);
    const themeSelect = document.getElementById("filter-theme");
    const destSelect = document.getElementById("filter-dest");
    const budgetInputs = document.querySelectorAll('input[name="budget"]');
    const durationInputs = document.querySelectorAll('input[name="duration"]');
    const searchInput = document.getElementById("filter-search");
    const sortSelect = document.getElementById("sort-by");
    const countEl = document.getElementById("results-count");
    const bannerTitle = document.getElementById("listing-title");
    const resetBtn = document.getElementById("reset-filters");
    const mobileFilterToggle = document.getElementById("mobile-filter-toggle");
    const filterPanel = document.getElementById("filter-panel");

    if (mobileFilterToggle && filterPanel) {
      mobileFilterToggle.addEventListener("click", () => {
        filterPanel.classList.toggle("open");
      });
    }

    // Hydrate controls from URL params
    if (themeSelect && params.get("ThemeName")) themeSelect.value = params.get("ThemeName");
    if (destSelect && params.get("dest")) destSelect.value = params.get("dest");
    if (searchInput && params.get("q")) searchInput.value = params.get("q");
    if (sortSelect && params.get("sort")) sortSelect.value = params.get("sort");
    if (params.get("budget")) {
      budgetInputs.forEach((el) => {
        el.checked = el.value === params.get("budget");
      });
    }
    if (params.get("duration")) {
      durationInputs.forEach((el) => {
        el.checked = el.value === params.get("duration");
      });
    }

    function getCheckedValue(nodeList) {
      const checked = Array.from(nodeList).find((el) => el.checked);
      return checked ? checked.value : "";
    }

    function render() {
      const theme = themeSelect ? themeSelect.value : "";
      const dest = destSelect ? destSelect.value : "";
      const budget = getCheckedValue(budgetInputs);
      const duration = getCheckedValue(durationInputs);
      const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      const sort = sortSelect ? sortSelect.value : "recommended";

      // Update URL without reloading
      const nextParams = new URLSearchParams();
      if (theme) nextParams.set("ThemeName", theme);
      if (dest) nextParams.set("dest", dest);
      if (budget) nextParams.set("budget", budget);
      if (duration) nextParams.set("duration", duration);
      if (query) nextParams.set("q", query);
      if (sort && sort !== "recommended") nextParams.set("sort", sort);
      const qs = nextParams.toString();
      history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);

      if (bannerTitle) {
        bannerTitle.textContent = theme && THEME_LABELS[theme]
          ? `${THEME_LABELS[theme]} Packages`
          : "All Holiday Packages";
      }

      let filtered = packages.filter((pkg) => {
        if (theme && pkg.theme !== theme) return false;
        if (dest && !pkg.destination.toLowerCase().includes(dest.toLowerCase())) return false;
        if (!matchesBudget(pkg.price, budget)) return false;
        if (!matchesDuration(pkg.durationDays, duration)) return false;
        if (query) {
          const hay = `${pkg.title} ${pkg.destination} ${pkg.cities.join(" ")} ${pkg.themeLabel}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      });

      if (sort === "price-asc") filtered = [...filtered].sort((a, b) => a.price - b.price);
      if (sort === "price-desc") filtered = [...filtered].sort((a, b) => b.price - a.price);
      if (sort === "duration-asc") filtered = [...filtered].sort((a, b) => a.durationDays - b.durationDays);

      if (countEl) {
        countEl.textContent = `${filtered.length} package${filtered.length === 1 ? "" : "s"} found`;
      }

      if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="detail-card" style="grid-column: 1 / -1; text-align: center;">
            <h2>No packages match your filters</h2>
            <p style="color: var(--text-muted); margin-bottom: 16px;">
              Try clearing some filters or send us a custom trip enquiry.
            </p>
            <button type="button" class="btn btn-primary" data-enquire-btn data-package-title="Custom Trip Request">
              Request Custom Itinerary
            </button>
          </div>
        `;
        return;
      }

      grid.innerHTML = filtered.map(createPackageCard).join("");
    }

    [themeSelect, destSelect, sortSelect].forEach((el) => el && el.addEventListener("change", render));
    budgetInputs.forEach((el) => el.addEventListener("change", render));
    durationInputs.forEach((el) => el.addEventListener("change", render));
    if (searchInput) searchInput.addEventListener("input", render);

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (themeSelect) themeSelect.value = "";
        if (destSelect) destSelect.value = "";
        if (searchInput) searchInput.value = "";
        if (sortSelect) sortSelect.value = "recommended";
        budgetInputs.forEach((el) => (el.checked = el.value === ""));
        durationInputs.forEach((el) => (el.checked = el.value === ""));
        render();
      });
    }

    render();
  }

  function initPackageDetailPage() {
    const root = document.getElementById("package-detail-root");
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const slug = params.get("slug");
    const pkg = packages.find((p) => p.slug === slug) || packages[0];

    if (!pkg) return;

    document.title = `${pkg.title} (${pkg.durationLabel}) | Travoperk`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        "content",
        `Book ${pkg.title} (${pkg.durationLabel}) starting at ${formatINR(pkg.price)} per person. Covers ${pkg.cities.join(", ")}.`
      );
    }

    const itineraryHtml = pkg.itinerary
      .map(
        (step, idx) => `
        <details class="itinerary-item" ${idx === 0 ? "open" : ""}>
          <summary>${escapeHtml(step.day)}: ${escapeHtml(step.title)}</summary>
          <p>${escapeHtml(step.details)}</p>
        </details>
      `
      )
      .join("");

    const inclusionsHtml = pkg.inclusions.map((item) => `<li>✓ ${escapeHtml(item)}</li>`).join("");
    const exclusionsHtml = pkg.exclusions.map((item) => `<li>✕ ${escapeHtml(item)}</li>`).join("");

    root.innerHTML = `
      <div class="container">
        <p style="margin: 20px 0 8px; font-size: 0.9rem; color: var(--text-muted);">
          <a href="index.html">Home</a> /
          <a href="packages.html?ThemeName=${encodeURIComponent(pkg.theme)}">${escapeHtml(pkg.themeLabel)}</a> /
          <span>${escapeHtml(pkg.title)}</span>
        </p>

        <div class="detail-layout">
          <div>
            <img class="detail-hero-img" src="${escapeHtml(pkg.image)}" alt="${escapeHtml(pkg.title)}" fetchpriority="high" />
            <div class="detail-card">
              <div class="package-meta" style="margin-bottom: 8px;">
                <span>${escapeHtml(pkg.themeLabel)} • ${escapeHtml(pkg.durationLabel)}</span>
                <span>★ ${pkg.rating} (${pkg.reviews} reviews)</span>
              </div>
              <h1 style="margin: 0 0 10px; font-size: clamp(1.5rem, 3vw, 2.1rem);">${escapeHtml(pkg.title)}</h1>
              <p style="margin: 0 0 16px; color: var(--text-muted);">
                <strong>Destinations covered:</strong> ${escapeHtml(pkg.cities.join(" → "))} (${escapeHtml(pkg.destination)})
              </p>
              <ul class="package-highlights">
                ${pkg.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
              </ul>
            </div>

            <div class="detail-card">
              <h2>Day-by-Day Itinerary</h2>
              ${itineraryHtml}
            </div>

            <div class="detail-card">
              <h2>Inclusions &amp; Exclusions</h2>
              <div class="two-col-list">
                <div>
                  <h3 style="margin-top: 0; font-size: 1rem; color: var(--success);">Inclusions</h3>
                  <ul style="padding-left: 0; list-style: none; display: grid; gap: 8px; font-size: 0.93rem;">
                    ${inclusionsHtml}
                  </ul>
                </div>
                <div>
                  <h3 style="margin-top: 0; font-size: 1rem; color: var(--danger);">Exclusions</h3>
                  <ul style="padding-left: 0; list-style: none; display: grid; gap: 8px; font-size: 0.93rem;">
                    ${exclusionsHtml}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <aside class="sticky-booking-card">
            <span class="price-label" style="font-size: 0.85rem; color: var(--text-muted);">Starting price per person</span>
            <div style="display: flex; align-items: baseline; gap: 10px; margin: 4px 0 14px;">
              <strong style="font-size: 1.9rem;">${formatINR(pkg.price)}</strong>
              ${pkg.originalPrice ? `<span style="text-decoration: line-through; color: var(--text-muted);">${formatINR(pkg.originalPrice)}</span>` : ""}
            </div>
            <p style="font-size: 0.9rem; color: var(--text-muted); margin: 0 0 18px;">
              Customizable itinerary • No hidden fees • 24/7 trip support
            </p>
            <div style="display: grid; gap: 10px;">
              <button
                type="button"
                class="btn btn-accent"
                style="width: 100%;"
                data-enquire-btn
                data-package-title="${escapeHtml(pkg.title)}"
              >
                Enquire Now &amp; Get Quote
              </button>
              <a
                class="btn btn-outline"
                style="width: 100%;"
                target="_blank"
                rel="noopener noreferrer"
                href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi Travoperk! I'm interested in ${pkg.title} (${pkg.durationLabel}).`)}"
              >
                Chat on WhatsApp
              </a>
            </div>
          </aside>
        </div>
      </div>
    `;

    // Inject TouristTrip JSON-LD for SEO
    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "TouristTrip",
      name: pkg.title,
      description: `Explore ${pkg.cities.join(", ")} in ${pkg.durationLabel}.`,
      touristType: pkg.themeLabel,
      offers: {
        "@type": "Offer",
        price: pkg.price,
        priceCurrency: "INR"
      }
    });
    document.head.appendChild(ld);
  }

  function initContactPageForm() {
    const contactForm = document.getElementById("contact-page-form");
    if (!contactForm) return;
    const statusBox = document.getElementById("contact-page-status");

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      try {
        if (FORMSPREE_ENDPOINT) {
          const res = await fetch(FORMSPREE_ENDPOINT, {
            method: "POST",
            body: new FormData(contactForm),
            headers: { Accept: "application/json" }
          });
          if (!res.ok) throw new Error("Submission failed");
        }
        if (statusBox) {
          statusBox.className = "form-status show success";
          statusBox.textContent = FORMSPREE_ENDPOINT
            ? "Thank you! Our team will contact you shortly."
            : "Message captured! Connect your Formspree endpoint in assets/js/app.js to receive real email alerts.";
        }
        contactForm.reset();
      } catch (err) {
        if (statusBox) {
          statusBox.className = "form-status show error";
          statusBox.textContent = "Could not send right now. Call +91-8800858300 or email support@travoperk.com.";
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  function initHeroSlider() {
    const track = document.querySelector("[data-hero-slider]");
    if (!track) return;

    const slides = Array.from(track.querySelectorAll(".hero-slide"));
    const dotsWrap = document.querySelector("[data-slider-dots]");
    const prevBtn = document.querySelector("[data-slider-prev]");
    const nextBtn = document.querySelector("[data-slider-next]");
    if (slides.length <= 1) return;

    let current = 0;
    let timerId = null;

    if (dotsWrap) {
      dotsWrap.innerHTML = slides
        .map(
          (_, idx) =>
            `<button type="button" class="slider-dot${idx === 0 ? " is-active" : ""}" data-slide-to="${idx}" aria-label="Go to slide ${idx + 1}"></button>`
        )
        .join("");
    }

    const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll(".slider-dot")) : [];

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle("is-active", i === current));
      dots.forEach((dot, i) => dot.classList.toggle("is-active", i === current));
    }

    function startAutoPlay() {
      stopAutoPlay();
      timerId = window.setInterval(() => goTo(current + 1), 5500);
    }

    function stopAutoPlay() {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        goTo(current - 1);
        startAutoPlay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        goTo(current + 1);
        startAutoPlay();
      });
    }

    if (dotsWrap) {
      dotsWrap.addEventListener("click", (event) => {
        const dot = event.target.closest("[data-slide-to]");
        if (!dot) return;
        goTo(Number(dot.getAttribute("data-slide-to")));
        startAutoPlay();
      });
    }

    const section = track.closest(".hero-slider-section");
    if (section) {
      section.addEventListener("mouseenter", stopAutoPlay);
      section.addEventListener("mouseleave", startAutoPlay);
      section.addEventListener("focusin", stopAutoPlay);
      section.addEventListener("focusout", startAutoPlay);
    }

    startAutoPlay();
  }

  function formatVisaLeadSummary(form, serviceName) {
    const lines = [`Service: ${serviceName}`];
    const fields = form.querySelectorAll("input, select, textarea");
    fields.forEach((field) => {
      const value = field.value.trim();
      if (!value) return;
      const labelEl = field.id ? form.querySelector(`label[for="${field.id}"]`) : null;
      const label = labelEl ? labelEl.textContent.trim() : field.name;
      lines.push(`${label}: ${value}`);
    });
    return lines.join("\n");
  }

  function initVisaLeadForms() {
    const forms = document.querySelectorAll("[data-visa-lead-form]");
    if (!forms.length) return;

    forms.forEach((form) => {
      const serviceName = form.getAttribute("data-service-name") || "Visa Service";
      const statusBox = form.querySelector("[data-form-status]");
      const whatsappBtn = form.querySelector("[data-visa-whatsapp]");

      if (whatsappBtn) {
        whatsappBtn.addEventListener("click", () => {
          if (!form.reportValidity()) return;
          const summary = formatVisaLeadSummary(form, serviceName);
          const text = encodeURIComponent(`Hi Travoperk! Please process my request:\n\n${summary}`);
          window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, "_blank", "noopener,noreferrer");
        });
      }

      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;

        try {
          const summary = formatVisaLeadSummary(form, serviceName);

          if (FORMSPREE_ENDPOINT) {
            const formData = new FormData(form);
            formData.append("service", serviceName);
            const res = await fetch(FORMSPREE_ENDPOINT, {
              method: "POST",
              body: formData,
              headers: { Accept: "application/json" }
            });
            if (!res.ok) throw new Error("Submission failed");

            if (statusBox) {
              statusBox.className = "form-status show success";
              statusBox.textContent = "Thank you! Your request has been emailed to our visa desk. We will respond shortly.";
            }
            form.reset();
          } else {
            const subject = encodeURIComponent(`[Travoperk Lead] ${serviceName}`);
            const body = encodeURIComponent(summary);
            const mailtoUrl = `mailto:support@travoperk.com?subject=${subject}&body=${body}`;
            window.location.href = mailtoUrl;

            if (statusBox) {
              statusBox.className = "form-status show success";
              statusBox.innerHTML = `Your email client has been opened with your details for <strong>support@travoperk.com</strong>. You can also send directly on WhatsApp below.`;
            }
          }
        } catch (err) {
          if (statusBox) {
            statusBox.className = "form-status show error";
            statusBox.textContent = "Could not send right now. Please use the WhatsApp button or email support@travoperk.com.";
          }
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMobileNav();
    initHeroSlider();
    initVisaLeadForms();
    initEnquiryDialog();
    initHomePage();
    initPackagesPage();
    initPackageDetailPage();
    initContactPageForm();
  });
})();
