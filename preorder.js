(function () {
  var cfg = window.STREAMY_CHECKOUT_CONFIG || {
    unitPriceUsd: 169,
    batchName: "Founders Batch #1",
    maxQuantity: 5,
    stripePaymentLink: "",
    solanaUsdcWallet: "",
    solanaUsdcMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    evmUsdcWallet: "",
    baseUsdcContract: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    ethUsdcContract: "0xA0b86991c6218b36c1d19D4f71b54bdA02913",
    reservationApiUrl: "",
    supportEmail: "orders@streamy.rocks",
  };

  var state = {
    qty: 1,
    plug: "US (Type A)",
    method: "card", // "card" | "usdc" | "reserve"
    usdcChain: "solana", // "solana" | "base" | "ethereum"
    orderRef: "",
  };

  function genOrderRef() {
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var out = "STRM-";
    for (var i = 0; i < 6; i++) {
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return out;
  }

  state.orderRef = genOrderRef();

  function formatUsd(amount) {
    return "$" + Number(amount).toFixed(2);
  }

  function formatUsdc(amount) {
    return Number(amount).toFixed(2) + " USDC";
  }

  /* Product Showcase Gallery Tabs */
  var galleryTabs = document.querySelectorAll("[data-gallery-tab]");
  var galleryPanels = document.querySelectorAll("[data-gallery-panel]");
  galleryTabs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-gallery-tab");
      galleryTabs.forEach(function (t) {
        var active = t === btn;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      galleryPanels.forEach(function (p) {
        p.classList.toggle("is-active", p.getAttribute("data-gallery-panel") === id);
      });
    });
  });

  /* Plug / Region Variant Selector */
  var plugBtns = document.querySelectorAll("[data-plug]");
  plugBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.plug = btn.getAttribute("data-plug") || "US (Type A)";
      plugBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      renderTotals();
    });
  });

  /* Quantity Stepper */
  var qtyMinus = document.getElementById("qty-minus");
  var qtyPlus = document.getElementById("qty-plus");
  var qtyDisplay = document.getElementById("qty-value");
  if (qtyMinus) {
    qtyMinus.addEventListener("click", function () {
      if (state.qty > 1) {
        state.qty -= 1;
        renderTotals();
      }
    });
  }
  if (qtyPlus) {
    qtyPlus.addEventListener("click", function () {
      var maxQ = Number(cfg.maxQuantity) || 5;
      if (state.qty < maxQ) {
        state.qty += 1;
        renderTotals();
      }
    });
  }

  /* Payment Method Switcher */
  var methodBtns = document.querySelectorAll("[data-pay-method]");
  var methodPanels = document.querySelectorAll("[data-pay-panel]");
  function setMethod(method) {
    state.method = method;
    methodBtns.forEach(function (b) {
      var active = b.getAttribute("data-pay-method") === method;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    methodPanels.forEach(function (p) {
      p.classList.toggle("is-active", p.getAttribute("data-pay-panel") === method);
    });
    renderTotals();
  }
  methodBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setMethod(btn.getAttribute("data-pay-method") || "card");
    });
  });

  /* USDC Chain Selector */
  var chainBtns = document.querySelectorAll("[data-usdc-chain]");
  chainBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.usdcChain = btn.getAttribute("data-usdc-chain") || "solana";
      chainBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      renderTotals();
    });
  });

  function renderTotals() {
    var unit = Number(cfg.unitPriceUsd) || 169;
    var total = unit * state.qty;
    var isReserve = state.method === "reserve";

    if (qtyDisplay) qtyDisplay.textContent = String(state.qty);
    if (qtyMinus) qtyMinus.disabled = state.qty <= 1;
    if (qtyPlus) qtyPlus.disabled = state.qty >= (Number(cfg.maxQuantity) || 5);

    var lineItemEl = document.getElementById("summary-line-item");
    var lineTotalEl = document.getElementById("summary-line-total");
    var totalDueEl = document.getElementById("summary-total-due");
    var dueLabelEl = document.getElementById("summary-due-label");
    var submitBtn = document.getElementById("checkout-submit-btn");

    if (lineItemEl) {
      lineItemEl.textContent = "Streamy HDMI Stick (" + state.plug + ") × " + state.qty;
    }
    if (lineTotalEl) {
      lineTotalEl.textContent = state.method === "usdc" ? formatUsdc(total) : formatUsd(total);
    }
    if (dueLabelEl) {
      dueLabelEl.textContent = isReserve ? "Due Today ($" + total.toFixed(2) + " locked at ship)" : "Total Due Today";
    }
    if (totalDueEl) {
      if (isReserve) {
        totalDueEl.textContent = "$0.00";
      } else if (state.method === "usdc") {
        totalDueEl.textContent = formatUsdc(total);
      } else {
        totalDueEl.textContent = formatUsd(total) + " USD";
      }
    }

    /* Update USDC Rail Details */
    var usdcAmountEl = document.getElementById("usdc-amount-readout");
    var usdcAssetEl = document.getElementById("usdc-asset-readout");
    var usdcFeeEl = document.getElementById("usdc-fee-readout");
    var usdcWalletBox = document.getElementById("usdc-wallet-box");
    var usdcWalletCode = document.getElementById("usdc-wallet-address");
    var usdcPendingNotice = document.getElementById("usdc-pending-notice");
    var solanaPayLink = document.getElementById("solana-pay-link");
    var usdcTxGroup = document.getElementById("usdc-tx-group");

    if (usdcAmountEl) usdcAmountEl.textContent = formatUsdc(total);
    if (usdcAssetEl) {
      if (state.usdcChain === "solana") {
        usdcAssetEl.textContent = "SPL USDC (" + cfg.solanaUsdcMint.slice(0, 6) + "…" + cfg.solanaUsdcMint.slice(-4) + ")";
      } else if (state.usdcChain === "base") {
        usdcAssetEl.textContent = "Base USDC (" + cfg.baseUsdcContract.slice(0, 6) + "…" + cfg.baseUsdcContract.slice(-4) + ")";
      } else {
        usdcAssetEl.textContent = "ETH USDC (" + cfg.ethUsdcContract.slice(0, 6) + "…" + cfg.ethUsdcContract.slice(-4) + ")";
      }
    }
    if (usdcFeeEl) {
      usdcFeeEl.textContent =
        state.usdcChain === "solana" ? "<$0.001 (~400ms)" : state.usdcChain === "base" ? "<$0.01 (~2s)" : "L1 Gas (~12s)";
    }

    var activeWallet =
      state.usdcChain === "solana"
        ? String(cfg.solanaUsdcWallet || "").trim()
        : String(cfg.evmUsdcWallet || "").trim();

    if (activeWallet) {
      if (usdcWalletBox) usdcWalletBox.style.display = "block";
      if (usdcPendingNotice) usdcPendingNotice.style.display = "none";
      if (usdcTxGroup) usdcTxGroup.style.display = "block";
      if (usdcWalletCode) usdcWalletCode.textContent = activeWallet;
      if (solanaPayLink) {
        if (state.usdcChain === "solana") {
          solanaPayLink.style.display = "inline-flex";
          solanaPayLink.href =
            "solana:" +
            encodeURIComponent(activeWallet) +
            "?amount=" +
            encodeURIComponent(total.toFixed(2)) +
            "&spl-token=" +
            encodeURIComponent(cfg.solanaUsdcMint) +
            "&label=" +
            encodeURIComponent("Streamy.Rocks Pre-Order") +
            "&memo=" +
            encodeURIComponent(state.orderRef);
        } else {
          solanaPayLink.style.display = "none";
        }
      }
    } else {
      if (usdcWalletBox) usdcWalletBox.style.display = "none";
      if (usdcPendingNotice) usdcPendingNotice.style.display = "block";
      if (usdcTxGroup) usdcTxGroup.style.display = "none";
    }

    /* Update Stripe Card Notice */
    var stripeLive = Boolean(String(cfg.stripePaymentLink || "").trim());
    var stripeNotice = document.getElementById("stripe-pending-notice");
    if (stripeNotice) {
      stripeNotice.style.display = stripeLive ? "none" : "block";
    }

    /* Update Primary CTA Button Label */
    if (submitBtn) {
      if (state.method === "card") {
        submitBtn.textContent = stripeLive
          ? "Pay with Stripe — " + formatUsd(total) + " →"
          : "Reserve Batch #1 (Card) — " + formatUsd(total) + " →";
      } else if (state.method === "usdc") {
        submitBtn.textContent = activeWallet
          ? "Confirm " + formatUsdc(total) + " Pre-Order →"
          : "Reserve with USDC — " + formatUsdc(total) + " →";
      } else {
        submitBtn.textContent = "Reserve Spot ($0 Today · Locks " + formatUsd(total) + ") →";
      }
    }
  }

  /* Form Submission Handler */
  var form = document.getElementById("preorder-form");
  var receiptEl = document.getElementById("order-receipt");
  var receiptRefEl = document.getElementById("receipt-ref");
  var receiptSummaryEl = document.getElementById("receipt-summary");
  var receiptMailtoEl = document.getElementById("receipt-mailto");
  var receiptResetBtn = document.getElementById("receipt-reset");
  var formErrorEl = document.getElementById("preorder-error");

  function showError(msg) {
    if (!formErrorEl) return;
    formErrorEl.textContent = msg;
    formErrorEl.style.display = msg ? "block" : "none";
  }

  if (form) {
    form.addEventListener("submit", function (evt) {
      evt.preventDefault();
      showError("");

      var name = String((document.getElementById("buyer-name") || {}).value || "").trim();
      var email = String((document.getElementById("buyer-email") || {}).value || "").trim();
      var country = String((document.getElementById("buyer-country") || {}).value || "United States").trim();
      var handle = String((document.getElementById("buyer-handle") || {}).value || "").trim();
      var refundWallet = String((document.getElementById("buyer-wallet") || {}).value || "").trim();
      var txHash = String((document.getElementById("usdc-tx-hash") || {}).value || "").trim();

      if (!name || !email || email.indexOf("@") === -1) {
        showError("Please enter your full name and a valid email address so we can send your receipt and shipping confirmation.");
        return;
      }

      var unit = Number(cfg.unitPriceUsd) || 169;
      var total = unit * state.qty;
      var stripeUrl = String(cfg.stripePaymentLink || "").trim();

      /* Case 1: Live Stripe Payment Link configured for Card checkout */
      if (state.method === "card" && stripeUrl) {
        var sep = stripeUrl.indexOf("?") === -1 ? "?" : "&";
        var target =
          stripeUrl +
          sep +
          "prefilled_email=" +
          encodeURIComponent(email) +
          "&client_reference_id=" +
          encodeURIComponent(state.orderRef);
        window.location.href = target;
        return;
      }

      /* Case 2: Optional Reservation API POST + Instant Order Confirmation Receipt */
      var payload = {
        orderRef: state.orderRef,
        batch: cfg.batchName,
        unitPriceUsd: unit,
        quantity: state.qty,
        totalUsd: total,
        plug: state.plug,
        paymentMethod: state.method,
        usdcChain: state.method === "usdc" ? state.usdcChain : null,
        txHash: txHash || null,
        refundWallet: refundWallet || null,
        name: name,
        email: email,
        country: country,
        organization: handle,
        createdAt: new Date().toISOString(),
      };

      try {
        localStorage.setItem("streamy_last_preorder", JSON.stringify(payload));
      } catch (_e) {}

      var apiUrl = String(cfg.reservationApiUrl || "").trim();
      if (apiUrl) {
        fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }).catch(function () {});
      }

      if (receiptRefEl) receiptRefEl.textContent = state.orderRef;
      if (receiptSummaryEl) {
        var railText =
          state.method === "usdc"
            ? state.usdcChain.toUpperCase() + " USDC (" + formatUsdc(total) + ")"
            : state.method === "card"
            ? "Card / Stripe Checkout (" + formatUsd(total) + " USD)"
            : "$0 Today Reservation (locks " + formatUsd(total) + " Founders price)";
        receiptSummaryEl.textContent =
          "Reserved " +
          state.qty +
          " × Streamy HDMI Stick (" +
          state.plug +
          ") for " +
          name +
          " (" +
          email +
          ", " +
          country +
          ") via " +
          railText +
          ".";
      }

      if (receiptMailtoEl) {
        var subject = "Streamy.Rocks Founders Pre-Order " + state.orderRef;
        var body =
          "Order Ref: " +
          state.orderRef +
          "\nBatch: " +
          cfg.batchName +
          "\nQuantity: " +
          state.qty +
          " x $169.00 = " +
          formatUsd(total) +
          "\nPlug: " +
          state.plug +
          "\nPreferred Payment: " +
          state.method +
          (state.method === "usdc" ? " (" + state.usdcChain + ")" : "") +
          (txHash ? "\nTx Hash: " + txHash : "") +
          (refundWallet ? "\nRefund Wallet: " + refundWallet : "") +
          "\nName: " +
          name +
          "\nEmail: " +
          email +
          "\nCountry: " +
          country +
          (handle ? "\nChannel / Brand: " + handle : "");
        receiptMailtoEl.href =
          "mailto:" +
          encodeURIComponent(cfg.supportEmail || "orders@streamy.rocks") +
          "?subject=" +
          encodeURIComponent(subject) +
          "&body=" +
          encodeURIComponent(body);
      }

      form.style.display = "none";
      if (receiptEl) {
        receiptEl.style.display = "block";
        receiptEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  if (receiptResetBtn && form && receiptEl) {
    receiptResetBtn.addEventListener("click", function () {
      state.orderRef = genOrderRef();
      receiptEl.style.display = "none";
      form.style.display = "block";
      renderTotals();
    });
  }

  /* Copy order reference button */
  var copyRefBtn = document.getElementById("copy-order-ref");
  if (copyRefBtn) {
    copyRefBtn.addEventListener("click", function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(state.orderRef).then(function () {
        var prev = copyRefBtn.textContent;
        copyRefBtn.textContent = "Copied ✓";
        setTimeout(function () {
          copyRefBtn.textContent = prev;
        }, 1500);
      });
    });
  }

  renderTotals();
})();
