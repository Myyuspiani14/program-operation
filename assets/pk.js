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
  var LIVE_SHEET_FALLBACK = "1ZKSnYvyTHJoxGEMqOOwfSo9qP2fclMUs_q7cCOMSm-U";
  var FALLBACK_PILARS = [
    "Desa Berkarya", "Pemuda Bertumbuh", "UMKM Berkembang", "Rumah Karya Kriya", "Inklusi Mandiri",
    "Health", "WASH", "Lingkungan", "Operasi Makan Gratis", "Box of Happiness", "Ekspedisi 100 Kubah",
    "Lentera Indonesia", "Quran for Peace", "Water & Clean Water Access", "Education & Child Development",
    "Gaza Recovery & Reconstruction", "Daily Needs & Food Assistance", "Medical & Disability Support",
    "Winter & Emergency Shelter Support"
  ];
  var RAW_COLS = {
    mfa: { pilar: 3, program: 4, prov: 11, negara: 12, kriteria: 18, ben: 21, rel: 22 },
    pal: { pilar: 3, program: 4, prov: -1, negara: 8, kriteria: 12, ben: 15, rel: 16 }
  };

  function formatLiveDate(value) {
    var match = String(value).match(/^Date\((\d+),(\d+),(\d+)/);
    if (!match) return String(value);
    return parseInt(match[3], 10) + " " + MONTHS_ID[parseInt(match[2], 10)] + " " + match[1];
  }

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function cTxt(c) {
    if (!c) return "";
    var v = c.f != null ? c.f : (c.v != null ? c.v : "");
    return String(v).trim();
  }

  function cNum(c) {
    if (!c) return 0;
    if (typeof c.v === "number") return c.v;
    var raw = c.v != null ? c.v : (c.f != null ? c.f : "");
    var digits = String(raw).replace(/[^\d-]/g, "");
    return digits ? Math.abs(parseInt(digits, 10)) : 0;
  }

  function normTxt(c) {
    return cTxt(c).replace(/\s+/g, " ");
  }

  function serialToDate(n) {
    return n >= 20000 && n <= 80000 ? new Date(Date.UTC(1899, 11, 30) + Math.round(n) * 864e5) : null;
  }

  function fmtAsOfDate(d) {
    return pad2(d.getUTCDate()) + " " + MONTHS_ID[d.getUTCMonth()] + " " + d.getUTCFullYear();
  }

  function cellDate(cell) {
    if (!cell) return null;
    var raw = cell.f != null ? cell.f : cell.v;
    var num = typeof raw === "number" ? raw : (/^\d{4,6}(\.\d+)?$/.test(String(raw == null ? "" : raw).trim()) ? parseFloat(raw) : NaN);
    var d = serialToDate(num);
    if (d) return d;
    var m = String(raw == null ? "" : raw).match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    return m ? new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])) : null;
  }

  function parseLiveYMD(cell) {
    if (!cell) return null;
    var raw = cell.v != null ? cell.v : cell.f;
    var m = typeof raw === "string" ? raw.match(/^Date\((\d+),(\d+),(\d+)/) : null;
    if (m) return [+m[1], +m[2] + 1, +m[3]];
    m = typeof raw === "string" ? raw.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/) : null;
    if (m) return [+m[3], +m[2], +m[1]];
    var str = String(raw == null ? "" : raw).trim();
    var num = typeof raw === "number" ? raw : (/^\d{4,6}(\.\d+)?$/.test(str) ? parseFloat(raw) : NaN);
    var d = serialToDate(num);
    return d ? [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()] : null;
  }

  function buildLiveRows(table, cfg) {
    var out = [];
    var grid = (table && table.rows) || [];
    for (var i = 0; i < grid.length; i++) {
      var c = (grid[i] && grid[i].c) || [];
      var pilarRaw = normTxt(c[cfg.pilar]);
      if (!pilarRaw || /^pilar\b/i.test(pilarRaw)) continue;
      var ymd = parseLiveYMD(c[0]);
      if (!ymd || ymd[0] < 2000 || ymd[0] > 2100) continue;
      var negara = normTxt(c[cfg.negara]) || "Indonesia";
      out.push({
        y: ymd[0], m: ymd[1], d: ymd[2],
        pilar: pilarRaw,
        program: normTxt(c[cfg.program]) || "Lainnya",
        prov: cfg.prov >= 0 && negara === "Indonesia" ? normTxt(c[cfg.prov]) : "",
        negara: negara,
        kriteria: normTxt(c[cfg.kriteria]) || "Lainnya / belum terisi",
        ben: cNum(c[cfg.ben]),
        rel: cNum(c[cfg.rel]),
        w: 1
      });
    }
    return out;
  }

  function parseLiveMeta(table) {
    var grid = (table && table.rows) || [];
    var meta = {}, autoAsOf = "", manualAsOf = "";
    for (var r = 0; r < grid.length; r++) {
      var row = (grid[r] && grid[r].c) || [];
      for (var c = 0; c < row.length; c++) {
        var label = cTxt(row[c]);
        if (!label) continue;
        if (/^(data terbaru|tanggal data otomatis)$/i.test(label)) {
          var d = cellDate(row[c + 1]);
          if (d) {
            if (/otomatis/i.test(label)) autoAsOf = fmtAsOfDate(d);
            else if (!manualAsOf) manualAsOf = fmtAsOfDate(d);
          }
        }
        if (!meta.tahun && /^(tahun laporan|tahun data terbaru)$/i.test(label)) {
          var t = cNum(row[c + 1]);
          if (t >= 2000 && t <= 2100) meta.tahun = String(t);
        }
      }
    }
    meta.asOf = autoAsOf || manualAsOf;
    return meta;
  }

  function parseLivePillars(table) {
    if (!table) return null;
    var grid = (table.rows || []).map(function (r) { return r.c || []; });
    var at = null;
    for (var r = 0; r < grid.length && !at; r++) {
      var row = grid[r] || [];
      for (var c = 0; c + 2 < row.length; c++) {
        if (cTxt(row[c]) === "DIVISI" && cTxt(row[c + 1]) === "PILAR" && cTxt(row[c + 2]) === "PROGRAM") { at = [r, c]; break; }
      }
    }
    if (!at) return null;
    var r0 = at[0], c0 = at[1], out = [], blanks = 0;
    for (var i = r0 + 1; i < grid.length; i++) {
      var grow = grid[i] || [];
      if (cTxt(grow[c0]) === "DIVISI" && cTxt(grow[c0 + 1]) === "PILAR") break;
      var pilar = cTxt(grow[c0 + 1]).replace(/\s*\([^)]*\)\s*$/, "");
      var program = cTxt(grow[c0 + 2]);
      if (!pilar && !program) {
        if (out.length && ++blanks > 2) break;
        continue;
      }
      blanks = 0;
      if (pilar && out.indexOf(pilar) < 0) out.push(pilar);
    }
    return out.length ? out : null;
  }

  function latestRowAsOf(rows, year) {
    var best = null;
    rows.forEach(function (r) {
      if (year && r.y !== year) return;
      if (!best || r.y > best.y || (r.y === best.y && (r.m > best.m || (r.m === best.m && r.d > best.d)))) best = r;
    });
    return best ? pad2(best.d) + " " + MONTHS_ID[best.m - 1] + " " + best.y : "";
  }

  function computeLiveValues(rows, pilarList, meta) {
    var pList = (pilarList && pilarList.length) ? pilarList : FALLBACK_PILARS;
    var years = [];
    rows.forEach(function (r) { if (years.indexOf(r.y) < 0) years.push(r.y); });
    years.sort(function (a, b) { return b - a; });
    var metaYear = meta && meta.tahun ? parseInt(meta.tahun, 10) : 0;
    var year = metaYear && years.indexOf(metaYear) >= 0 ? metaYear : years[0];
    var T = { keg: 0, global: 0, nasional: 0, relawan: 0, pilar: 0, provinsi: 0, negara: 0 };
    var provSet = {}, ctrySet = {}, pm = {};
    pList.forEach(function (n) { pm[n] = { keg: 0 }; });
    rows.forEach(function (r) {
      if (r.y !== year) return;
      T.keg += r.w; T.global += r.ben; T.relawan += r.rel;
      if (r.negara === "Indonesia") T.nasional += r.ben;
      if (r.prov) provSet[r.prov] = true;
      if (r.negara) ctrySet[r.negara] = true;
      var pk = null;
      for (var i = 0; i < pList.length; i++) {
        if (r.pilar && r.pilar.indexOf(pList[i]) === 0) { pk = pList[i]; break; }
      }
      if (pk) pm[pk].keg += r.w;
    });
    T.pilar = pList.filter(function (n) { return pm[n] && pm[n].keg > 0; }).length;
    T.provinsi = Object.keys(provSet).length;
    T.negara = Object.keys(ctrySet).length;
    return {
      programs: T.keg,
      beneficiaries: T.global,
      nasional: T.nasional,
      volunteers: T.relawan,
      pillars: T.pilar,
      provinces: T.provinsi,
      countries: T.negara,
      updated: latestRowAsOf(rows, year) || (meta && meta.asOf) || latestRowAsOf(rows)
    };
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
      animateCounter(el);
    });
    var source = document.querySelector("[data-live-source]");
    if (source) source.textContent = "spreadsheet program — otomatis";
    var dot = document.getElementById("liveDot");
    if (dot) dot.hidden = false;
  }

  function liveSheetId() {
    var raw = (LIVE_STATS.sheetUrl || "").trim();
    var idMatch = raw.match(/\/spreadsheets\/d\/([A-Za-z0-9_-]+)/);
    return idMatch ? idMatch[1] : LIVE_SHEET_FALLBACK;
  }

  function loadLiveStats() {
    if (liveRequested) return;
    if (!document.querySelector("[data-live]")) return;
    var sheetId = liveSheetId();
    if (!sheetId) return;
    liveRequested = true;
    var pending = 4, finished = false, timer = null;
    var meta = null, dataList = null, mfa = null, pal = null;
    var scripts = [];
    var names = ["__eeDash", "__eeData", "__eeMfa", "__eePal"];

    function cleanup() {
      clearTimeout(timer);
      scripts.forEach(function (s) { if (s.parentNode) s.parentNode.removeChild(s); });
      names.forEach(function (name) {
        try { delete window[name]; } catch (error) { window[name] = undefined; }
      });
    }

    function finish() {
      if (finished) return;
      finished = true;
      cleanup();
      if (!mfa || !pal) return;
      var rows;
      try {
        rows = buildLiveRows(mfa, RAW_COLS.mfa).concat(buildLiveRows(pal, RAW_COLS.pal));
      } catch (error) { return; }
      if (!rows.length) return;
      liveValues = computeLiveValues(rows, dataList, meta);
      applyLiveStats();
    }

    function load(url, name, take) {
      var script = document.createElement("script");
      scripts.push(script);
      window[name] = function (payload) {
        if (finished) return;
        try { delete window[name]; } catch (error) { window[name] = undefined; }
        try { take(payload && payload.table); } catch (error) {}
        if (--pending <= 0) finish();
      };
      script.onerror = function () {
        if (finished) return;
        try { delete window[name]; } catch (error) { window[name] = undefined; }
        if (--pending <= 0) finish();
      };
      script.src = url;
      script.async = true;
      document.head.appendChild(script);
    }

    var base = "https://docs.google.com/spreadsheets/d/" + encodeURIComponent(sheetId) + "/gviz/tq?tqx=responseHandler:";
    var tail = "&headers=0&_=" + Date.now();
    load(base + "__eeDash&gid=1551799637" + tail, "__eeDash", function (t) { meta = t ? parseLiveMeta(t) : null; });
    load(base + "__eeData&gid=477338851" + tail, "__eeData", function (t) { dataList = t ? parseLivePillars(t) : null; });
    load(base + "__eeMfa&sheet=" + encodeURIComponent("MFA - Indonesia") + tail, "__eeMfa", function (t) { mfa = t || null; });
    load(base + "__eePal&sheet=" + encodeURIComponent("Islamic World") + tail, "__eePal", function (t) { pal = t || null; });
    timer = setTimeout(finish, 12000);
  }

  function animateCounter(el) {
    var end = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(end)) return;
    var run = (el._counterRun || 0) + 1;
    el._counterRun = run;
    if (reduce) { el.textContent = formatNumber(end); return; }
    var start = null;
    var duration = 1100;
    el.textContent = "0";
    function tick(now) {
      if (el._counterRun !== run) return;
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
