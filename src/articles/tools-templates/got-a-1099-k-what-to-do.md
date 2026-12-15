---
title: "Got a 1099-K from eBay, Etsy or PayPal? What to Do Now"
seo_title: "Got a 1099-K from eBay, Etsy or PayPal? What to Do Now (2026) | Flip Ledger"
description: "Got a Form 1099-K from eBay, Etsy, PayPal or another marketplace? What the form shows, why the gross amount isn't your profit, the 2026 reporting threshold, personal items sold at a loss, how to reconcile with platform reports, and a free reconciliation calculator."
date: 2026-12-15
updated: 2026-12-15
faq_schema: true
scripts: "/assets/js/k-reconciliation.js"
---
<div class="answer">
<p><strong>A Form 1099-K is an information report, not a tax bill, and the amount in Box 1a is your gross sales, not your profit.</strong> The IRS says the gross amount "isn't adjusted for any" fees, credits, refunds, shipping, cash equivalents or discounts, and that "these items are not taxable income. You can deduct them from the gross amount." So don't panic, and don't ignore it. Check the form against your platform reports, subtract refunds, fees, shipping and what you paid for the items, and report the result based on whether you sold personal items or ran a selling business. For payments through apps and online marketplaces, the federal reporting threshold is more than $20,000 in payments and more than 200 transactions, but a platform can still send a 1099-K below that.</p>
</div>

<p class="small muted">Educational information based on IRS.gov pages checked December 15, 2026. This is not tax advice. Tax rules depend on your situation, so talk to a tax professional or use IRS resources if you're unsure.</p>

## What is a Form 1099-K?

