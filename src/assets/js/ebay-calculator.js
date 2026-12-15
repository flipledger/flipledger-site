/*
 * eBay fee and profit calculator (US, ebay.com)
 *
 * Fee sources, checked December 14, 2026:
 *  - eBay selling fees (no Store): https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees?id=4822
 *  - eBay Store selling fees:     https://www.ebay.com/help/selling/fees-credits-invoices/store-selling-fees?id=4809
 *  - Promoted Listings general campaign ad fees:
 *      https://www.ebay.com/help/selling/listings/listing-tips/promoted-listings?id=4164
 *
 * Rules used:
 *  - "Total amount of the sale" = item price + shipping charged to the buyer + sales tax + handling.
 *  - Final value fee = percentage of the total amount of the sale + per order fee
 *    ($0.30 for orders of $10.00 or less, $0.40 for orders over $10.00).
 *  - Starter Store final value fees match sellers without a Store.
 *  - Promoted Listings (general) ad fee = ad rate x total amount of the sale, charged only when the
 *    promoted item sells after an ad click.
 *  - Sales tax is collected from the buyer and remitted by eBay, so it is part of the fee base but
 *    not part of the seller's revenue.
 *
 * Assumptions (not stated explicitly on the fee pages):
 *  - The $10.00 per-order-fee threshold is applied to the total amount of the sale.
 *  - Each fee line is rounded to the nearest cent.
 */
