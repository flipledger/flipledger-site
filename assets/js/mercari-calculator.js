/*
 * Mercari fee and profit calculator (US, USD)
 *
 * Fee source, checked December 15, 2026:
 *  - Mercari Help, "Fees on Mercari" (page shows "Updated 10/23/2026"):
 *      https://www.mercari.com/us/help_center/article/169/
 *  - Mercari Help, "How does the Promote button work?":
 *      https://www.mercari.com/us/help_center/article/347/
 *
 * Rules used (listings created or updated on or after January 6, 2025):
 *  - Selling fee 10% of the item price + buyer-paid shipping, charged to the seller.
 *  - No separate payment processing fee.
 *  - Buyer Protection fee 3.6% of item price + buyer-paid shipping is charged to the buyer, not the seller.
 *  - Direct deposit to a bank: $0. Instant Pay to a debit card: $3 flat fee per cash-out.
 *  - Promote is a price drop of 5% or more, not a fee.
 */
(function () {
  "use strict";

  var SELLING_RATE = 0.10;
  var INSTANT_PAY_FEE = 3.00;

  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  function calculate(i) {
    var price = i.price || 0;
    var shipCharged = i.shipCharged || 0;
    var base = round2(price + shipCharged);
    var selling = round2(base * SELLING_RATE);
    var instant = !!i.instantPay && base > 0 ? INSTANT_PAY_FEE : 0;
    var fees = round2(selling + instant);
    var revenue = base;
    var payout = round2(revenue - fees);
    var costs = round2((i.itemCost || 0) + (i.shipCost || 0) + (i.otherCost || 0));
    var profit = round2(payout - costs);
    return {
      price: price, shipCharged: shipCharged, base: base, selling: selling, instant: instant,
      fees: fees, revenue: revenue, payout: payout, costs: costs, profit: profit,
      margin: revenue > 0 ? profit / revenue : 0
    };
  }

  window.FlipLedgerMercari = { calculate: calculate };

  var form = document.getElementById("mercari-calc");
  if (!form) return;

  var money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  var pct = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 2 });

  function num(id) {
    var v = parseFloat(document.getElementById(id).value);
    return isFinite(v) && v > 0 ? v : 0;
  }
  function setText(id, text) { document.getElementById(id).textContent = text; }

  function update() {
    var instantPay = document.getElementById("mercari-instant").checked;
    var r = calculate({
      price: num("mercari-price"), shipCharged: num("mercari-ship-charged"),
      itemCost: num("mercari-item-cost"), shipCost: num("mercari-ship-cost"), otherCost: num("mercari-other-cost"),
      instantPay: instantPay
    });
    setText("mercari-out-revenue", money.format(r.revenue));
    setText("mercari-out-selling", money.format(r.selling) + " (10% of " + money.format(r.base) + ")");
    setText("mercari-out-instant", money.format(r.instant));
    setText("mercari-out-fees", money.format(r.fees));
    setText("mercari-out-payout", money.format(r.payout));
    setText("mercari-out-costs", money.format(r.costs));
    var p = document.getElementById("mercari-out-profit");
    p.textContent = money.format(r.profit);
    p.className = "value " + (r.profit >= 0 ? "pos" : "neg");
    setText("mercari-out-margin", r.revenue > 0 ? pct.format(r.margin) : "n/a");
    setText("mercari-out-take", r.revenue > 0 ? pct.format(r.fees / r.revenue) : "n/a");
    document.getElementById("mercari-row-instant").hidden = !instantPay;
  }

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", function (e) { e.preventDefault(); update(); });
  form.addEventListener("reset", function () { setTimeout(update, 0); });
  update();
})();
