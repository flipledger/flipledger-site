/*
 * 1099-K reconciliation calculator (estimate only, not tax advice)
 * IRS source for the logic, checked December 15, 2026:
 *  - "What to do with Form 1099-K": https://www.irs.gov/businesses/what-to-do-with-form-1099-k
 *    Box 1a gross "isn't adjusted for any: Fees, Credits, Refunds, Shipping, Cash equivalents, Discounts.
 *    These items are not taxable income. You can deduct them from the gross amount."
 *    Personal items sold at a loss: "there is no tax liability".
 */
(function () {
  "use strict";
  var form = document.getElementById("k-calc");
  if (!form) return;

  function num(id) {
    var el = document.getElementById(id);
    var v = parseFloat(el && el.value);
    return isFinite(v) && v > 0 ? v : 0;
  }
  function money(n) {
    var neg = n < 0;
    var s = Math.abs(n).toLocaleString("en-US", { style: "currency", currency: "USD" });
    return neg ? "-" + s : s;
  }
  function set(id, text) { var el = document.getElementById(id); if (el) el.textContent = text; }

  function update() {
    var gross = num("k-gross");
    var refunds = num("k-refunds");
    var fees = num("k-fees");
    var shipping = num("k-shipping");
    var cogs = num("k-cogs");
    var other = num("k-other");
    var personal = Math.min(num("k-personal"), gross);

    var deductions = refunds + fees + shipping + cogs + other;
    var netSales = gross - refunds;
    var profit = gross - deductions;
    var taxable = profit - personal;

    set("k-out-gross", money(gross));
    set("k-out-refunds", "-" + money(refunds));
    set("k-out-net", money(netSales));
    set("k-out-fees", "-" + money(fees));
    set("k-out-shipping", "-" + money(shipping));
    set("k-out-cogs", "-" + money(cogs));
    set("k-out-other", "-" + money(other));
    set("k-out-profit", money(profit));
    set("k-out-personal", "-" + money(personal));
    set("k-out-taxable", money(taxable));
    set("k-out-main", money(taxable));
    set("k-out-share", gross > 0 ? (Math.max(taxable, 0) / gross * 100).toFixed(1) + "%" : "n/a");

    var note = document.getElementById("k-out-note");
    if (note) {
      if (taxable < 0) {
        note.textContent = "Your costs are higher than your sales. A business loss is handled differently from a profit, and whether it can offset other income depends on your situation. Ask a tax professional before relying on this figure.";
      } else if (personal > 0) {
        note.textContent = "The personal-items amount is subtracted because the IRS says a personal item sold for less than you paid has no tax liability. Keep proof of what you originally paid.";
      } else {
        note.textContent = "This is an estimate of profit before income and self-employment tax. It is not a figure to copy onto a tax form without checking your records.";
      }
    }
  }

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", function (e) { e.preventDefault(); update(); });
  form.addEventListener("reset", function () { setTimeout(update, 0); });
  update();
})();