(function () {
  "use strict";

  var PER_ORDER_SMALL = 0.30; // orders $10.00 or less
  var PER_ORDER_LARGE = 0.40; // orders over $10.00
  var PER_ORDER_LIMIT = 10.00;
  var INSERTION_NO_STORE = 0.35; // after the monthly zero insertion fee allowance

  // Rule types:
  //  marginal: [[upTo, rate], ...] each rate applies to the portion of the total within that band
  //  whole:    [[upTo, rate], ...] the rate for the band the total falls in applies to the whole total
  var NO_STORE = [
    { id: "most", label: "Most categories", type: "marginal", tiers: [[7500, 0.136], [Infinity, 0.0235]] },
    { id: "media", label: "Books & Magazines, Movies & TV, Music (except vinyl)", type: "marginal", tiers: [[7500, 0.153], [Infinity, 0.0235]] },
    { id: "cards", label: "Trading cards, comic books, collectible card games", type: "marginal", tiers: [[7500, 0.1325], [Infinity, 0.0235]] },
    { id: "coins", label: "Coins & Paper Money (except bullion)", type: "marginal", tiers: [[7500, 0.1325], [Infinity, 0.0235]] },
    { id: "bullion", label: "Coins & Paper Money: Bullion", type: "whole", tiers: [[7500, 0.136], [Infinity, 0.07]] },
    { id: "handbags", label: "Women's Bags & Handbags", type: "whole", tiers: [[2000, 0.15], [Infinity, 0.09]] },
    { id: "jewelry", label: "Jewelry (except watches)", type: "whole", tiers: [[5000, 0.15], [Infinity, 0.09]] },
    { id: "watches", label: "Watches, Parts & Accessories", type: "marginal", tiers: [[1000, 0.15], [7500, 0.065], [Infinity, 0.03]] },
    { id: "sneakers", label: "Athletic shoes (men's or women's)", type: "sneakers", below: 0.136, above: 0.08, threshold: 150 },
    { id: "guitars", label: "Guitars & Basses", type: "marginal", tiers: [[7500, 0.067], [Infinity, 0.0235]] },
    { id: "nft", label: "NFT categories", type: "marginal", tiers: [[Infinity, 0.05]] }
  ];

  var STORE = [
    { id: "most", label: "Most categories (all other categories)", type: "marginal", tiers: [[2500, 0.127], [Infinity, 0.0235]] },
    { id: "media", label: "Books & Magazines, Movies & TV, Music (except vinyl)", type: "marginal", tiers: [[2500, 0.153], [Infinity, 0.0235]] },
    { id: "electronics", label: "Most Cameras & Photo, Cell Phones, Consumer Electronics, Computers", type: "marginal", tiers: [[2500, 0.0935], [Infinity, 0.0235]] },
    { id: "computers_core", label: "Laptops, desktops, tablets, CPUs, RAM, hard drives, monitors, printers", type: "marginal", tiers: [[2500, 0.0735], [Infinity, 0.0235]] },
    { id: "vg_other", label: "Most Video Games & Consoles categories", type: "marginal", tiers: [[2500, 0.0935], [Infinity, 0.0235]] },
    { id: "consoles", label: "Video Game Consoles", type: "marginal", tiers: [[2500, 0.0735], [Infinity, 0.0235]] },
    { id: "cards", label: "Sports trading cards, non-sport trading cards, comics, collectible card games", type: "marginal", tiers: [[2500, 0.1235], [Infinity, 0.0235]] },
    { id: "coins", label: "Most Coins & Paper Money categories (except bullion)", type: "marginal", tiers: [[4000, 0.09], [Infinity, 0.0235]] },
    { id: "bullion", label: "Bullion", type: "whole", tiers: [[1500, 0.075], [10000, 0.05], [Infinity, 0.045]] },
    { id: "handbags", label: "Women's Bags & Handbags", type: "whole", tiers: [[2000, 0.13], [Infinity, 0.07]] },
    { id: "jewelry", label: "Most Jewelry categories (except watches)", type: "whole", tiers: [[5000, 0.13], [Infinity, 0.07]] },
    { id: "watches", label: "Watches, Parts & Accessories", type: "marginal", tiers: [[1000, 0.125], [5000, 0.04], [Infinity, 0.03]] },
    { id: "sneakers", label: "Athletic shoes (men's or women's)", type: "sneakers", below: 0.127, above: 0.07, threshold: 150 },
    { id: "motors", label: "eBay Motors: Parts & Accessories, Automotive Tools (most)", type: "marginal", tiers: [[1000, 0.115], [Infinity, 0.0235]] },
    { id: "instruments", label: "Most Musical Instruments & Gear categories", type: "marginal", tiers: [[2500, 0.1035], [Infinity, 0.0235]] },
    { id: "guitars", label: "Guitars & Basses", type: "marginal", tiers: [[2500, 0.067], [Infinity, 0.0235]] },
    { id: "stamps", label: "Stamps", type: "marginal", tiers: [[2500, 0.097], [Infinity, 0.0235]] },
    { id: "nft", label: "NFT categories", type: "marginal", tiers: [[Infinity, 0.05]] }
  ];

  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  function percentFee(cat, total) {
    var fee = 0, noPerOrder = false, prev = 0;
    if (cat.type === "marginal") {
      for (var i = 0; i < cat.tiers.length; i++) {
        var upTo = cat.tiers[i][0], rate = cat.tiers[i][1];
        if (total > prev) fee += (Math.min(total, upTo) - prev) * rate;
        prev = upTo;
      }
    } else if (cat.type === "whole") {
      for (var j = 0; j < cat.tiers.length; j++) {
        if (total <= cat.tiers[j][0]) { fee = total * cat.tiers[j][1]; break; }
      }
    } else if (cat.type === "sneakers") {
      if (total >= cat.threshold) { fee = total * cat.above; noPerOrder = true; }
      else fee = total * cat.below;
    }
    return { fee: fee, noPerOrder: noPerOrder };
  }

  // Pure calculation, also used by the test script.
  function calculate(i) {
    var price = i.price || 0, shipCharged = i.shipCharged || 0, taxRate = (i.taxRate || 0) / 100;
    var salesTax = round2((price + shipCharged) * taxRate);
    var total = round2(price + shipCharged + salesTax);
    var cats = i.store ? STORE : NO_STORE;
    var cat = cats.filter(function (c) { return c.id === i.category; })[0] || cats[0];
    var pf = percentFee(cat, total);
    var perOrder = pf.noPerOrder ? 0 : (total <= PER_ORDER_LIMIT ? PER_ORDER_SMALL : PER_ORDER_LARGE);
    var fvf = round2(pf.fee) + perOrder;
    var adFee = round2(total * ((i.adRate || 0) / 100));
    var insertion = i.insertion ? INSERTION_NO_STORE : 0;
    var revenue = round2(price + shipCharged);
    var costs = round2((i.itemCost || 0) + (i.shipCost || 0) + (i.otherCost || 0));
    var fees = round2(fvf + adFee + insertion);
    var profit = round2(revenue - costs - fees);
    return {
      category: cat.label, salesTax: salesTax, total: total, fvfPercent: round2(pf.fee), perOrder: perOrder,
      fvf: round2(fvf), adFee: adFee, insertion: insertion, fees: fees, revenue: revenue, costs: costs,
      profit: profit, margin: revenue > 0 ? profit / revenue : 0,
      effectiveRate: total > 0 ? fees / revenue : 0
    };
  }

  window.FlipLedgerEbay = { calculate: calculate, NO_STORE: NO_STORE, STORE: STORE };

  var form = document.getElementById("ebay-calc");
  if (!form) return;

  var money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  var pct = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 });

  function num(id) {
    var el = document.getElementById(id);
    var v = parseFloat(el.value);
    return isFinite(v) && v > 0 ? v : 0;
  }

  function fillCategories(store, keep) {
    var sel = document.getElementById("ebay-category");
    var cats = store ? STORE : NO_STORE;
    sel.innerHTML = "";
    cats.forEach(function (c) {
      var o = document.createElement("option");
      o.value = c.id; o.textContent = c.label;
      sel.appendChild(o);
    });
    if (keep && cats.some(function (c) { return c.id === keep; })) sel.value = keep;
  }

  function setText(id, text) { document.getElementById(id).textContent = text; }

  function update() {
    var store = form.querySelector('input[name="ebay-store"]:checked').value === "store";
    var r = calculate({
      price: num("ebay-price"), shipCharged: num("ebay-ship-charged"), itemCost: num("ebay-item-cost"),
      shipCost: num("ebay-ship-cost"), otherCost: num("ebay-other-cost"), taxRate: num("ebay-tax"),
      adRate: num("ebay-ad"), category: document.getElementById("ebay-category").value, store: store,
      insertion: document.getElementById("ebay-insertion").checked
    });
    setText("ebay-out-revenue", money.format(r.revenue));
    setText("ebay-out-tax", money.format(r.salesTax));
    setText("ebay-out-total", money.format(r.total));
    setText("ebay-out-fvf-pct", money.format(r.fvfPercent));
    setText("ebay-out-per-order", money.format(r.perOrder));
    setText("ebay-out-fvf", money.format(r.fvf));
    setText("ebay-out-ad", money.format(r.adFee));
    setText("ebay-out-insertion", money.format(r.insertion));
    setText("ebay-out-fees", money.format(r.fees));
    setText("ebay-out-costs", money.format(r.costs));
    var p = document.getElementById("ebay-out-profit");
    p.textContent = money.format(r.profit);
    p.className = "value " + (r.profit >= 0 ? "pos" : "neg");
    setText("ebay-out-margin", r.revenue > 0 ? pct.format(r.margin) : "n/a");
    setText("ebay-out-take", r.revenue > 0 ? pct.format(r.fees / r.revenue) : "n/a");
    document.getElementById("ebay-row-insertion").hidden = !document.getElementById("ebay-insertion").checked;
    document.getElementById("ebay-row-ad").hidden = !(num("ebay-ad") > 0);
  }

  var storeInputs = form.querySelectorAll('input[name="ebay-store"]');
  storeInputs.forEach(function (el) {
    el.addEventListener("change", function () {
      var keep = document.getElementById("ebay-category").value;
      fillCategories(el.value === "store", keep);
      update();
    });
  });
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", function (e) { e.preventDefault(); update(); });
  form.addEventListener("reset", function () { setTimeout(function () { fillCategories(false); update(); }, 0); });

  fillCategories(false);
  update();
})();
