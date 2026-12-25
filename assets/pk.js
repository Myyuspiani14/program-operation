/* Program Kerja — shared behaviour: nav, reveal, counters, program filter, print, live stats. */
(function () {
  "use strict";

  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var head = document.querySelector(".site-head");
  var toggle = document.querySelector(".nav-toggle");

  if (head && toggle) {
    toggle.addEventListener("click", function () {
      var open = head.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Tutup menu navigasi" : "Buka menu navigasi");
      if (!open) closeDrops();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && head.classList.contains("nav-open")) {
        head.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Buka menu navigasi");
        toggle.focus();
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll(".nav a"), function (link) {
      link.addEventListener("click", function () {
        head.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        closeDrops();
      });
    });
  }

  var dropItems = Array.prototype.slice.call(document.querySelectorAll(".nav-item.has-drop"));
  var desktopQuery = window.matchMedia ? window.matchMedia("(min-width: 901px)") : null;

  function setDrop(item, open) {
    item.classList.toggle("is-open", open);
    var button = item.querySelector(".nav-drop-btn");
    if (button) button.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function closeDrops(except) {
    dropItems.forEach(function (item) {
      if (item !== except) setDrop(item, false);
    });
  }

  dropItems.forEach(function (item) {
    var button = item.querySelector(".nav-drop-btn");
    if (!button) return;
    button.addEventListener("click", function (event) {
      event.stopPropagation();
      var willOpen = !item.classList.contains("is-open");
      closeDrops(item);
      setDrop(item, willOpen);
    });
    item.addEventListener("mouseenter", function () {
      if (desktopQuery && desktopQuery.matches) {
        closeDrops(item);
        setDrop(item, true);
      }
    });
    item.addEventListener("mouseleave", function () {
      if (desktopQuery && desktopQuery.matches) setDrop(item, false);
    });
    item.addEventListener("focusout", function (event) {
      if (!desktopQuery || !desktopQuery.matches) return;
      if (event.relatedTarget && item.contains(event.relatedTarget)) return;
      setDrop(item, false);
    });
    item.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && item.classList.contains("is-open")) {
        setDrop(item, false);
        button.focus();
      }
    });
  });

  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || !target.closest || !target.closest(".nav-item.has-drop")) closeDrops();
  });

  function onScroll() {
    if (head) head.classList.toggle("is-scrolled", (window.scrollY || window.pageYOffset || 0) > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function initReveal(root) {
    var elements = root.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || reduce) {
      Array.prototype.forEach.call(elements, function (el) { el.classList.add("in"); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    Array.prototype.forEach.call(elements, function (el) { observer.observe(el); });
  }

  function formatNumber(number) {
    return number.toLocaleString("id-ID");
  }

  var sheetMeta = document.querySelector('meta[name="ee-stats-sheet"]');
  var LIVE_STATS = { sheetUrl: sheetMeta ? sheetMeta.content : "" };
  var liveValues = null;
  var liveRequested = false;
  var MONTHS_ID = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  var STAT_ALIASES = {
    pilar: "pillars", pilar_program: "pillars", jumlah_pilar: "pillars", pillars: "pillars",
    sub_program: "subprograms", sub_program_berjalan: "subprograms", jumlah_sub_program: "subprograms", subprograms: "subprograms",
    bulan: "months", bulan_pendampingan: "months", months: "months",
    serah_terima: "handover", penyerahan: "handover", penyerahan_ke_warga: "handover", diserahkan_ke_warga: "handover", handover: "handover",
    program: "programs", program_berjalan: "programs", jumlah_program: "programs", programs: "programs",
    penerima: "beneficiaries", penerima_manfaat: "beneficiaries", penerima_manfaat_tercatat: "beneficiaries", total_penerima_manfaat: "beneficiaries", beneficiaries: "beneficiaries",
    relawan: "volunteers", relawan_aktif: "volunteers", volunteers: "volunteers",
    divisi: "divisions", divisi_kemanusiaan: "divisions", divisions: "divisions",
    kegiatan_ekonomi: "ecoPrograms", kegiatan_kategori_ekonomi: "ecoPrograms", jumlah_kegiatan_ekonomi: "ecoPrograms",
    penerima_ekonomi: "ecoBeneficiaries", penerima_kegiatan_ekonomi: "ecoBeneficiaries", penerima_manfaat_ekonomi: "ecoBeneficiaries",
    diperbarui: "updated", tanggal: "updated", tanggal_diperbarui: "updated", terakhir_diperbarui: "updated", updated: "updated",
    sumber: "source", source: "source"
  };

  function normaliseKey(value) {
    return String(value).trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  }

  function formatLiveDate(value) {
    var match = String(value).match(/^Date\((\d+),(\d+),(\d+)/);
    if (!match) return String(value);
    return parseInt(match[3], 10) + " " + MONTHS_ID[parseInt(match[2], 10)] + " " + match[1];
  }

  function excelDate(serial) {
    var date = new Date(Date.UTC(1899, 11, 30) + Math.round(serial) * 86400000);
    return date.getUTCDate() + " " + MONTHS_ID[date.getUTCMonth()] + " " + date.getUTCFullYear();
  }

  function cellNumber(cell) {
    if (!cell || cell.v == null) return 0;
    if (typeof cell.v === "number") return cell.v;
    var parsed = parseInt(String(cell.v).replace(/[^\d]/g, ""), 10);
    return isNaN(parsed) ? 0 : parsed;
  }

  function parseFlatStats(rows) {
    var values = {};
    rows.forEach(function (row) {
      var cells = row.c || [];
      var pair = [];
      for (var i = 0; i < cells.length && pair.length < 2; i++) {
        if (cells[i] && cells[i].v != null && String(cells[i].v).trim() !== "") pair.push(cells[i]);
      }
      if (pair.length < 2) return;
      var key = STAT_ALIASES[normaliseKey(pair[0].v)];
      if (!key) return;
      if (key !== "source" && key !== "updated" && !String(pair[1].v).replace(/[^\d]/g, "")) return;
      values[key] = pair[1].v;
    });
    return values;
  }

  function parsePillarTable(rows) {
    var result = {};
    var start = -1;
    rows.forEach(function (row, index) {
      if (start >= 0) return;
      (row.c || []).forEach(function (cell) {
        if (start < 0 && cell && cell.v != null && normaliseKey(cell.v) === "rekap_per_pilar_program") start = index;
      });
    });
    if (start < 0) return result;

    var header = -1;
    var pilarCol = 0;
    for (var i = start + 1; i < rows.length && header < 0; i++) {
      var cells = rows[i].c || [];
      for (var j = 0; j < cells.length; j++) {
        if (cells[j] && cells[j].v != null && normaliseKey(cells[j].v) === "pilar_program") {
          header = i;
          pilarCol = j;
          break;
        }
      }
    }
    if (header < 0) return result;

    var totals = { programs: 0, beneficiaries: 0, volunteers: 0 };
    for (var r = header + 1; r < rows.length; r++) {
      var rowCells = rows[r].c || [];
      var nameCell = rowCells[pilarCol];
      var name = nameCell && nameCell.v != null ? String(nameCell.v) : "";
      var key = normaliseKey(name);
      if (!key) continue;
      if (key === "total") break;
      var programCount = cellNumber(rowCells[pilarCol + 1]);
      totals.programs += programCount;
      totals.beneficiaries += cellNumber(rowCells[pilarCol + 2]);
      totals.volunteers += cellNumber(rowCells[pilarCol + 3]);
      if (key.indexOf("economic") === 0 || key.indexOf("ekonomi") === 0) {
        result.ecoPrograms = programCount;
        result.ecoBeneficiaries = cellNumber(rowCells[pilarCol + 2]);
      }
    }
    if (totals.programs) result.programs = totals.programs;
    if (totals.beneficiaries) result.beneficiaries = totals.beneficiaries;
    if (totals.volunteers) result.volunteers = totals.volunteers;
    return result;
  }

  function labelIndex(labels, names, except) {
    for (var i = 0; i < labels.length; i++) {
      var key = normaliseKey(labels[i]);
      if (!key) continue;
      if (except && key.indexOf(except) !== -1) continue;
      if (names.indexOf(key) !== -1) return i;
    }
    return -1;
  }

  function parseLogDate(cell) {
    if (!cell || cell.v == null) return null;
    var value = String(cell.v);
    var gviz = value.match(/^Date\((\d+),(\d+),(\d+)/);
    if (gviz) {
      var gvizYear = +gviz[1];
      if (gvizYear < 2000 || gvizYear > 2100) return null;
      return new Date(Date.UTC(gvizYear, +gviz[2], +gviz[3]));
    }
    var parts = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!parts) return null;
    var year = +parts[3];
    if (year < 2000 || year > 2100) return null;
    return new Date(Date.UTC(year, +parts[2] - 1, +parts[1]));
  }

  // Layout "log aktivitas": satu baris per kegiatan, total dihitung di klien.
  function parseActivityLog(rows, cols) {
    if (!rows || !rows.length) return null;
    var labels = [];
    (cols || []).forEach(function (col) { labels.push(col && col.label != null ? String(col.label) : ""); });
    var pilarCol = labelIndex(labels, ["pilar_program"]);
    var nameCol = labelIndex(labels, ["nama_program"]);
    var benCol = labelIndex(labels, ["beneficiaries_per_jiwa", "beneficiaries", "penerima_manfaat"], "keterangan");
    var relCol = labelIndex(labels, ["relawan", "volunteers"]);
    var dateCol = labelIndex(labels, ["tanggal", "tanggal_kegiatan"]);
    if (pilarCol < 0 || nameCol < 0 || benCol < 0) return null;

    var values = { programs: 0, beneficiaries: 0, volunteers: 0, ecoPrograms: 0, ecoBeneficiaries: 0 };
    var latest = null;
    rows.forEach(function (row) {
      var cells = row.c || [];
      var nameCell = cells[nameCol];
      if (!nameCell || nameCell.v == null) return;
      var name = normaliseKey(nameCell.v);
      if (!name || name === "nama_program") return;
      values.programs += 1;
      var ben = cellNumber(cells[benCol]);
      values.beneficiaries += ben;
      if (relCol >= 0) values.volunteers += cellNumber(cells[relCol]);
      var pilarCell = cells[pilarCol];
      if (pilarCell && pilarCell.v != null) {
        var pilar = normaliseKey(pilarCell.v);
        if (pilar.indexOf("economic") === 0 || pilar.indexOf("ekonomi") === 0) {
          values.ecoPrograms += 1;
          values.ecoBeneficiaries += ben;
        }
      }
      if (dateCol >= 0) {
        var date = parseLogDate(cells[dateCol]);
        if (date && (!latest || date > latest)) latest = date;
      }
    });
    if (values.programs < 5) return null;
    if (latest) values.updated = latest.getUTCDate() + " " + MONTHS_ID[latest.getUTCMonth()] + " " + latest.getUTCFullYear();
    return values;
  }

  function parseSheetDate(rows) {
    var serial = null;
    var rawDate = "";
    rows.forEach(function (row) {
      var cells = row.c || [];
      for (var i = 0; i < cells.length; i++) {
        var cell = cells[i];
        if (!cell || cell.v == null || normaliseKey(cell.v) !== "tanggal_data_otomatis") continue;
        for (var j = i + 1; j < cells.length; j++) {
          if (cells[j] && cells[j].v != null && String(cells[j].v).trim() !== "") {
            var numeric = Number(cells[j].v);
            if (typeof cells[j].v === "number" || (!isNaN(numeric) && numeric > 20000 && numeric < 80000)) serial = numeric;
            else rawDate = String(cells[j].v);
            break;
          }
        }
        return;
      }
    });
    return serial !== null ? excelDate(serial) : rawDate;
  }

  function applyLiveStats() {
    if (!liveValues) return;
    Array.prototype.forEach.call(document.querySelectorAll("[data-live]"), function (el) {
      var key = el.getAttribute("data-live");
      if (!(key in liveValues)) return;
      var value = liveValues[key];
      if (key === "updated") {
        el.textContent = formatLiveDate(value);
        return;
      }
      var number = parseInt(String(value).replace(/[^\d]/g, ""), 10);
      if (isNaN(number)) {
        el.textContent = String(value);
        return;
      }
      el.setAttribute("data-count", String(number));
      el.textContent = formatNumber(number);
    });
    var source = document.querySelector("[data-live-source]");
    if (source) source.textContent = liveValues.source ? String(liveValues.source) : "spreadsheet program — otomatis";
    var dot = document.getElementById("liveDot");
    if (dot) dot.hidden = false;
  }

  function sheetEndpoint() {
    var raw = (LIVE_STATS.sheetUrl || "").trim();
    if (!raw) return "";
    var idMatch = raw.match(/\/spreadsheets\/d\/([A-Za-z0-9_-]+)/);
    var id = idMatch ? idMatch[1] : raw;
    var gidMatch = raw.match(/[?&#]gid=(\d+)/);
    var url = "https://docs.google.com/spreadsheets/d/" + encodeURIComponent(id) + "/gviz/tq?tqx=responseHandler:__eeStats";
    if (gidMatch) url += "&gid=" + gidMatch[1];
    return url;
  }

  function loadLiveStats() {
    if (liveRequested) return;
    if (!document.querySelector("[data-live]")) return;
    var url = sheetEndpoint();
    if (!url) return;
    liveRequested = true;
    var script = document.createElement("script");
    var timer = setTimeout(cleanup, 10000);
    function cleanup() {
      clearTimeout(timer);
      if (script.parentNode) script.parentNode.removeChild(script);
      try { delete window.__eeStats; } catch (error) { window.__eeStats = undefined; }
    }
    window.__eeStats = function (payload) {
      var table = payload && payload.table;
      var rows = table && table.rows;
      if (!rows) { cleanup(); return; }
      var values = parseActivityLog(rows, table.cols);
      if (!values) {
        values = parseFlatStats(rows);
        var pillarStats = parsePillarTable(rows);
        Object.keys(pillarStats).forEach(function (key) { values[key] = pillarStats[key]; });
        if (pillarStats.programs) values.source = "tab Dashboard spreadsheet";
        var sheetDate = parseSheetDate(rows);
        if (sheetDate) values.updated = sheetDate;
      }
      cleanup();
      if (!Object.keys(values).length) return;
      liveValues = values;
      applyLiveStats();
    };
    script.src = url;
    script.async = true;
    script.onerror = cleanup;
    document.head.appendChild(script);
  }

  function animateCounter(el) {
    var end = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(end)) return;
    if (reduce) { el.textContent = formatNumber(end); return; }
    var start = null;
    var duration = 1100;
    el.textContent = "0";
    function tick(now) {
      if (start === null) start = now;
      var progress = Math.min(1, Math.max(0, (now - start) / duration));
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatNumber(Math.round(end * eased));
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = formatNumber(end);
    }
    requestAnimationFrame(tick);
  }

  function initCounters(root) {
    var counters = root.querySelectorAll("[data-count]");
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      Array.prototype.forEach.call(counters, function (el) { observer.observe(el); });
    } else {
      Array.prototype.forEach.call(counters, function (el) {
        el.textContent = formatNumber(parseInt(el.getAttribute("data-count"), 10));
      });
    }
  }

  function initFilter() {
    var chips = document.querySelectorAll("[data-filter]");
    var groups = document.querySelectorAll(".dir-div[data-division]");
    if (!chips.length || !groups.length) return;
    Array.prototype.forEach.call(chips, function (chip) {
      chip.addEventListener("click", function () {
        var value = chip.getAttribute("data-filter");
        Array.prototype.forEach.call(chips, function (other) {
          var on = other === chip;
          other.classList.toggle("is-active", on);
          other.setAttribute("aria-pressed", on ? "true" : "false");
        });
        Array.prototype.forEach.call(groups, function (group) {
          var show = value === "all" || group.getAttribute("data-division") === value;
          if (show) group.removeAttribute("hidden");
          else group.setAttribute("hidden", "");
        });
      });
    });
  }

  function initPrint() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-print]"), function (button) {
      button.addEventListener("click", function () { window.print(); });
    });
  }

  function initFan() {
    var fans = document.querySelectorAll("[data-fan]");
    if (!fans.length) return;
    Array.prototype.forEach.call(fans, function (fan) {
      var stage = fan.querySelector("[data-fan-stage]");
      var cards = Array.prototype.slice.call(fan.querySelectorAll("[data-fan-card]"));
      if (!stage || cards.length < 2) return;
      var total = cards.length;
      var cur = 0;
      var curEl = fan.querySelector("[data-fan-cur]");
      var nameEl = fan.querySelector("[data-fan-name]");
      var divEl = fan.querySelector("[data-fan-div]");
      var prev = fan.querySelector("[data-fan-prev]");
      var next = fan.querySelector("[data-fan-next]");

      var mapRoot = fan.closest ? fan.closest("[data-divmap]") : null;
      var mapDetail = mapRoot ? mapRoot.querySelector("[data-divmap-detail]") : null;
      var mapToggle = mapRoot ? mapRoot.querySelector("[data-divmap-toggle]") : null;
      var mapToggleLabel = mapToggle ? mapToggle.querySelector("[data-divmap-toggle-label]") : null;
      var mapPanels = mapDetail ? Array.prototype.slice.call(mapDetail.querySelectorAll("[data-div-panel]")) : [];
      var mapOpen = false;

      function pad(value) { return (value < 10 ? "0" : "") + value; }

      function offsetOf(index) {
        var off = index - cur;
        if (off > total / 2) off -= total;
        if (off < -total / 2) off += total;
        return off;
      }

      function clearDelays() {
        cards.forEach(function (card) { card.style.transitionDelay = ""; });
      }

      function paint() {
        cards.forEach(function (card, index) {
          var off = offsetOf(index);
          var clamped = String(Math.max(-5, Math.min(5, off)));
          if (card.getAttribute("data-off") !== clamped) card.setAttribute("data-off", clamped);
          if (Math.abs(off) > 2) {
            card.setAttribute("tabindex", "-1");
            card.setAttribute("aria-hidden", "true");
          } else {
            card.removeAttribute("tabindex");
            card.removeAttribute("aria-hidden");
          }
          if (off === 0) card.setAttribute("aria-current", "true");
          else card.removeAttribute("aria-current");
        });
        var active = cards[cur];
        if (curEl) {
          var num = parseInt(active.getAttribute("data-num"), 10);
          curEl.textContent = pad(isNaN(num) ? cur + 1 : num);
        }
        if (nameEl) nameEl.textContent = active.getAttribute("data-name") || "";
        if (divEl) divEl.textContent = active.getAttribute("data-div") || "";
        if (mapDetail) syncDetail();
      }

      function syncDetail() {
        var slug = cards[cur].getAttribute("data-div-slug") || "";
        mapPanels.forEach(function (panel) {
          if (mapOpen && panel.getAttribute("data-div-panel") === slug) panel.removeAttribute("hidden");
          else panel.setAttribute("hidden", "");
        });
        cards.forEach(function (card, index) {
          card.setAttribute("aria-expanded", (mapOpen && index === cur) ? "true" : "false");
        });
        if (mapToggle) mapToggle.setAttribute("aria-expanded", mapOpen ? "true" : "false");
        if (mapToggleLabel) mapToggleLabel.textContent = mapOpen ? "Tutup detail" : "Lihat detail divisi";
      }

      function scrollPageTo(rectTop) {
        var top = rectTop + (window.pageYOffset || document.documentElement.scrollTop || 0) - 90;
        if (top < 0) top = 0;
        try { window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" }); }
        catch (e) { window.scrollTo(0, top); }
      }

      function openDetail(index) {
        if (!mapDetail) return;
        if (typeof index === "number") cur = ((index % total) + total) % total;
        mapOpen = true;
        clearDelays();
        mapDetail.removeAttribute("hidden");
        paint();
        var rect = mapDetail.getBoundingClientRect();
        if (rect.top > window.innerHeight - 160 || rect.top < 70) scrollPageTo(rect.top);
      }

      function closeDetail(backToFan) {
        if (!mapDetail) return;
        mapOpen = false;
        mapDetail.setAttribute("hidden", "");
        paint();
        if (backToFan) {
          scrollPageTo(fan.getBoundingClientRect().top);
          try { cards[cur].focus({ preventScroll: true }); } catch (e) { cards[cur].focus(); }
        }
      }

      function go(step) {
        cur = (cur + step + total) % total;
        clearDelays();
        paint();
      }

      fan.classList.add("is-ready");
      if (mapDetail) mapDetail.setAttribute("hidden", "");
      paint();

      if (mapDetail) {
        cards.forEach(function (card, index) {
          card.addEventListener("click", function () {
            if (mapOpen && offsetOf(index) === 0) closeDetail(false);
            else openDetail(index);
          });
        });
        if (mapToggle) mapToggle.addEventListener("click", function () {
          if (mapOpen) closeDetail(false);
          else openDetail(cur);
        });
        Array.prototype.forEach.call(mapRoot.querySelectorAll("[data-divmap-close]"), function (button) {
          button.addEventListener("click", function () { closeDetail(true); });
        });
      }

      cards.forEach(function (card, index) {
        card.addEventListener("focus", function () {
          if (offsetOf(index) !== 0) { cur = index; clearDelays(); paint(); }
        });
      });

      var live = false;
      function activate() {
        if (live) return;
        live = true;
        cards.forEach(function (card, index) {
          card.style.transitionDelay = (Math.min(Math.abs(offsetOf(index)), 4) * 45) + "ms";
        });
        fan.classList.add("is-live");
        setTimeout(clearDelays, 1200);
      }

      if (!("IntersectionObserver" in window) || reduce) activate();
      else {
        var observer = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) { activate(); observer.disconnect(); }
          });
        }, { threshold: 0.2 });
        observer.observe(fan);
      }

      if (prev) prev.addEventListener("click", function () { go(-1); });
      if (next) next.addEventListener("click", function () { go(1); });

      fan.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft") { event.preventDefault(); go(-1); }
        else if (event.key === "ArrowRight") { event.preventDefault(); go(1); }
        else if (event.key === "Escape" && mapOpen) { closeDetail(true); }
      });
      if (mapDetail) mapDetail.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && mapOpen) { event.preventDefault(); closeDetail(true); }
      });

      var touch = null;
      var swiped = false;
      stage.addEventListener("touchstart", function (event) {
        if (event.touches.length !== 1) { touch = null; return; }
        touch = { x: event.touches[0].clientX, y: event.touches[0].clientY };
        swiped = false;
      }, { passive: true });
      stage.addEventListener("touchend", function (event) {
        if (!touch) return;
        var point = event.changedTouches && event.changedTouches[0];
        var dx = point ? point.clientX - touch.x : 0;
        var dy = point ? point.clientY - touch.y : 0;
        touch = null;
        if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
          swiped = true;
          go(dx < 0 ? 1 : -1);
        }
      });
      stage.addEventListener("click", function (event) {
        if (swiped) { swiped = false; event.preventDefault(); event.stopPropagation(); }
      }, true);
    });
  }

  initReveal(document);
  initCounters(document);
  initFilter();
  initPrint();
  initFan();
  loadLiveStats();
})();
