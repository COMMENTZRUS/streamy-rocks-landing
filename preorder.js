(function () {
  var cfg = window.STREAMY_CHECKOUT_CONFIG || {
    unitPriceUsd: 169,
    batchName: "Founders Batch #1",
    maxQuantity: 5,
    stripePaymentLink: "",
    solanaUsdcWallet: "",
    solanaUsdcMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    evmUsdcWallet: "",
    ethUsdcContract: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    reservationApiUrl: "",
    supportEmail: "orders@streamy.rocks",
  };

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var SOL_TX_RE = /^[1-9A-HJ-NP-Za-km-z]{64,88}$/;
  var ETH_TX_RE = /^0x[0-9a-fA-F]{64}$/;
  var STRIPE_PREFIX = "https://buy.stripe.com/";

  var state = {
    qty: 1,
    plug: "US (Type A)",
    method: "card", // "card" | "usdc" | "reserve"
    usdcChain: "solana", // "solana" | "ethereum"
    orderRef: "",
  };

  function genOrderRef() {
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var out = "STRM-";
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      var bytes = new Uint32Array(6);
      window.crypto.getRandomValues(bytes);
      for (var i = 0; i < 6; i++) {
        out += chars.charAt(bytes[i] % chars.length);
      }
      return out;
    }
    for (var j = 0; j < 6; j++) {
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return out;
  }

  state.orderRef = genOrderRef();

  function trackStreamyCommerce(eventName, extra) {
    try {
      if (!window.FTDP) return;
      var unit = Number(cfg.unitPriceUsd) || 169;
      var qty = Number(state.qty) || 1;
      var payload = Object.assign(
        {
          currency: "USD",
          value: unit * qty,
          items: [
            {
              item_id: "streamy-4k-hdmi-stick",
              item_name: "Streamy 4K HDMI Streaming Stick",
              item_brand: "Streamy.Rocks",
              item_category: "hardware",
              item_variant: shortPlug(state.plug),
              price: unit,
              quantity: qty,
            },
          ],
        },
        extra || {}
      );
      var fn =
        typeof window.FTDP.trackEcommerce === "function"
          ? window.FTDP.trackEcommerce
          : typeof window.FTDP.track === "function"
          ? window.FTDP.track
          : null;
      if (fn) {
        var res = fn(eventName, payload);
        if (res && typeof res.catch === "function") res.catch(function () {});
      }
    } catch (_e) {}
  }

  function formatUsd(amount) {
    return "$" + Number(amount).toFixed(2);
  }

  function formatUsdc(amount) {
    return Number(amount).toFixed(2) + " USDC";
  }

  function shortPlug(plug) {
    if (String(plug || "").indexOf("EU") === 0) return "EU";
    if (String(plug || "").indexOf("UK") === 0) return "UK";
    return "US";
  }

  function isValidStripeUrl(url) {
    return typeof url === "string" && url.indexOf(STRIPE_PREFIX) === 0;
  }

  function getActiveWallet() {
    return state.usdcChain === "solana"
      ? String(cfg.solanaUsdcWallet || "").trim()
      : String(cfg.evmUsdcWallet || "").trim();
  }

  function copyWithFeedback(text, btn, defaultLabel) {
    var reset = function () {
      setTimeout(function () {
        btn.textContent = defaultLabel;
      }, 1500);
    };
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
      btn.textContent = "Select & Copy";
      reset();
      return;
    }
    navigator.clipboard
      .writeText(text)
      .then(function () {
        btn.textContent = "Copied ✓";
        reset();
      })
      .catch(function () {
        btn.textContent = "Select & Copy";
        reset();
      });
  }

  function buildMailtoHref(data) {
    var unit = Number(data.unitPriceUsd || cfg.unitPriceUsd) || 169;
    var qty = Number(data.quantity) || 1;
    var total = Number(data.totalUsd != null ? data.totalUsd : unit * qty);
    var batch = data.batch || cfg.batchName || "Founders Batch #1";
    var ref = data.orderRef || state.orderRef;
    var subject = "Streamy.Rocks Pre-Order " + ref;
    var methodLabel =
      data.paymentMethod === "card"
        ? "Stripe Card / Apple Pay"
        : data.paymentMethod === "usdc"
        ? "usdc (" + (data.usdcChain || "solana") + ")"
        : data.paymentMethod || "reserve";
    var body =
      "Order #: " +
      ref +
      (data.stripeClientRef ? "\nStripe Reference: " + data.stripeClientRef : "") +
      "\nBatch: " +
      batch +
      "\nQuantity: " +
      qty +
      " x " +
      formatUsd(unit) +
      " = " +
      formatUsd(total) +
      "\nPower Adapter: " +
      (data.plug || "US (Type A)") +
      "\nPayment Method: " +
      methodLabel +
      (data.txHash ? "\nTransaction ID: " + data.txHash : "") +
      (data.refundWallet ? "\nWallet: " + data.refundWallet : "") +
      "\nName: " +
      (data.name || "") +
      "\nEmail: " +
      (data.email || "") +
      "\nCountry: " +
      (data.country || "") +
      (data.organization ? "\nChannel / Brand: " + data.organization : "");

    return (
      "mailto:" +
      encodeURIComponent(cfg.supportEmail || "orders@streamy.rocks") +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body)
    );
  }

  /* Product Stage Tabs (with Arrow-Key Navigation & Roving Tabindex) */
  var stageTabs = Array.prototype.slice.call(document.querySelectorAll("[data-stage-tab]"));
  var stagePanels = document.querySelectorAll("[data-stage-panel]");
  function activateStageTab(btn, shouldFocus) {
    var id = btn.getAttribute("data-stage-tab");
    stageTabs.forEach(function (t) {
      var active = t === btn;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
      t.setAttribute("tabindex", active ? "0" : "-1");
    });
    stagePanels.forEach(function (p) {
      var active = p.getAttribute("data-stage-panel") === id;
      p.classList.toggle("is-active", active);
      p.hidden = !active;
    });
    if (shouldFocus) btn.focus();
  }
  stageTabs.forEach(function (btn, idx) {
    btn.addEventListener("click", function () {
      activateStageTab(btn, false);
    });
    btn.addEventListener("keydown", function (evt) {
      var nextIdx = null;
      if (evt.key === "ArrowRight") nextIdx = (idx + 1) % stageTabs.length;
      else if (evt.key === "ArrowLeft") nextIdx = (idx - 1 + stageTabs.length) % stageTabs.length;
      else if (evt.key === "Home") nextIdx = 0;
      else if (evt.key === "End") nextIdx = stageTabs.length - 1;
      if (nextIdx !== null) {
        evt.preventDefault();
        activateStageTab(stageTabs[nextIdx], true);
      }
    });
  });

  /* Plug Selector */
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

  /* Payment Radio Cards (with Arrow-Key Navigation & Roving Tabindex) */
  var payBtns = Array.prototype.slice.call(document.querySelectorAll("[data-pay-method]"));
  var payCards = document.querySelectorAll("[data-pay-card]");
  function setMethod(method, shouldFocus) {
    state.method = method;
    var activeBtn = null;
    payBtns.forEach(function (b) {
      var active = b.getAttribute("data-pay-method") === method;
      b.setAttribute("aria-checked", active ? "true" : "false");
      b.setAttribute("tabindex", active ? "0" : "-1");
      if (active) activeBtn = b;
    });
    payCards.forEach(function (c) {
      c.classList.toggle("is-selected", c.getAttribute("data-pay-card") === method);
    });
    if (shouldFocus && activeBtn) activeBtn.focus();
    renderTotals();
  }
  payBtns.forEach(function (btn, idx) {
    btn.addEventListener("click", function () {
      setMethod(btn.getAttribute("data-pay-method") || "card", false);
    });
    btn.addEventListener("keydown", function (evt) {
      var nextIdx = null;
      if (evt.key === "ArrowDown" || evt.key === "ArrowRight") {
        nextIdx = (idx + 1) % payBtns.length;
      } else if (evt.key === "ArrowUp" || evt.key === "ArrowLeft") {
        nextIdx = (idx - 1 + payBtns.length) % payBtns.length;
      } else if (evt.key === "Home") {
        nextIdx = 0;
      } else if (evt.key === "End") {
        nextIdx = payBtns.length - 1;
      }
      if (nextIdx !== null) {
        evt.preventDefault();
        setMethod(payBtns[nextIdx].getAttribute("data-pay-method") || "card", true);
      }
    });
  });

  /* USDC Network Toggle */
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

  /* Shipping Country Updates Shipping Label */
  var countrySelect = document.getElementById("buyer-country");
  if (countrySelect) {
    countrySelect.addEventListener("change", renderTotals);
  }

  function renderTotals() {
    var unit = Number(cfg.unitPriceUsd) || 169;
    var total = unit * state.qty;
    var isReserve = state.method === "reserve";

    if (qtyDisplay) qtyDisplay.textContent = String(state.qty);
    if (qtyMinus) qtyMinus.disabled = state.qty <= 1;
    if (qtyPlus) qtyPlus.disabled = state.qty >= (Number(cfg.maxQuantity) || 5);

    var lineItemEl = document.getElementById("summary-line-item");
    var lineTotalEl = document.getElementById("summary-line-total");
    var shippingEl = document.getElementById("summary-shipping");
    var dueLabelEl = document.getElementById("summary-due-label");
    var totalDueEl = document.getElementById("summary-total-due");
    var submitBtn = document.getElementById("checkout-submit-btn");

    var unitPriceSpan = document.getElementById("stripe-unit-price");
    if (unitPriceSpan) unitPriceSpan.textContent = formatUsd(unit);
    var reserveUnitSpan = document.getElementById("reserve-unit-price");
    if (reserveUnitSpan) reserveUnitSpan.textContent = formatUsd(unit);

    if (lineItemEl) {
      lineItemEl.textContent = "Streamy 4K HDMI Stick (" + shortPlug(state.plug) + ") × " + state.qty;
    }
    if (lineTotalEl) {
      lineTotalEl.textContent = state.method === "usdc" ? formatUsdc(total) : formatUsd(total);
    }
    if (shippingEl && countrySelect) {
      var isUS = countrySelect.value === "United States";
      shippingEl.textContent = isUS ? "Free" : "Calculated at ship";
      shippingEl.classList.toggle("sum-free", isUS);
    }
    if (dueLabelEl) {
      dueLabelEl.textContent = isReserve ? "Due today (" + formatUsd(total) + " locked)" : "Total due today";
    }
    if (totalDueEl) {
      if (isReserve) {
        totalDueEl.textContent = "$0.00";
      } else if (state.method === "usdc") {
        totalDueEl.textContent = formatUsdc(total);
      } else {
        totalDueEl.textContent = formatUsd(total);
      }
    }

    /* Update USDC Section */
    var usdcAmountEl = document.getElementById("usdc-amount-readout");
    var usdcNoteEl = document.getElementById("usdc-network-note");
    var usdcWalletBox = document.getElementById("usdc-wallet-box");
    var usdcWalletCode = document.getElementById("usdc-wallet-address");
    var usdcPendingNotice = document.getElementById("usdc-pending-notice");
    var usdcPendingAmountEl = document.getElementById("usdc-pending-amount");
    var usdcContractInfo = document.getElementById("usdc-contract-info");
    var usdcContractAddr = document.getElementById("usdc-contract-address");
    var solanaPayLink = document.getElementById("solana-pay-link");
    var usdcTxGroup = document.getElementById("usdc-tx-group");
    var usdcTxInput = document.getElementById("usdc-tx-hash");

    if (usdcAmountEl) usdcAmountEl.textContent = formatUsdc(total);
    if (usdcPendingAmountEl) usdcPendingAmountEl.textContent = formatUsdc(total);
    if (usdcNoteEl) {
      usdcNoteEl.textContent =
        state.usdcChain === "solana"
          ? "Solana USDC · settles in ~1 second"
          : "Ethereum Mainnet ERC-20 USDC";
    }
    if (usdcContractInfo) {
      var showEthInfo = state.usdcChain === "ethereum";
      usdcContractInfo.style.display = showEthInfo ? "block" : "none";
      if (showEthInfo && usdcContractAddr) {
        usdcContractAddr.textContent = cfg.ethUsdcContract || "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
      }
    }

    var activeWallet = getActiveWallet();

    if (activeWallet) {
      if (usdcWalletBox) usdcWalletBox.style.display = "block";
      if (usdcPendingNotice) usdcPendingNotice.style.display = "none";
      if (usdcTxGroup) usdcTxGroup.style.display = "flex";
      if (usdcTxInput) {
        usdcTxInput.required = state.method === "usdc";
        usdcTxInput.placeholder =
          state.usdcChain === "solana"
            ? "Paste your Solana transaction signature"
            : "Paste your Ethereum 0x transaction hash";
      }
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
      if (usdcTxInput) usdcTxInput.required = false;
    }

    /* Update Stripe Notice */
    var stripeUrl = String(cfg.stripePaymentLink || "").trim();
    var stripeLive = isValidStripeUrl(stripeUrl);
    var stripeNotice = document.getElementById("stripe-pending-notice");
    var stripeLiveNotice = document.getElementById("stripe-live-notice");
    var stripeQtyNote = document.getElementById("stripe-qty-note");
    if (stripeNotice) {
      stripeNotice.style.display = stripeLive ? "none" : "block";
    }
    if (stripeLiveNotice) {
      stripeLiveNotice.style.display = stripeLive ? "block" : "none";
    }
    if (stripeQtyNote) {
      if (stripeLive && state.qty > 1) {
        stripeQtyNote.textContent =
          "Qty " +
          state.qty +
          " (" +
          state.plug +
          "): Confirm your quantity (" +
          state.qty +
          ") and power adapter region on Stripe's checkout screen.";
        stripeQtyNote.style.display = "block";
      } else {
        stripeQtyNote.textContent = "";
        stripeQtyNote.style.display = "none";
      }
    }

    /* Update Primary CTA Button */
    if (submitBtn) {
      submitBtn.disabled = false;
      if (state.method === "card") {
        submitBtn.textContent = stripeLive
          ? "Pay with Stripe — " + formatUsd(total)
          : "Reserve Pre-Order — " + formatUsd(total);
      } else if (state.method === "usdc") {
        submitBtn.textContent = activeWallet
          ? "Confirm Order — " + formatUsdc(total)
          : "Reserve with USDC — " + formatUsdc(total);
      } else {
        submitBtn.textContent = "Reserve My Spot — $0 Today";
      }
    }
  }

  /* Copy Wallet Button */
  var copyWalletBtn = document.getElementById("copy-wallet-btn");
  if (copyWalletBtn) {
    copyWalletBtn.addEventListener("click", function () {
      var addrEl = document.getElementById("usdc-wallet-address");
      if (!addrEl) return;
      copyWithFeedback(addrEl.textContent || "", copyWalletBtn, "Copy");
    });
  }

  /* Form Submit & Validation */
  var form = document.getElementById("preorder-form");
  var receiptEl = document.getElementById("order-receipt");
  var receiptRefRow = document.getElementById("receipt-ref-row");
  var receiptRefEl = document.getElementById("receipt-ref");
  var receiptSummaryEl = document.getElementById("receipt-summary");
  var receiptMailtoEl = document.getElementById("receipt-mailto");
  var receiptResetBtn = document.getElementById("receipt-reset");
  var formErrorEl = document.getElementById("preorder-error");

  var nameInput = document.getElementById("buyer-name");
  var emailInput = document.getElementById("buyer-email");
  var txInput = document.getElementById("usdc-tx-hash");
  var validatedFields = [nameInput, emailInput, txInput].filter(Boolean);

  function clearFieldErrors() {
    validatedFields.forEach(function (el) {
      el.removeAttribute("aria-invalid");
      el.removeAttribute("aria-describedby");
    });
  }

  validatedFields.forEach(function (el) {
    el.addEventListener("input", function () {
      if (el.getAttribute("aria-invalid") === "true") {
        el.removeAttribute("aria-invalid");
        el.removeAttribute("aria-describedby");
      }
    });
  });

  function showError(msg) {
    if (!formErrorEl) return;
    formErrorEl.textContent = msg || "";
    formErrorEl.classList.toggle("is-visible", Boolean(msg));
  }

  function flagInvalid(el, msg) {
    showError(msg);
    if (el) {
      el.setAttribute("aria-invalid", "true");
      el.setAttribute("aria-describedby", "preorder-error");
      el.focus();
    }
  }

  if (form) {
    form.addEventListener("submit", async function (evt) {
      evt.preventDefault();
      clearFieldErrors();
      showError("");

      var name = String((nameInput || {}).value || "").trim();
      var email = String((emailInput || {}).value || "").trim();
      var country = String((countrySelect || {}).value || "United States").trim();
      var handle = String((document.getElementById("buyer-handle") || {}).value || "").trim();
      var refundWallet = String((document.getElementById("buyer-wallet") || {}).value || "").trim();
      var txHash = String((txInput || {}).value || "").trim();

      if (!name) {
        flagInvalid(nameInput, "Please enter your full name so we can prepare your order receipt.");
        return;
      }

      if (!email || !EMAIL_RE.test(email)) {
        flagInvalid(emailInput, "Please enter a valid email address so we can send your order receipt.");
        return;
      }

      var activeWallet = getActiveWallet();
      if (state.method === "usdc" && activeWallet) {
        if (!txHash) {
          flagInvalid(txInput, "Please paste your USDC transaction ID after sending payment.");
          return;
        }
        if (state.usdcChain === "solana" && !SOL_TX_RE.test(txHash)) {
          flagInvalid(
            txInput,
            "Please enter a valid Solana transaction signature (64–88 base58 characters)."
          );
          return;
        }
        if (state.usdcChain === "ethereum" && !ETH_TX_RE.test(txHash)) {
          flagInvalid(
            txInput,
            "Please enter a valid Ethereum transaction hash starting with 0x (66 characters)."
          );
          return;
        }
      }

      var unit = Number(cfg.unitPriceUsd) || 169;
      var total = unit * state.qty;
      var stripeUrl = String(cfg.stripePaymentLink || "").trim();
      var apiUrl = String(cfg.reservationApiUrl || "").trim();
      var submitBtn = document.getElementById("checkout-submit-btn");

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

      if (state.method === "card" && isValidStripeUrl(stripeUrl)) {
        var stripeClientRef = state.orderRef + "-" + shortPlug(state.plug) + "-Q" + state.qty;
        payload.stripeClientRef = stripeClientRef;
        trackStreamyCommerce("begin_checkout", { payment_type: "card_stripe" });

        if (apiUrl) {
          if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "Preparing Stripe Checkout…";
          }
          try {
            var stripePostRes = await fetch(apiUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
            if (!stripePostRes.ok) {
              throw new Error("Reservation API returned " + stripePostRes.status);
            }
          } catch (_err) {
            renderTotals();
            showError(
              "We couldn't save your order preferences before checkout. Please try again or email " +
                (cfg.supportEmail || "orders@streamy.rocks") +
                "."
            );
            return;
          }
        }

        try {
          localStorage.setItem("streamy_last_preorder", JSON.stringify(payload));
        } catch (_e) {}

        var sep = stripeUrl.indexOf("?") === -1 ? "?" : "&";
        window.location.href =
          stripeUrl +
          sep +
          "prefilled_email=" +
          encodeURIComponent(email) +
          "&client_reference_id=" +
          encodeURIComponent(stripeClientRef);
        return;
      }

      if (apiUrl) {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Submitting Reservation…";
        }
        try {
          var res = await fetch(apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (!res.ok) {
            throw new Error("Reservation API returned " + res.status);
          }
        } catch (_err) {
          renderTotals();
          showError(
            "Unable to submit your reservation right now. Please try again in a moment or email " +
              (cfg.supportEmail || "orders@streamy.rocks") +
              "."
          );
          return;
        }
      }

      try {
        localStorage.setItem("streamy_last_preorder", JSON.stringify(payload));
      } catch (_e) {}

      trackStreamyCommerce(state.method === "reserve" ? "begin_checkout" : "purchase", {
        payment_type: state.method === "usdc" ? state.usdcChain + "_usdc" : state.method,
        transaction_id: state.orderRef,
      });

      var titleEl = receiptEl ? receiptEl.querySelector(".receipt-title") : null;
      if (titleEl) {
        titleEl.textContent = apiUrl
          ? "Your " + cfg.batchName + " spot is reserved"
          : "One last step: click Email Confirmation below to send your reservation";
      }
      if (receiptRefRow) receiptRefRow.style.display = "inline-flex";
      if (receiptRefEl) receiptRefEl.textContent = state.orderRef;

      if (receiptSummaryEl) {
        var payText =
          state.method === "usdc"
            ? (state.usdcChain === "solana" ? "Solana" : "Ethereum") + " USDC (" + formatUsdc(total) + ")"
            : state.method === "card"
            ? "Card / Apple Pay (" + formatUsd(total) + ")"
            : "Reserve Now, Pay Later ($0 today · " + formatUsd(total) + " locked)";
        var nextStepNote = apiUrl
          ? ""
          : " Click Email Confirmation below to send your reservation to " +
            (cfg.supportEmail || "orders@streamy.rocks") +
            " so we can lock your spot.";
        receiptSummaryEl.textContent =
          state.qty +
          " × Streamy 4K HDMI Stick (" +
          state.plug +
          ") for " +
          name +
          " (" +
          email +
          ", " +
          country +
          ") · " +
          payText +
          "." +
          nextStepNote;
      }

      if (receiptMailtoEl) {
        receiptMailtoEl.href = buildMailtoHref(payload);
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
      clearFieldErrors();
      showError("");
      if (receiptRefRow) receiptRefRow.style.display = "inline-flex";
      receiptEl.style.display = "none";
      form.style.display = "block";
      renderTotals();
    });
  }

  var copyRefBtn = document.getElementById("copy-order-ref");
  if (copyRefBtn) {
    copyRefBtn.addEventListener("click", function () {
      copyWithFeedback(state.orderRef, copyRefBtn, "Copy");
    });
  }

  /* Show Instant Paid Confirmation When Redirected Back From Stripe (?paid=1) */
  try {
    var qs = new URLSearchParams(window.location.search);
    if (qs.get("paid") === "1" && form && receiptEl) {
      var saved = null;
      try {
        saved = JSON.parse(localStorage.getItem("streamy_last_preorder") || "null");
      } catch (_e) {}

      var isSavedCard = Boolean(
        saved &&
          saved.paymentMethod === "card" &&
          typeof saved.orderRef === "string" &&
          saved.orderRef.trim()
      );

      var titleEl = receiptEl.querySelector(".receipt-title");
      if (titleEl) {
        titleEl.textContent = "Payment confirmed — thank you for your pre-order!";
      }

      if (isSavedCard) {
        state.orderRef = saved.orderRef.trim();
        if (receiptRefRow) receiptRefRow.style.display = "inline-flex";
        if (receiptRefEl) receiptRefEl.textContent = state.orderRef;
        if (receiptSummaryEl) {
          receiptSummaryEl.textContent =
            "Your Stripe payment for " +
            (Number(saved.quantity) || 1) +
            " × Streamy 4K HDMI Stick (" +
            (saved.plug || "US (Type A)") +
            ") has been received. Stripe has emailed your official PDF receipt to " +
            (saved.email || "your email address") +
            ".";
        }
        if (receiptMailtoEl) {
          receiptMailtoEl.href = buildMailtoHref(saved);
        }
      } else {
        if (receiptRefRow) receiptRefRow.style.display = "none";
        if (receiptSummaryEl) {
          receiptSummaryEl.textContent =
            "Your Stripe payment for the Streamy 4K HDMI Stick (" +
            cfg.batchName +
            ") has been received. Check your email for your official Stripe PDF receipt and order details.";
        }
        if (receiptMailtoEl) {
          var genericSubject = "Streamy.Rocks Stripe Pre-Order Confirmation";
          var genericBody =
            "Hi Streamy.Rocks team,\n\nI just completed my Stripe pre-order for the Streamy 4K HDMI Stick (" +
            cfg.batchName +
            ").\n\nStripe Receipt Email: \nPower Adapter Region (US / EU / UK): \n";
          receiptMailtoEl.href =
            "mailto:" +
            encodeURIComponent(cfg.supportEmail || "orders@streamy.rocks") +
            "?subject=" +
            encodeURIComponent(genericSubject) +
            "&body=" +
            encodeURIComponent(genericBody);
        }
      }

      try {
        localStorage.removeItem("streamy_last_preorder");
      } catch (_e) {}

      trackStreamyCommerce("purchase", {
        payment_type: "card_stripe",
        transaction_id: isSavedCard ? state.orderRef : undefined,
        item_count: isSavedCard ? Number(saved.quantity) || 1 : 1,
      });

      try {
        if (window.history && typeof window.history.replaceState === "function") {
          window.history.replaceState(null, "", window.location.pathname);
        }
      } catch (_e) {}

      form.style.display = "none";
      receiptEl.style.display = "block";
    }
  } catch (_e) {}

  renderTotals();
  trackStreamyCommerce("view_item");
})();
