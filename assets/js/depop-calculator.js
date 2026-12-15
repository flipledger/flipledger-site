/*
 * Depop fee and profit calculator (US sellers, USD)
 *
 * Fee sources, checked December 15, 2026:
 *  - Depop Help Centre, "Seller fees and charges":
 *      https://depophelp.zendesk.com/hc/en-gb/articles/360001791127-Seller-fees-and-charges
 *  - Depop Help Centre, "Boosted Listings Policy" (effective March 23, 2026):
 *      https://depophelp.zendesk.com/hc/en-gb/articles/9253129255569-Boosted-Listings-Policy
 *
 * Rules used (sellers based in the US):
 *  - No Depop selling fee for sellers based in the US.
 *  - US payment processing fee (Depop Payments via Stripe) 3.3% + $0.45, charged on the item sale
 *    price plus shipping costs and any applicable taxes.
 *  - Boosting fee (UK and US, new listings from March 23, 2026) 12%, charged on the item sale price
 *    (excluding taxes) and, if you haven't used a Depop shipping label, the shipping cost.
 *    Boosting fees are not charged on Depop shipping labels.
 *  - The boosting fee applies when a buyer views the boosted listing and buys within 28 days.
 */
(function () {
  "use strict";

  var PROCESSING_RATE = 0.033;
  var PROCESSING_FLAT = 0.45;
  var BOOST_RATE = 0.12;

  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  function calculate(i) {
    var price = i.price || 0;
    var shipCharged = i.shipCharged || 0;
    var taxRate = (i.taxRate || 0) / 100;
    var salesTax = round2((price + shipCharged) * taxRate);
    var processingBase = round2(price + shipCharged + salesTax);
    var processing = price + shipCharged > 0 ? round2(processingBase * PROCESSING_RATE + PROCESSING_FLAT) : 0;

    var ownShipping = i.shippingMethod === "own";
    var boostBase = round2(price + (ownShipping ? shipCharged : 0));
    var boosted = !!i.boosted;
    var boost = boosted ? round2(boostBase * BOOST_RATE) : 0;

    var fees = round2(processing + boost);
    var revenue = round2(price + shipCharged);
    var payout = round2(revenue - fees);
    var costs = round2((i.itemCost || 0) + (i.shipCost || 0) + (i.otherCost || 0));
    var profit = round2(payout - costs);
    return {
      price: price, shipCharged: shipCharged, salesTax: salesTax, processingBase: processingBase,
      processing: processing, boostBase: boostBase, boosted: boosted, boost: boost, ownShipping: ownShipping,
      fees: fees, revenue: revenue, payout: payout, costs: costs, profit: profit,
      margin: revenue > 0 ? profit / revenue : 0
    };
  }

  window.FlipLedgerDepop = { calculate: calculate };

  var form = document.getElementById("depop-calc");
  if (!form) return;

  var money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  var pct = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 2 });

  function num(id) {
    var v = parseFloat(document.getElementById(id).value);
    return isFinite(v) && v > 0 ? v : 0;
  }
  function setText(id, text) { document.getElementById(id).textContent = text; }

  function update() {
    var boosted = document.getElementById("depop-boosted").checked;
    var r = calculate({
      price: num("depop-price"), shipCharged: num("depop-ship-charged"), taxRate: num("depop-tax"),
      itemCost: num("depop-item-cost"), shipCost: num("depop-ship-cost"), otherCost: num("depop-other-cost"),
      shippingMethod: form.querySelector('input[name="depop-ship-method"]:checked').value,
      boosted: boosted
    });
    setText("depop-out-revenue", money.format(r.revenue));
    setText("depop-out-tax", money.format(r.salesTax));
    setText("depop-out-processing", money.format(r.processing) + " (3.3% of " + money.format(r.processingBase) + " + $0.45)");
    setText("depop-out-boost", money.format(r.boost) + (boosted ? " (12% of " + money.format(r.boostBase) + ")" : ""));
    setText("depop-out-fees", money.format(r.fees));
    setText("depop-out-payout", money.format(r.payout));
    setText("depop-out-costs", money.format(r.costs));
    var p = document.getElementById("depop-out-profit");
    p.textContent = money.format(r.profit);
    p.className = "value " + (r.profit >= 0 ? "pos" : "neg");
    setText("depop-out-margin", r.revenue > 0 ? pct.format(r.margin) : "n/a");
    setText("depop-out-take", r.revenue > 0 ? pct.format(r.fees / r.revenue) : "n/a");
    document.getElementById("depop-row-boost").hidden = !boosted;
  }

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", function (e) { e.preventDefault(); update(); });
  form.addEventListener("reset", function () { setTimeout(update, 0); });
  update();
})();
