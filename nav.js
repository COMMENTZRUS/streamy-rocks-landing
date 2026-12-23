(function () {
  /* 1. Floating pill navbar + mobile menu drawer */
  var nav = document.querySelector(".site-nav");
  if (nav) {
    var SHOW_SCROLL_Y = 24;
    var navToggle = nav.querySelector(".nav-toggle");
    var setMenuOpen = function (open) {
      nav.classList.toggle("site-nav--open", open);
      if (navToggle) navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    };
    var updateNav = function () {
      var y = window.scrollY || window.pageYOffset || 0;
      var visible = y > SHOW_SCROLL_Y;
      nav.classList.toggle("site-nav--visible", visible);
      if (!visible) setMenuOpen(false);
    };
    if (navToggle) {
      navToggle.addEventListener("click", function () {
        setMenuOpen(!nav.classList.contains("site-nav--open"));
      });
    }
    nav.querySelectorAll(".site-nav-links a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });
    window.addEventListener("scroll", updateNav, { passive: true });
    window.addEventListener("hashchange", updateNav, { passive: true });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 780) setMenuOpen(false);
    });
    updateNav();
  }

  /* 2. Interactive 4-Layer Protocol Console (Arrow-Key Navigation + Roving Tabindex) */
  var stackBtns = Array.prototype.slice.call(document.querySelectorAll("[data-stack-layer]"));
  var stackPanels = document.querySelectorAll("[data-stack-panel]");
  if (stackBtns.length && stackPanels.length) {
    var activateStackLayer = function (btn, shouldFocus) {
      var idx = btn.getAttribute("data-stack-layer");
      stackBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
        b.setAttribute("tabindex", active ? "0" : "-1");
      });
      stackPanels.forEach(function (p) {
        var active = p.getAttribute("data-stack-panel") === idx;
        p.classList.toggle("is-active", active);
        p.hidden = !active;
      });
      if (shouldFocus) btn.focus();
    };
    stackBtns.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        activateStackLayer(btn, false);
      });
      btn.addEventListener("keydown", function (evt) {
        var next = null;
        if (evt.key === "ArrowDown" || evt.key === "ArrowRight") next = (i + 1) % stackBtns.length;
        else if (evt.key === "ArrowUp" || evt.key === "ArrowLeft") next = (i - 1 + stackBtns.length) % stackBtns.length;
        else if (evt.key === "Home") next = 0;
        else if (evt.key === "End") next = stackBtns.length - 1;
        if (next !== null) {
          evt.preventDefault();
          activateStackLayer(stackBtns[next], true);
        }
      });
    });
  }

  /* 3. Interactive Dual-Chain USDC Split Simulator */
  var splitBtns = document.querySelectorAll("[data-split-preset]");
  if (splitBtns.length) {
    var presets = {
      solo: {
        creatorPct: 100,
        collabPct: 0,
        clipperPct: 0,
        creatorUsd: "$965.00 USDC",
        collabUsd: "$0.00 USDC",
        clipperUsd: "$0.00 USDC",
        note: "100% of verified net ad revenue ($965.00 of a $1,000 Panorama campaign) settles straight to the creator's USDC wallet."
      },
      crew: {
        creatorPct: 60,
        collabPct: 30,
        clipperPct: 10,
        creatorUsd: "$579.00 USDC",
        collabUsd: "$289.50 USDC",
        clipperUsd: "$96.50 USDC",
        note: "Exact micro-USDC integer split across primary creator (60%), production crew (30%), and viral clippers (10%) in O(1) gas."
      },
      network: {
        creatorPct: 50,
        collabPct: 35,
        clipperPct: 15,
        creatorUsd: "$482.50 USDC",
        collabUsd: "$337.75 USDC",
        clipperUsd: "$144.75 USDC",
        note: "24/7 FAST channel split across channel operator (50%), featured filmmakers (35%), and Panorama UGC promoters (15%)."
      }
    };

    var barCreator = document.getElementById("split-bar-creator");
    var barCollab = document.getElementById("split-bar-collab");
    var barClipper = document.getElementById("split-bar-clipper");
    var valCreator = document.getElementById("split-val-creator");
    var valCollab = document.getElementById("split-val-collab");
    var valClipper = document.getElementById("split-val-clipper");
    var splitNote = document.getElementById("split-note");

    var applyPreset = function (key) {
      var data = presets[key] || presets.crew;
      if (barCreator) barCreator.style.width = data.creatorPct + "%";
      if (barCollab) barCollab.style.width = data.collabPct + "%";
      if (barClipper) barClipper.style.width = data.clipperPct + "%";
      if (valCreator) valCreator.textContent = data.creatorUsd + " (" + data.creatorPct + "%)";
      if (valCollab) valCollab.textContent = data.collabUsd + " (" + data.collabPct + "%)";
      if (valClipper) valClipper.textContent = data.clipperUsd + " (" + data.clipperPct + "%)";
      if (splitNote) splitNote.textContent = data.note;
    };

    splitBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var preset = btn.getAttribute("data-split-preset");
        splitBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        applyPreset(preset);
      });
    });
    applyPreset("crew");
  }

  /* 4. Interactive FAQ Accordion */
  var faqBtns = document.querySelectorAll(".faq-q");
  if (faqBtns.length) {
    faqBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.closest(".faq-item");
        if (!item) return;
        var isOpen = item.classList.contains("is-open");
        document.querySelectorAll(".faq-item").forEach(function (other) {
          other.classList.remove("is-open");
          var ob = other.querySelector(".faq-q");
          if (ob) ob.setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          item.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  /* 5. Developer Docs Tabs (Arrow-Key Navigation + Roving Tabindex) */
  var devTabs = Array.prototype.slice.call(document.querySelectorAll(".dev-tab"));
  var devPanels = document.querySelectorAll(".dev-panel");
  if (devTabs.length && devPanels.length) {
    var activateDevTab = function (btn, shouldFocus) {
      var target = btn.getAttribute("data-tab");
      devTabs.forEach(function (t) {
        var active = t === btn;
        t.classList.toggle("dev-tab--active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
        t.setAttribute("tabindex", active ? "0" : "-1");
      });
      devPanels.forEach(function (p) {
        var active = p.id === "panel-" + target;
        p.classList.toggle("dev-panel--active", active);
        p.hidden = !active;
      });
      if (shouldFocus) btn.focus();
    };
    devTabs.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        activateDevTab(btn, false);
      });
      btn.addEventListener("keydown", function (evt) {
        var next = null;
        if (evt.key === "ArrowRight" || evt.key === "ArrowDown") next = (i + 1) % devTabs.length;
        else if (evt.key === "ArrowLeft" || evt.key === "ArrowUp") next = (i - 1 + devTabs.length) % devTabs.length;
        else if (evt.key === "Home") next = 0;
        else if (evt.key === "End") next = devTabs.length - 1;
        if (next !== null) {
          evt.preventDefault();
          activateDevTab(devTabs[next], true);
        }
      });
    });
  }

  /* 6. Universal Copy-to-Clipboard */
  document.querySelectorAll(".copy-btn[data-copy-target]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-copy-target");
      var el = id ? document.getElementById(id) : null;
      if (!el || !navigator.clipboard) return;
      navigator.clipboard.writeText(el.textContent || "").then(
        function () {
          var prev = btn.textContent;
          btn.textContent = "Copied ✓";
          setTimeout(function () {
            btn.textContent = prev;
          }, 1500);
        },
        function () {
          btn.textContent = "Select & Copy";
        }
      );
    });
  });
})();
