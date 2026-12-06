(function () {
  "use strict";

  const DATA = window.KAP_DATA;
  if (!DATA) return;

  const LANG_STORAGE_KEY = "kiara_guide_lang";
  const SHARE_TARGET_URL = "https://arnathz.github.io/kiara-artha-info";
  const VALID_ROUTES = ["welcome", "home", "kuliner", "fasilitas"];

  const EXTRA_I18N = {
    id: {
      welcomeHeadline: "Kiara Artha Park ada apa? Cek di Kiara Guide.",
      welcomeSub: "Panduan pengunjung Kiara Artha Park Bandung",
      homeHeroTitle: "Kiara Artha Park ada apa?",
      hookMap: "Peta & rute",
      hookFountain: "Jadwal fountain",
      hookFood: "17 kuliner",
      hookFacilities: "Toilet & mushola",
      welcomeCta: "Klik disini untuk melihat",
      searchTriggerPlaceholder: "Cari lokasi...",
      legendGates: "Gerbang/Parkir",
      legendFacilities: "Fasilitas/Wahana",
      backReset: "Kembali",
      backHome: "Kembali ke Beranda",
      portalKulinerTitle: "Spot Kuliner",
      portalKulinerSub: "Foodcourt, Cafe",
      portalKulinerCta: "Buka Halaman Kuliner →",
      portalFasilitasKicker: "Gerbang, Toilet, Mushola & Wahana",
      portalFasilitasTitle: "Fasilitas & Zona",
      portalFasilitasSub: "Pintu, mushola, wahana",
      portalFasilitasCta: "Lihat Semua Fasilitas →",
      kulinerPageTitle: "Spot Kuliner & Food Court",
      fasilitasPageTitle: "Fasilitas & Zona Taman",
      zoneMainTitle: "Taman Utama",
      zoneFrontTitle: "Taman Depan",
      zoneInnerToiletTitle: "Toilet & Mushola Dalam",
      zoneOuterToiletTitle: "Toilet Umum Luar",
      ruleFrontFree: "Taman depan gratis",
      ruleMainTicket: "Taman utama tiket",
      ruleBikeWarn: "Waspada jalur sepeda",
      shareBtnText: "Salin link ini untuk membagikan",
      shareCopiedText: "Link tersalin ✓"
    },
    en: {
      welcomeHeadline: "What’s at Kiara Artha Park? Check Kiara Guide.",
      welcomeSub: "Visitor guide to Kiara Artha Park Bandung",
      homeHeroTitle: "What’s at Kiara Artha Park?",
      hookMap: "Map & route",
      hookFountain: "Fountain schedule",
      hookFood: "17 food spots",
      hookFacilities: "Restroom & prayer",
      welcomeCta: "Click Here to View",
      searchTriggerPlaceholder: "Search spot...",
      legendGates: "Gates/Parking",
      legendFacilities: "Facilities/Rides",
      backReset: "Back",
      backHome: "Back to Home",
      portalKulinerTitle: "Food Spots",
      portalKulinerSub: "Foodcourt, Cafe",
      portalKulinerCta: "Open Dining Page →",
      portalFasilitasKicker: "Gates, Restrooms, Prayer & Rides",
      portalFasilitasTitle: "Facilities & Zones",
      portalFasilitasSub: "Gates, prayer, rides",
      portalFasilitasCta: "View All Facilities →",
      kulinerPageTitle: "Food Court & Dining Spots",
      fasilitasPageTitle: "Park Facilities & Zones",
      zoneMainTitle: "Main Park",
      zoneFrontTitle: "Front Park",
      zoneInnerToiletTitle: "Inner Restroom & Prayer",
      zoneOuterToiletTitle: "Outer Public Restroom",
      ruleFrontFree: "Front park free",
      ruleMainTicket: "Main park ticket",
      ruleBikeWarn: "Watch for bikes",
      shareBtnText: "Copy link to share",
      shareCopiedText: "Link copied ✓"
    }
  };

  function loadInitialLang() {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "id" || saved === "en") return saved;
    } catch (_err) {
      // Ignore storage errors
    }
    return "id";
  }

  const state = {
    lang: loadInitialLang(),
    route: "welcome",
    viewMode: "default", // "default" | "list" | "detail"
    originId: "gps",
    destinationId: "gerbang-barat",
    customPin: null,
    mapType: "m",
    mapFilter: "all",
    foodCategory: "all",
    kulinerPageCat: "all",
    fasilitasPageCat: "all",
    modalSearch: "",
    pendingScrollId: null
  };

  const els = {
    pageViews: document.querySelectorAll(".page-view"),
    langButtons: document.querySelectorAll(".lang-btn"),
    // Page 2 (#home)
    homeOriginSelect: document.getElementById("home-origin-select"),
    mapViewport: document.getElementById("map-viewport"),
    gmapsPreview: document.getElementById("gmaps-preview"),
    mapFilterChips: document.getElementById("map-filter-chips"),
    quickPins: document.getElementById("quick-pins"),
    state1Dock: document.getElementById("state1-dock"),
    state1InspectBtn: document.getElementById("state1-inspect-btn"),
    state1ThumbImg: document.getElementById("state1-thumb-img"),
    state1SpotName: document.getElementById("state1-spot-name"),
    state1SpotSub: document.getElementById("state1-spot-sub"),
    state1RouteCta: document.getElementById("state1-route-cta"),
    state2Drawer: document.getElementById("state2-drawer"),
    drawerTitle: document.getElementById("drawer-title"),
    drawerCountBadge: document.getElementById("drawer-count-badge"),
    kulinerSubfilters: document.getElementById("kuliner-subfilters"),
    categoryListRows: document.getElementById("category-list-rows"),
    state3Detail: document.getElementById("state3-detail"),
    detailBackBtn: document.getElementById("detail-back-btn"),
    detailMediaBox: document.getElementById("detail-media-box"),
    selectedDestImg: document.getElementById("selected-dest-img"),
    detailMapsPhotosBadge: document.getElementById("detail-maps-photos-badge"),
    detailFallbackName: document.getElementById("detail-fallback-name"),
    detailFallbackMapsLink: document.getElementById("detail-fallback-maps-link"),
    selectedDestBadge: document.getElementById("selected-dest-badge"),
    selectedDestCategory: document.getElementById("selected-dest-category"),
    selectedDestPrice: document.getElementById("selected-dest-price"),
    selectedDestName: document.getElementById("selected-dest-name"),
    selectedDestNote: document.getElementById("selected-dest-note"),
    gmapsDirectionsLink: document.getElementById("gmaps-directions-link"),
    detailOriginText: document.getElementById("detail-origin-text"),
    // Dancing Fountain
    parkLiveStatus: document.getElementById("park-live-status"),
    fountainNextBig: document.getElementById("fountain-next-big"),
    fountainWeekdayLine: document.getElementById("fountain-weekday-line"),
    fountainWeekendLine: document.getElementById("fountain-weekend-line"),
    copyShareLinkBtn: document.getElementById("copy-share-link-btn"),
    // Page 3 (#kuliner)
    kulinerOriginSelect: document.getElementById("kuliner-origin-select"),
    kulinerPageFilters: document.getElementById("kuliner-page-filters"),
    kulinerPageCount: document.getElementById("kuliner-page-count"),
    kulinerPageGrid: document.getElementById("kuliner-page-grid"),
    // Page 4 (#fasilitas)
    fasilitasOriginSelect: document.getElementById("fasilitas-origin-select"),
    fasilitasPageFilters: document.getElementById("fasilitas-page-filters"),
    fasilitasPageCount: document.getElementById("fasilitas-page-count"),
    fasilitasPageGrid: document.getElementById("fasilitas-page-grid"),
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
    const extra = EXTRA_I18N[state.lang] || EXTRA_I18N.id;
    if (extra[key]) return extra[key];
    const dict = DATA.translations[state.lang] || DATA.translations.id;
    return dict[key] || EXTRA_I18N.id[key] || DATA.translations.id[key] || key;
  }

  function pickLang(value) {
    if (value && typeof value === "object") {
      return value[state.lang] || value.id || "";
    }
    return value || "";
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getOriginById(id) {
    return DATA.origins.find((o) => o.id === id) || DATA.origins[0];
  }

  function getDestinationById(id) {
    return DATA.destinations.find((d) => d.id === id) || DATA.destinations[0];
  }

  function getCategoryAccent(group) {
    if (group === "food") return "lime";
    if (group === "facilities" || group === "attractions") return "magenta";
    return "cyan";
  }

  function getGroupLabel(mapGroup) {
    if (mapGroup === "gates") return t("groupGates");
    if (mapGroup === "food") return t("groupFood");
    if (mapGroup === "facilities") return t("groupFacilities");
    return t("groupAttractions");
  }

  function getAccessPresentation(accessType, mapGroup) {
    if (accessType === "closed") return { label: t("badgeClosed"), tagCls: "tag-muted" };
    if (accessType === "ticket") return { label: t("badgeTicket"), tagCls: "tag-magenta" };
    if (accessType === "paid") return { label: t("badgePaid"), tagCls: "tag-magenta" };
    if (mapGroup === "food") return { label: t("badgeFree"), tagCls: "tag-lime" };
    return { label: t("badgeFree"), tagCls: "tag-cyan" };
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
    const clean = String(queryTerm || "").trim();
    const full = clean ? `Kiara Artha Park ${clean} Bandung` : "Kiara Artha Park Bandung";
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(full)}`;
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

  function getActiveDestination() {
    const baseDest = getDestinationById(state.destinationId);
    return state.customPin ? { ...baseDest, ...state.customPin } : baseDest;
  }

  function getFilteredDestinations() {
    if (state.mapFilter === "all") return DATA.destinations;
    return DATA.destinations.filter((d) => d.mapGroup === state.mapFilter);
  }

  function getFilteredHomeCulinary() {
    if (state.foodCategory === "all") return DATA.culinaryDirectory;
    return DATA.culinaryDirectory.filter((item) => item.foodCategory === state.foodCategory);
  }

  function populateOriginSelects() {
    const html = DATA.origins
      .map((o) => `<option value="${o.id}">${escapeHtml(pickLang(o.name))}</option>`)
      .join("");
    [
      els.homeOriginSelect,
      els.kulinerOriginSelect,
      els.fasilitasOriginSelect,
      els.modalOriginSelect,
      els.qrOriginSelect
    ].forEach((sel) => {
      if (!sel) return;
      sel.innerHTML = html;
      sel.value = sel === els.qrOriginSelect && state.originId === "gps" ? "gate-banten" : state.originId;
    });
  }

  function renderMapIframe() {
    const active = getActiveDestination();
    const embedUrl = buildEmbedUrl(active.lat, active.lng, state.mapType);
    if (els.gmapsPreview.getAttribute("src") !== embedUrl) {
      els.gmapsPreview.setAttribute("src", embedUrl);
    }
  }

  function renderQuickPins() {
    const list = getFilteredDestinations();
    els.quickPins.innerHTML = list
      .map((dest) => {
        const accent = getCategoryAccent(dest.mapGroup);
        const isActive = !state.customPin && dest.id === state.destinationId;
        const dotClass =
          accent === "lime" ? "dot-lime" : accent === "magenta" ? "dot-magenta" : "dot-cyan";
        return `
          <button
            type="button"
            class="pin-chip${isActive ? " is-active" : ""}"
            data-pin-id="${dest.id}"
            data-accent="${accent}"
          >
            <span class="neon-dot ${dotClass}" aria-hidden="true"></span>
            <span>${escapeHtml(pickLang(dest.shortLabel))}</span>
          </button>
        `;
      })
      .join("");
  }

  function syncHomeCategoryChips() {
    els.mapFilterChips.querySelectorAll("[data-map-filter]").forEach((btn) => {
      const active = btn.getAttribute("data-map-filter") === state.mapFilter;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    els.kulinerSubfilters.hidden = state.mapFilter !== "food";
    els.kulinerSubfilters.querySelectorAll("[data-food-cat]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-food-cat") === state.foodCategory);
    });
  }

  function renderState1Dock() {
    const active = getActiveDestination();
    const access = getAccessPresentation(active.accessType, active.mapGroup);
    const title = pickLang(active.name);
    const groupName = getGroupLabel(active.mapGroup);
    const imgSrc = active.image || "./assets/real/gerbang-kiara.jpg";

    const thumbWrap = els.state1ThumbImg.parentElement;
    thumbWrap.classList.remove("is-fallback");
    if (els.state1ThumbImg.getAttribute("src") !== imgSrc) {
      els.state1ThumbImg.setAttribute("src", imgSrc);
    }
    els.state1ThumbImg.setAttribute("alt", title);

    els.state1SpotName.textContent = title;
    els.state1SpotSub.textContent = `${access.label} · ${groupName}`;
    els.state1RouteCta.setAttribute("href", buildDirectionsUrl(state.originId, active.lat, active.lng));
  }

  function renderState2Drawer() {
    const isFood = state.mapFilter === "food";
    const accent = getCategoryAccent(state.mapFilter);

    els.drawerCountBadge.className = "drawer-count-pill";
    if (accent === "cyan") els.drawerCountBadge.classList.add("is-cyan");
    if (accent === "magenta") els.drawerCountBadge.classList.add("is-magenta");

    if (isFood) {
      const items = getFilteredHomeCulinary();
      els.drawerTitle.textContent = t("culinaryHeading");
      els.drawerCountBadge.textContent = `${items.length} ${t("spotsUnit")}`;

      els.categoryListRows.innerHTML = items
        .map((item) => {
          const idx = DATA.culinaryDirectory.indexOf(item);
          const sub = `${pickLang(item.menuTags)} · ${pickLang(item.shortPrice)}`;
          const imgSrc = item.image || "./assets/real/foodcourt-kiara.jpg";
          return `
            <button type="button" class="drawer-row-btn" data-list-food-idx="${idx}">
              <span class="drawer-row-thumb">
                <img
                  src="${imgSrc}"
                  alt="${escapeHtml(item.name)}"
                  loading="lazy"
                  decoding="async"
                  onerror="this.parentElement.classList.add('is-fallback')"
                />
              </span>
              <span class="drawer-row-info">
                <span class="drawer-row-title">${escapeHtml(item.name)}</span>
                <span class="drawer-row-sub">${escapeHtml(sub)}</span>
              </span>
              <span class="row-chevron" aria-hidden="true">&rsaquo;</span>
            </button>
          `;
        })
        .join("");
      return;
    }

    const spots = getFilteredDestinations();
    els.drawerTitle.textContent = getGroupLabel(state.mapFilter);
    els.drawerCountBadge.textContent = `${spots.length} ${t("spotsUnit")}`;

    els.categoryListRows.innerHTML = spots
      .map((dest) => {
        const access = getAccessPresentation(dest.accessType, dest.mapGroup);
        const title = pickLang(dest.name);
        const sub = `${access.label} · ${pickLang(dest.zoneLabel)}`;
        const imgSrc = dest.image || "./assets/real/gerbang-kiara.jpg";
        return `
          <button type="button" class="drawer-row-btn" data-list-dest="${dest.id}">
            <span class="drawer-row-thumb">
              <img
                src="${imgSrc}"
                alt="${escapeHtml(title)}"
                loading="lazy"
                decoding="async"
                onerror="this.parentElement.classList.add('is-fallback')"
              />
            </span>
            <span class="drawer-row-info">
              <span class="drawer-row-title">${escapeHtml(title)}</span>
              <span class="drawer-row-sub">${escapeHtml(sub)}</span>
            </span>
            <span class="row-chevron" aria-hidden="true">&rsaquo;</span>
          </button>
        `;
      })
      .join("");
  }

  function renderState3Detail() {
    const active = getActiveDestination();
    const access = getAccessPresentation(active.accessType, active.mapGroup);
    const accent = getCategoryAccent(active.mapGroup);
    const title = pickLang(active.name);
    const imgSrc = active.image || "./assets/real/gerbang-kiara.jpg";
    const photosUrl = buildMapsPhotoSearchUrl(active.mapsQuery || title);
    const origin = getOriginById(state.originId);

    els.detailMediaBox.classList.remove("is-fallback");
    if (els.selectedDestImg.getAttribute("src") !== imgSrc) {
      els.selectedDestImg.setAttribute("src", imgSrc);
    }
    els.selectedDestImg.setAttribute("alt", title);

    els.detailMapsPhotosBadge.setAttribute("href", photosUrl);
    els.detailFallbackName.textContent = pickLang(active.shortLabel) || title;
    els.detailFallbackMapsLink.setAttribute("href", photosUrl);

    els.selectedDestBadge.textContent = access.label;
    els.selectedDestBadge.className = `status-tag ${access.tagCls}`;
    els.selectedDestCategory.textContent = getGroupLabel(active.mapGroup);

    if (active.shortPrice) {
      els.selectedDestPrice.textContent = pickLang(active.shortPrice);
      els.selectedDestPrice.hidden = false;
    } else {
      els.selectedDestPrice.hidden = true;
    }

    els.selectedDestName.textContent = title;
    els.selectedDestNote.textContent = pickLang(active.microNote);
    els.detailOriginText.textContent = pickLang(origin.name);

    const ctaAccentClass =
      accent === "lime" ? "cta-lime" : accent === "magenta" ? "cta-magenta" : "cta-cyan";
    els.gmapsDirectionsLink.className = `cta-neon ${ctaAccentClass}`;
    els.gmapsDirectionsLink.setAttribute("href", buildDirectionsUrl(state.originId, active.lat, active.lng));
  }

  function renderHomeChipFlow() {
    syncHomeCategoryChips();

    els.mapViewport.classList.remove("is-list", "is-detail");
    if (state.viewMode === "list") {
      els.mapViewport.classList.add("is-list");
    } else if (state.viewMode === "detail") {
      els.mapViewport.classList.add("is-detail");
    }

    els.state1Dock.hidden = state.viewMode !== "default";
    els.state2Drawer.hidden = state.viewMode !== "list";
    els.state3Detail.hidden = state.viewMode !== "detail";

    renderQuickPins();
    renderState1Dock();
    renderState2Drawer();
    renderState3Detail();
  }

  function renderFountainModule() {
    const wib = getWibNow();
    const isOpen = wib.totalMinutes >= 9 * 60 && wib.totalMinutes < 21 * 60;
    const hh = String(wib.hour).padStart(2, "0");
    const mm = String(wib.minute).padStart(2, "0");
    const statusWord = isOpen ? t("statusOpen") : t("statusClosed");

    if (els.parkLiveStatus) {
      els.parkLiveStatus.textContent = `${statusWord} · ${hh}.${mm} WIB`;
      els.parkLiveStatus.parentElement.classList.toggle("is-closed", !isOpen);
    }

    const todayList = wib.isWeekend ? DATA.fountainSchedule.weekend : DATA.fountainSchedule.weekday;
    let nextToday = null;
    for (let i = 0; i < todayList.length; i++) {
      const [h, m] = todayList[i].time.split(":").map(Number);
      if (h * 60 + m > wib.totalMinutes) {
        nextToday = todayList[i];
        break;
      }
    }

    if (els.fountainNextBig) {
      els.fountainNextBig.textContent = nextToday ? `${nextToday.label} WIB` : t("fountainDoneToday");
    }

    const formatLine = (label, list) => {
      const times = list
        .map((item) => (item.label.endsWith("*") ? `${item.time}*` : item.time))
        .join(", ");
      return `${label}: ${times}`;
    };

    if (els.fountainWeekdayLine) {
      els.fountainWeekdayLine.textContent = formatLine(t("fountainWeekday"), DATA.fountainSchedule.weekday);
    }
    if (els.fountainWeekendLine) {
      els.fountainWeekendLine.textContent = formatLine(t("fountainWeekend"), DATA.fountainSchedule.weekend);
    }
  }

  /* PAGE 3: DEDICATED CULINARY DIRECTORY (#kuliner) */
  function renderKulinerPage() {
    els.kulinerPageFilters.querySelectorAll("[data-kuliner-cat]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-kuliner-cat") === state.kulinerPageCat);
    });

    const items =
      state.kulinerPageCat === "all"
        ? DATA.culinaryDirectory
        : DATA.culinaryDirectory.filter((item) => item.foodCategory === state.kulinerPageCat);

    els.kulinerPageCount.textContent = `${items.length} ${t("spotsUnit")}`;

    els.kulinerPageGrid.innerHTML = items
      .map((item) => {
        const routeUrl = buildDirectionsUrl(state.originId, item.lat, item.lng);
        const photosUrl = buildMapsPhotoSearchUrl(item.mapsQuery || item.name);
        const imgSrc = item.image || "./assets/real/foodcourt-kiara.jpg";

        return `
          <article class="dir-card">
            <div class="dir-media">
              <img
                src="${imgSrc}"
                alt="${escapeHtml(item.name)}"
                loading="lazy"
                decoding="async"
                onerror="this.closest('.dir-media').classList.add('is-fallback')"
              />
              <a
                href="${photosUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="maps-photo-badge"
              >${escapeHtml(t("mapsPhotosLabel"))} &#8599;</a>
              <div class="detail-arch-fallback">
                <span class="fallback-title">${escapeHtml(item.name)}</span>
                <a
                  href="${photosUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="fallback-link-btn"
                >${escapeHtml(t("fallbackBtn"))} &#8599;</a>
              </div>
            </div>

            <div class="dir-card-body">
              <span class="dir-price-mono">${escapeHtml(pickLang(item.shortPrice))}</span>
              <h2 class="dir-card-title">${escapeHtml(item.name)}</h2>
              <p class="dir-card-sub">${escapeHtml(pickLang(item.menuTags))}</p>
            </div>

            <div class="dir-card-footer">
              <a
                href="${routeUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="dir-card-cta cta-lime"
              >
                <span>${escapeHtml(t("ctaOpenMaps"))}</span>
                <span aria-hidden="true">&rarr;</span>
              </a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* PAGE 4: DEDICATED FACILITIES & ZONES (#fasilitas) */
  function renderFasilitasPage() {
    els.fasilitasPageFilters.querySelectorAll("[data-fasilitas-cat]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-fasilitas-cat") === state.fasilitasPageCat);
    });

    const nonFood = DATA.destinations.filter((d) => d.mapGroup !== "food");
    const items =
      state.fasilitasPageCat === "all"
        ? nonFood
        : nonFood.filter((d) => d.mapGroup === state.fasilitasPageCat);

    els.fasilitasPageCount.textContent = `${items.length} ${t("spotsUnit")}`;

    els.fasilitasPageGrid.innerHTML = items
      .map((dest) => {
        const title = pickLang(dest.name);
        const access = getAccessPresentation(dest.accessType, dest.mapGroup);
        const ctaClass = dest.mapGroup === "gates" ? "cta-cyan" : "cta-magenta";
        const routeUrl = buildDirectionsUrl(state.originId, dest.lat, dest.lng);
        const photosUrl = buildMapsPhotoSearchUrl(dest.mapsQuery || title);
        const imgSrc = dest.image || "./assets/real/gerbang-kiara.jpg";

        return `
          <article class="dir-card">
            <div class="dir-media">
              <img
                src="${imgSrc}"
                alt="${escapeHtml(title)}"
                loading="lazy"
                decoding="async"
                onerror="this.closest('.dir-media').classList.add('is-fallback')"
              />
              <a
                href="${photosUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="maps-photo-badge"
              >${escapeHtml(t("mapsPhotosLabel"))} &#8599;</a>
              <div class="detail-arch-fallback">
                <span class="fallback-title">${escapeHtml(title)}</span>
                <a
                  href="${photosUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="fallback-link-btn"
                >${escapeHtml(t("fallbackBtn"))} &#8599;</a>
              </div>
            </div>

            <div class="dir-card-body">
              <span class="status-tag ${access.tagCls}" style="align-self:flex-start">${escapeHtml(access.label)}</span>
              <h2 class="dir-card-title">${escapeHtml(title)}</h2>
              <p class="dir-card-sub">${escapeHtml(pickLang(dest.microNote))}</p>
            </div>

            <div class="dir-card-footer">
              <a
                href="${routeUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="dir-card-cta ${ctaClass}"
              >
                <span>${escapeHtml(t("ctaOpenMaps"))}</span>
                <span aria-hidden="true">&rarr;</span>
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
      els.modalDestList.innerHTML = `<p class="detail-spot-note">${escapeHtml(t("modalEmpty"))}</p>`;
      return;
    }

    els.modalDestList.innerHTML = filtered
      .map((dest) => {
        const isSelected = dest.id === state.destinationId;
        const access = getAccessPresentation(dest.accessType, dest.mapGroup);
        const routeUrl = buildDirectionsUrl(state.originId, dest.lat, dest.lng);
        return `
          <div class="modal-dest-row${isSelected ? " is-selected" : ""}">
            <button type="button" class="modal-dest-pick" data-pick-dest="${dest.id}">
              <span class="modal-dest-name">${escapeHtml(pickLang(dest.name))}</span>
              <span class="modal-dest-sub">
                <span class="status-tag ${access.tagCls}">${escapeHtml(access.label)}</span>
                <span>${escapeHtml(pickLang(dest.zoneLabel))}</span>
              </span>
            </button>
            <a href="${routeUrl}" target="_blank" rel="noopener noreferrer" class="modal-route-link">
              <span>${escapeHtml(t("placeRouteBtn"))}</span>
              <span aria-hidden="true">&#8599;</span>
            </a>
          </div>
        `;
      })
      .join("");
  }

  /* HASH ROUTER (#welcome, #home, #kuliner, #fasilitas) */
  function parseRouteFromHash() {
    const raw = (window.location.hash || "").replace(/^#/, "").trim().toLowerCase();
    if (VALID_ROUTES.includes(raw)) return raw;
    return "welcome";
  }

  function renderActiveRoute(route) {
    state.route = VALID_ROUTES.includes(route) ? route : "welcome";

    els.pageViews.forEach((section) => {
      const isMatch = section.getAttribute("data-route") === state.route;
      section.hidden = !isMatch;
    });

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    if (state.route === "home") {
      renderMapIframe();
      renderHomeChipFlow();
      renderFountainModule();

      if (state.pendingScrollId) {
        const targetEl = document.getElementById(state.pendingScrollId);
        state.pendingScrollId = null;
        if (targetEl) {
          setTimeout(() => {
            targetEl.scrollIntoView({ behavior: "smooth" });
          }, 50);
        }
      }
    } else if (state.route === "kuliner") {
      renderKulinerPage();
    } else if (state.route === "fasilitas") {
      renderFasilitasPage();
    }
  }

  function navigateToRoute(route) {
    const targetHash = `#${route}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      renderActiveRoute(route);
    }
  }

  function syncOrigin(originId) {
    state.originId = originId;
    [els.homeOriginSelect, els.kulinerOriginSelect, els.fasilitasOriginSelect, els.modalOriginSelect].forEach(
      (sel) => {
        if (sel) sel.value = originId;
      }
    );
    renderState1Dock();
    renderState3Detail();
    renderKulinerPage();
    renderFasilitasPage();
    renderModalDestList();
  }

  function selectSpotDetail(destId, customPin) {
    state.destinationId = destId;
    state.customPin = customPin || null;
    state.viewMode = "detail";
    renderHomeChipFlow();
    renderMapIframe();
    renderModalDestList();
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
      // Ignore storage errors
    }

    document.documentElement.lang = state.lang;
    els.langButtons.forEach((btn) => {
      const active = btn.getAttribute("data-lang") === state.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    applyStaticTranslations();
    populateOriginSelects();
    renderHomeChipFlow();
    renderFountainModule();
    renderKulinerPage();
    renderFasilitasPage();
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
    url.hash = "#home";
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
    els.qrCanvasBox.innerHTML = `<p class="detail-spot-note">${escapeHtml(t("qrFallback"))}</p>`;
  }

  function openQrModal() {
    renderQrCode();
    els.qrModal.hidden = false;
  }

  function closeQrModal() {
    els.qrModal.hidden = true;
  }

  async function copyTextWithFallback(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_err) {
      // Fallback below
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (_err) {
      return false;
    }
  }

  function bindEvents() {
    // Hash router changes (including browser Back/Forward)
    window.addEventListener("hashchange", () => {
      renderActiveRoute(parseRouteFromHash());
    });

    // Welcome quick jump to fountain
    document.querySelectorAll("[data-welcome-jump]").forEach((link) => {
      link.addEventListener("click", () => {
        if (link.getAttribute("data-welcome-jump") === "fountain") {
          state.pendingScrollId = "home-fountain";
        }
      });
    });

    // Global Language Toggle
    els.langButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.getAttribute("data-lang");
        if (nextLang !== state.lang) {
          applyLanguage(nextLang);
        }
      });
    });

    // Global Origin Selects
    [els.homeOriginSelect, els.kulinerOriginSelect, els.fasilitasOriginSelect, els.modalOriginSelect].forEach(
      (sel) => {
        if (!sel) return;
        sel.addEventListener("change", (e) => syncOrigin(e.target.value));
      }
    );

    // Map Mode (Map / Satellite)
    document.querySelectorAll("[data-map-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mapType = btn.getAttribute("data-map-type");
        document.querySelectorAll("[data-map-type]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        renderMapIframe();
      });
    });

    // Page 2 Map Category Chips
    els.mapFilterChips.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-map-filter]");
      if (!chip) return;
      state.mapFilter = chip.getAttribute("data-map-filter");
      state.viewMode = state.mapFilter === "all" ? "default" : "list";
      renderHomeChipFlow();
    });

    // Page 2 Kuliner Sub-Filters
    els.kulinerSubfilters.addEventListener("click", (e) => {
      const subBtn = e.target.closest("[data-food-cat]");
      if (!subBtn) return;
      state.foodCategory = subBtn.getAttribute("data-food-cat");
      syncHomeCategoryChips();
      renderState2Drawer();
    });

    // Page 2 Quick Pins -> State 3 Detail
    els.quickPins.addEventListener("click", (e) => {
      const pinBtn = e.target.closest("[data-pin-id]");
      if (!pinBtn) return;
      selectSpotDetail(pinBtn.getAttribute("data-pin-id"), null);
    });

    // Page 2 State 1 Dock -> State 3 Detail
    els.state1InspectBtn.addEventListener("click", () => {
      state.viewMode = "detail";
      renderHomeChipFlow();
    });

    // Page 2 State 2 Row -> State 3 Detail
    els.categoryListRows.addEventListener("click", (e) => {
      const foodBtn = e.target.closest("[data-list-food-idx]");
      if (foodBtn) {
        const idx = parseInt(foodBtn.getAttribute("data-list-food-idx"), 10);
        const item = DATA.culinaryDirectory[idx];
        if (!item) return;
        selectSpotDetail(item.destinationId, {
          lat: item.lat,
          lng: item.lng,
          name: item.name,
          mapGroup: "food",
          accessType: "free",
          microNote: item.menuTags,
          image: item.image,
          mapsQuery: item.mapsQuery,
          shortPrice: item.shortPrice
        });
        return;
      }

      const destBtn = e.target.closest("[data-list-dest]");
      if (destBtn) {
        selectSpotDetail(destBtn.getAttribute("data-list-dest"), null);
      }
    });

    // Page 2 State 3 Back/Reset
    els.detailBackBtn.addEventListener("click", () => {
      state.viewMode = state.mapFilter === "all" ? "default" : "list";
      renderHomeChipFlow();
    });

    // Page 3 Culinary Filters
    els.kulinerPageFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-kuliner-cat]");
      if (!btn) return;
      state.kulinerPageCat = btn.getAttribute("data-kuliner-cat");
      renderKulinerPage();
    });

    // Page 4 Facilities Filters
    els.fasilitasPageFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-fasilitas-cat]");
      if (!btn) return;
      state.fasilitasPageCat = btn.getAttribute("data-fasilitas-cat");
      renderFasilitasPage();
    });

    // Share Link Copy CTA
    els.copyShareLinkBtn.addEventListener("click", async () => {
      await copyTextWithFallback(SHARE_TARGET_URL);
      els.copyShareLinkBtn.textContent = t("shareCopiedText");
      setTimeout(() => {
        els.copyShareLinkBtn.textContent = t("shareBtnText");
      }, 1800);
    });

    // Search Modal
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
      const destId = pickBtn.getAttribute("data-pick-dest");
      closeScanModal();
      selectSpotDetail(destId, null);
      if (state.route !== "home") {
        navigateToRoute("home");
      }
    });

    // QR Modal
    els.openQrModalBtn.addEventListener("click", openQrModal);
    els.closeQrModalBtn.addEventListener("click", closeQrModal);
    els.qrModal.addEventListener("click", (e) => {
      if (e.target === els.qrModal) closeQrModal();
    });
    els.qrOriginSelect.addEventListener("change", renderQrCode);
    els.copyQrUrlBtn.addEventListener("click", async () => {
      const shareUrl = buildShareUrl(els.qrOriginSelect.value);
      await copyTextWithFallback(shareUrl);
      els.copyQrUrlBtn.textContent = t("qrCopiedBtn");
      setTimeout(() => {
        els.copyQrUrlBtn.textContent = t("qrCopyBtn");
      }, 1600);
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
      state.viewMode = "detail";
    }

    return {
      isDeepLink: Boolean(scanParam === "1" || fromParam || destParam),
      openScan: Boolean(scanParam === "1" || fromParam)
    };
  }

  function init() {
    const urlInfo = initFromUrl();
    applyLanguage(state.lang);
    bindEvents();

    let initialRoute = parseRouteFromHash();
    if (urlInfo.isDeepLink && initialRoute === "welcome") {
      initialRoute = "home";
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#home`);
    }

    renderActiveRoute(initialRoute);

    if (urlInfo.openScan) {
      openScanModal();
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
