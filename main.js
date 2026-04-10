(function () {
  const stepsEl = document.getElementById("steps");
  if (!stepsEl) return;

  const stepEls = Array.from(stepsEl.querySelectorAll(".step"));
  const LAST = stepEls.length - 1;

  let activeIndex = -1;

  function setProgressByActiveIndex(nextIndex) {
    const normalized = Math.max(-1, Math.min(LAST, nextIndex));
    activeIndex = normalized;

    stepEls.forEach((el, idx) => {
      const isActive = idx <= activeIndex && activeIndex >= 0;
      el.classList.toggle("active", isActive);
      el.setAttribute("aria-pressed", String(isActive));
    });

    const denom = LAST;
    const progressPct = activeIndex < 0 ? 0 : (activeIndex / denom) * 100;
    stepsEl.style.setProperty("--progress", progressPct + "%");
  }

  function handleActivate(idx) {
    if (idx === 0 && activeIndex === LAST) {
      setProgressByActiveIndex(-1);
      return;
    }
    setProgressByActiveIndex(idx);
  }

  stepEls.forEach((el) => {
    el.addEventListener("click", () => {
      const idx = Number(el.dataset.step);
      handleActivate(idx);
    });

    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const idx = Number(el.dataset.step);
        handleActivate(idx);
      }
    });
  });

  const newLetterBtn = document.getElementById("newLetterBtn");
  if (newLetterBtn) {
    newLetterBtn.addEventListener("click", () => {
      setProgressByActiveIndex(-1);
    });
  }

  setProgressByActiveIndex(-1);

  // API mínima para controlar el tracker desde otras acciones (tabla → modal)
  window.__ethosSetTracker = function (idx, color) {
    setProgressByActiveIndex(idx);
    if (color) stepsEl.style.setProperty("--progress-color", color);
    else stepsEl.style.removeProperty("--progress-color");
  };
})();

(function () {
  const app = document.getElementById("app");
  const toggle = document.getElementById("sidebarToggle");
  if (!app || !toggle) return;

  const KEY = "ethospay-sidebar-collapsed";
  const mq = window.matchMedia("(min-width: 821px)");

  function setCollapsed(collapsed) {
    app.classList.toggle("sidebar-collapsed", collapsed);
    const expanded = !collapsed;
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.setAttribute("aria-label", expanded ? "Contraer menú lateral" : "Expandir menú lateral");
    if (mq.matches) {
      try {
        localStorage.setItem(KEY, collapsed ? "1" : "0");
      } catch (_) {}
    }
  }

  window.__ethosExpandSidebar = function () {
    setCollapsed(false);
  };

  toggle.addEventListener("click", function () {
    setCollapsed(!app.classList.contains("sidebar-collapsed"));
  });

  function applyStored() {
    if (!mq.matches) {
      app.classList.remove("sidebar-collapsed");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Contraer menú lateral");
      return;
    }
    let collapsed = false;
    try {
      collapsed = localStorage.getItem(KEY) === "1";
    } catch (_) {}
    setCollapsed(collapsed);
  }

  applyStored();
  mq.addEventListener("change", applyStored);
})();

