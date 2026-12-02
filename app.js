(function () {
  "use strict";

  const DATA = window.KAP_DATA;
  if (!DATA) return;

  const LANG_STORAGE_KEY = "kiara_guide_lang";

  function loadInitialLang() {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "id" || saved === "en") return saved;
    } catch (_err) {
      // Ignore storage failures
    }
    return "id";
  }

  const state = {
    lang: loadInitialLang(),
    originId: "gps",
    destinationId: "gerbang-barat",
    customPin: null,
    mapType: "m",
    mapFilter: "all",
    foodCategory: "all",
    modalSearch: ""
  };

  const els = {
    langButtons: document.querySelectorAll(".lang-btn"),
    mainOriginSelect: document.getElementById("main-origin-select"),
    gmapsPreview: document.getElementById("gmaps-preview"),
    quickPins: document.getElementById("quick-pins"),
    mapFilterChips: document.getElementById("map-filter-chips"),
    selectedDestThumbWrap: document.getElementById("selected-dest-thumb-wrap"),
    selectedDestImg: document.getElementById("selected-dest-img"),
    selectedThumbFallbackName: document.getElementById("selected-thumb-fallback-name"),
    selectedThumbMapsLink: document.getElementById("selected-thumb-maps-link"),
    selectedDestCategory: document.getElementById("selected-dest-category"),
    selectedDestName: document.getElementById("selected-dest-name"),
    selectedDestBadge: document.getElementById("selected-dest-badge"),
    selectedDestNote: document.getElementById("selected-dest-note"),
    gmapsDirectionsLink: document.getElementById("gmaps-directions-link"),
    parkLiveStatus: document.getElementById("park-live-status"),
    nextFountainInfo: document.getElementById("next-fountain-info"),
    fountainWeekdayGrid: document.getElementById("fountain-weekday-grid"),
    fountainWeekendGrid: document.getElementById("fountain-weekend-grid"),
    placeToGoGrid: document.getElementById("place-to-go-grid"),
    culinaryCategoryFilters: document.getElementById("culinary-category-filters"),
    culinaryList: document.getElementById("culinary-list"),
    culinaryCount: document.getElementById("culinary-count"),
    // Modals
    scanModal: document.getElementById("scan-modal"),
    openScanModalBtn: document.getElementById("open-scan-modal-btn"),
    closeScanModalBtn: document.getElementById("close-scan-modal-btn"),
    modalOriginSelect: document.getElementById("modal-origin-select"),
    modalDestSearch: document.getElementById("modal-dest-search"),
    modalDestList: document.getElementById("modal-dest-list"),
    qrModal: document.getElementById("qr-modal"),
    openQrModalBtn: document.getElementById("open-qr-modal-btn"),
    closeQrModalBtn: document.getElementById("close-qr-modal-btn"),
    qrOriginSelect: document.getElementById("qr-origin-select"),
    qrCanvasBox: document.getElementById("qr-canvas-box"),
    qrUrlPreview: document.getElementById("qr-url-preview"),
    copyQrUrlBtn: document.getElementById("copy-qr-url-btn")
  };

  function t(key) {
    const dict = DATA.translations[state.lang] || DATA.translations.id;
    return dict[key] || DATA.translations.id[key] || key;
  }

  function pickLang(value) {
    if (value && typeof value === "object") {
      return value[state.lang] || value.id || "";
    }
    return value || "";
  }

  function escapeAttr(str) {
    return String(str || "").replace(/"/g, "&quot;");
  }

  function getOriginById(id) {
    return DATA.origins.find((o) => o.id === id) || DATA.origins[0];
  }

  function getDestinationById(id) {
    return DATA.destinations.find((d) => d.id === id) || DATA.destinations[0];
  }

  function getGroupLabel(mapGroup) {
    if (mapGroup === "gates") return t("groupGates");
    if (mapGroup === "food") return t("groupFood");
    if (mapGroup === "facilities") return t("groupFacilities");
    return t("groupAttractions");
  }

  function getAccessPresentation(accessType) {
    if (accessType === "free") return { label: t("badgeFree"), cls: "badge-free" };
    if (accessType === "ticket") return { label: t("badgeTicket"), cls: "badge-paid" };
    if (accessType === "closed") return { label: t("badgeClosed"), cls: "badge-closed" };
    return { label: t("badgePaid"), cls: "badge-warn" };
  }

  function buildDirectionsUrl(originId, lat, lng) {
    const origin = getOriginById(originId);
    const params = new URLSearchParams({
      api: "1",
      destination: `${lat},${lng}`,
      travelmode: "walking"
    });
    if (origin.lat !== null && origin.lng !== null) {
      params.set("origin", `${origin.lat},${origin.lng}`);
    }
    return `https://www.google.com/maps/dir/?${params.toString()}`;
  }

  function buildEmbedUrl(lat, lng, mapType) {
    return `https://maps.google.com/maps?q=${lat},${lng}&t=${encodeURIComponent(mapType)}&z=19&hl=id&output=embed`;
  }

  function buildMapsPhotoSearchUrl(queryTerm) {
    const cleanTerm = String(queryTerm || "").trim();
    const fullQuery = cleanTerm ? `Kiara Artha Park ${cleanTerm} Bandung` : "Kiara Artha Park Bandung";
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullQuery)}`;
  }

  function getWibNow() {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
    const parts = formatter.formatToParts(now);
    const map = {};
    parts.forEach((p) => {
      map[p.type] = p.value;
    });
    const hour = parseInt(map.hour || "12", 10);
    const minute = parseInt(map.minute || "0", 10);
    const isWeekend = map.weekday === "Sat" || map.weekday === "Sun";
    return {
      hour,
      minute,
      totalMinutes: hour * 60 + minute,
      isWeekend
    };
  }

  function populateOriginSelects() {
    const html = DATA.origins
      .map((o) => `<option value="${o.id}">${pickLang(o.name)}</option>`)
      .join("");
    els.mainOriginSelect.innerHTML = html;
    els.modalOriginSelect.innerHTML = html;
    els.qrOriginSelect.innerHTML = html;
    els.mainOriginSelect.value = state.originId;
    els.modalOriginSelect.value = state.originId;
    els.qrOriginSelect.value = state.originId === "gps" ? "gate-banten" : state.originId;
  }

  function syncOrigin(originId) {
    state.originId = originId;
    els.mainOriginSelect.value = originId;
    els.modalOriginSelect.value = originId;
    renderQuickCardOnly();
    renderPlaceToGo();
    renderCulinaryDirectory();
    renderModalDestList();
  }

  function getFilteredDestinations() {
    if (state.mapFilter === "all") return DATA.destinations;
    return DATA.destinations.filter((d) => d.mapGroup === state.mapFilter);
  }

  function renderQuickPins() {
    const list = getFilteredDestinations();
    els.quickPins.innerHTML = list
      .map((dest) => {
        const isActive = !state.customPin && dest.id === state.destinationId;
        return `<button type="button" class="pin-btn${isActive ? " is-active" : ""}" data-pin-id="${dest.id}">${pickLang(dest.shortLabel)}</button>`;
      })
      .join("");
  }

  function getActiveDestination() {
    const baseDest = getDestinationById(state.destinationId);
    return state.customPin ? { ...baseDest, ...state.customPin } : baseDest;
  }

  function renderQuickCardOnly() {
    const active = getActiveDestination();
    const access = getAccessPresentation(active.accessType);
    const destTitle = pickLang(active.name);
    const imgSrc = active.image || "./assets/real/gerbang-kiara.jpg";
    const photosUrl = buildMapsPhotoSearchUrl(active.mapsQuery || destTitle);

    if (els.selectedDestThumbWrap && els.selectedDestImg) {
      els.selectedDestThumbWrap.classList.remove("is-fallback");
      if (els.selectedDestImg.getAttribute("src") !== imgSrc) {
        els.selectedDestImg.setAttribute("src", imgSrc);
      }
      els.selectedDestImg.setAttribute("alt", destTitle);
    }

    if (els.selectedThumbFallbackName) {
      els.selectedThumbFallbackName.textContent = pickLang(active.shortLabel) || destTitle;
    }
    if (els.selectedThumbMapsLink) {
      els.selectedThumbMapsLink.setAttribute("href", photosUrl);
      els.selectedThumbMapsLink.textContent = `${t("mapsPhotosLabel")} ↗`;
    }

    els.selectedDestCategory.textContent = getGroupLabel(active.mapGroup);
    els.selectedDestName.textContent = destTitle;
    els.selectedDestBadge.textContent = access.label;
    els.selectedDestBadge.className = `pill ${access.cls}`;
    els.selectedDestNote.textContent = pickLang(active.microNote);
    els.gmapsDirectionsLink.setAttribute("href", buildDirectionsUrl(state.originId, active.lat, active.lng));
  }

  function renderMapIframe() {
    const active = getActiveDestination();
    const embedUrl = buildEmbedUrl(active.lat, active.lng, state.mapType);
    if (els.gmapsPreview.getAttribute("src") !== embedUrl) {
      els.gmapsPreview.setAttribute("src", embedUrl);
    }
  }

  function selectDestination(destId, shouldScrollToMap, customPin) {
    state.destinationId = destId;
    state.customPin = customPin || null;
    renderQuickCardOnly();
    renderMapIframe();
    renderQuickPins();
    renderModalDestList();
    if (shouldScrollToMap) {
      document.getElementById("peta").scrollIntoView({ behavior: "smooth" });
    }
  }

  function renderFountainModule() {
    const wib = getWibNow();
    const isOpen = wib.totalMinutes >= 9 * 60 && wib.totalMinutes < 21 * 60;
    const hh = String(wib.hour).padStart(2, "0");
    const mm = String(wib.minute).padStart(2, "0");
    const statusWord = isOpen ? t("statusOpen") : t("statusClosed");

    els.parkLiveStatus.textContent = `${statusWord} · ${hh}.${mm} WIB`;
    els.parkLiveStatus.classList.toggle("is-closed", !isOpen);

    const todayList = wib.isWeekend ? DATA.fountainSchedule.weekend : DATA.fountainSchedule.weekday;
    let nextToday = null;
    for (let i = 0; i < todayList.length; i++) {
      const [h, m] = todayList[i].time.split(":").map(Number);
      if (h * 60 + m > wib.totalMinutes) {
        nextToday = todayList[i];
        break;
      }
    }

    els.nextFountainInfo.textContent = nextToday
      ? `${t("fountainNextPrefix")} ${nextToday.label} WIB`
      : t("fountainDoneToday");

    const renderSlots = (list, isTodayGroup) =>
      list
        .map((item) => {
          const isNext = isTodayGroup && nextToday && nextToday.time === item.time;
          const classes = ["time-chip"];
          if (item.isNight) classes.push("is-evening");
          if (isNext) classes.push("is-next");
          const tagText = isNext
            ? t("fountainTagNext")
            : item.isNight
            ? t("fountainTagNight")
            : t("fountainTagDay");

          return `
            <div class="${classes.join(" ")}">
              <span class="time-num">${item.label}</span>
              <span class="time-tag">${tagText}</span>
            </div>
          `;
        })
        .join("");

    els.fountainWeekdayGrid.innerHTML = renderSlots(DATA.fountainSchedule.weekday, !wib.isWeekend);
    els.fountainWeekendGrid.innerHTML = renderSlots(DATA.fountainSchedule.weekend, wib.isWeekend);
  }

  function renderPlaceToGo() {
    if (!els.placeToGoGrid || !Array.isArray(DATA.placeToGo)) return;

    els.placeToGoGrid.innerHTML = DATA.placeToGo
      .map((item) => {
        const dest = getDestinationById(item.destinationId);
        const access = getAccessPresentation(item.accessType);
        const title = pickLang(item.title);
        const micro = pickLang(item.microNote);
        const routeUrl = buildDirectionsUrl(state.originId, dest.lat, dest.lng);
        const photosUrl = buildMapsPhotoSearchUrl(item.mapsQuery || title);

        return `
          <article class="spot-card">
            <div class="spot-media">
              <button
                type="button"
                class="media-focus-btn"
                data-place-focus="${item.destinationId}"
                aria-label="${escapeAttr(title)}"
              >
                <img
                  src="${item.image}"
                  alt="${escapeAttr(title)}"
                  loading="lazy"
                  decoding="async"
                  onerror="this.closest('.spot-media').classList.add('is-fallback')"
                />
              </button>
              <a
                href="${photosUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="maps-photo-badge"
              >${t("mapsPhotosLabel")} &#8599;</a>
              <div class="media-arch-fallback">
                <span class="fallback-spot-name">${title}</span>
                <a
                  href="${photosUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="fallback-maps-btn"
                >${t("fallbackBtn")} &#8599;</a>
              </div>
            </div>

            <div class="spot-card-body">
              <button type="button" class="card-title-btn" data-place-focus="${item.destinationId}">
                <span class="spot-card-meta">
                  <span class="pill ${access.cls}">${access.label}</span>
                </span>
                <h3 class="spot-card-title">${title}</h3>
                <p class="spot-card-note">${micro}</p>
              </button>
              <a
                href="${routeUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="spot-card-cta"
                data-place-route="${item.destinationId}"
                aria-label="${escapeAttr(t("routeAria") + " - " + title)}"
              >
                <span>${t("placeRouteBtn")}</span>
                <span aria-hidden="true">&#8599;</span>
              </a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderCulinaryDirectory() {
    const items =
      state.foodCategory === "all"
        ? DATA.culinaryDirectory
        : DATA.culinaryDirectory.filter((item) => item.foodCategory === state.foodCategory);

    els.culinaryCount.textContent = `${items.length} ${t("spotsUnit")}`;

    els.culinaryList.innerHTML = items
      .map((item, idx) => {
        const routeUrl = buildDirectionsUrl(state.originId, item.lat, item.lng);
        const photosUrl = buildMapsPhotoSearchUrl(item.mapsQuery || item.name);
        const menuText = pickLang(item.menuTags);
        const priceText = pickLang(item.shortPrice);
        const imgSrc = item.image || "./assets/real/foodcourt-kiara.jpg";

        return `
          <article class="spot-card">
            <div class="spot-media">
              <button
                type="button"
                class="media-focus-btn"
                data-focus-dest="${item.destinationId}"
                data-focus-lat="${item.lat}"
                data-focus-lng="${item.lng}"
                data-focus-name="${escapeAttr(item.name)}"
                data-focus-idx="${idx}"
                aria-label="${escapeAttr(item.name)}"
              >
                <img
                  src="${imgSrc}"
                  alt="${escapeAttr(item.name)}"
                  loading="lazy"
                  decoding="async"
                  onerror="this.closest('.spot-media').classList.add('is-fallback')"
                />
              </button>
              <a
                href="${photosUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="maps-photo-badge"
              >${t("mapsPhotosLabel")} &#8599;</a>
              <div class="media-arch-fallback">
                <span class="fallback-spot-name">${item.name}</span>
                <a
                  href="${photosUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="fallback-maps-btn"
                >${t("fallbackBtn")} &#8599;</a>
              </div>
            </div>

            <div class="spot-card-body">
              <button
                type="button"
                class="card-title-btn"
                data-focus-dest="${item.destinationId}"
                data-focus-lat="${item.lat}"
                data-focus-lng="${item.lng}"
                data-focus-name="${escapeAttr(item.name)}"
                data-focus-idx="${idx}"
              >
                <span class="price-mono">${priceText}</span>
                <h3 class="spot-card-title">${item.name}</h3>
                <p class="spot-card-note">${menuText}</p>
              </button>
              <a
                href="${routeUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="spot-card-cta"
                data-food-route-dest="${item.destinationId}"
                data-food-route-lat="${item.lat}"
                data-food-route-lng="${item.lng}"
                data-food-route-name="${escapeAttr(item.name)}"
                aria-label="${escapeAttr(t("routeAria") + " - " + item.name)}"
              >
                <span>${t("foodRouteBtn")}</span>
                <span aria-hidden="true">&#8599;</span>
              </a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderModalDestList() {
    const query = state.modalSearch.trim().toLowerCase();
    const filtered = DATA.destinations.filter((dest) => {
      if (!query) return true;
      const allText = [
        dest.name.id,
        dest.name.en,
        dest.zoneLabel.id,
        dest.zoneLabel.en,
        dest.microNote.id,
        dest.microNote.en
      ]
        .join(" ")
        .toLowerCase();
      return allText.includes(query);
    });

    if (filtered.length === 0) {
      els.modalDestList.innerHTML = `<p class="selected-spot-note">${t("modalEmpty")}</p>`;
      return;
    }

    els.modalDestList.innerHTML = filtered
      .map((dest) => {
        const isSelected = dest.id === state.destinationId;
        const access = getAccessPresentation(dest.accessType);
        const routeUrl = buildDirectionsUrl(state.originId, dest.lat, dest.lng);
        return `
          <div class="modal-dest-row${isSelected ? " is-selected" : ""}">
            <button type="button" class="modal-dest-pick" data-pick-dest="${dest.id}">
              <span class="modal-dest-name">${pickLang(dest.name)}</span>
              <span class="modal-dest-sub">
                <span class="pill ${access.cls}">${access.label}</span>
                <span>${pickLang(dest.zoneLabel)}</span>
              </span>
            </button>
            <a href="${routeUrl}" target="_blank" rel="noopener noreferrer" class="modal-route-link">
              <span>${t("placeRouteBtn")}</span>
              <span aria-hidden="true">&#8599;</span>
            </a>
          </div>
        `;
      })
      .join("");
  }

  function applyStaticTranslations() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      el.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      el.setAttribute("placeholder", t(key));
    });
  }

  function applyLanguage(lang) {
    state.lang = lang === "en" ? "en" : "id";
    try {
      localStorage.setItem(LANG_STORAGE_KEY, state.lang);
    } catch (_err) {
      // Ignore storage failures
    }

    document.documentElement.lang = state.lang;
    els.langButtons.forEach((btn) => {
      const active = btn.getAttribute("data-lang") === state.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    applyStaticTranslations();
    populateOriginSelects();
    renderQuickCardOnly();
    renderQuickPins();
    renderFountainModule();
    renderPlaceToGo();
    renderCulinaryDirectory();
    renderModalDestList();
  }

  function openScanModal() {
    renderModalDestList();
    els.scanModal.hidden = false;
  }

  function closeScanModal() {
    els.scanModal.hidden = true;
  }

  function buildShareUrl(originId) {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    url.searchParams.set("scan", "1");
    if (originId && originId !== "gps") {
      url.searchParams.set("from", originId);
    }
    return url.toString();
  }

  function renderQrCode() {
    const shareUrl = buildShareUrl(els.qrOriginSelect.value);
    els.qrUrlPreview.textContent = shareUrl;
    els.qrCanvasBox.innerHTML = "";

    if (typeof window.qrcode === "function") {
      try {
        const qr = window.qrcode(0, "M");
        qr.addData(shareUrl);
        qr.make();
        els.qrCanvasBox.innerHTML = qr.createSvgTag({ scalable: true, margin: 1 });
        return;
      } catch (_err) {
        // Fallback below
      }
    }
    els.qrCanvasBox.innerHTML = `<p class="selected-spot-note">${t("qrFallback")}</p>`;
  }

  function openQrModal() {
    renderQrCode();
    els.qrModal.hidden = false;
  }

  function closeQrModal() {
    els.qrModal.hidden = true;
  }

  function focusCulinaryItem(target, shouldScroll) {
    const destId = target.getAttribute("data-focus-dest") || target.getAttribute("data-food-route-dest");
    const lat = parseFloat(target.getAttribute("data-focus-lat") || target.getAttribute("data-food-route-lat"));
    const lng = parseFloat(target.getAttribute("data-focus-lng") || target.getAttribute("data-food-route-lng"));
    const name = target.getAttribute("data-focus-name") || target.getAttribute("data-food-route-name");
    const item = DATA.culinaryDirectory.find((c) => c.name === name);
    const microNote = item ? item.menuTags : "";
    const image = item ? item.image : undefined;
    const mapsQuery = item ? item.mapsQuery : name;
    selectDestination(destId, shouldScroll, { lat, lng, name, microNote, image, mapsQuery });
  }

  function bindEvents() {
    els.langButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.getAttribute("data-lang");
        if (nextLang !== state.lang) {
          applyLanguage(nextLang);
        }
      });
    });

    els.mainOriginSelect.addEventListener("change", (e) => syncOrigin(e.target.value));
    els.modalOriginSelect.addEventListener("change", (e) => syncOrigin(e.target.value));

    document.querySelectorAll("[data-map-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mapType = btn.getAttribute("data-map-type");
        document.querySelectorAll("[data-map-type]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        renderMapIframe();
      });
    });

    els.mapFilterChips.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-map-filter]");
      if (!btn) return;
      state.mapFilter = btn.getAttribute("data-map-filter");
      els.mapFilterChips.querySelectorAll("[data-map-filter]").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      renderQuickPins();
    });

    els.quickPins.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pin-id]");
      if (!btn) return;
      selectDestination(btn.getAttribute("data-pin-id"), false);
    });

    if (els.placeToGoGrid) {
      els.placeToGoGrid.addEventListener("click", (e) => {
        const routeLink = e.target.closest("[data-place-route]");
        if (routeLink) {
          selectDestination(routeLink.getAttribute("data-place-route"), false);
          return;
        }
        const focusBtn = e.target.closest("[data-place-focus]");
        if (focusBtn) {
          selectDestination(focusBtn.getAttribute("data-place-focus"), true);
        }
      });
    }

    els.culinaryCategoryFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-food-cat]");
      if (!btn) return;
      state.foodCategory = btn.getAttribute("data-food-cat");
      els.culinaryCategoryFilters.querySelectorAll("[data-food-cat]").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      renderCulinaryDirectory();
    });

    els.culinaryList.addEventListener("click", (e) => {
      const routeLink = e.target.closest("[data-food-route-dest]");
      if (routeLink) {
        focusCulinaryItem(routeLink, false);
        return;
      }
      const focusBtn = e.target.closest("[data-focus-dest]");
      if (focusBtn) {
        focusCulinaryItem(focusBtn, true);
      }
    });

    // Modals
    els.openScanModalBtn.addEventListener("click", openScanModal);
    els.closeScanModalBtn.addEventListener("click", closeScanModal);
    els.scanModal.addEventListener("click", (e) => {
      if (e.target === els.scanModal) closeScanModal();
    });

    els.modalDestSearch.addEventListener("input", (e) => {
      state.modalSearch = e.target.value;
      renderModalDestList();
    });

    els.modalDestList.addEventListener("click", (e) => {
      const pickBtn = e.target.closest("[data-pick-dest]");
      if (!pickBtn) return;
      selectDestination(pickBtn.getAttribute("data-pick-dest"), false);
      closeScanModal();
    });

    els.openQrModalBtn.addEventListener("click", openQrModal);
    els.closeQrModalBtn.addEventListener("click", closeQrModal);
    els.qrModal.addEventListener("click", (e) => {
      if (e.target === els.qrModal) closeQrModal();
    });
    els.qrOriginSelect.addEventListener("change", renderQrCode);
    els.copyQrUrlBtn.addEventListener("click", async () => {
      const shareUrl = buildShareUrl(els.qrOriginSelect.value);
      try {
        await navigator.clipboard.writeText(shareUrl);
        els.copyQrUrlBtn.textContent = t("qrCopiedBtn");
        setTimeout(() => {
          els.copyQrUrlBtn.textContent = t("qrCopyBtn");
        }, 1600);
      } catch (_err) {
        els.copyQrUrlBtn.textContent = t("qrCopyBtn");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeScanModal();
        closeQrModal();
      }
    });
  }

  function initFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const fromParam = params.get("from");
    const destParam = params.get("dest");
    const scanParam = params.get("scan");

    if (fromParam && DATA.origins.some((o) => o.id === fromParam)) {
      state.originId = fromParam;
    }
    if (destParam && DATA.destinations.some((d) => d.id === destParam)) {
      state.destinationId = destParam;
    }

    return Boolean(scanParam === "1" || fromParam);
  }

  function init() {
    const openedFromQr = initFromUrl();
    applyLanguage(state.lang);
    renderMapIframe();
    bindEvents();

    if (openedFromQr) {
      openScanModal();
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
