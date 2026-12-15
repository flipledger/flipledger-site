---
title: "Do Amazon Listings Show Up in ChatGPT?"
seo_title: "Do Amazon Listings Show Up in ChatGPT? What Sellers Can Do | Flip Ledger"
description: "Mostly not directly. Amazon's robots.txt blocks ChatGPT's search crawler. See which AI crawlers Amazon blocks, how Amazon products still appear indirectly, and what sellers can do."
date: 2026-12-14
updated: 2026-12-14
faq_schema: true
---
<div class="answer">
<p><strong>Mostly not directly.</strong> As of December 14, 2026, Amazon's robots.txt blocks OpenAI's search crawler (OAI-SearchBot) and ChatGPT-User from the whole site, along with GPTBot, PerplexityBot and Claude's crawlers. OpenAI says sites that opt out of OAI-SearchBot "will not be shown in ChatGPT search answers." Amazon products can still come up indirectly through other sites that write about them, and reporting in November 2026 found ChatGPT linking to Amazon search results rather than individual product pages.</p>
</div>

<p class="small muted">Amazon's robots.txt and the OpenAI pages cited here were checked on December 14, 2026. robots.txt is a stated access policy, not a measurement of what ChatGPT shows.</p>

## Which AI crawlers does Amazon block?

All of the major AI search and training crawlers we checked. We downloaded [amazon.com/robots.txt](https://www.amazon.com/robots.txt) on December 14, 2026. Each crawler below has its own entry followed by `Disallow: /`, which asks it to stay out of the entire site, including product pages.

<div class="compare">
<div class="compare-scroll">
<table>
<thead><tr><th scope="col">Crawler</th><th scope="col">Company</th><th scope="col">Main job</th><th scope="col">amazon.com</th><th scope="col">ebay.com, for comparison</th></tr></thead>
<tbody>
<tr><td>OAI-SearchBot</td><td>OpenAI</td><td>ChatGPT search results</td><td>Blocked</td><td>Allowed on listing pages</td></tr>
<tr><td>ChatGPT-User</td><td>OpenAI</td><td>Visits pages for a user's question</td><td>Blocked</td><td>Allowed on listing pages</td></tr>
<tr><td>GPTBot</td><td>OpenAI</td><td>Model training</td><td>Blocked</td><td>Blocked</td></tr>
<tr><td>PerplexityBot</td><td>Perplexity</td><td>Perplexity search</td><td>Blocked</td><td>Blocked</td></tr>
<tr><td>Perplexity-User</td><td>Perplexity</td><td>Visits pages for a user's question</td><td>Blocked</td><td>Not listed separately</td></tr>
<tr><td>ClaudeBot</td><td>Anthropic</td><td>Model training</td><td>Blocked</td><td>Blocked</td></tr>
<tr><td>Claude-SearchBot, Claude-User</td><td>Anthropic</td><td>Claude search and user requests</td><td>Blocked</td><td>Allowed on listing pages</td></tr>
</tbody>
</table>
</div>
<p class="compare-caption">From <a href="https://www.amazon.com/robots.txt">amazon.com/robots.txt</a> and <a href="https://www.ebay.com/robots.txt">ebay.com/robots.txt</a>, both checked December 14, 2026.</p>
</div>

eBay takes a different approach: it lets ChatGPT's search crawler read listing pages. We cover that in [Do eBay listings show up in ChatGPT?](/marketplaces/do-ebay-listings-show-up-in-chatgpt/)

## What does blocking OAI-SearchBot mean for Amazon product pages?

It means ChatGPT's search is asked not to use Amazon's own pages. OpenAI's crawler documentation says OAI-SearchBot "is used to surface websites in search results in ChatGPT's search features," and that sites opted out of it "will not be shown in ChatGPT search answers, though can still appear as navigational links" ([OpenAI, Overview of OpenAI Crawlers](https://developers.openai.com/api/docs/bots)).

OpenAI also says ChatGPT shopping results draw on "structured metadata from first-party and third-party providers (e.g., price, product description) and other third-party content" ([OpenAI Help Center, Shopping with ChatGPT Search](https://help.openai.com/en/articles/11128490-shopping-with-chatgpt-search)). That second part, third-party content, is how Amazon products can still come up.

robots.txt is a request that compliant crawlers follow. It does not prove what any single ChatGPT answer will contain, and we have not run our own ChatGPT shopping tests.

## How can Amazon products still appear in ChatGPT?

Through other sources, not through Amazon's product pages. Here is what we could verify:

- **Third-party deal-tracking sites.** Digiday reported on November 24, 2026 that "rather than directing users to individual product pages, ChatGPT's shopping experience is linking to Amazon search results, while drawing on third-party deal-tracking websites to identify products, discounts and up-to-date pricing" ([Digiday, Nov 24, 2026](https://digiday.com/marketing/amazon-is-buying-chatgpt-ads-while-blocking-openai-crawlers/)).
- **ChatGPT ads.** The same report said Amazon was running Black Friday ads in ChatGPT that send shoppers to Amazon. Ads are separate from organic product results, according to OpenAI.
- **Other pages about the product.** OpenAI says shopping results can use third-party content. A brand's own website, other retailers, review sites and publishers can be read if they allow OAI-SearchBot. This follows from OpenAI's description of its sources; we did not find an OpenAI statement that names specific review sites as a source for Amazon products.

<div class="callout warning"><span class="callout-label">Watch out</span><p>When ChatGPT relies on third-party pages, the price, details or seller it shows may not match your Amazon listing. You don't control what those sites publish.</p></div>

## Can Amazon sellers send a product feed to ChatGPT?

Only for products sold through a channel OpenAI supports, not for Amazon listings themselves. OpenAI's merchant page says merchants "can apply to share product data and participate in shopping experiences in ChatGPT," and that sellers on Shopify or Etsy already have their catalogs integrated ([OpenAI, Power product discovery in ChatGPT](https://chatgpt.com/merchants/)). Amazon is not listed there as an integrated catalog.

In practice, that means:

- **Amazon-only sellers** have no feed route for their Amazon listings. Amazon controls access to its pages.
- **Sellers with a Shopify store** get their Shopify catalog into ChatGPT automatically, according to OpenAI.
- **Sellers with another kind of brand site** can apply for OpenAI's direct product feed. Applying puts you on a waitlist, and OpenAI says shopping is live for ChatGPT users in the U.S.

## What can Amazon sellers do?

You can't open Amazon's pages to ChatGPT, but you can make sure accurate information about your products exists where ChatGPT can read it.

1. **Keep your Amazon listing accurate and complete.** It still matters for shoppers on Amazon, including those using Amazon's own assistant, Alexa for Shopping (formerly Rufus). See [How to optimize Amazon listings for Alexa for Shopping](/marketplaces/optimize-amazon-listings-alexa-for-shopping/).
2. **Publish product details on your own brand site, if you have one.** Use the same product names, model numbers, specs and prices as your Amazon listing, and check that your site's robots.txt doesn't block OAI-SearchBot.
3. **Use a supported sales channel for off-Amazon sales.** If you sell through Shopify, OpenAI says your catalog is already integrated. Otherwise, you can apply for a direct feed.
4. **Keep facts consistent everywhere.** If your brand site, Amazon listing and other retailers disagree on size, compatibility or price, third-party sources can spread the wrong version.
5. **Don't pay for "ChatGPT listing" services that promise Amazon placement.** Neither Amazon nor OpenAI offers sellers a way to submit Amazon listings to ChatGPT.

## What can't Amazon sellers control?

- **Amazon's crawler rules.** Sellers can't change robots.txt for their own listings.
- **Which third-party sites ChatGPT uses.** OpenAI doesn't publish that list.
- **Whether ChatGPT links to a product page or a search results page.** Digiday's report describes links to Amazon search results.
- **Paid ads.** OpenAI says product results are not ads, and there is no seller setting to buy organic placement.

## Frequently asked questions

### Do Amazon listings show up in ChatGPT?

Usually not as direct links to Amazon product pages. Amazon's robots.txt blocks OpenAI's search crawler from the whole site as of December 14, 2026, and OpenAI says opted-out sites won't be shown in ChatGPT search answers. Amazon products can still be mentioned using information from other sites.

### Why does Amazon block ChatGPT's crawlers?

Amazon hasn't published a detailed reason in its robots.txt. The file simply lists AI crawlers such as GPTBot, OAI-SearchBot and ChatGPT-User with Disallow: /. Reporting has noted that Amazon steers shoppers to its own AI assistant instead.

### Does Amazon block Perplexity and Claude too?

Yes. As of December 14, 2026, amazon.com/robots.txt blocks PerplexityBot, Perplexity-User, ClaudeBot, Claude-SearchBot and Claude-User with Disallow: /.

### Can ChatGPT still recommend products that are sold on Amazon?

It can, using other sources. Digiday reported in November 2026 that ChatGPT drew on third-party deal-tracking websites for Amazon products and deals and linked to Amazon search results.

### Can I submit my Amazon listings to ChatGPT?

No. OpenAI's merchant program is for merchants sharing their own product feeds, and Amazon listings aren't part of it. Shopify and Etsy catalogs are already integrated, according to OpenAI.

### Does having my own website help my products show up in ChatGPT?

It can help ChatGPT find accurate information about your products, as long as your site allows OAI-SearchBot. It doesn't change how Amazon's own pages are treated.

### Are eBay listings treated differently by ChatGPT?

Yes, in terms of access. eBay's robots.txt allows OAI-SearchBot on listing pages, while Amazon's blocks it. See [Do eBay listings show up in ChatGPT?](/marketplaces/do-ebay-listings-show-up-in-chatgpt/)

## Sources

- [amazon.com/robots.txt](https://www.amazon.com/robots.txt) and [ebay.com/robots.txt](https://www.ebay.com/robots.txt), checked December 14, 2026
- [OpenAI: Overview of OpenAI Crawlers](https://developers.openai.com/api/docs/bots)
- [OpenAI Help Center: Shopping with ChatGPT Search](https://help.openai.com/en/articles/11128490-shopping-with-chatgpt-search)
- [OpenAI: Power product discovery in ChatGPT (merchants)](https://chatgpt.com/merchants/)
- [Digiday: Amazon is buying ChatGPT ads while blocking OpenAI crawlers (Nov 24, 2026)](https://digiday.com/marketing/amazon-is-buying-chatgpt-ads-while-blocking-openai-crawlers/)
