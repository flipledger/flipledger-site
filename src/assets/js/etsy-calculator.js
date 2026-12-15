/*
 * Etsy fee and profit calculator (US sellers, USD)
 *
 * Fee sources, checked December 14, 2026:
 *  - Etsy Help, "What are the Fees and Taxes for Selling on Etsy?":
 *      https://help.etsy.com/hc/en-us/articles/115014483627-What-are-the-Fees-and-Taxes-for-Selling-on-Etsy
 *  - Etsy Help, "What are Payment Processing Fees for Selling on Etsy?":
 *      https://help.etsy.com/hc/en-us/articles/115015628847-What-are-Payment-Processing-Fees-for-Selling-on-Etsy
 *  - Etsy Help, "How Etsy's Offsite Ads Work":
 *      https://help.etsy.com/hc/en-us/articles/360000338367-How-Etsy-s-Offsite-Ads-Work
 *  - Etsy Help, "How to Save on Etsy Fees with the Share & Save Program":
 *      https://help.etsy.com/hc/en-us/articles/16981332744087-How-to-Save-on-Etsy-Fees-with-the-Share-Save-Program
 *  - Etsy Fees & Payments Policy: https://www.etsy.com/legal/fees/
 *    (seen through search-result excerpts; the page itself returned 403 / timed out to our fetch)
 *
 * Rules used:
 *  - Listing fee $0.20 per listing; each extra unit sold from a multi-quantity listing costs $0.20.
 *  - Transaction fee 6.5% of item price + shipping + gift wrap (for US sellers, not sales tax).
 *  - Payment processing (US bank account) 3% + $0.25 per order, on item price + shipping + gift wrap
 *    + sales tax.
 *  - Offsite Ads: 15% of the order total (shops under $10,000 in the past 365 days) or 12%
 *    ($10,000 or more), capped at $100 per order. Charged only on orders attributed to an Offsite Ad.
 *  - Share & Save: 4% credit of the order total before tax, for orders placed within 30 days of a
 *    click on the seller's own trackable link.
 *  - Regulatory operating fee: Etsy Help lists it only for sellers in the UK, France, Italy, India,
 *    Spain, Turkiye, Vietnam and Canada, so it is not applied for US sellers.
 *
 * Assumption: the Offsite Ads "order total" is treated as item price + shipping + gift wrap,
 * excluding sales tax (the same base as the transaction fee). Not stated explicitly on the pages read.
 */
(function () {
  "use strict";

  var LISTING_FEE = 0.20;
  var TRANSACTION_RATE = 0.065;
  var PROCESSING_RATE = 0.03;
  var PROCESSING_FLAT = 0.25;
  var OFFSITE_CAP = 100;
  var SHARE_SAVE_RATE = 0.04;

  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  function calculate(i) {
    var qty = Math.max(1, Math.round(i.qty || 1));
    var items = round2((i.price || 0) * qty);
    var shipping = i.shipping || 0, giftWrap = i.giftWrap || 0;
    var orderBase = round2(items + shipping + giftWrap); // before tax
    var taxRate = (i.taxRate || 0) / 100;
    var salesTax = round2(orderBase * taxRate);
    var processingBase = round2(orderBase + salesTax);

    var listing = round2(LISTING_FEE * qty);
    var transaction = round2(orderBase * TRANSACTION_RATE);
    var processing = round2(processingBase * PROCESSING_RATE + PROCESSING_FLAT);
    var offsiteRate = i.offsiteRate || 0;
    var offsite = offsiteRate > 0 ? round2(Math.min(orderBase * offsiteRate, OFFSITE_CAP)) : 0;
    var shareSave = i.shareSave ? round2(orderBase * SHARE_SAVE_RATE) : 0;

    var fees = round2(listing + transaction + processing + offsite - shareSave);
    var revenue = orderBase;
    var costs = round2((i.itemCost || 0) * qty + (i.shipCost || 0) + (i.otherCost || 0));
    var profit = round2(revenue - costs - fees);
    return {
      qty: qty, items: items, orderBase: orderBase, salesTax: salesTax, processingBase: processingBase,
      listing: listing, transaction: transaction, processing: processing, offsite: offsite, shareSave: shareSave,
      fees: fees, revenue: revenue, costs: costs, profit: profit,
      margin: revenue > 0 ? profit / revenue : 0
    };
  }

  window.FlipLedgerEtsy = { calculate: calculate };

  var form = document.getElementById("etsy-calc");
  if (!form) return;

  var money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  var pct = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 });

  function num(id) {
    var v = parseFloat(document.getElementById(id).value);
    return isFinite(v) && v > 0 ? v : 0;
  }
  function setText(id, text) { document.getElementById(id).textContent = text; }

  function update() {
    var offsite = parseFloat(form.querySelector('input[name="etsy-offsite"]:checked').value) || 0;
    var shareSave = document.getElementById("etsy-share-save").checked;
    var r = calculate({
      price: num("etsy-price"), qty: num("etsy-qty"), shipping: num("etsy-shipping"), giftWrap: num("etsy-gift-wrap"),
      taxRate: num("etsy-tax"), itemCost: num("etsy-item-cost"), shipCost: num("etsy-ship-cost"),
      otherCost: num("etsy-other-cost"), offsiteRate: offsite, shareSave: shareSave
    });
    setText("etsy-out-items", money.format(r.items));
    setText("etsy-out-base", money.format(r.orderBase));
    setText("etsy-out-tax", money.format(r.salesTax));
    setText("etsy-out-listing", money.format(r.listing) + (r.qty > 1 ? " (" + r.qty + " x $0.20)" : ""));
    setText("etsy-out-transaction", money.format(r.transaction));
    setText("etsy-out-processing", money.format(r.processing));
    setText("etsy-out-offsite", money.format(r.offsite));
    setText("etsy-out-sharesave", (r.shareSave ? "-" : "") + money.format(r.shareSave));
    setText("etsy-out-fees", money.format(r.fees));
    setText("etsy-out-costs", money.format(r.costs));
    var p = document.getElementById("etsy-out-profit");
    p.textContent = money.format(r.profit);
    p.className = "value " + (r.profit >= 0 ? "pos" : "neg");
    setText("etsy-out-margin", r.revenue > 0 ? pct.format(r.margin) : "n/a");
    setText("etsy-out-take", r.revenue > 0 ? pct.format(r.fees / r.revenue) : "n/a");
    document.getElementById("etsy-row-offsite").hidden = !(offsite > 0);
    document.getElementById("etsy-row-sharesave").hidden = !shareSave;
  }

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", function (e) { e.preventDefault(); update(); });
  form.addEventListener("reset", function () { setTimeout(update, 0); });
  update();
})();
