(function () {
  const DATA = window.YOLO_DATA;
  const urlParams = new URLSearchParams(window.location.search);

  const ICONS = {
    pin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.3"/></svg>',
    clock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>',
    phone: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7A2 2 0 0 1 22 16.9Z"/></svg>',
    mail: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    compass: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2"/></svg>',
    copy: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>',
    whatsapp: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/></svg>',
    arrowUpRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    arrowLeft: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    arrowRight: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    check: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    search: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    car: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M5 17H3v-5l2.3-6h13.4L21 12v5h-2"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/><path d="M9.5 17h5"/></svg>',
    lock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
  };

  let currentLang = urlParams.get("lang");
  if (!currentLang) {
    try { currentLang = localStorage.getItem("yolo_lang"); } catch { /* Storage may be disabled. */ }
  }
  if (currentLang !== "en" && currentLang !== "zh") currentLang = "en";


  function t(key) {
    return (DATA.i18n[currentLang] && DATA.i18n[currentLang][key]) || DATA.i18n.en[key] || key;
  }

  function pick(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[currentLang] || obj.en || "";
  }

  function formatPrice(vehicle) {
    if (vehicle.isContactForPrice || !vehicle.priceGHS) {
      return { text: t("priceQuote"), isQuote: true };
    }
    return {
      text: `${DATA.market.currency} ${vehicle.priceGHS.toLocaleString("en-US")}`,
      isQuote: false
    };
  }

  /* Modern Web Guidance: Top-Layer Discrete Exit Helper */
  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
      return false;
    }
    const probe = document.createElement("div");
    probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = "none";
    supportsDisplayTransition = getComputedStyle(probe).display === "block";
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay();
  }

  async function closeTopLayer(dialog) {
    if (!dialog || !dialog.open) return;
    if (!supportsTopLayerExit()) {
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 450))
        ]);
      }
      if (!dialog.hasAttribute("data-closing")) return;
      dialog.removeAttribute("data-closing");
    }
    dialog.close();
  }

  function bindDialogLightDismissFallback(dialog) {
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => {
        pressedOutside = outside(e);
      });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && outside(e)) closeTopLayer(dialog);
      });
    }
    dialog.addEventListener("cancel", (e) => {
      e.preventDefault();
      closeTopLayer(dialog);
    });
  }

  function getCurrentPage() {
    const path = window.location.pathname.split("/").pop() || "index.html";
    return path === "" ? "index.html" : path;
  }

  function renderChrome() {
    const page = getCurrentPage();
    const primaryLoc = DATA.locations.find((l) => l.isPrimary) || DATA.locations[0];
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";
    try { localStorage.setItem("yolo_lang", currentLang); } catch { /* Keep the page usable without storage. */ }
    const logo = `
      <a href="index.html" class="brand-logo" aria-label="YOLO-Motor">
        <svg width="48" height="36" viewBox="0 0 52 38" fill="currentColor" aria-hidden="true">
          <path d="M0 3h12l14 12L40 3h12L29 22v9l-3 5-3-5v-9z"/>
          <path d="M7 14h6l7 6v4zM45 14h-6l-7 6v4z" opacity=".83"/>
        </svg>
        <span class="brand-wordmark">YOLO<span>MOTOR</span></span>
      </a>`;

    const isAbout = page === "about.html";
    const isVehicles = page === "vehicles.html" || page === "vehicle-detail.html";

    const headerMount = document.getElementById("site-header-mount");
    if (headerMount) {
      headerMount.innerHTML = `
        <div class="scroll-progress" aria-hidden="true"></div>

        <header class="site-header" id="site-header">
          <div class="container header-inner">
            ${logo}
            <nav class="primary-nav" aria-label="${currentLang === "zh" ? "主导航" : "Main Navigation"}">
              <div class="nav-item">
                <a href="index.html" class="nav-link ${page === "index.html" ? "is-active" : ""}">${t("navHome")}</a>
              </div>
              <div class="nav-item">
                <a href="vehicles.html" class="nav-link ${isVehicles ? "is-active" : ""}">${t("navVehicles")}</a>
              </div>
              <div class="nav-item">
                <a href="about.html" class="nav-link ${isAbout ? "is-active" : ""}">
                  ${t("navAbout")}
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
                </a>
                <div class="nav-dropdown" role="menu">
                  <a href="about.html#company" role="menuitem"><span>${t("navAboutCompany")}</span> ${ICONS.arrowUpRight}</a>
                  <a href="about.html#team" role="menuitem"><span>${t("navAboutTeam")}</span> ${ICONS.arrowUpRight}</a>
                  <a href="about.html#awards" role="menuitem"><span>${t("navAboutAwards")}</span> ${ICONS.arrowUpRight}</a>
                  <a href="about.html#csr" role="menuitem"><span>${t("navAboutCsr")}</span> ${ICONS.arrowUpRight}</a>
                </div>
              </div>
              <div class="nav-item">
                <a href="stories.html" class="nav-link ${page === "stories.html" ? "is-active" : ""}">${t("navStories")}</a>
              </div>
              <div class="nav-item">
                <a href="news.html" class="nav-link ${page === "news.html" ? "is-active" : ""}">${t("navNews")}</a>
              </div>
              <div class="nav-item">
                <a href="contact.html" class="nav-link ${page === "contact.html" ? "is-active" : ""}">${t("navContact")}</a>
              </div>
            </nav>

            <div class="header-actions">
              <div class="lang-switch" role="group" aria-label="${currentLang === "zh" ? "切换语言" : "Language Switcher"}">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9.6"/><ellipse cx="12" cy="12" rx="4.6" ry="9.6"/><path d="M2.4 12h19.2"/></svg>
                <button type="button" class="lang-btn ${currentLang === "en" ? "is-active" : ""}" data-set-lang="en">EN</button>
                <button type="button" class="lang-btn ${currentLang === "zh" ? "is-active" : ""}" data-set-lang="zh">中文</button>
              </div>

              <button type="button" class="btn btn-aurora btn-sm header-cta-desktop" data-open-inquiry="">
                ${t("ctaContactSales")} ${ICONS.arrowUpRight}
              </button>

              <button type="button" class="mobile-menu-btn" id="drawer-open" aria-label="${currentLang === "zh" ? "打开菜单" : "Open menu"}" aria-expanded="false" aria-controls="mobile-drawer">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h11"/></svg>
              </button>
            </div>
          </div>
        </header>

        <dialog class="Drawer" id="mobile-drawer" aria-label="${currentLang === "zh" ? "网站菜单" : "Navigation drawer"}">
          <div class="Drawer-scroller">
            <nav class="Drawer-sheet" aria-label="${currentLang === "zh" ? "移动导航" : "Mobile Navigation"}">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;padding-bottom:1rem;">
                <span class="brand-wordmark" style="font-size:1rem;">YOLO-MOTOR</span>
                <button type="button" class="icon-close-btn" id="drawer-close" aria-label="${currentLang === "zh" ? "关闭菜单" : "Close menu"}" autofocus>✕</button>
              </div>

              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <span class="pill-badge is-live">${pick(DATA.market.name)}</span>
                <div class="lang-switch">
                  <button type="button" class="lang-btn ${currentLang === "en" ? "is-active" : ""}" data-set-lang="en">EN</button>
                  <button type="button" class="lang-btn ${currentLang === "zh" ? "is-active" : ""}" data-set-lang="zh">中文</button>
                </div>
              </div>

              <ul class="drawer-nav-list">
                <li><a href="index.html" class="${page === "index.html" ? "is-active" : ""}">${t("navHome")}</a></li>
                <li><a href="vehicles.html" class="${isVehicles ? "is-active" : ""}">${t("navVehicles")}</a></li>
                <li>
                  <a href="about.html" class="${isAbout ? "is-active" : ""}">${t("navAbout")}</a>
                  <ul class="drawer-sub-list">
                    <li><a href="about.html#company">${t("navAboutCompany")}</a></li>
                    <li><a href="about.html#team">${t("navAboutTeam")}</a></li>
                    <li><a href="about.html#awards">${t("navAboutAwards")}</a></li>
                    <li><a href="about.html#csr">${t("navAboutCsr")}</a></li>
                  </ul>
                </li>
                <li><a href="stories.html" class="${page === "stories.html" ? "is-active" : ""}">${t("navStories")}</a></li>
                <li><a href="news.html" class="${page === "news.html" ? "is-active" : ""}">${t("navNews")}</a></li>
                <li><a href="contact.html" class="${page === "contact.html" ? "is-active" : ""}">${t("navContact")}</a></li>
              </ul>

              <div style="margin-top:auto;display:grid;gap:0.65rem;padding-top:1rem;">
                <button type="button" class="btn btn-aurora" data-open-inquiry="">${t("ctaContactSales")}</button>
                <a href="https://wa.me/${primaryLoc.whatsapp}" target="_blank" rel="noopener" class="btn btn-whatsapp">
                  ${ICONS.whatsapp} WhatsApp: ${primaryLoc.whatsappDisplay}
                </a>
              </div>
            </nav>
          </div>
        </dialog>
      `;
    }

    const footerMount = document.getElementById("site-footer-mount");
    if (footerMount) {
      footerMount.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-grid">
              <div>
                ${logo}
                <p style="font-size:0.88rem;max-width:38ch;margin:0.9rem 0 1.3rem;line-height:1.7;">${t("footerDesc")}</p>
              </div>

              <div>
                <h2 class="footer-heading">${t("footerQuickLinks")}</h2>
                <ul class="footer-links">
                  <li><a href="index.html">${t("navHome")}</a></li>
                  <li><a href="vehicles.html">${t("navVehicles")}</a></li>
                  <li><a href="stories.html">${t("navStories")}</a></li>
                  <li><a href="news.html">${t("navNews")}</a></li>
                  <li><a href="contact.html">${t("navContact")}</a></li>
                </ul>
              </div>

              <div>
                <h2 class="footer-heading">${t("footerAboutLinks")}</h2>
                <ul class="footer-links">
                  <li><a href="about.html#company">${t("navAboutCompany")}</a></li>
                  <li><a href="about.html#team">${t("navAboutTeam")}</a></li>
                  <li><a href="about.html#awards">${t("navAboutAwards")}</a></li>
                  <li><a href="about.html#csr">${t("navAboutCsr")}</a></li>
                  <li><a href="contact.html#map-section">${currentLang === "zh" ? "展厅地图与路线导航" : "Showroom Map & Route"}</a></li>
                </ul>
              </div>

              <div>
                <h2 class="footer-heading">${t("footerShowroomTitle")}</h2>
                <ul class="footer-links" style="font-size:0.86rem;">
                  <li><strong style="color:#ffffff;">${pick(primaryLoc.name)}</strong></li>
                  <li style="display:flex;gap:0.55rem;align-items:flex-start;">${ICONS.pin} <span>${pick(primaryLoc.address)}</span></li>
                  <li style="display:flex;gap:0.55rem;align-items:center;">${ICONS.phone} <a href="tel:${primaryLoc.phone.replace(/\s+/g, "")}" class="font-mono">${primaryLoc.phone}</a></li>
                  <li style="display:flex;gap:0.55rem;align-items:center;">${ICONS.whatsapp} <a href="https://wa.me/${primaryLoc.whatsapp}" target="_blank" rel="noopener" class="font-mono">WhatsApp ${primaryLoc.whatsappDisplay}</a></li>
                  <li style="display:flex;gap:0.55rem;align-items:center;">${ICONS.mail} <a href="mailto:${primaryLoc.email}" class="font-mono">${primaryLoc.email}</a></li>
                  <li style="display:flex;gap:0.55rem;align-items:center;">${ICONS.clock} <span>${pick(primaryLoc.hours)}</span></li>
                </ul>
              </div>
            </div>

            <div class="footer-bottom">
              <span>${t("footerRights")}</span>
              <div style="display:flex;gap:1.5rem;flex-wrap:wrap;">
                <a href="contact.html#privacy">${t("footerPrivacy")}</a>

              </div>
            </div>
          </div>
        </footer>

        <div class="floating-dock">
          <a href="https://wa.me/${primaryLoc.whatsapp}" target="_blank" rel="noopener" class="dock-whatsapp" aria-label="WhatsApp Sales">
            ${ICONS.whatsapp}
            <span>WhatsApp</span>
          </a>
        </div>

        ${renderInquiryDialogHTML()}
      `;
    }

    initHeaderScroll();
    initMobileDrawer();
    initInquiryDialog();
    bindLanguageControls();
  }

  function renderInquiryDialogHTML() {
    const optionsHTML = DATA.vehicles
      .map((v) => `<option value="${v.id}">[${v.id}] ${pick(v.name)} (${formatPrice(v).text})</option>`)
      .join("");

    return `
      <dialog class="lux-dialog" id="inquiry-modal" closedby="any" aria-labelledby="inquiry-modal-title">
        <div class="dialog-header">
          <h2 id="inquiry-modal-title">${t("modalTitleGeneral")}</h2>
          <button type="button" class="icon-close-btn" id="inquiry-close-btn" aria-label="${currentLang === "zh" ? "关闭对话框" : "Close dialog"}">✕</button>
        </div>
        <div class="dialog-body">
          <div id="inquiry-form-view">
            <div class="selected-car-banner" id="selected-car-banner" hidden>
              <img id="selected-car-img" alt="" />
              <div style="flex:1;min-width:0;">
                <div class="font-mono" style="font-size:0.7rem;color:var(--cyan-300);" id="selected-car-code"></div>
                <div style="font-weight:700;font-size:0.98rem;margin:0.1rem 0;" id="selected-car-name"></div>
                <div class="font-mono" style="font-size:0.82rem;color:var(--text-2);" id="selected-car-price"></div>
              </div>
            </div>

            <form id="universal-inquiry-form" novalidate>
              <p class="preview-note">${currentLang === "zh" ? "预览表单仅在此浏览器保存，请使用示例资料。" : "Preview only. Use sample details. This form saves in your browser."}</p>
              <input type="hidden" name="idempotencyKey" id="inq-idempotency" value="" />
              <div class="form-grid">
                <div class="form-field">
                  <label for="inq-name">${t("formName")} <span class="req-star">*</span></label>
                  <input class="input-control" id="inq-name" name="name" type="text" autocomplete="name" placeholder="e.g. Kwame Mensah" autofocus />
                  <div class="field-error" data-err-for="name"></div>
                </div>

                <div class="form-field">
                  <label for="inq-country">${t("formCountry")} <span class="req-star">*</span></label>
                  <select class="input-control" id="inq-country" name="country">
                    <option value="Ghana">Ghana</option>
                    <option value="Nigeria">Nigeria</option>
                    <option value="Côte d'Ivoire">Côte d'Ivoire</option>
                    <option value="Kazakhstan">Kazakhstan</option>
                    <option value="China">China</option>
                    <option value="Other">Other</option>
                  </select>
                  <div class="field-error" data-err-for="country"></div>
                </div>

                <div class="form-field">
                  <label for="inq-phone">${t("formPhone")} <span class="req-star">*</span></label>
                  <div class="phone-group">
                    <select class="input-control font-mono" id="inq-dial" name="dialCode" aria-label="Dial Code">
                      <option value="+233">GH +233</option>
                      <option value="+234">NG +234</option>
                      <option value="+225">CI +225</option>
                      <option value="+7">KZ +7</option>
                      <option value="+86">CN +86</option>
                      <option value="+1">INT +1</option>
                    </select>
                    <input class="input-control font-mono" id="inq-phone" name="phone" type="tel" autocomplete="tel-national" placeholder="24 123 4567" />
                  </div>
                  <div class="field-error" data-err-for="phone"></div>
                </div>

                <div class="form-field">
                  <label for="inq-email">${t("formEmail")} <span class="req-star">*</span></label>
                  <input class="input-control" id="inq-email" name="email" type="email" autocomplete="email" placeholder="name@company.com" />
                  <div class="field-error" data-err-for="email"></div>
                </div>

                <div class="form-field">
                  <label for="inq-city">${t("formCity")}</label>
                  <input class="input-control" id="inq-city" name="city" type="text" placeholder="Accra / Kumasi / Tema" />
                </div>

                <div class="form-field">
                  <label for="inq-whatsapp">${t("formWhatsapp")}</label>
                  <input class="input-control font-mono" id="inq-whatsapp" name="whatsapp" type="tel" placeholder="+233 ..." />
                  <label class="check-row" style="font-size:0.75rem;margin-top:0.2rem;">
                    <input type="checkbox" id="inq-wa-same" checked />
                    <span>${t("formWhatsappSame")}</span>
                  </label>
                </div>

                <div class="form-field span-2" id="inq-vehicle-select-wrap">
                  <label for="inq-vehicle">${t("formVehicle")}</label>
                  <select class="input-control" id="inq-vehicle" name="vehicleId">
                    <option value="">${t("formVehicleGeneral")}</option>
                    ${optionsHTML}
                  </select>
                </div>

                <div class="form-field span-2">
                  <label for="inq-message">${t("formMessage")}</label>
                  <textarea class="input-control" id="inq-message" name="message" rows="3"></textarea>
                </div>

                <div class="form-field span-2" style="gap:0.65rem;">
                  <label class="check-row">
                    <input type="checkbox" id="inq-visit" name="wantVisit" checked />
                    <span>${t("formVisit")}</span>
                  </label>
                  <label class="check-row">
                    <input type="checkbox" id="inq-consent" name="consent" />
                    <span>${t("formConsent")} <a href="contact.html#privacy" style="color:var(--cyan-300);text-decoration:underline;">${t("formPrivacyLink")}</a> <span class="req-star">*</span></span>
                  </label>
                  <div class="field-error" data-err-for="consent"></div>
                </div>
              </div>

              <div style="margin-top:1.25rem;">
                <button type="submit" class="btn btn-aurora" style="width:100%;">${t("formSubmit")}</button>
              </div>
            </form>
          </div>

          <div id="inquiry-success-view" class="inquiry-success-box" hidden>
            <div class="success-icon">${ICONS.check}</div>
            <h2 style="font-size:1.3rem;margin:0 0 0.6rem;">${t("formSuccessTitle")}</h2>
            <p style="color:var(--text-2);font-size:0.9rem;max-width:46ch;margin:0 auto 1.2rem;">${t("formSuccessDesc")}</p>
            <div class="font-mono" style="display:inline-block;padding:0.6rem 1.15rem;border-radius:999px;background:rgba(56,189,248,0.14);font-size:0.8rem;margin-bottom:1.4rem;">
              ${currentLang === "zh" ? "咨询编号" : "Reference"} <strong style="color:var(--cyan-200);" id="inq-ref-code"></strong>
            </div>
            <div>
              <button type="button" class="btn btn-glass" id="inq-done-btn">${currentLang === "zh" ? "确定" : "OK"}</button>
            </div>
          </div>
        </div>
      </dialog>
    `;
  }

  const submittedKeys = new Map();
  function generateIdempotencyKey() {
    return "idem-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  function validateAndSubmitForm(formEl, onSuccess) {
    const clearErr = (name) => {
      const el = formEl.querySelector(`[data-err-for="${name}"]`);
      if (el) el.textContent = "";
      const input = formEl.elements[name];
      if (input && input.classList) input.classList.remove("is-invalid");
    };
    const setErr = (name, msg) => {
      const el = formEl.querySelector(`[data-err-for="${name}"]`);
      if (el) el.textContent = msg;
      const input = formEl.elements[name];
      if (input && input.classList) input.classList.add("is-invalid");
    };

    ["name", "phone", "email", "consent"].forEach(clearErr);

    const name = formEl.elements.name.value.trim();
    const dial = formEl.elements.dialCode.value;
    const phoneRaw = formEl.elements.phone.value.trim();
    const email = formEl.elements.email.value.trim();
    const consent = formEl.elements.consent.checked;

    let valid = true;
    if (!name) {
      setErr("name", t("errRequired"));
      valid = false;
    }
    const digits = phoneRaw.replace(/\D/g, "");
    if (!/^[+\d\s().-]+$/.test(phoneRaw) || digits.length < 6 || digits.length > 15) {
      setErr("phone", t("errPhone"));
      valid = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErr("email", t("errEmail"));
      valid = false;
    }
    if (!consent) {
      setErr("consent", t("errConsent"));
      valid = false;
    }

    if (!valid) return;

    const idemKey = formEl.elements.idempotencyKey.value || generateIdempotencyKey();
    let refId = submittedKeys.get(idemKey);
    if (!refId) {
      const rand = Math.floor(1000 + Math.random() * 9000);
      refId = `INQ-GH-${rand}`;


      const vehicleId = formEl.elements.vehicleId ? formEl.elements.vehicleId.value : "";
      const vehicleObj = DATA.vehicles.find((v) => v.id === vehicleId);

      try {
        const logs = JSON.parse(localStorage.getItem("yolo_crm_leads") || "[]");
        logs.unshift({
          inquiryNo: refId,
          idempotencyKey: idemKey,
          name,
          phone: `${dial} ${phoneRaw}`,
          email,
          message: formEl.elements.message?.value.trim() || "",
          whatsapp: formEl.elements.whatsapp?.disabled ? `${dial} ${phoneRaw}` : formEl.elements.whatsapp?.value.trim() || "",
          country: formEl.elements.country.value,
          city: formEl.elements.city ? formEl.elements.city.value.trim() : "",
          vehicleId: vehicleObj ? vehicleObj.id : null,
          vehicleSnapshotName: vehicleObj ? vehicleObj.name.en : "General Consultation",
          wantShowroomVisit: formEl.elements.wantVisit.checked,
          sourceUrl: window.location.href,
          market: DATA.market.code,
          language: currentLang,
          status: "NEW",
          createdAt: new Date().toISOString()
        });
        localStorage.setItem("yolo_crm_leads", JSON.stringify(logs.slice(0, 30)));
        submittedKeys.set(idemKey, refId);
      } catch {
        setErr("consent", currentLang === "zh" ? "无法保存在本机，请检查浏览器存储设置后重试。" : "Check your browser storage settings and try again.");
        return;
      }
    }

    onSuccess(refId);
  }

  function openInquiryModal(vehicleId) {
    const modal = document.getElementById("inquiry-modal");
    if (!modal) return;

    const formView = document.getElementById("inquiry-form-view");
    const successView = document.getElementById("inquiry-success-view");
    const banner = document.getElementById("selected-car-banner");
    const selectWrap = document.getElementById("inq-vehicle-select-wrap");
    const vehicleSelect = document.getElementById("inq-vehicle");
    const titleEl = document.getElementById("inquiry-modal-title");
    const idemInput = document.getElementById("inq-idempotency");

    formView.hidden = false;
    successView.hidden = true;
    idemInput.value = generateIdempotencyKey();

    const car = vehicleId ? DATA.vehicles.find((v) => v.id === vehicleId) : null;
    if (car) {
      titleEl.textContent = t("modalTitleVehicle");
      banner.hidden = false;
      document.getElementById("selected-car-img").src = car.image;
      document.getElementById("selected-car-img").alt = pick(car.name);
      document.getElementById("selected-car-code").textContent = `${car.id} · ${car.year} ${car.brand}`;
      document.getElementById("selected-car-name").textContent = pick(car.name);
      document.getElementById("selected-car-price").textContent = formatPrice(car).text;
      vehicleSelect.value = car.id;
      selectWrap.hidden = true;
    } else {
      titleEl.textContent = t("modalTitleGeneral");
      banner.hidden = true;
      vehicleSelect.value = "";
      selectWrap.hidden = false;
    }

    modal.querySelector(".dialog-body").scrollTop = 0;
    if (!modal.open) modal.showModal();
  }

  function initInquiryDialog() {
    const modal = document.getElementById("inquiry-modal");
    if (!modal) return;
    bindDialogLightDismissFallback(modal);

    document.getElementById("inquiry-close-btn")?.addEventListener("click", () => closeTopLayer(modal));
    document.getElementById("inq-done-btn")?.addEventListener("click", () => closeTopLayer(modal));

    const waSame = document.getElementById("inq-wa-same");
    const waInput = document.getElementById("inq-whatsapp");
    if (waSame && waInput) {
      const syncWaState = () => {
        waInput.disabled = waSame.checked;
        if (waSame.checked) waInput.value = "";
      };
      waSame.addEventListener("change", syncWaState);
      syncWaState();
    }

    const form = document.getElementById("universal-inquiry-form");
    form.elements.country.addEventListener("change", () => {
      const codes = ["+233", "+234", "+225", "+7", "+86", "+1"];
      form.elements.dialCode.value = codes[form.elements.country.selectedIndex];
    });
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      validateAndSubmitForm(form, (refId) => {
        document.getElementById("inq-ref-code").textContent = refId;
        form.reset();
        waSame.dispatchEvent(new Event("change"));
        document.getElementById("inquiry-form-view").hidden = true;
        document.getElementById("inquiry-success-view").hidden = false;
      });
    });
  }

  function initMobileDrawer() {
    const drawer = document.getElementById("mobile-drawer");
    const openBtn = document.getElementById("drawer-open");
    if (!drawer || !openBtn) return;

    const scroller = drawer.querySelector(".Drawer-scroller");
    const sheet = drawer.querySelector(".Drawer-sheet");
    const closeBtn = document.getElementById("drawer-close");

    async function openDrawer() {
      drawer.showModal();
      if (!window.CSS?.supports?.("scroll-initial-target", "nearest")) {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }
      scroller.scrollTo({ left: 0, behavior: "auto" });
    }

    function closeDrawer() {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
    }

    const visibleThreshold = 1 / Math.max(window.innerWidth, 320);
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        if (entry.intersectionRatio < visibleThreshold && drawer.open) {
          drawer.close();
          openBtn.setAttribute("aria-expanded", "false");
        }
        if (entry.intersectionRatio > 0.95) {
          openBtn.setAttribute("aria-expanded", "true");
        }
      },
      { root: drawer, threshold: [visibleThreshold, 0.95, 1] }
    );
    observer.observe(sheet);

    if (!window.CSS?.supports?.("animation-timeline: scroll()")) {
      scroller.addEventListener("scroll", () => {
        const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / Math.max(sheet.offsetWidth, 1)));
        drawer.style.setProperty("--drawer-backdrop", String(ratio));
      });
    }

    openBtn.addEventListener("click", openDrawer);
    closeBtn?.addEventListener("click", closeDrawer);
    drawer.addEventListener("click", (e) => {
      if (!sheet.contains(e.target)) closeDrawer();
    });
    drawer.addEventListener("cancel", (e) => {
      if (e.cancelable) {
        e.preventDefault();
        closeDrawer();
      }
    });
    sheet.querySelectorAll("a, [data-open-inquiry]").forEach((el) => {
      el.addEventListener("click", () => {
        if (drawer.open) drawer.close();
      });
    });
  }

  function initHeaderScroll() {
    const header = document.getElementById("site-header");
    const progress = document.querySelector(".scroll-progress");
    const nativeTimeline = window.CSS?.supports?.("(animation-timeline: scroll()) and (animation-range: 0% 100%)");

    const onScroll = () => {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 36);
      if (progress && !nativeTimeline) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
        progress.style.setProperty("--scroll-ratio", ratio.toFixed(4));
      }
    };
    if (initHeaderScroll.handler) window.removeEventListener("scroll", initHeaderScroll.handler);
    initHeaderScroll.handler = onScroll;
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function bindLanguageControls() {
    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-set-lang");
        if (next && next !== currentLang) {
          currentLang = next;
          const url = new URL(window.location.href);
          if (currentLang === "zh") url.searchParams.set("lang", "zh");
          else url.searchParams.delete("lang");
          try { window.history.replaceState(history.state, "", url); } catch { /* Local file preview. */ }
          renderChrome();
          window.dispatchEvent(new CustomEvent("yolo:langchange", { detail: { lang: currentLang } }));
        }
      });
    });

  }

  document.addEventListener("click", (e) => {
    const inqTrigger = e.target.closest("[data-open-inquiry]");
    if (inqTrigger) {
      e.preventDefault();
      openInquiryModal(inqTrigger.getAttribute("data-open-inquiry") || "");
      return;
    }

    const copyBtn = e.target.closest("[data-copy-address]");
    if (copyBtn) {
      const addr = copyBtn.getAttribute("data-copy-address") || "";
      if (navigator.clipboard) {
        navigator.clipboard.writeText(addr)
          .then(() => showToast(currentLang === "zh" ? "已复制展厅完整地址" : "Showroom address copied"))
          .catch(() => window.prompt(t("ctaCopyAddress"), addr));
      } else window.prompt(t("ctaCopyAddress"), addr);
    }
  });


  function observeReveals(root = document) {
    const items = root.querySelectorAll(
      ".reveal:not(.is-visible), .reveal-curtain:not(.is-visible), .reveal-flip:not(.is-visible)"
    );
    if (!items.length) return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    items.forEach((el) => io.observe(el));
  }

  function observeCounters(root = document) {
    const counters = root.querySelectorAll("[data-count-to]:not([data-counted])");
    if (!counters.length) return;
    const allowMotion = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.setAttribute("data-counted", "true");
          io.unobserve(el);

          const target = Number(el.getAttribute("data-count-to")) || 0;
          const suffix = el.getAttribute("data-count-suffix") || "";
          if (!allowMotion) {
            el.textContent = target.toLocaleString("en-US") + suffix;
            return;
          }
          const duration = 1350;
          const start = performance.now();
          function tick(now) {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(target * eased).toLocaleString("en-US") + suffix;
            if (p < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.35 }
    );
    counters.forEach((el) => io.observe(el));
  }

  function renderVehicleCardHTML(v, extraActionsHTML = "") {
    const href = "vehicle-detail.html?id=" + encodeURIComponent(v.id);
    const condition = t(v.condition === "new" ? "condNew" : "condUsed");
    const category = currentLang === "zh"
      ? ({Sedan: "轿车", Pickup: "皮卡", Commercial: "商用车"}[v.category] || v.category)
      : v.category;
    return `
      <article class="vehicle-open-item reveal">
        <a href="${href}" class="media-frame vehicle-open-thumb" aria-label="${pick(v.name)}">
          <div class="vehicle-badges"><span>${condition}</span><span>${v.year} &nbsp;/&nbsp; ${category}</span></div>
          <img src="${v.image}" alt="${pick(v.name)}" loading="lazy" />
        </a>
        <div class="vehicle-open-body">
          <h3 class="vehicle-title"><a href="${href}">${pick(v.shortName || v.name)}</a></h3>
          <div class="vehicle-specs-inline">${pick(v.specs.powertrain)} &nbsp;·&nbsp; ${v.specs.mileage}</div>
          <div class="price-main">${formatPrice(v).text}</div>
          <div class="vehicle-actions">
            <button type="button" class="btn btn-aurora btn-sm" data-open-inquiry="${v.id}">${t("ctaInquireCar")}</button>
            <a href="${href}" class="inline-link">${t("ctaViewDetails")} ${ICONS.arrowUpRight}</a>
          </div>
          ${extraActionsHTML}
        </div>
      </article>`;
  }

  /* Showroom locations and maps */
  function renderShowroomWidget(containerId) {
    const mount = document.getElementById(containerId);
    if (!mount) return;
    let activeId = mount.getAttribute("data-active-loc") || DATA.locations[0].id;

    function paint() {
      const loc = DATA.locations.find((l) => l.id === activeId) || DATA.locations[0];


      mount.innerHTML = `
        <div class="showroom-layout">
          <div>
            <div class="location-switcher" role="tablist" aria-label="${currentLang === "zh" ? "网点选择" : "Showroom Locations"}">
              ${DATA.locations
                .map(
                  (item) => `
                <button type="button" role="tab" aria-selected="${item.id === loc.id}" class="loc-tab ${item.id === loc.id ? "is-active" : ""}" data-switch-loc="${item.id}">
                  <div style="font-size:0.7rem;opacity:0.75;">${pick(item.country)}</div>
                  <div style="font-weight:700;font-size:0.9rem;">${pick(item.city)}</div>
                </button>
              `
                )
                .join("")}
            </div>

            <div>

              <h3 style="font-size:1.5rem;margin:0.75rem 0 0.3rem;">${pick(loc.name)}</h3>

              <ul class="loc-detail-list">
                <li>
                  ${ICONS.pin}
                  <div>
                    <strong>${currentLang === "zh" ? "详细地址" : "Address"}</strong>
                    <span>${pick(loc.address)}</span>
                  </div>
                </li>
                <li>
                  ${ICONS.clock}
                  <div>
                    <strong>${currentLang === "zh" ? "营业时间" : "Hours"}</strong>
                    <span>${pick(loc.hours)}</span>
                  </div>
                </li>
                <li>
                  ${ICONS.phone}
                  <div>
                    <strong>${currentLang === "zh" ? "直拨专线与 WhatsApp" : "Phone & WhatsApp"}</strong>
                    <a href="tel:${loc.phone.replace(/\s+/g, "")}" class="font-mono" style="color:var(--cyan-200);">${loc.phone}</a>
                    <span style="margin-inline:0.4rem;opacity:0.4;">|</span>
                    <a href="https://wa.me/${loc.whatsapp}" target="_blank" rel="noopener" class="font-mono" style="color:#86efac;">WhatsApp ${loc.whatsappDisplay}</a>
                  </div>
                </li>
                <li>
                  ${ICONS.mail}
                  <div>
                    <strong>${currentLang === "zh" ? "电子邮箱" : "Email"}</strong>
                    <a href="mailto:${loc.email}" class="font-mono">${loc.email}</a>
                  </div>
                </li>
              </ul>

              <div style="display:flex;flex-wrap:wrap;gap:0.7rem;">
                <a href="${loc.directionsUrl}" target="_blank" rel="noopener" class="btn btn-aurora btn-sm">
                  ${ICONS.compass} ${t("ctaGetDirections")}
                </a>
                <button type="button" class="btn btn-glass btn-sm" data-copy-address="${pick(loc.address).replace(/"/g, "&quot;")}">
                  ${ICONS.copy} ${t("ctaCopyAddress")}
                </button>
                <a href="https://wa.me/${loc.whatsapp}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">
                  ${ICONS.whatsapp} WhatsApp
                </a>
              </div>
            </div>
          </div>

          <div class="map-stage reveal-curtain">
            <a class="location-map" href="${loc.directionsUrl}" target="_blank" rel="noopener" aria-label="${t("ctaGetDirections")}">
              <img src="assets/maps/${loc.id}.webp" alt="${pick(loc.address)}" loading="lazy" />
              <span class="map-pin">${ICONS.pin}</span>
            </a>
            <div class="map-credit">
              <span>${loc.coords.lat.toFixed(4)}° N &nbsp; ${Math.abs(loc.coords.lng).toFixed(4)}° ${loc.coords.lng < 0 ? "W" : "E"}</span>
              <span><a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> · © <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a></span>
            </div>
          </div>
        </div>
      `;

      mount.querySelectorAll("[data-switch-loc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeId = btn.getAttribute("data-switch-loc");
          mount.setAttribute("data-active-loc", activeId);
          paint();
        });
      });

      observeReveals(mount);
    }

    paint();
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast-notice";
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(-8px)";
      setTimeout(() => toast.remove(), 260);
    }, 2500);
  }

  window.YOLO_APP = {
    ICONS,
    get lang() {
      return currentLang;
    },
    t,
    pick,
    formatPrice,
    openInquiryModal,
    validateAndSubmitForm,
    generateIdempotencyKey,
    renderVehicleCardHTML,
    renderShowroomWidget,
    observeReveals,
    observeCounters,
    closeTopLayer,
    bindDialogLightDismissFallback,
    showToast
  };

  document.addEventListener("DOMContentLoaded", () => {
    renderChrome();
    observeReveals();
    observeCounters();
  });
})();
