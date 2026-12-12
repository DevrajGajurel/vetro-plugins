// =============================================================================
// shared/panel-core.js - the common panel script (part of the shared library).
//
// WHAT THIS IS
//   The browser-side plumbing every Vetro panel needs: the $ helper, the common
//   EN/PT translation table (T) and tr()/applyText(), the api() fetch wrapper and
//   act() button feedback, toast()/note()/confirmHere(), the section icons, the
//   fillSel/fillMode/fillSound/range controls, the header/preview painters and
//   the top-level tab wiring (switch / previous-next / module visibility).
//   It is a JS fragment meant to run INSIDE the panel's own IIFE (it shares that
//   scope with the Shard-specific renderers and wiring).
//
//   Each Shard adds its own strings with `T.en.key = ...` / `T.pt.key = ...` and
//   its own icons with `ICON.key = ...` from its ui.src.html, right after this
//   fragment. The Shard also declares the `fill`/`body`/`save`/`state` functions
//   this fragment's `test`/`applyTabVisibility` call.
//
// HOW TO COPY IT INTO ANOTHER SHARD
//   Copy this file next to your panel and inline it at the top of your own
//   <script> IIFE, before the Shard-specific functions that use these helpers.
// =============================================================================
  var $ = function (id) { return document.getElementById(id); };
  var T = {
    en: {
      saveAll:"Save all", tabPrev:"Previous", tabNext:"Next", unsaved:"Unsaved changes", savedAt:"Saved at ",
      tabWork:"Work", styleCard:"Banner style", tabSettings:"Settings", tabSystem:"System",
      techApi:"API and examples", noAnswer:"No answer from the Shard: open the panel again",
      modules:"Modules", seconds:"Banner (s)", mode:"Mode",
      style:"Style", sound:"Sound", test:"Test", save:"Save",
      saved:"Saved.", lastMsg:"Casted", lastSentTv:"Casted", checkCard:"Queue", ncCard:"Notification Center", noneyet:"Nothing yet.", checked:"Last check: ",
      err:"Error: ", sent:"Test sent.", loading:"Loading...",
      add:"Add", mode_banner:"Samsung", mode_full:"Full screen", mode_overlay:"Bar", mode_ticker:"News ticker", mode_both:"Both", mode_glass:"Glass bar", mode_panel:"Panel",
      volume:"Volume", ncDefault:"Notification Center default",
      lead:"Alerts on the TV, sent through the Notification Center.", preview:"Preview",
      stateTitle:"State", shard:"Shard", stateShardNote:"This panel", stateNcNote:"Banners on the TV", stateLogNote:"Recent events",
      thRoute:"Route", thUse:"Use", routeLast:"Public state, no key",
      routeTest:"Send one test banner", routePoll:"Check one module now", routeClear:"Empty the log",
      close:"Close", del:"Delete", cancel:"Cancel",
      generalCard:"General", appearanceCard:"Appearance and duration", soundCard:"Sound", backupCard:"Backup",
      cfgShow:"Show config", cfgCopy:"Copy", cfgLoad:"Load config", cfgPaste:"Paste configuration (JSON)", cfgShown:"Config shown below.", cfgCopied:"Config copied.", cfgLoaded:"Config loaded.", cfgInvalid:"Invalid JSON.",
      resetCfg:"Reset", resetNote:"Reset discards edits in this panel and reloads what the Shard has saved.", settingsWord:"all settings", statusTitle:"Status", depTitle:"Dependencies", depNote:"Hub, app and service", linkTitle:"Connection", linkNote:"Panel to Shard",
      styleInSettings:"Banner style, sound and volume are in Settings.",
      chipActive:"Alerts active", chipIdle:"No modules on", chipOnline:"Connected", chipRetry:"Try again", chipLoading:"Loading...", depFallback:"NC ?"
    },
    pt: {
      saveAll:"Guardar tudo", tabPrev:"Anterior", tabNext:"Seguinte", unsaved:"Altera\u00E7\u00F5es por guardar", savedAt:"Guardado \u00E0s ",
      tabWork:"Trabalho", styleCard:"Estilo dos avisos", tabSettings:"Defini\u00E7\u00F5es", tabSystem:"Sistema",
      techApi:"API e exemplos", noAnswer:"Sem resposta do Shard: abra o painel novamente",
      modules:"M\u00F3dulos", seconds:"Banner (s)", mode:"Modo",
      style:"Estilo", sound:"Som", test:"Teste", save:"Guardar",
      saved:"Guardado.", lastMsg:"Emitido", lastSentTv:"Emitido", checkCard:"Fila", ncCard:"Notification Center", noneyet:"Ainda nada.", checked:"\u00DAltima verifica\u00E7\u00E3o: ",
      err:"Erro: ", sent:"Teste enviado.", loading:"A carregar...",
      add:"Adicionar", mode_banner:"Samsung", mode_full:"Ecr\u00E3 inteiro", mode_overlay:"Barra", mode_ticker:"Ticker de notícias", mode_both:"Ambos", mode_glass:"Barra de vidro", mode_panel:"Painel",
      volume:"Volume", ncDefault:"Predefini\u00E7\u00E3o do Notification Center",
      lead:"Avisos na TV, enviados pelo Notification Center.", preview:"Pr\u00E9-visualiza\u00E7\u00E3o",
      stateTitle:"Estado", shard:"Shard", stateShardNote:"Este painel", stateNcNote:"Avisos na TV", stateLogNote:"Eventos recentes",
      thRoute:"Rota", thUse:"Uso", routeLast:"Estado p\u00FAblico, sem chave",
      routeTest:"Enviar um aviso de teste", routePoll:"Verificar um m\u00F3dulo agora", routeClear:"Esvaziar o registo",
      close:"Fechar", del:"Apagar", cancel:"Cancelar",
      generalCard:"Geral", appearanceCard:"Aspeto e dura\u00E7\u00E3o", soundCard:"Som", backupCard:"C\u00F3pia",
      cfgShow:"Mostrar config", cfgCopy:"Copiar", cfgLoad:"Carregar config", cfgPaste:"Colar configura\u00E7\u00E3o (JSON)", cfgShown:"Config apresentada abaixo.", cfgCopied:"Config copiada.", cfgLoaded:"Config carregada.", cfgInvalid:"JSON inv\u00E1lido.",
      resetCfg:"Repor", resetNote:"Repor descarta as altera\u00E7\u00F5es neste painel e recarrega o que o Shard guardou.", settingsWord:"todas as defini\u00E7\u00F5es", statusTitle:"Estado", depTitle:"Depend\u00EAncias", depNote:"Hub, app e servi\u00E7o", linkTitle:"Liga\u00E7\u00E3o", linkNote:"Painel ao Shard",
      styleInSettings:"O estilo do aviso, o som e o volume est\u00E3o em Defini\u00E7\u00F5es.",
      chipActive:"Avisos ativos", chipIdle:"Sem m\u00F3dulos", chipOnline:"Ligado", chipRetry:"Tentar outra vez", chipLoading:"A carregar...", depFallback:"NC ?"
    }
  };
  var lang = "en", cfg = null, dirty = false, lastSaveAt = 0;
  var linkOK = false, linkFailed = false;
  function updateSaveState() {
    var e = $("save-state");
    if (!e) { return; }
    if (dirty) { e.textContent = tr("unsaved"); e.className = "msg err"; }
    else {
      e.textContent = lastSaveAt ? (tr("savedAt") + new Date(lastSaveAt).toLocaleTimeString()) : "";
      e.className = "msg ok";
    }
  }
  // The panel is served at /plugins/<id>/api/ui (or .../s/<session>/api/ui), so the API lives in the
  // same folder. A relative "api/state" resolved to .../api/api/state and every request 404ed.
  var BASE = (function () {
    var p = String((window.location && window.location.pathname) || "").replace(/\/ui\/?$/, "/");
    return p.slice(-1) === "/" ? p : p + "/";
  })();

  function tr(k) { return (T[lang] && T[lang][k]) || T.en[k] || k; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function applyText() {
    var i, els = document.querySelectorAll("[data-t]");
    for (i = 0; i < els.length; i++) { els[i].textContent = tr(els[i].getAttribute("data-t")); }
    $("l-en").className = lang === "en" ? "on" : "";
    $("l-pt").className = lang === "pt" ? "on" : "";
    $("l-en").setAttribute("aria-pressed", lang === "en" ? "true" : "false");
    $("l-pt").setAttribute("aria-pressed", lang === "pt" ? "true" : "false");
  }
  var toastTimer = null, lastState = null;
  // Success floats at the bottom for 4 s; an error stays next to the control (Vetro 0.19.0).
  function toast(msg) {
    var e = $("toast");
    if (!e || !msg) { return; }
    e.textContent = msg; e.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { e.hidden = true; }, 4000);
  }
  function note(id, msg, cls) {
    var e = $(id);
    if (!e) { return; }
    if (cls === "ok") { e.textContent = ""; e.className = "msg"; toast(msg); }
    else { e.textContent = msg || ""; e.className = "msg " + (cls || ""); }
  }
  function say(msg, cls) { note("add-msg", msg, cls); }

  // Inline amber confirmation: Cancel has focus and Escape cancels (no centered dialog in the sandbox).
  function confirmHere(btn, name, run) {
    var old = document.querySelector(".inline-confirm"), box = document.createElement("div"),
      p = document.createElement("p"), row = document.createElement("div"),
      yes = document.createElement("button"), no = document.createElement("button"), host = btn.parentNode;
    if (old && old.parentNode) { old.parentNode.removeChild(old); }
    box.className = "inline-confirm"; box.setAttribute("role", "group");
    p.textContent = tr("del") + " " + name + "?"; p.id = "confirm-q";
    box.setAttribute("aria-labelledby", p.id);
    row.className = "row";
    yes.type = "button"; yes.className = "warnbtn"; yes.textContent = tr("del");
    no.type = "button"; no.textContent = tr("cancel");
    function close() { if (box.parentNode) { box.parentNode.removeChild(box); } }
    function back() { close(); if (btn && btn.focus) { btn.focus(); } }
    yes.addEventListener("click", function () { close(); run(); });
    no.addEventListener("click", back);
    box.addEventListener("keydown", function (e) { if (e.key === "Escape" || e.keyCode === 27) { back(); } });
    row.appendChild(yes); row.appendChild(no); box.appendChild(p); box.appendChild(row);
    if (host && host.parentNode) { host.parentNode.insertBefore(box, host.nextSibling); }
    no.focus();
  }
  // The icons follow the dashboard's sectionIcons: 26 px, stroke --accent, translated title in a span.
  // Shard-specific icons (clubs, sources, wpTitle, civSources) are added by each Shard's ui.src.html.
  var ICON = {
    techApi:"<path d=\"M9 7l-5 5 5 5M15 7l5 5-5 5\"/>"
  };
  function sectionIcons() {
    var list = document.querySelectorAll("details.sec > summary"), i, j, key, sum, kids, span;
    for (i = 0; i < list.length; i++) {
      sum = list[i];
      if (sum.getAttribute("data-icon")) { continue; }
      key = sum.getAttribute("data-t");
      kids = sum.children;
      if (!key) {
        for (j = 0; j < kids.length; j++) { if (kids[j].getAttribute("data-t")) { key = kids[j].getAttribute("data-t"); break; } }
      }
      if (!key || !ICON[key]) { continue; }
      sum.setAttribute("data-icon", key);
      if (kids.length) { sum.insertAdjacentHTML("afterbegin", '<svg class="section-icon" viewBox="0 0 24 24" aria-hidden="true">' + ICON[key] + "</svg>"); continue; }
      span = document.createElement("span"); span.setAttribute("data-t", key); span.textContent = sum.textContent;
      sum.removeAttribute("data-t"); sum.innerHTML = '<svg class="section-icon" viewBox="0 0 24 24" aria-hidden="true">' + ICON[key] + "</svg>";
      sum.appendChild(span);
    }
  }
  function markGroups() {
    var cards = document.querySelectorAll(".card"), i, j, kids;
    for (i = 0; i < cards.length; i++) {
      kids = cards[i].children;
      for (j = 0; j < kids.length; j++) {
        if (kids[j].tagName === "DETAILS" && /\bsec\b/.test(kids[j].className)) { cards[i].className += " groups"; break; }
      }
    }
  }
  // The only header chip is the version; a connection failure shows a "Try again" chip.
  function updateHeader() {
    var e = $("chip-link");
    if (!e) { return; }
    e.hidden = !linkFailed;
    if (linkFailed) { e.textContent = tr("chipRetry"); e.className = "chip bad"; }
  }
  function paintPreview() {
    if (!cfg) { return; }
    var lm = ["sport", "news", "weather", "civ"], lj, li, lg, le, lx;
    for (lj = 0; lj < lm.length; lj++) {
      lx = $("last-" + lm[lj]); if (!lx) { continue; }
      lg = (lastState && lastState.log) || []; le = null;
      for (li = 0; li < lg.length; li++) { if (lg[li].mod === lm[lj] && lg[li].kind !== "poll" && lg[li].kind !== "error") { le = lg[li]; break; } }
      lx.textContent = le ? (new Date(le.at).toLocaleTimeString() + " - " + le.text) : tr("noneyet");
    }
    var ck = ["sport", "news", "weather", "civ"], cj, cx, cs;
    for (cj = 0; cj < ck.length; cj++) {
      cx = $("chk-" + ck[cj]); if (!cx) { continue; }
      cs = (lastState && lastState.status && lastState.status[ck[cj]]) || null;
      cx.textContent = cs && cs.next ? (new Date(cs.next).toLocaleTimeString() + (cs.source ? " - " + cs.source : "")) : tr("noneyet");
    }
    updateHeader();
  }
  function api(path, body) {
    var opt = { method: body ? "POST" : "GET", cache: "no-store" };
    if (body) { opt.headers = { "Content-Type": "application/json" }; opt.body = JSON.stringify(body); }
    return fetch(BASE + path, opt).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok) { throw new Error((j && j.error) || ("HTTP " + r.status)); }
        return j;
      });
    }, function () { throw new Error(tr("noAnswer")); });
  }
  function act(btn, promise) {
    if (!btn || btn.disabled) { return; }
    var old = btn.textContent;
    btn.disabled = true; btn.textContent = tr("loading");
    promise.then(function () { btn.className = btn.className.replace(/ fail| done/g, "") + " done"; })
      .catch(function (e) { btn.className = btn.className.replace(/ fail| done/g, "") + " fail"; say(tr("err") + e.message, "err"); })
      .then(function () { btn.disabled = false; btn.textContent = old; });
  }
  function fillSel(el, list, value) {
    el.innerHTML = (list || []).map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.name || x.label) + "</option>"; }).join("");
    if (value) { el.value = value; }
  }
  function fillMode(el, value) {
    // The hub draws "overlay" as the glass bar, so only the glass bar is offered.
    var list = ((cfg && cfg.modes) || ["banner", "full", "glass"]).filter(function (id) { return id !== "overlay" && id !== "both"; });
    if (value === "overlay") { value = "glass"; }
    el.innerHTML = [""].concat(list).map(function (id) {
      return '<option value="' + id + '">' + (id === "" ? esc(tr("ncDefault")) : esc(tr("mode_" + id))) + "</option>";
    }).join("");
    el.value = value || "";
  }
  // The hub publishes its sound list in /api/state (cfg.sounds). The first, empty option means
  // "Notification Center default": the field is then omitted from the config/notify payload.
  function fillSound(el, value) {
    var list = (cfg && cfg.sounds) || [];
    el.innerHTML = [""].concat(list).map(function (id) {
      return '<option value="' + esc(id) + '">' + (id === "" ? esc(tr("ncDefault")) : esc(id)) + "</option>";
    }).join("");
    el.value = value || "";
  }
  function range(id, value) { $(id).value = value; $(id + "v").textContent = value === 0 ? tr("ncDefault") : value; }

  // ---- top-level tab wiring (generic; the module switches carry the Shard's own module ids) ----
  var tabs = document.querySelectorAll(".tabs button");
  function currentTab() {
    for (var i = 0; i < tabs.length; i++) { if (tabs[i].className.indexOf("on") >= 0) { return i; } }
    return 0;
  }
  // A module switch hides its tab but never clears its configuration. A name without a matching
  // module switch (e.g. a Shard that has no such module) is always visible.
  function worktabEnabled(name) {
    var el = $("m-" + name);
    return el ? !!el.checked : true;
  }
  function updatePaneState() {
    var i, name, active = tabs[currentTab()].getAttribute("data-tab"), pane;
    for (i = 0; i < tabs.length; i++) {
      name = tabs[i].getAttribute("data-tab");
      tabs[i].hidden = !worktabEnabled(name);
      tabs[i].setAttribute("aria-selected", name === active ? "true" : "false");
      tabs[i].tabIndex = name === active ? 0 : -1;
      pane = $(tabs[i].getAttribute("aria-controls"));
      if (pane) { pane.hidden = name !== active; }
    }
  }
  function applyTabVisibility() {
    var i, active = tabs[currentTab()].getAttribute("data-tab"), firstVisible = -1;
    for (i = 0; i < tabs.length; i++) {
      if (worktabEnabled(tabs[i].getAttribute("data-tab")) && firstVisible < 0) { firstVisible = i; }
    }
    if (!worktabEnabled(active)) { switchTab(firstVisible < 0 ? 0 : firstVisible); }
    else { updatePaneState(); }
  }
  function stepTab(delta) { switchTab(currentTab() + delta); }
  function switchTab(idx) {
    if (idx < 0) { idx = tabs.length - 1; }
    if (idx >= tabs.length) { idx = 0; }
    var paneId = tabs[idx].getAttribute("aria-controls"), panes = document.querySelectorAll(".tab"), i;
    for (i = 0; i < tabs.length; i++) { tabs[i].className = i === idx ? "on" : ""; }
    for (i = 0; i < panes.length; i++) { panes[i].className = panes[i].id === paneId ? "tab on" : "tab"; }
    updatePaneState();
    window.scrollTo(0, 0);
  }
  function wireTabs(list, fn) {
    var i;
    for (i = 0; i < list.length; i++) {
      list[i].addEventListener("click", function () {
        for (var j = 0; j < list.length; j++) { if (list[j] === this) { fn(j); return; } }
      });
      list[i].addEventListener("keydown", function (e) {
        var j, pos = -1;
        for (j = 0; j < list.length; j++) { if (list[j] === this) { pos = j; } }
        if (pos < 0) { return; }
        if (e.key === "ArrowRight" || e.keyCode === 39) { fn((pos + 1) % list.length); }
        else if (e.key === "ArrowLeft" || e.keyCode === 37) { fn((pos - 1 + list.length) % list.length); }
      });
    }
  }
  wireTabs(tabs, switchTab);