(function () {
  const sidebarNav = document.getElementById("sidebarNav");
  const blankTitle = document.getElementById("blankTitle");
  const blankText = document.getElementById("blankText");

  var VIEW_ROUTE = {
    blank: "mainViewBlank",
    honorarios: "mainViewHonorarios",
    estadisticas: "mainViewEstadisticas",
    "mis-consultas": "mainViewMisConsultas",
    "mis-facturas": "mainViewMisFacturas",
    "solicitudes-factura": "mainViewSolicitudesFactura",
    "nueva-factura": "mainViewNuevaFactura",
    productos: "mainViewProductos",
    "perfil-info": "mainViewPerfilInfo",
    "mis-documentos": "mainViewMisDocumentos",
    "mis-passwords": "mainViewMisPasswords",
    "mi-suscripcion": "mainViewMiSuscripcion",
    "estados-cuenta": "mainViewEstadosCuenta",
    "usuarios-admin": "mainViewUsuariosAdmin",
  };

  var MAIN_VIEW_IDS = [
    "mainViewBlank",
    "mainViewHonorarios",
    "mainViewEstadisticas",
    "mainViewMisConsultas",
    "mainViewMisFacturas",
    "mainViewSolicitudesFactura",
    "mainViewNuevaFactura",
    "mainViewProductos",
    "mainViewPerfilInfo",
    "mainViewMisDocumentos",
    "mainViewMisPasswords",
    "mainViewMiSuscripcion",
    "mainViewEstadosCuenta",
    "mainViewUsuariosAdmin",
  ];

  function switchMainView(viewKey) {
    var targetId = VIEW_ROUTE.hasOwnProperty(viewKey) ? VIEW_ROUTE[viewKey] : VIEW_ROUTE.blank;
    MAIN_VIEW_IDS.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var show = id === targetId;
      el.hidden = !show;
      el.setAttribute("aria-hidden", String(!show));
    });
  }

  window.__ethosSwitchView = switchMainView;
  window.__ethosGetCurrentViewKey = function () {
    for (var k in VIEW_ROUTE) {
      if (!Object.prototype.hasOwnProperty.call(VIEW_ROUTE, k)) continue;
      var el = document.getElementById(VIEW_ROUTE[k]);
      if (el && !el.hidden) return k;
    }
    return "blank";
  };

  function clearAllNavIconSlots() {
    document.querySelectorAll(".nav-ico-box.nav-icon-active").forEach(function (el) {
      el.classList.remove("nav-icon-active");
    });
  }

  function sectionToggleIconForView(viewKey) {
    var sectionSel = null;
    if (viewKey === "honorarios" || viewKey === "mis-consultas") {
      sectionSel = '[data-section="ingresos"] .nav-section-toggle .nav-ico-box';
    } else if (
      viewKey === "mis-facturas" ||
      viewKey === "solicitudes-factura" ||
      viewKey === "nueva-factura" ||
      viewKey === "productos"
    ) {
      sectionSel = '[data-section="facturas"] .nav-section-toggle .nav-ico-box';
    } else if (
      viewKey === "perfil-info" ||
      viewKey === "mis-documentos" ||
      viewKey === "mis-passwords" ||
      viewKey === "mi-suscripcion" ||
      viewKey === "estados-cuenta" ||
      viewKey === "usuarios-admin"
    ) {
      sectionSel = '[data-section="perfil"] .nav-section-toggle .nav-ico-box';
    }
    return sectionSel ? document.querySelector(sectionSel) : null;
  }

  function setNavSelectionActive(itemIconBox, viewKey) {
    clearAllNavIconSlots();
    var secBox = sectionToggleIconForView(viewKey);
    if (itemIconBox) itemIconBox.classList.add("nav-icon-active");
    if (secBox) secBox.classList.add("nav-icon-active");
  }

  function collapseAllNavSections(navRoot) {
    if (!navRoot) return;
    navRoot.querySelectorAll(".nav-section-toggle").forEach(function (t) {
      t.setAttribute("aria-expanded", "false");
      var id = t.getAttribute("aria-controls");
      if (!id) return;
      var p = document.getElementById(id);
      if (p) p.hidden = true;
    });
  }

  if (sidebarNav) {
    sidebarNav.addEventListener(
      "click",
      function (e) {
        var trigger = e.target.closest("[data-nav-select]");
        if (!trigger) return;
        var box = trigger.querySelector(".nav-ico-box");
        var view = trigger.dataset.navView || "blank";
        setNavSelectionActive(box, view);
        switchMainView(view);
        if (view === "estadisticas") {
          collapseAllNavSections(sidebarNav);
        }

        var hasPage = VIEW_ROUTE.hasOwnProperty(view) && view !== "blank";
        var isCore = view === "honorarios" || view === "estadisticas";
        if (!hasPage || view === "blank") {
          var labelEl = trigger.querySelector(".nav-label");
          var label = (labelEl ? labelEl.textContent : trigger.getAttribute("title")) || "Página";
          if (blankTitle) blankTitle.textContent = label;
          if (blankText) blankText.textContent = "Vista en construcción. Aquí irá el contenido de “" + label + "”.";
        } else if (!isCore) {
          /* vistas con contenido propio: no sobreescribir blank */
        }
      },
      true
    );
  }

  (function initDefaultView() {
    switchMainView("estadisticas");
    var est = document.querySelector(".nav-item.nav-item--solo[data-nav-view=\"estadisticas\"]");
    if (est) {
      var bx = est.querySelector(".nav-ico-box");
      setNavSelectionActive(bx, "estadisticas");
    }
    if (sidebarNav) collapseAllNavSections(sidebarNav);
  })();

  const modal = document.getElementById("statusModal");
  const backdrop = document.getElementById("statusModalBackdrop");
  const closeBtn = document.getElementById("statusModalClose");
  const cartaLabelEl = document.getElementById("statusModalCartaLabel");
  const subEl = document.getElementById("statusModalSub");
  const step3Img = document.getElementById("statusStep3Img");

  const STEP3_DEFAULT_SRC = step3Img ? step3Img.getAttribute("src") : null;
  const STEP3_REJECTED_SRC = "https://cdn-icons-png.flaticon.com/512/9789/9789445.png";

  function setModalSubtitle(kind) {
    if (!subEl) return;
    if (kind === "warn") {
      subEl.innerHTML =
        '<span class="modal-subline modal-subline--warn">' +
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b45309" stroke-width="2" aria-hidden="true">' +
        '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>' +
        '<path d="M12 9v4M12 17h.01" stroke-linecap="round"/>' +
        "</svg>Revisar datos</span>";
      return;
    }
    if (kind === "ok") {
      subEl.innerHTML =
        '<span class="modal-subline modal-subline--ok">' +
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#166534" stroke-width="2" aria-hidden="true">' +
        '<path d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round"/>' +
        "</svg>Completado</span>";
      return;
    }
    if (kind === "bad") {
      subEl.innerHTML =
        '<span class="modal-subline modal-subline--bad">' +
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b91c1c" stroke-width="2" aria-hidden="true">' +
        '<path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/>' +
        "</svg>Rechazada</span>";
      return;
    }
    if (kind === "progress") {
      subEl.innerHTML =
        '<span class="modal-subline modal-subline--progress">' +
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="10" stroke-linecap="round" />' +
        '<path d="M12 6v6l4 2" stroke-linecap="round" stroke-linejoin="round" />' +
        "</svg>En proceso</span>";
      return;
    }
    subEl.textContent = "Avance del proceso de la carta seleccionada.";
  }

  let lastFocus = null;
  let modalCloseTimer = null;
  const MODAL_CLOSE_MS = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 60 : 300;

  function openModal(cartaNum, statusKind, trackerIndexOpt) {
    if (!modal || !backdrop) return;
    if (modalCloseTimer) {
      window.clearTimeout(modalCloseTimer);
      modalCloseTimer = null;
    }
    lastFocus = document.activeElement;
    if (cartaLabelEl) {
      cartaLabelEl.textContent = "Carta " + cartaNum;
    }

    // Ajustes por estatus (índice de paso: 0=Recibido, 1=En revisión, 2=tercer punto…)
    if (typeof window.__ethosSetTracker === "function") {
      if (statusKind === "warn") window.__ethosSetTracker(1, "#f59e0b"); // amarillo, paso 2
      else if (statusKind === "progress") {
        var pIdx =
          typeof trackerIndexOpt === "number" && !isNaN(trackerIndexOpt) ? trackerIndexOpt : 1;
        window.__ethosSetTracker(pIdx, "#3b82f6");
      } else if (statusKind === "ok") window.__ethosSetTracker(3, null); // verde default
      else if (statusKind === "bad") window.__ethosSetTracker(3, "#ef4444"); // rojo
      else window.__ethosSetTracker(-1, null);
    }

    const step3Wrap = step3Img ? step3Img.closest(".step") : null;
    const step3LabelEl = step3Wrap ? step3Wrap.querySelector(".step-label") : null;
    if (step3LabelEl) {
      step3LabelEl.textContent = statusKind === "bad" ? "Rechazada" : "Pagada";
    }
    if (step3Wrap) {
      step3Wrap.setAttribute(
        "aria-label",
        statusKind === "bad" ? "Paso 4: Rechazada" : "Paso 4: Pagada"
      );
    }

    if (step3Img) {
      if (statusKind === "bad") step3Img.setAttribute("src", STEP3_REJECTED_SRC);
      else if (STEP3_DEFAULT_SRC) step3Img.setAttribute("src", STEP3_DEFAULT_SRC);
    }
    setModalSubtitle(statusKind);

    modal.classList.remove("modal--open");
    backdrop.classList.remove("modal-backdrop--open");
    modal.hidden = false;
    backdrop.hidden = false;
    backdrop.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        modal.classList.add("modal--open");
        backdrop.classList.add("modal-backdrop--open");
        if (closeBtn) closeBtn.focus();
      });
    });
  }

  function closeModal() {
    if (!modal || !backdrop) return;
    if (modal.hidden) return;
    if (modalCloseTimer) return;

    modal.classList.remove("modal--open");
    backdrop.classList.remove("modal-backdrop--open");

    modalCloseTimer = window.setTimeout(function () {
      modalCloseTimer = null;
      modal.hidden = true;
      backdrop.hidden = true;
      backdrop.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");
      if (lastFocus && typeof lastFocus.focus === "function") {
        lastFocus.focus();
      }
      lastFocus = null;
    }, MODAL_CLOSE_MS);
  }

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (backdrop) backdrop.addEventListener("click", closeModal);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) {
      e.preventDefault();
      closeModal();
    }
  });

  // Popover de acciones en tabla de honorarios (⋯ → Ver estatus)
  let rowMenuEl = null;
  let rowMenuAnchor = null;

  function destroyRowMenu() {
    if (rowMenuEl) rowMenuEl.remove();
    rowMenuEl = null;
    rowMenuAnchor = null;
  }

  function positionRowMenu() {
    if (!rowMenuEl || !rowMenuAnchor) return;
    const r = rowMenuAnchor.getBoundingClientRect();
    const top = Math.min(window.innerHeight - 10, r.bottom + 6);
    const left = Math.min(window.innerWidth - 10, r.right - 200);
    rowMenuEl.style.top = top + "px";
    rowMenuEl.style.left = left + "px";
  }

  function createRowMenu(anchorBtn) {
    destroyRowMenu();
    rowMenuAnchor = anchorBtn;
    rowMenuEl = document.createElement("div");
    rowMenuEl.className = "row-popover";
    rowMenuEl.innerHTML =
      '<button type="button" class="row-popover-btn" data-row-action="status">Ver estatus</button>' +
      '<button type="button" class="row-popover-btn" data-row-action="detail">Ver detalle</button>' +
      '<button type="button" class="row-popover-btn" data-row-action="copy">Copiar folio</button>';
    document.body.appendChild(rowMenuEl);
    positionRowMenu();
  }

  if (mainViewHonorarios) {
    mainViewHonorarios.addEventListener("click", (e) => {
      const actionBtn = e.target.closest("[data-row-menu]");
      if (actionBtn && mainViewHonorarios.contains(actionBtn)) {
        e.preventDefault();
        e.stopPropagation();
        if (rowMenuEl && rowMenuAnchor === actionBtn) destroyRowMenu();
        else createRowMenu(actionBtn);
        return;
      }
    });
  }

  document.addEventListener("click", (e) => {
    const popAction = e.target.closest("[data-row-action]");
    if (popAction && rowMenuEl && rowMenuEl.contains(popAction)) {
      const action = popAction.getAttribute("data-row-action");
      if (action === "status") {
        const anchor = rowMenuAnchor;
        destroyRowMenu();
        const row = anchor ? anchor.closest("tr") : null;
        const pill = row ? row.querySelector(".pill") : null;
        const txt = pill ? pill.textContent.trim().toLowerCase() : "";
        let kind = "warn";
        var trackerIdx = null;
        if (txt.includes("proceso")) {
          kind = "progress";
          if (pill && pill.hasAttribute("data-tracker-index")) {
            var parsed = parseInt(pill.getAttribute("data-tracker-index"), 10);
            if (!isNaN(parsed)) trackerIdx = parsed;
          }
        } else if (txt.includes("complet")) kind = "ok";
        else if (txt.includes("rechaz")) kind = "bad";
        else kind = "warn";
        const cartaNum = row && row.dataset.rowIndex ? row.dataset.rowIndex : "1";
        openModal(cartaNum, kind, trackerIdx);
        return;
      }
      if (action === "detail") {
        const anchor = rowMenuAnchor;
        destroyRowMenu();
        const row = anchor ? anchor.closest("tr") : null;
        const pac = row ? row.querySelector(".td-paciente") : null;
        const name = pac ? pac.textContent.trim() : "Paciente";
        if (typeof window.__ethosToast === "function") {
          window.__ethosToast("Detalle de carta: " + name + " (vista demo).");
        }
        return;
      }
      if (action === "copy") {
        const anchor = rowMenuAnchor;
        destroyRowMenu();
        const row = anchor ? anchor.closest("tr") : null;
        const folioCell = row ? row.querySelector(".td-folio") : null;
        const folio = folioCell ? folioCell.textContent.trim() : "";
        if (folio && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(folio).then(
            function () {
              if (typeof window.__ethosToast === "function") {
                window.__ethosToast("Folio copiado al portapapeles.");
              }
            },
            function () {
              if (typeof window.__ethosToast === "function") {
                window.__ethosToast("No se pudo copiar. Folio: " + folio);
              }
            }
          );
        } else if (typeof window.__ethosToast === "function") {
          window.__ethosToast(folio ? "Folio: " + folio : "Sin folio en esta fila.");
        }
        return;
      }
      return;
    }

    if (!rowMenuEl) return;
    if (rowMenuEl.contains(e.target)) return;
    if (rowMenuAnchor && rowMenuAnchor.contains(e.target)) return;
    destroyRowMenu();
  });

  window.__ethosCloseRowMenu = destroyRowMenu;

  window.addEventListener("resize", positionRowMenu);
  window.addEventListener("scroll", positionRowMenu, true);
})();

