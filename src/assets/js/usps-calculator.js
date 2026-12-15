/*
 * USPS small-package shipping estimator: Ground Advantage, Priority Mail, Ground Advantage Cubic,
 * Priority Mail Cubic (and Priority Mail Flat Rate as a reference).
 *
 * Rate sources: see the comment at the top of usps-rates.js. Checked December 14, 2026.
 * Rule sources, checked December 14, 2026:
 *  - DMM 283, USPS Ground Advantage - Commercial (cubic tiers 1.3, dimensional weight 1.4, nonstandard fees 1.7):
 *      https://pe.usps.com/TEXT/DMM300/283.htm
 *  - DMM 223, Priority Mail - Commercial (cubic 1.3, dimensional weight 1.4):
 *      https://pe.usps.com/TEXT/DMM300/223.htm
 *
 * Rules used:
 *  - Ground Advantage under 1 lb is priced by ounce tier; 1 lb and over rounds up to the next pound.
 *  - Priority Mail: any fraction of a pound rounds up to the next whole pound.
 *  - Parcels over 1 cubic foot (1,728 cu in) are charged the greater of actual weight and dimensional
 *    weight. Dimensional weight = L x W x H, each rounded UP to the whole inch, divided by 139,
 *    rounded up to the next whole pound. Applied for zones 1-9.
 *  - Cubic tier: each dimension rounded DOWN to the nearest 1/4 inch, L x W x H / 1,728, then the
 *    tier it falls in (0.10 to 1.00 for Ground Advantage, 0.10 to 0.50 for Priority Mail).
 *  - Ground Advantage Cubic: 1 cu ft or less, 20 lb or less, longest side 22 in or less, not a roll or tube.
 *  - Priority Mail Cubic: 0.5 cu ft or less, 20 lb or less, longest side 22 in or less, not a roll or tube.
 *    Cubic prices are commercial prices.
 *  - Soft packs / padded envelopes use length + width tiers (both services).
 *  - Nonstandard fees: longest side over 22 up to 30 in: $4.50 (both). Over 30 in: $10.00 Ground
 *    Advantage, $21.00 Priority Mail. Over 2 cu ft: $21.00 Ground Advantage, $35.00 Priority Mail.
 *  - Ground Advantage over 108 up to 130 in length plus girth: oversized price.
 *
 * Not included: insurance, signature confirmation, HAZMAT or live animal fees, nonstandard
 * characteristic fees (tubes, cans, wooden boxes), negotiated rates, and Pirate Ship or other
 * reseller discounts, which can differ from published commercial prices.
 */
