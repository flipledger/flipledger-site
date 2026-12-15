/*
 * Liquidation pallet and storage unit profit calculator
 * All math runs in the browser. No inputs are sent anywhere.
 *
 * Definitions:
 *  Buyer's premium = premium % x purchase price.
 *  Purchase tax    = tax % x (purchase price + buyer's premium). Set to 0 if you buy with a resale certificate.
 *  All-in cost     = purchase price + buyer's premium + purchase tax + shipping/hauling + other costs.
 *  Items sold      = item count x sell-through %.
 *  Revenue         = items sold x average resale value (or the weighted average across item groups).
 *  Platform fees   = fee % x revenue + per order fee x items sold (one item per order).
 *  Outbound costs  = shipping and packaging per sold item x items sold.
 *  Profit          = revenue - platform fees - outbound costs - all-in cost.
 *  ROI             = profit / all-in cost.
 *  Break-even resale value per item = (all-in cost / items sold + outbound per item + per order fee) / (1 - fee %).
 *  Break-even sell-through = all-in cost / (item count x net per sold item),
 *      where net per sold item = resale value x (1 - fee %) - per order fee - outbound per item.
 *
 * Verdict (ROI on all-in cost):
 *  50% or more: Worth it. 0% to under 50%: Marginal. Below 0%: Skip.
 */