(function () {
  const wrap = document.getElementById("mainViewEstadisticas");
  if (!wrap) return;
  wrap.addEventListener("click", (e) => {
    const btn = e.target.closest(".stats-filter");
    if (!btn || !wrap.contains(btn)) return;
    const row = btn.closest(".stats-filters");
    if (!row) return;
    row.querySelectorAll(".stats-filter").forEach((el) => el.classList.remove("stats-filter--active"));
    btn.classList.add("stats-filter--active");
  });
})();

(function () {
  const sidebarNav = document.getElementById("sidebarNav");
  const appEl = document.getElementById("app");
  if (!sidebarNav) return;

  sidebarNav.addEventListener("click", (e) => {
    const toggle = e.target.closest(".nav-section-toggle");
    if (!toggle || !sidebarNav.contains(toggle)) return;
    const controls = toggle.getAttribute("aria-controls");
    if (!controls) return;
    const panel = document.getElementById(controls);
    if (!panel) return;

    const wide = window.matchMedia("(min-width: 821px)").matches;
    const collapsed = wide && appEl && appEl.classList.contains("sidebar-collapsed");
    if (collapsed) {
      e.preventDefault();
      if (typeof window.__ethosExpandSidebar === "function") {
        window.__ethosExpandSidebar();
      }
    }

    /* Acordeón exclusivo: una sola sección abierta (barra expandida o al salir de colapsado) */
    sidebarNav.querySelectorAll(".nav-section-toggle").forEach(function (other) {
      if (other === toggle) return;
      other.setAttribute("aria-expanded", "false");
      var otherId = other.getAttribute("aria-controls");
      if (!otherId) return;
      var otherPanel = document.getElementById(otherId);
      if (otherPanel) otherPanel.hidden = true;
    });

    toggle.setAttribute("aria-expanded", "true");
    panel.hidden = false;

    const firstSub =
      panel.querySelector(".nav-section-body-inner [data-nav-select]") ||
      panel.querySelector("[data-nav-select]");
    if (firstSub) {
      e.preventDefault();
      firstSub.click();
    }
  });
})();