(function () {
  "use strict";

  var R = window.USPS_RATES;
  var DIM_DIVISOR = 139;

  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }
  function ceilTo(n, step) { return Math.ceil(n / step - 1e-9) * step; }
  function floorQuarter(n) { return Math.floor(n * 4 + 1e-9) / 4; }

  function lookup(rows, value, z) {
    for (var i = 0; i < rows.length; i++) if (value <= rows[i][0] + 1e-9) return rows[i][1][z];
    return null;
  }

  function dims(i) {
    var d = [i.length || 0, i.width || 0, i.height || 0].sort(function (a, b) { return b - a; });
    var has = d[0] > 0 && d[1] > 0 && d[2] > 0;
    return { sorted: d, has: has, longest: d[0], volume: has ? d[0] * d[1] * d[2] : 0,
             girth: has ? d[0] + 2 * (d[1] + d[2]) : 0 };
  }

  function nonstandard(service, dm, rates) {
    if (!dm.has) return 0;
    var f = rates.fees[service], fee = 0;
    if (dm.longest > 30) fee += f.lenOver30;
    else if (dm.longest > 22) fee += f.len22to30;
    var rounded = dm.sorted.map(function (x) { return Math.round(x); });
    if (rounded[0] * rounded[1] * rounded[2] > 3456) fee += f.over2cuft;
    return fee;
  }

  function billableWeight(lbs, dm) {
    // Returns {weight, dimWeight|null} for parcels over 1 cubic foot
    if (!dm.has) return { weight: lbs, dimWeight: null, oversizeVol: false };
    var up = dm.sorted.map(function (x) { return Math.ceil(x - 1e-9); });
    var vol = up[0] * up[1] * up[2];
    if (vol <= 1728) return { weight: lbs, dimWeight: null, oversizeVol: false };
    var dw = Math.ceil(vol / DIM_DIVISOR - 1e-9);
    if (dw > 70) dw = 70;
    return { weight: Math.max(Math.ceil(lbs - 1e-9), dw), dimWeight: dw, oversizeVol: true };
  }

  function cubicTier(dm, soft, maxTier) {
    if (soft) {
      if (!(dm.sorted[0] > 0 && dm.sorted[1] > 0)) return { error: "Enter length and width." };
      var lw = floorQuarter(dm.sorted[0]) + floorQuarter(dm.sorted[1]);
      if (lw > 36) return { error: "Length plus width is over 36 in." };
      var t = lw <= 21 ? 0.1 : lw <= 27 ? 0.2 : lw <= 31 ? 0.3 : lw <= 34 ? 0.4 : 0.5;
      return { tier: t, cubicFeet: null, lw: lw };
    }
    if (!dm.has) return { error: "Enter all three dimensions." };
    var q = dm.sorted.map(floorQuarter);
    var cf = q[0] * q[1] * q[2] / 1728;
    if (cf > maxTier + 1e-9) return { error: "Over " + maxTier.toFixed(2).replace(/^0/, "") + " cu ft." };
    var tier = Math.max(0.1, Math.ceil(cf * 10 - 1e-9) / 10);
    return { tier: round2(tier), cubicFeet: cf };
  }

  function cubicPrice(rows, tier, z) {
    for (var i = 0; i < rows.length; i++) if (Math.abs(rows[i][0] - tier) < 1e-6) return rows[i][1][z];
    return null;
  }

  /*
   * i: { lbs, oz, length, width, height, zone (1-9), pricing: "commercial"|"retail", soft: bool }
   */
  function calculate(i, rates) {
    rates = rates || R;
    var z = Math.min(9, Math.max(1, parseInt(i.zone, 10) || 1)) - 1;
    var com = i.pricing !== "retail";
    var k = com ? "com" : "ret";
    var lbs = (i.lbs || 0) + (i.oz || 0) / 16;
    var dm = dims(i);
    var out = [];

    // Ground Advantage
    (function () {
      var res = { id: "ga", name: "USPS Ground Advantage" + (com ? " (commercial)" : " (retail)"), notes: [] };
      if (lbs <= 0) { res.error = "Enter a weight."; out.push(res); return; }
      if (lbs > 70) { res.error = "Over 70 lb."; out.push(res); return; }
      if (dm.has && dm.girth > 130) { res.error = "Length plus girth is over 130 in."; out.push(res); return; }
      var bw = billableWeight(lbs, dm);
      var price;
      if (dm.has && dm.girth > 108) {
        price = rates["ga_" + k + "_oversized"][z];
        res.notes.push("Oversized price (length plus girth over 108 in).");
      } else if (bw.weight < 1) {
        price = lookup(rates["ga_" + k + "_oz"], bw.weight * 16, z);
        res.notes.push("Under 1 lb, ounce tier.");
      } else {
        var w = Math.ceil(bw.weight - 1e-9);
        price = lookup(rates["ga_" + k + "_lb"], w, z);
        res.notes.push("Priced at " + w + " lb.");
      }
      if (bw.dimWeight !== null) res.notes.push("Over 1 cu ft: dimensional weight " + bw.dimWeight + " lb.");
      var ns = nonstandard("ga", dm, rates);
      if (ns) res.notes.push("Includes $" + ns.toFixed(2) + " nonstandard fee.");
      res.price = round2(price + ns);
      out.push(res);
    })();

    // Priority Mail
    (function () {
      var res = { id: "pm", name: "Priority Mail" + (com ? " (commercial)" : " (retail)"), notes: [] };
      if (lbs <= 0) { res.error = "Enter a weight."; out.push(res); return; }
      if (lbs > 70) { res.error = "Over 70 lb."; out.push(res); return; }
      if (dm.has && dm.girth > 108) { res.error = "Length plus girth is over 108 in."; out.push(res); return; }
      var bw = billableWeight(lbs, dm);
      var w = Math.max(1, Math.ceil(bw.weight - 1e-9));
      var price = lookup(rates["pm_" + k + "_lb"], w, z);
      res.notes.push("Priced at " + w + " lb.");
      if (bw.dimWeight !== null) res.notes.push("Over 1 cu ft: dimensional weight " + bw.dimWeight + " lb.");
      var ns = nonstandard("pm", dm, rates);
      if (ns) res.notes.push("Includes $" + ns.toFixed(2) + " nonstandard fee.");
      res.price = round2(price + ns);
      out.push(res);
    })();

    // Ground Advantage Cubic
    (function () {
      var res = { id: "gac", name: "Ground Advantage Cubic (commercial)", notes: [] };
      if (!com) { res.error = "Cubic pricing is commercial only."; out.push(res); return; }
      if (lbs > 20) { res.error = "Over 20 lb."; out.push(res); return; }
      if (!i.soft && dm.has && dm.longest > 22) { res.error = "Longest side over 22 in."; out.push(res); return; }
      var t = cubicTier(dm, i.soft, 1.0);
      if (t.error) { res.error = t.error; out.push(res); return; }
      res.price = cubicPrice(rates.ga_cubic, t.tier, z);
      res.notes.push("Tier " + t.tier.toFixed(2) + (t.cubicFeet !== null ? " (" + t.cubicFeet.toFixed(3) + " cu ft)" : " (length + width " + t.lw + " in)") + ".");
      out.push(res);
    })();

    // Priority Mail Cubic
    (function () {
      var res = { id: "pmc", name: "Priority Mail Cubic (commercial)", notes: [] };
      if (!com) { res.error = "Cubic pricing is commercial only."; out.push(res); return; }
      if (lbs > 20) { res.error = "Over 20 lb."; out.push(res); return; }
      if (!i.soft && dm.has && dm.longest > 22) { res.error = "Longest side over 22 in."; out.push(res); return; }
      var t = cubicTier(dm, i.soft, 0.5);
      if (t.error) { res.error = t.error; out.push(res); return; }
      res.price = cubicPrice(rates.pm_cubic, t.tier, z);
      res.notes.push("Tier " + t.tier.toFixed(2) + (t.cubicFeet !== null ? " (" + t.cubicFeet.toFixed(3) + " cu ft)" : " (length + width " + t.lw + " in)") + ".");
      out.push(res);
    })();

    var priced = out.filter(function (r) { return typeof r.price === "number"; });
    var best = priced.length ? Math.min.apply(null, priced.map(function (r) { return r.price; })) : null;
    out.forEach(function (r) { r.best = best !== null && r.price === best; });
    return { results: out, best: best, weightLbs: lbs, flatRate: rates["pm_" + k + "_flat"] };
  }

  window.FlipLedgerUSPS = { calculate: calculate, cubicTier: cubicTier, billableWeight: billableWeight };

  var form = document.getElementById("usps-calc");
  if (!form) return;

  var money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  function num(id) { var v = parseFloat(document.getElementById(id).value); return isFinite(v) && v > 0 ? v : 0; }

  // Working copy of rates so page edits don't change the originals until reset
  var working = JSON.parse(JSON.stringify(R));

  function update() {
    var pricing = form.querySelector('input[name="usps-pricing"]:checked').value;
    var soft = form.querySelector('input[name="usps-package"]:checked').value === "soft";
    var r = calculate({
      lbs: num("usps-lbs"), oz: num("usps-oz"), length: num("usps-length"), width: num("usps-width"),
      height: soft ? (num("usps-height") || 1) : num("usps-height"),
      zone: document.getElementById("usps-zone").value, pricing: pricing, soft: soft
    }, working);
    var tb = document.getElementById("usps-results");
    tb.innerHTML = "";
    r.results.forEach(function (x) {
      var tr = document.createElement("tr");
      if (x.best) tr.className = "best";
      var td1 = document.createElement("td");
      td1.textContent = x.name;
      if (x.best) { var s = document.createElement("span"); s.className = "pill"; s.textContent = "Lowest"; td1.appendChild(s); }
      var note = document.createElement("div");
      note.className = "muted small";
      note.textContent = x.error ? "Not available: " + x.error : x.notes.join(" ");
      td1.appendChild(note);
      var td2 = document.createElement("td");
      td2.textContent = typeof x.price === "number" ? money.format(x.price) : "-";
      tr.appendChild(td1); tr.appendChild(td2);
      tb.appendChild(tr);
    });
    var summary = document.getElementById("usps-summary");
    var bestRows = r.results.filter(function (x) { return x.best; });
    summary.textContent = bestRows.length
      ? "Lowest: " + bestRows.map(function (x) { return x.name; }).join(" and ") + " at " + money.format(r.best) + "."
      : "Enter a weight to see prices.";
    var fr = r.flatRate;
    document.getElementById("usps-flat").textContent =
      "For reference, Priority Mail Flat Rate (" + (pricing === "retail" ? "retail" : "commercial") +
      "): Flat Rate Envelope " + money.format(fr.envelope) + ", Padded Flat Rate Envelope " + money.format(fr.padded) +
      ", Small Flat Rate Box " + money.format(fr.small) + ", Medium Flat Rate Box " + money.format(fr.medium) +
      ", Large Flat Rate Box " + money.format(fr.large) + ". Flat Rate uses USPS-produced Flat Rate packaging only.";
    document.getElementById("usps-height-field").hidden = soft;
  }

  // Editable rate tables
  var TABLES = [
    ["ga_com_oz", "Ground Advantage, commercial, under 1 lb (ounces)"],
    ["ga_com_lb", "Ground Advantage, commercial (lb)"],
    ["ga_ret_oz", "Ground Advantage, retail, under 1 lb (ounces)"],
    ["ga_ret_lb", "Ground Advantage, retail (lb)"],
    ["pm_com_lb", "Priority Mail, commercial (lb)"],
    ["pm_ret_lb", "Priority Mail, retail (lb)"],
    ["ga_cubic", "Ground Advantage Cubic, commercial (cubic feet up to)"],
    ["pm_cubic", "Priority Mail Cubic, commercial (cubic feet up to)"]
  ];
  function buildTables() {
    var host = document.getElementById("usps-rate-tables");
    if (!host) return;
    host.innerHTML = "";
    TABLES.forEach(function (t) {
      var key = t[0];
      var h = document.createElement("h3"); h.textContent = t[1]; host.appendChild(h);
      var wrap = document.createElement("div"); wrap.className = "table-scroll";
      var table = document.createElement("table");
      var thead = document.createElement("thead"); var hr = document.createElement("tr");
      var c0 = document.createElement("th"); c0.scope = "col";
      c0.textContent = key.indexOf("cubic") >= 0 ? "Tier" : (key.indexOf("_oz") >= 0 ? "Oz" : "Lb");
      hr.appendChild(c0);
      for (var z = 1; z <= 9; z++) { var th = document.createElement("th"); th.scope = "col"; th.textContent = "Zone " + z; hr.appendChild(th); }
      thead.appendChild(hr); table.appendChild(thead);
      var tbody = document.createElement("tbody");
      working[key].forEach(function (row, ri) {
        var tr = document.createElement("tr");
        var th = document.createElement("th"); th.scope = "row";
        th.textContent = key.indexOf("_oz") >= 0 && row[0] > 15 ? "15.999" : String(row[0]);
        tr.appendChild(th);
        for (var zi = 0; zi < 9; zi++) {
          var td = document.createElement("td");
          var inp = document.createElement("input");
          inp.type = "number"; inp.step = "0.01"; inp.min = "0"; inp.inputMode = "decimal";
          inp.value = row[1][zi].toFixed(2);
          inp.setAttribute("aria-label", t[1] + ", " + th.textContent + ", zone " + (zi + 1));
          (function (k, r, zz, field) {
            field.addEventListener("input", function () {
              var v = parseFloat(field.value);
              if (isFinite(v) && v >= 0) { working[k][r][1][zz] = v; update(); }
            });
          })(key, ri, zi, inp);
          td.appendChild(inp); tr.appendChild(td);
        }
        tbody.appendChild(tr);
      });
      table.appendChild(tbody); wrap.appendChild(table); host.appendChild(wrap);
    });
  }
  var resetBtn = document.getElementById("usps-reset-rates");
  if (resetBtn) resetBtn.addEventListener("click", function () {
    working = JSON.parse(JSON.stringify(R)); buildTables(); update();
  });

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", function (e) { e.preventDefault(); update(); });
  form.addEventListener("reset", function () { setTimeout(update, 0); });
  var eff = document.getElementById("usps-effective");
  if (eff) eff.textContent = R.effective;
  buildTables();
  update();
})();
