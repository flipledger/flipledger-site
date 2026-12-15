/*
 * Whatnot fee and profit calculator (US sellers, USD)
 *
 * Fee sources, checked December 15, 2026:
 *  - Whatnot Help Center, "Whatnot seller fees" (updated December 9, 2026):
 *      https://help.whatnot.com/hc/en-us/articles/4847069165965-Whatnot-seller-fees
 *  - Whatnot, "How Fees Work": https://www.whatnot.com/seller/fees
 *  - Whatnot Help Center, "Reduced Commission on High-Value Orders":
 *      https://help.whatnot.com/hc/en-us/articles/27912945518733-Reduced-Commission-on-High-Value-Orders
 *
 * Rules used:
 *  - Commission is charged on the item's final sale price only (GMV). Shipping and taxes are excluded.
 *  - Commission rate depends on the category group and on the seller's tier, which is set by total
 *    sales across all categories in the previous four-week period.
 *  - Payment processing (US) 2.9% of the total order value paid by the buyer (item price, buyer-paid
 *    shipping and taxes) + $0.30 per transaction.
 *  - High-value promotion: in listed categories, 0% commission on the part of the sale price over
 *    $1,500 on an individual order. Payment processing still applies to the full transaction.
 *
 * Assumption: "per transaction" for the $0.30 is treated as one order / one sale.
 */
(function () {
  "use strict";

  // US rates by tier: [standard, tier1 ($15K), tier2 ($35K), tier3 ($50K), tier4 ($100K), tier5 ($250K), tier6 ($500K+)]
  var RATES = {
    sports: [0.08, 0.0775, 0.075, 0.0725, 0.07, 0.0675, 0.065],
    tcg: [0.08, 0.0775, 0.075, 0.0725, 0.07, 0.0675, 0.065],
    fashion: [0.08, 0.07, 0.065, 0.055, 0.05, 0.045, 0.045],
    collectibles: [0.08, 0.0725, 0.065, 0.06, 0.05, 0.05, 0.05],
    coins: [0.04, 0.039, 0.038, 0.037, 0.036, 0.0355, 0.035],
    other: [0.08, 0.07, 0.065, 0.055, 0.04, 0.04, 0.04]
  };
  var PROCESSING_RATE = 0.029;
  var PROCESSING_FLAT = 0.30;
  var HIGH_VALUE_LIMIT = 1500;

  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  function calculate(i) {
    var price = i.price || 0;
    var shipCharged = i.shipCharged || 0;
    var taxRate = (i.taxRate || 0) / 100;
    var salesTax = round2((price + shipCharged) * taxRate);
    var group = RATES[i.group] ? i.group : "other";
    var tier = Math.min(6, Math.max(0, Math.round(i.tier || 0)));
    var rate = RATES[group][tier];

    var commissionBase = price;
    var highValue = !!i.highValue && price > HIGH_VALUE_LIMIT;
    if (highValue) commissionBase = HIGH_VALUE_LIMIT;
    var commission = round2(commissionBase * rate);

    var processingBase = round2(price + shipCharged + salesTax);
    var processing = price + shipCharged > 0 ? round2(processingBase * PROCESSING_RATE + PROCESSING_FLAT) : 0;

    var fees = round2(commission + processing);
    var revenue = round2(price + shipCharged);
    var payout = round2(revenue - fees);
    var costs = round2((i.itemCost || 0) + (i.shipCost || 0) + (i.otherCost || 0));
    var profit = round2(payout - costs);
    return {
      price: price, shipCharged: shipCharged, salesTax: salesTax, group: group, tier: tier, rate: rate,
      commissionBase: commissionBase, highValue: highValue, commission: commission,
      processingBase: processingBase, processing: processing, fees: fees, revenue: revenue, payout: payout,
      costs: costs, profit: profit, margin: revenue > 0 ? profit / revenue : 0
    };
  }

  window.FlipLedgerWhatnot = { calculate: calculate, RATES: RATES };

  var form = document.getElementById("whatnot-calc");
  if (!form) return;

  var money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  var pct = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 2 });

  function num(id) {
    var v = parseFloat(document.getElementById(id).value);
    return isFinite(v) && v > 0 ? v : 0;
  }
  function setText(id, text) { document.getElementById(id).textContent = text; }

  function update() {
    var highValue = document.getElementById("whatnot-highvalue").checked;
    var r = calculate({
      price: num("whatnot-price"), shipCharged: num("whatnot-ship-charged"), taxRate: num("whatnot-tax"),
      itemCost: num("whatnot-item-cost"), shipCost: num("whatnot-ship-cost"), otherCost: num("whatnot-other-cost"),
      group: document.getElementById("whatnot-group").value, tier: parseInt(document.getElementById("whatnot-tier").value, 10) || 0,
      highValue: highValue
    });
    setText("whatnot-out-revenue", money.format(r.revenue));
    setText("whatnot-out-tax", money.format(r.salesTax));
    setText("whatnot-out-rate", pct.format(r.rate));
    setText("whatnot-out-commission", money.format(r.commission) + " (" + pct.format(r.rate) + " of " + money.format(r.commissionBase) + ")");
    setText("whatnot-out-processing", money.format(r.processing) + " (2.9% of " + money.format(r.processingBase) + " + $0.30)");
    setText("whatnot-out-fees", money.format(r.fees));
    setText("whatnot-out-payout", money.format(r.payout));
    setText("whatnot-out-costs", money.format(r.costs));
    var p = document.getElementById("whatnot-out-profit");
    p.textContent = money.format(r.profit);
    p.className = "value " + (r.profit >= 0 ? "pos" : "neg");
    setText("whatnot-out-margin", r.revenue > 0 ? pct.format(r.margin) : "n/a");
    setText("whatnot-out-take", r.revenue > 0 ? pct.format(r.fees / r.revenue) : "n/a");
  }

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", function (e) { e.preventDefault(); update(); });
  form.addEventListener("reset", function () { setTimeout(update, 0); });
  update();
})();