(function () {
  const root = document.documentElement;
  const STORAGE_KEY = "ethospay-theme";
  const btn = document.getElementById("themeToggle");
  if (!btn) return;

  function syncLabel() {
    const dark = root.getAttribute("data-theme") === "dark";
    btn.setAttribute("aria-label", dark ? "Activar modo claro" : "Activar modo oscuro");
    btn.title = dark ? "Modo claro" : "Modo oscuro";
  }

  function setTheme(mode) {
    if (mode === "dark") root.setAttribute("data-theme", "dark");
    else root.removeAttribute("data-theme");
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch (_e) {}
    syncLabel();
  }

  syncLabel();
  btn.addEventListener("click", function () {
    setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });
})();

(function () {
  var toastHost = document.getElementById("ethosToastHost");
  var dialogBackdrop = document.getElementById("appDialogBackdrop");
  var dialogEl = document.getElementById("appDialog");
  var dialogTitle = document.getElementById("appDialogTitle");
  var dialogBody = document.getElementById("appDialogBody");
  var dialogClose = document.getElementById("appDialogClose");
  var notifBackdrop = document.getElementById("notifPanelBackdrop");
  var notifPanel = document.getElementById("notifPanel");
  var notifClose = document.getElementById("notifPanelClose");

  function showToast(message) {
    if (!toastHost) return;
    var p = document.createElement("p");
    p.className = "ethos-toast";
    p.textContent = message;
    toastHost.appendChild(p);
    window.setTimeout(function () {
      if (p.parentNode) p.parentNode.removeChild(p);
    }, 4200);
  }

  window.__ethosToast = showToast;

  function openAppDialog(title, bodyHtml) {
    if (!dialogEl || !dialogBackdrop || !dialogTitle || !dialogBody) return;
    if (typeof window.__ethosCloseRowMenu === "function") window.__ethosCloseRowMenu();
    if (notifPanel && !notifPanel.hidden) closeNotifPanel();
    dialogTitle.textContent = title;
    dialogBody.innerHTML = bodyHtml;
    dialogBackdrop.hidden = false;
    dialogEl.hidden = false;
    dialogBackdrop.setAttribute("aria-hidden", "false");
    document.body.classList.add("app-dialog-open");
    if (dialogClose) dialogClose.focus();
  }

  function closeAppDialog() {
    if (!dialogEl || !dialogBackdrop) return;
    dialogEl.hidden = true;
    dialogBackdrop.hidden = true;
    dialogBackdrop.setAttribute("aria-hidden", "true");
    document.body.classList.remove("app-dialog-open");
  }

  if (dialogClose) dialogClose.addEventListener("click", closeAppDialog);
  if (dialogBackdrop) dialogBackdrop.addEventListener("click", closeAppDialog);
  /* Captura: asegura cierre al pulsar la X (incl. icono SVG) aunque haya capas superpuestas. */
  if (dialogEl) {
    dialogEl.addEventListener(
      "click",
      function (e) {
        if (dialogEl.hidden) return;
        var hit = e.target.closest && e.target.closest(".app-dialog-close");
        if (hit && dialogEl.contains(hit)) {
          e.preventDefault();
          closeAppDialog();
        }
      },
      true
    );
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (notifPanel && !notifPanel.hidden) {
      e.preventDefault();
      closeNotifPanel();
      return;
    }
    if (dialogEl && !dialogEl.hidden) {
      e.preventDefault();
      closeAppDialog();
    }
  });

  function openNotifPanel() {
    if (!notifPanel || !notifBackdrop) return;
    if (typeof window.__ethosCloseRowMenu === "function") window.__ethosCloseRowMenu();
    notifPanel.hidden = false;
    notifBackdrop.hidden = false;
    notifBackdrop.setAttribute("aria-hidden", "false");
    document.body.classList.add("notif-open");
    if (notifClose) notifClose.focus();
  }

  function closeNotifPanel() {
    if (!notifPanel || !notifBackdrop) return;
    notifPanel.hidden = true;
    notifBackdrop.hidden = true;
    notifBackdrop.setAttribute("aria-hidden", "true");
    document.body.classList.remove("notif-open");
  }

  if (notifClose) notifClose.addEventListener("click", closeNotifPanel);
  if (notifBackdrop) notifBackdrop.addEventListener("click", closeNotifPanel);

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-ethos-toast]");
    if (!t) return;
    var msg = t.getAttribute("data-ethos-toast");
    if (msg) showToast(msg);
  });

  var honorariosInsurers = ["metlife", "gnp", "monterrey", "mapfre", "axa", "allianz"];
  var activeInsurers = new Set(honorariosInsurers);

  function applyHonorariosFilters() {
    var wrap = document.getElementById("mainViewHonorarios");
    if (!wrap) return;
    var table = wrap.querySelector(".honorarios-table tbody");
    if (!table) return;
    var qInput = document.getElementById("honorariosTableSearch");
    var q = (qInput && qInput.value ? qInput.value : "").trim().toLowerCase();
    table.querySelectorAll("tr").forEach(function (tr) {
      var ins = (tr.dataset.insurer || "").toLowerCase();
      var text = tr.textContent.toLowerCase();
      var okIns = !ins || activeInsurers.has(ins);
      var okText = !q || text.indexOf(q) !== -1;
      tr.hidden = !(okIns && okText);
    });
  }

  var hSearch = document.getElementById("honorariosTableSearch");
  if (hSearch) {
    hSearch.addEventListener("input", applyHonorariosFilters);
  }

  var globalSearch = document.getElementById("headerGlobalSearch");
  if (globalSearch) {
    globalSearch.addEventListener("input", function () {
      var key =
        typeof window.__ethosGetCurrentViewKey === "function" ? window.__ethosGetCurrentViewKey() : "";
      if (key === "honorarios" && hSearch) {
        hSearch.value = globalSearch.value;
        applyHonorariosFilters();
      }
    });
    globalSearch.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      var key =
        typeof window.__ethosGetCurrentViewKey === "function" ? window.__ethosGetCurrentViewKey() : "";
      if (key !== "honorarios") {
        showToast("La búsqueda en tiempo real aplica en Cartas de Honorarios. En otras vistas es demo.");
      } else {
        applyHonorariosFilters();
      }
    });
  }

  var downloadReportBtn = document.getElementById("downloadReportBtn");
  if (downloadReportBtn) {
    downloadReportBtn.addEventListener("click", function () {
      showToast("Generando reporte Excel/PDF… Esto es una demostración.");
    });
  }

  var notifBtn = document.getElementById("notifBtn");
  if (notifBtn) {
    notifBtn.addEventListener("click", function () {
      if (notifPanel && !notifPanel.hidden) closeNotifPanel();
      else openNotifPanel();
    });
  }

  var markRead = document.getElementById("notifMarkRead");
  if (markRead) {
    markRead.addEventListener("click", function () {
      closeNotifPanel();
    });
  }

  var newLetterBtn = document.getElementById("newLetterBtn");
  if (newLetterBtn) {
    newLetterBtn.addEventListener("click", function () {
      if (typeof window.__ethosSetTracker === "function") {
        window.__ethosSetTracker(-1, null);
      }
      openAppDialog(
        "Nuevo cobro",
        "<p>Registra un nuevo cobro o carta de honorarios. En producción aquí iría el flujo completo con validación.</p>" +
          '<label class="module-field" style="margin-top:12px">Paciente / descripción<input type="text" id="ncDesc" class="module-input" placeholder="Nombre del paciente o concepto" /></label>' +
          '<label class="module-field">Monto estimado<input type="text" id="ncMonto" class="module-input" placeholder="0.00" /></label>' +
          '<div class="app-dialog-actions">' +
          '<button type="button" class="btn btn-outline" data-close-app-dialog>Cerrar</button>' +
          '<button type="button" class="btn btn-primary" id="ncGuardar">Guardar borrador</button></div>'
      );
      window.setTimeout(function () {
        var g = document.getElementById("ncGuardar");
        if (g)
          g.addEventListener("click", function () {
            showToast("Borrador guardado (demo).");
            closeAppDialog();
          });
        document.querySelectorAll("[data-close-app-dialog]").forEach(function (b) {
          b.addEventListener("click", closeAppDialog);
        });
      }, 0);
    });
  }

  var helpBtn = document.getElementById("honorariosHelpBtn");
  if (helpBtn) {
    helpBtn.addEventListener("click", function () {
      openAppDialog(
        "¿Cómo funcionan las cartas de honorarios?",
        "<ol style='margin:0;padding-left:1.2rem;line-height:1.6'>" +
          "<li>Registra o importa tus cartas con el estatus que te indique la aseguradora.</li>" +
          "<li>Usa el menú ⋯ en cada fila para ver el <strong>estatus</strong> o copiar el folio.</li>" +
          "<li>Filtra por aseguradora y busca por paciente o folio desde la barra superior en esta vista.</li>" +
          "</ol>" +
          '<div class="app-dialog-actions"><button type="button" class="btn btn-primary" data-close-app-dialog>Entendido</button></div>'
      );
      window.setTimeout(function () {
        document.querySelectorAll("[data-close-app-dialog]").forEach(function (b) {
          b.addEventListener("click", closeAppDialog);
        });
      }, 0);
    });
  }

  function openFiltersDialog() {
    var checks = honorariosInsurers
      .map(function (id) {
        var on = activeInsurers.has(id) ? " checked" : "";
        var label = id.charAt(0).toUpperCase() + id.slice(1);
        return (
          "<label><input type=\"checkbox\" class=\"filter-ins\" data-ins=\"" +
          id +
          "\"" +
          on +
          " /> " +
          label +
          "</label>"
        );
      })
      .join("");
    openAppDialog(
      "Filtros de tabla",
      "<p>Mostrar filas por aseguradora.</p><div class=\"filter-checks\">" +
        checks +
        "</div>" +
        '<div class="app-dialog-actions">' +
        '<button type="button" class="btn btn-outline" data-close-app-dialog>Cancelar</button>' +
        '<button type="button" class="btn btn-primary" id="filterApply">Aplicar</button></div>'
    );
    window.setTimeout(function () {
      document.querySelectorAll("[data-close-app-dialog]").forEach(function (b) {
        b.addEventListener("click", closeAppDialog);
      });
      var ap = document.getElementById("filterApply");
      if (ap)
        ap.addEventListener("click", function () {
          activeInsurers.clear();
          document.querySelectorAll(".filter-ins").forEach(function (cb) {
            if (cb.checked) activeInsurers.add(cb.getAttribute("data-ins"));
          });
          if (activeInsurers.size === 0) honorariosInsurers.forEach(function (x) { activeInsurers.add(x); });
          applyHonorariosFilters();
          showToast("Filtros aplicados.");
          closeAppDialog();
        });
    }, 0);
  }

  var filtBtn = document.getElementById("honorariosFiltersBtn");
  if (filtBtn) filtBtn.addEventListener("click", openFiltersDialog);

  var hDl = document.getElementById("honorariosDownloadBtn");
  if (hDl) {
    hDl.addEventListener("click", function () {
      showToast("Descargando tabla de cartas (CSV simulado)…");
    });
  }

  var hSet = document.getElementById("honorariosSettingsBtn");
  if (hSet) {
    hSet.addEventListener("click", function () {
      openAppDialog(
        "Configuración de tabla",
        "<p>Columnas visibles, orden y formatos. En esta demo solo confirmamos la acción.</p>" +
          '<div class="app-dialog-actions"><button type="button" class="btn btn-primary" data-close-app-dialog>Aceptar</button></div>'
      );
      window.setTimeout(function () {
        document.querySelectorAll("[data-close-app-dialog]").forEach(function (b) {
          b.addEventListener("click", closeAppDialog);
        });
      }, 0);
    });
  }

  var hEdit = document.getElementById("honorariosEditTableBtn");
  if (hEdit) {
    hEdit.addEventListener("click", function () {
      var wrap = document.getElementById("mainViewHonorarios");
      var tbl = wrap ? wrap.querySelector(".honorarios-table-wrap") : null;
      if (!tbl) return;
      var on = tbl.classList.toggle("honorarios-table--edit-mode");
      showToast(on ? "Modo edición: reordena columnas (demo visual)." : "Modo edición desactivado.");
    });
  }

  var statsPick = document.getElementById("statsPeriodPickerBtn");
  if (statsPick) {
    statsPick.addEventListener("click", function () {
      openAppDialog(
        "Seleccionar periodo",
        "<p>Elige el rango para los gráficos del tablero.</p>" +
          '<label class="module-field">Desde<input type="date" class="module-input" id="stFrom" /></label>' +
          '<label class="module-field">Hasta<input type="date" class="module-input" id="stTo" /></label>' +
          '<div class="app-dialog-actions">' +
          '<button type="button" class="btn btn-outline" data-close-app-dialog>Cancelar</button>' +
          '<button type="button" class="btn btn-primary" id="stApply">Aplicar</button></div>'
      );
      window.setTimeout(function () {
        document.querySelectorAll("[data-close-app-dialog]").forEach(function (b) {
          b.addEventListener("click", closeAppDialog);
        });
        var a = document.getElementById("stApply");
        if (a)
          a.addEventListener("click", function () {
            showToast("Periodo actualizado en el tablero (demo).");
            closeAppDialog();
          });
      }, 0);
    });
  }

  var btnNuevaConsulta = document.getElementById("btnNuevaConsulta");
  if (btnNuevaConsulta) {
    btnNuevaConsulta.addEventListener("click", function () {
      showToast("Formulario de nueva consulta (demo).");
    });
  }

  var btnExportFacturas = document.getElementById("btnExportFacturas");
  if (btnExportFacturas) {
    btnExportFacturas.addEventListener("click", function () {
      showToast("Exportando facturas…");
    });
  }

  var nfGuardar = document.getElementById("nfGuardar");
  if (nfGuardar) {
    nfGuardar.addEventListener("click", function () {
      showToast("Borrador de factura guardado (demo).");
    });
  }

  var btnNuevoProducto = document.getElementById("btnNuevoProducto");
  if (btnNuevoProducto) {
    btnNuevoProducto.addEventListener("click", function () {
      showToast("Alta de producto (demo).");
    });
  }

  var btnGuardarPerfil = document.getElementById("btnGuardarPerfil");
  if (btnGuardarPerfil) {
    btnGuardarPerfil.addEventListener("click", function () {
      showToast("Datos de perfil actualizados (demo).");
    });
  }

  var btnInvitar = document.getElementById("btnInvitarUsuario");
  if (btnInvitar) {
    btnInvitar.addEventListener("click", function () {
      openAppDialog(
        "Invitar usuario",
        "<p>Envía una invitación por correo con rol de operador o solo lectura.</p>" +
          '<label class="module-field">Correo<input type="email" class="module-input" id="invEmail" placeholder="correo@ejemplo.com" /></label>' +
          '<div class="app-dialog-actions">' +
          '<button type="button" class="btn btn-outline" data-close-app-dialog>Cancelar</button>' +
          '<button type="button" class="btn btn-primary" id="invSend">Enviar invitación</button></div>'
      );
      window.setTimeout(function () {
        document.querySelectorAll("[data-close-app-dialog]").forEach(function (b) {
          b.addEventListener("click", closeAppDialog);
        });
        var s = document.getElementById("invSend");
        if (s)
          s.addEventListener("click", function () {
            showToast("Invitación enviada (demo).");
            closeAppDialog();
          });
      }, 0);
    });
  }
})();