(function () {
  "use strict";

  var form = document.getElementById("pallet-calc");
  if (!form) return;

  var GROUPS = 4;

  function $(id) { return document.getElementById(id); }
  function num(id) {
    var el = $(id);
    if (!el) return 0;
    var v = parseFloat(el.value);
    if (!isFinite(v) || v < 0) return 0;
    return v;
  }
  function money(v) {
    if (!isFinite(v)) return "n/a";
    var neg = v < 0;
    var s = Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (neg ? "-$" : "$") + s;
  }
  function pct(v) {
    if (!isFinite(v)) return "n/a";
    return v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%";
  }
  function set(id, text) { var el = $(id); if (el) el.textContent = text; }

  function groupsOn() {
    var el = $("pallet-use-groups");
    return !!(el && el.checked);
  }

  function update() {
    var kind = (form.querySelector('input[name="pallet-kind"]:checked') || {}).value || "pallet";
    set("pallet-cost-label", kind === "unit" ? "Storage unit winning bid ($)" : "Pallet or lot price ($)");

    var cost = num("pallet-cost");
    var premPct = num("pallet-premium");
    var taxPct = num("pallet-tax");
    var ship = num("pallet-ship");
    var other = num("pallet-other");
    var st = Math.min(num("pallet-sellthrough"), 100);
    var feePct = Math.min(num("pallet-fee"), 100);
    var perOrder = num("pallet-per-order");
    var outPer = num("pallet-outbound");

    var count, avgValue;
    if (groupsOn()) {
      var totalCount = 0, totalValue = 0;
      for (var g = 1; g <= GROUPS; g++) {
        var c = num("pallet-g" + g + "-count");
        var v = num("pallet-g" + g + "-value");
        totalCount += c;
        totalValue += c * v;
      }
      count = totalCount;
      avgValue = totalCount > 0 ? totalValue / totalCount : 0;
    } else {
      count = num("pallet-count");
      avgValue = num("pallet-value");
    }

    var premium = cost * premPct / 100;
    var tax = (cost + premium) * taxPct / 100;
    var allIn = cost + premium + tax + ship + other;

    var sold = count * st / 100;
    var revenue = sold * avgValue;
    var feePctAmt = revenue * feePct / 100;
    var perOrderAmt = perOrder * sold;
    var fees = feePctAmt + perOrderAmt;
    var outbound = outPer * sold;
    var profit = revenue - fees - outbound - allIn;
    var roi = allIn > 0 ? profit / allIn * 100 : NaN;

    var feeKeep = 1 - feePct / 100;
    var beValue = (sold > 0 && feeKeep > 0) ? (allIn / sold + outPer + perOrder) / feeKeep : NaN;
    var netPerSold = avgValue * feeKeep - perOrder - outPer;
    var beSell = (count > 0 && netPerSold > 0) ? allIn / (count * netPerSold) * 100 : NaN;
    var costPerItem = count > 0 ? allIn / count : NaN;
    var costPerSold = sold > 0 ? allIn / sold : NaN;

    set("pallet-out-profit", money(profit));
    set("pallet-out-price", money(cost));
    set("pallet-out-premium", money(premium));
    set("pallet-out-tax", money(tax));
    set("pallet-out-ship", money(ship));
    set("pallet-out-other", money(other));
    set("pallet-out-allin", money(allIn));
    set("pallet-out-count", count.toLocaleString("en-US", { maximumFractionDigits: 1 }));
    set("pallet-out-avg", money(avgValue));
    set("pallet-out-sold", sold.toLocaleString("en-US", { maximumFractionDigits: 1 }));
    set("pallet-out-revenue", money(revenue));
    set("pallet-out-feepct", money(feePctAmt));
    set("pallet-out-perorder", money(perOrderAmt));
    set("pallet-out-fees", money(fees));
    set("pallet-out-outbound", money(outbound));
    set("pallet-out-roi", allIn > 0 ? pct(roi) : "n/a");
    set("pallet-out-cost-item", money(costPerItem));
    set("pallet-out-cost-sold", money(costPerSold));
    set("pallet-out-be-value", isFinite(beValue) ? money(beValue) : "n/a");
    if (!isFinite(beSell)) {
      set("pallet-out-be-sell", netPerSold <= 0 && count > 0 ? "Not possible at this resale value" : "n/a");
    } else if (beSell > 100) {
      set("pallet-out-be-sell", pct(beSell) + " (more than every item)");
    } else {
      set("pallet-out-be-sell", pct(beSell));
    }

    var verdict = $("pallet-verdict");
    var label, text, cls;
    if (count <= 0 || allIn <= 0) {
      label = "Enter your numbers";
      text = "Add the purchase price and the number of items to see a verdict.";
      cls = "";
    } else if (profit < 0) {
      label = "Skip";
      cls = "warning";
      text = "At these numbers the " + (kind === "unit" ? "unit" : "lot") + " loses " + money(-profit) +
        ". To break even you would need an average resale of " + (isFinite(beValue) ? money(beValue) : "n/a") +
        " per sold item" + (isFinite(beSell) && beSell <= 100 ? ", or to sell " + pct(beSell) + " of the items" : "") + ".";
    } else if (roi < 50) {
      label = "Marginal";
      cls = "tip";
      text = "It makes " + money(profit) + ", a " + pct(roi) + " return on " + money(allIn) +
        ". That is thin cover for wrong value estimates, returns and the time it takes to list everything. See what happens if sell-through or resale value comes in lower.";
    } else {
      label = "Worth it";
      cls = "tip";
      text = "It makes " + money(profit) + ", a " + pct(roi) + " return on " + money(allIn) +
        ". Check the result again with a lower sell-through and lower resale values before you bid.";
    }
    if (verdict) {
      verdict.className = "callout" + (cls ? " " + cls : "");
      verdict.innerHTML = "";
      var l = document.createElement("span");
      l.className = "callout-label";
      l.textContent = label;
      var p = document.createElement("p");
      p.textContent = text;
      verdict.appendChild(l);
      verdict.appendChild(p);
    }
  }

  function toggleGroups() {
    var on = groupsOn();
    var simple = $("pallet-simple-fields");
    var groups = $("pallet-group-fields");
    if (simple) simple.hidden = on;
    if (groups) groups.hidden = !on;
  }

  form.addEventListener("input", update);
  form.addEventListener("change", function () { toggleGroups(); update(); });
  form.addEventListener("reset", function () { setTimeout(function () { toggleGroups(); update(); }, 0); });
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  toggleGroups();
  update();
})();
