/*
 * TikTok Shop fee and profit calculator (US sellers, USD)
 *
 * Fee sources, checked December 15, 2026:
 *  - TikTok Shop Seller University, "TikTok Shop Referral Fees by Category" (updated December 1, 2026):
 *      https://seller-us.tiktok.com/university/essay?knowledge_id=5988482086864682&lang=en
 *  - TikTok Shop Seller University, "TikTok Shop Referral Fee Updates - 2024":
 *      https://seller-us.tiktok.com/university/essay?knowledge_id=5982454398175018
 *  - TikTok Shop US seller site FAQ: https://seller.tiktok.com/
 *
 * Rules used:
 *  - Referral Fee = Referral Fee Rate x (Net Sales - Seller Discount + Customer Shipping Fee).
 *  - Most categories 6%. Pre-Owned categories and Jewelry Accessories & Derivatives
 *    (Diamond, Gold, Jade, Platinum/Carat Gold, Ruby/Sapphire & Emerald) are 5%.
 *  - High-value promotion (October 30 to December 31, 2026), eligible categories only:
 *    if the base A is above the category threshold T: fee = T x R + (A - T) x 2.9%.
 *  - Affiliate commission is set by the seller; entered here as a percentage of the item price
 *    after seller discount.
 *  - TikTok Shop's 2024 referral fee article says the referral fee "encompasses all TikTok Shop
 *    fees, with the exception of shipping and tax fees". No separate payment processing fee was
 *    found on the official pages checked, so none is added.
 */
(function () {
  "use strict";

  var PROMO_RATE = 0.029;

  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  function calculate(i) {
    var price = i.price || 0;
    var discount = Math.min(i.discount || 0, price);
    var shipCharged = i.shipCharged || 0;
    var rate = i.rate || 0.06;
    var netItem = round2(price - discount);
    var base = round2(netItem + shipCharged);
    var threshold = i.threshold || 0;
    var promo = !!i.promo && threshold > 0 && base > threshold;
    var referral;
    if (promo) {
      referral = round2(threshold * rate + (base - threshold) * PROMO_RATE);
    } else {
      referral = round2(base * rate);
    }
    var affRate = (i.affiliateRate || 0) / 100;
    var affiliate = round2(netItem * affRate);

    var fees = round2(referral + affiliate);
    var revenue = base;
    var payout = round2(revenue - fees);
    var costs = round2((i.itemCost || 0) + (i.shipCost || 0) + (i.otherCost || 0));
    var profit = round2(payout - costs);
    return {
      price: price, discount: discount, netItem: netItem, shipCharged: shipCharged, base: base, rate: rate,
      promo: promo, threshold: threshold, referral: referral, affRate: affRate, affiliate: affiliate,
      fees: fees, revenue: revenue, payout: payout, costs: costs, profit: profit,
      margin: revenue > 0 ? profit / revenue : 0
    };
  }

  window.FlipLedgerTikTok = { calculate: calculate };

  var form = document.getElementById("tiktok-calc");
  if (!form) return;

  var money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  var pct = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 2 });

  function num(id) {
    var v = parseFloat(document.getElementById(id).value);
    return isFinite(v) && v > 0 ? v : 0;
  }
  function setText(id, text) { document.getElementById(id).textContent = text; }

  function update() {
    var promoSel = document.getElementById("tiktok-promo").value;
    var r = calculate({
      price: num("tiktok-price"), discount: num("tiktok-discount"), shipCharged: num("tiktok-ship-charged"),
      itemCost: num("tiktok-item-cost"), shipCost: num("tiktok-ship-cost"), otherCost: num("tiktok-other-cost"),
      rate: parseFloat(form.querySelector('input[name="tiktok-rate"]:checked').value) || 0.06,
      promo: promoSel !== "0", threshold: parseFloat(promoSel) || 0,
      affiliateRate: num("tiktok-affiliate")
    });
    setText("tiktok-out-net", money.format(r.netItem));
    setText("tiktok-out-base", money.format(r.base));
    var refText = money.format(r.referral);
    if (r.promo) {
      refText += " (" + pct.format(r.rate) + " of " + money.format(r.threshold) + " + 2.9% of " + money.format(round2(r.base - r.threshold)) + ")";
    } else {
      refText += " (" + pct.format(r.rate) + ")";
    }
    setText("tiktok-out-referral", refText);
    setText("tiktok-out-affiliate", money.format(r.affiliate));
    setText("tiktok-out-fees", money.format(r.fees));
    setText("tiktok-out-payout", money.format(r.payout));
    setText("tiktok-out-costs", money.format(r.costs));
    var p = document.getElementById("tiktok-out-profit");
    p.textContent = money.format(r.profit);
    p.className = "value " + (r.profit >= 0 ? "pos" : "neg");
    setText("tiktok-out-margin", r.revenue > 0 ? pct.format(r.margin) : "n/a");
    setText("tiktok-out-take", r.revenue > 0 ? pct.format(r.fees / r.revenue) : "n/a");
    document.getElementById("tiktok-row-affiliate").hidden = !(r.affRate > 0);
  }

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", function (e) { e.preventDefault(); update(); });
  form.addEventListener("reset", function () { setTimeout(update, 0); });
  update();
})();