Form 1099-K, <em>Payment Card and Third Party Network Transactions</em>, reports payments you received for goods or services during the year from credit, debit or gift cards, or from payment apps and online marketplaces. The IRS calls apps and marketplaces "third party settlement organizations," or TPSOs. The platform fills out the form, sends a copy to the IRS, and sends a copy to you by January 31 ([IRS: Understanding your Form 1099-K](https://www.irs.gov/businesses/understanding-your-form-1099-k)).

The IRS describes it as a form to use "with other records to help you figure and report your taxable income." It is not a statement of what you owe.

## What is the 1099-K reporting threshold for 2025 and 2026?

<div class="table-scroll wide">
<table>
<thead><tr><th scope="col">Payment type</th><th scope="col">Federal reporting rule</th></tr></thead>
<tbody>
<tr><td>Payment apps and online marketplaces (eBay, Etsy, PayPal goods and services, and similar)</td><td>Required only if gross payments are <strong>more than $20,000</strong> and there are <strong>more than 200</strong> transactions in the calendar year</td></tr>
<tr><td>Direct card payments (a card terminal or card processor paying you directly)</td><td>No minimum. The IRS says a Form 1099-K is due for payment card transactions of any amount</td></tr>
</tbody>
</table>
</div>

The $20,000 and 200 rule was restored by the One, Big, Beautiful Bill, which the IRS says "retroactively reinstated the reporting threshold in effect prior to the passage of the American Rescue Plan Act of 2021" ([IRS: Form 1099-K FAQs, general information](https://www.irs.gov/newsroom/form-1099-k-faqs-general-information)). The December 2026 Instructions for Form 1099-K list the same rule ([IRS: Instructions for Form 1099-K](https://www.irs.gov/instructions/i1099k)). Because the change was retroactive, it covers the 2025 tax year, whose forms were sent by January 31, 2026, and the 2026 tax year, whose forms are due by January 31, 2027.

You can still get a 1099-K below the threshold. The IRS says a platform "may still send a Form 1099-K for payments for goods or services for amounts lower than the thresholds," a state may set a lower threshold, and a platform that withheld backup tax must send one. And whether or not you get a form, the IRS says you must report all taxable income.

## Why isn't the gross amount on a 1099-K my profit?

Box 1a shows the gross amount of your transactions, before anything is taken out. The IRS instructions define it as the total "without regard to any adjustments for credits, cash equivalents, discount amounts, fees, refunded amounts, shipping amounts, or any other amounts."

For an online seller, that usually means the box includes:

- **Marketplace and payment fees** that were deducted before you were paid.
- **Shipping the buyer paid**, which often goes straight to the carrier for the label.
- **Sales tax** collected from buyers in many cases, which the platform pays to the state.
- **Refunded orders**, which are not subtracted from the gross.

<div class="callout math"><span class="callout-label">Example</span><p>A casual seller's 1099-K shows $6,000. During the year, $400 was refunded to buyers, the platform charged $850 in fees, labels cost $700, and the items cost $2,600 to buy. Estimated profit: $6,000 − $400 − $850 − $700 − $2,600 = <strong>$1,450</strong>, not $6,000.</p></div>

The example uses round numbers to show the math. Your own figures come from your records.

## 1099-K reconciliation calculator

Enter the gross amount from Box 1a and the totals from your platform reports and records. The calculator subtracts each item and shows an estimated profit. Nothing you type is sent anywhere.

<noscript><p class="noscript">This calculator needs JavaScript. The example above and the steps below use the same math: gross − refunds − fees − shipping − cost of goods − other expenses.</p></noscript>

<div class="calc wide">
  <form id="k-calc" class="calc-form" novalidate>
    <h3>Enter your totals for the year</h3>
    <div class="field">
      <label for="k-gross">Gross amount on Form 1099-K, Box 1a ($)</label>
      <input type="number" id="k-gross" min="0" step="0.01" inputmode="decimal" value="6000">
    </div>
    <div class="field-row">
      <div class="field">
        <label for="k-refunds">Refunds and returns ($)</label>
        <input type="number" id="k-refunds" min="0" step="0.01" inputmode="decimal" value="400">
      </div>
      <div class="field">
        <label for="k-fees">Platform and payment fees ($)</label>
        <input type="number" id="k-fees" min="0" step="0.01" inputmode="decimal" value="850">
      </div>
    </div>
    <div class="field-row">
      <div class="field">
        <label for="k-shipping">Shipping labels and supplies you paid for ($)</label>
        <input type="number" id="k-shipping" min="0" step="0.01" inputmode="decimal" value="700">
      </div>
      <div class="field">
        <label for="k-cogs">Cost of goods sold ($)<span class="hint">What you paid for the items you sold</span></label>
        <input type="number" id="k-cogs" min="0" step="0.01" inputmode="decimal" value="2600">
      </div>
    </div>
    <div class="field-row">
      <div class="field">
        <label for="k-other">Other selling expenses ($)<span class="hint">Optional</span></label>
        <input type="number" id="k-other" min="0" step="0.01" inputmode="decimal" value="0">
      </div>
      <div class="field">
        <label for="k-personal">Personal items sold at a loss ($)<span class="hint">Optional. Sale proceeds included in Box 1a for personal items sold for less than you paid</span></label>
        <input type="number" id="k-personal" min="0" step="0.01" inputmode="decimal" value="0">
      </div>
    </div>
    <button type="reset" class="btn secondary">Reset</button>
  </form>

  <div class="calc-results" aria-live="polite">
    <h3>Estimated result</h3>
    <div class="result-main"><span class="label">Estimated profit after personal-item losses</span><span class="value" id="k-out-main">$0.00</span></div>
    <table class="results-table">
      <tbody>
        <tr><td>Gross amount on 1099-K</td><td id="k-out-gross">$0.00</td></tr>
        <tr><td>Refunds and returns</td><td id="k-out-refunds">$0.00</td></tr>
        <tr class="total"><td>Sales after refunds</td><td id="k-out-net">$0.00</td></tr>
        <tr><td>Platform and payment fees</td><td id="k-out-fees">$0.00</td></tr>
        <tr><td>Shipping labels and supplies</td><td id="k-out-shipping">$0.00</td></tr>
        <tr><td>Cost of goods sold</td><td id="k-out-cogs">$0.00</td></tr>
        <tr><td>Other selling expenses</td><td id="k-out-other">$0.00</td></tr>
        <tr class="total"><td>Estimated profit</td><td id="k-out-profit">$0.00</td></tr>
        <tr><td>Personal items sold at a loss</td><td id="k-out-personal">$0.00</td></tr>
        <tr class="total"><td>Estimated profit after personal-item losses</td><td id="k-out-taxable">$0.00</td></tr>
      </tbody>
    </table>
    <p class="small">Share of the gross amount left as estimated profit: <strong id="k-out-share">n/a</strong>.</p>
    <p class="small" id="k-out-note"></p>
  </div>
</div>

<p>If you use the personal-items field, don't also count what you originally paid for those same items in cost of goods sold, or the loss gets counted twice. The calculator is an estimate for organizing your records. It does not decide where anything goes on a tax form.</p>

<p>To estimate fees on a single sale, use the <a href="/calculators/ebay-fee-calculator/">eBay fee and profit calculator</a> or the <a href="/calculators/etsy-fee-calculator/">Etsy fee and profit calculator</a>. For a full year, your platform's fee and transaction reports are the better source.</p>

[[kit-cta]]

## What about personal items I sold at a loss?

The IRS says a personal item is "something you owned for personal use such as a car, refrigerator, furniture, stereo, jewelry or silverware." What happens next depends on whether you sold it for more or less than you paid ([IRS: What to do with Form 1099-K](https://www.irs.gov/businesses/what-to-do-with-form-1099-k)).

<div class="table-scroll wide">
<table>
<thead><tr><th scope="col">Situation</th><th scope="col">What the IRS says</th><th scope="col">Where the IRS says to report it</th></tr></thead>
<tbody>
<tr><td>Personal item sold at a loss (for less than you paid)</td><td>"There is no tax liability." The loss can't be deducted from your taxes, but you can zero out the reported amount so you don't pay tax on it.</td><td>The payment at the top of Schedule 1 (Form 1040), or the loss on Form 8949, which carries to Schedule D</td></tr>
<tr><td>Personal item sold at a gain</td><td>The profit is taxable. Profit is what you received minus what you originally paid.</td><td>Form 8949 and Schedule D</td></tr>
<tr><td>Mix of personal items sold at a loss and at a gain</td><td>Report losses and gains separately.</td><td>As above, for each</td></tr>
<tr><td>Goods sold as a business, gig or hobby seller</td><td>Report the income. Profit is generally sales minus costs and expenses.</td><td>Schedule C for sole proprietors, including hobby sellers, per the IRS page</td></tr>
</tbody>
</table>
</div>

Keep proof of what you originally paid for personal items, such as old receipts or bank records. Without it, it's harder to show the item sold at a loss.

## How do I reconcile a 1099-K with my platform reports?

The IRS says to check your records, which "may include reports from payment apps or online marketplaces," to confirm the gross amount and to find fees, refunds, shipping and other amounts to deduct. A simple order:

1. **Collect every 1099-K.** If you sell on more than one platform, you may get more than one form. Keep them separate.
2. **Download each platform's annual report.** Most marketplaces and payment apps offer a yearly transaction or tax summary and a fee statement in the seller account or tax documents area.
3. **Match the gross.** Compare Box 1a with the platform's gross sales total for the year. Small differences can come from timing, such as an order placed in late December and paid in January, so note any gap and the reason.
4. **List the subtractions.** Pull refunds, fees, shipping labels and any sales tax shown in the reports.
5. **Add your costs.** Total what you paid for the items you sold, plus supplies and other selling expenses, from receipts and purchase records.
6. **Separate personal items.** Mark personal items sold at a loss so you can handle them as the IRS describes above.
7. **Keep the worksheet.** Save the reports and your reconciliation with your tax records.

<div class="callout tip"><span class="callout-label">Tip</span><p>Reconcile each platform on its own line before adding them up. It's much easier to find a mismatch in one platform's numbers than in a combined total.</p></div>

## What if my 1099-K is wrong or I shouldn't have received it?

The IRS says to contact the issuer, not the IRS: "Don't contact the IRS. We can't correct your Form 1099-K." The issuer's name is under "Filer" at the top left of the form. If you don't recognize it, the IRS says to contact the Payment Settlement Entity at the bottom left.

<div class="table-scroll wide">
<table>
<thead><tr><th scope="col">Problem</th><th scope="col">IRS steps</th></tr></thead>
<tbody>
<tr><td>The form reports personal payments from friends or family, isn't yours, or duplicates another form</td><td>Contact the issuer right away, ask for a corrected form showing zero, and keep the original and all correspondence. File on time even without the corrected form.</td></tr>
<tr><td>The taxpayer ID number or gross amount is wrong</td><td>Ask the issuer for a corrected form and keep a copy with your correspondence.</td></tr>
<tr><td>The gross amount is wrong and no correction arrives before you file</td><td>The IRS says to report the amount from the incorrect form in the entry space at the top of Schedule 1 (Form 1040). Check the current Schedule 1 instructions or ask a tax preparer how to show your correct amount.</td></tr>
</tbody>
</table>
</div>

Money from friends and family as a gift or repayment, such as splitting a meal or rent, is not taxable income and should not be on a 1099-K, according to the IRS.

## When should I talk to a tax professional?

Consider getting help if:

- You sold a mix of personal items and items bought to resell, and you're not sure which is which.
- Your records don't match the form and the platform can't explain why.
- The calculator shows a loss, or you have a business with inventory, employees or a partnership.
- You sold on several platforms, in more than one state, or received forms you don't recognize.
- You got a notice from the IRS about a 1099-K.

Free options include IRS publications and, for those who qualify, IRS-sponsored volunteer tax help programs listed on IRS.gov.

## Frequently asked questions

<h3>Do I owe tax on the full amount of my 1099-K?</h3>
<p>Not necessarily. The IRS says the gross amount isn't adjusted for fees, refunds, shipping, credits, discounts or cash equivalents, and that these items are not taxable income and can be deducted from the gross amount. Personal items sold at a loss have no tax liability, according to the IRS.</p>

<h3>What is the 1099-K threshold for 2026?</h3>
<p>For payment apps and online marketplaces, a Form 1099-K is required when gross payments exceed $20,000 and transactions exceed 200 in the year. The same rule applies to the 2025 tax year because the change was retroactive. Platforms may still send forms below the threshold, and states may have lower limits.</p>

<h3>I didn't get a 1099-K. Do I still report my sales?</h3>
<p>Yes, if the sales are taxable income. The IRS says you must report all income whether or not you receive a Form 1099-K.</p>

<h3>Is selling old personal items online taxable?</h3>
<p>Only the gain is. If you sold a personal item for less than you paid, the IRS says there is no tax liability, though the loss can't be deducted. If you sold it for more than you paid, the profit is taxable.</p>

<h3>Can I get a corrected 1099-K from the IRS?</h3>
<p>No. The IRS says it can't correct a Form 1099-K. Contact the issuer listed as "Filer" on the form.</p>

<h3>Does the 1099-K include sales tax?</h3>
<p>The gross amount is reported without adjustments, so amounts collected from buyers such as sales tax may be included. Check your platform's reports to see what is in your total, and keep those records.</p>

## Sources

- [IRS: Understanding your Form 1099-K](https://www.irs.gov/businesses/understanding-your-form-1099-k) (page last reviewed or updated November 17, 2026; checked December 15, 2026)
- [IRS: What to do with Form 1099-K](https://www.irs.gov/businesses/what-to-do-with-form-1099-k) (page last reviewed or updated November 23, 2026; checked December 15, 2026)
- [IRS: Form 1099-K FAQs, general information](https://www.irs.gov/newsroom/form-1099-k-faqs-general-information) (checked December 15, 2026)
- [IRS: Instructions for Form 1099-K (12/2026)](https://www.irs.gov/instructions/i1099k) (checked December 15, 2026)

<p>Related: <a href="/calculators/ebay-fee-calculator/">eBay fee and profit calculator</a>, <a href="/calculators/etsy-fee-calculator/">Etsy fee and profit calculator</a>, <a href="/calculators/">all free seller calculators</a>, <a href="/tools-templates/">Tools &amp; Templates</a>.</p>
