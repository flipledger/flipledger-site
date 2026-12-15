# Article components

Paste these HTML blocks into Markdown articles. Any off-site link with class `cta` or `affiliate`
automatically gets `rel="sponsored nofollow noopener"` and `target="_blank"` at build time.

## Top picks box (near the top of a comparison article)
```html
<div class="top-picks">
<p class="tp-title">Top picks at a glance</p>
<ol>
<li><div><span class="tp-name">Product name</span><span class="tp-why">Who it suits, in one line.</span></div><a class="cta" href="https://example.com/">Check price</a></li>
</ol>
</div>
```

## Comparison table
Add `class="top-pick"` to the highlighted row. The header sticks on desktop; the table scrolls sideways on mobile.
```html
<div class="compare"><div class="compare-scroll"><table>
<thead><tr><th scope="col">Tool</th><th scope="col">Price</th><th scope="col">Link</th></tr></thead>
<tbody>
<tr class="top-pick"><td>Product A <span class="badge">Top pick</span></td><td>$0</td><td><a class="cta" href="https://example.com/">Check price</a></td></tr>
<tr><td>Product B</td><td>$10</td><td><a class="cta" href="https://example.com/">Check price</a></td></tr>
</tbody>
</table></div></div>
```

## Tool card
```html
<div class="tool-card top-pick">
<p><span class="badge">Top pick</span></p>
<p class="tool-name">Product name</p>
<p class="verdict"><strong>Verdict:</strong> who it fits and who should skip it.</p>
<div class="pros-cons">
<div class="pros"><p class="pc-title">Pros</p><ul><li>Pro</li></ul></div>
<div class="cons"><p class="pc-title">Cons</p><ul><li>Con</li></ul></div>
</div>
<p class="price-note">Price: <strong>$0</strong>, checked Month D, YYYY.</p>
<a class="cta" href="https://example.com/">Check price</a>
</div>
```

## Callouts
```html
<div class="callout tip"><span class="callout-label">Tip</span><p>Text.</p></div>
<div class="callout warning"><span class="callout-label">Watch out</span><p>Text.</p></div>
<div class="callout math"><span class="callout-label">Fee math</span><p>13.6% of $100.00 = $13.60</p></div>
```

## CTA button
```html
<a class="cta" href="https://example.com/">Check price</a>
<a class="cta secondary" href="https://example.com/">See details</a>
```

## Ad slots and preview
Ad slots are empty reserved space. Add `?dev=ads` to any URL to outline and label them.
The component demo is at /tools-templates/component-demo/ (noindex, excluded from sitemap and hub lists).
Set `no_ads: true` in front matter to drop ad slots, `no_toc: true` to drop the table of contents.

## Kit call to action
Paste `[[kit-cta]]` on its own line in a Markdown or HTML source page to insert the Reseller Tax-Season Kit box (src/includes/kit-cta.html). Own-product link uses rel="noopener", not sponsored.
