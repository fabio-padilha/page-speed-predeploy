---
name: page-speed-predeploy
description: Audit webpages before deployment for PageSpeed, Core Web Vitals, Lighthouse, technical SEO, accessibility, JSON-LD, and Rich Results readiness.
allowed-tools: Read, Grep, Glob, Bash, Edit, Write
---

# Page Speed Predeploy

Use this skill when the user asks to review, optimize, audit, validate, prepare, or approve a webpage, landing page, website, WordPress theme, Astro/Next/Vite/static build, or e-commerce page before deploying to production.

The goal is to prevent performance, SEO, accessibility, structured data, and rich result issues from reaching the server.

## Operating principles

1. Audit before changing code.
2. Identify the framework/build system first.
3. Prefer minimal, safe, reversible changes.
4. Preserve the visual design unless the user explicitly asks for redesign.
5. Prioritize mobile performance over desktop performance.
6. Prioritize Core Web Vitals over Lighthouse score chasing.
7. Never add fake schema data, fake reviews, fake FAQ, fake offers, or invisible content just to pass SEO checks.
8. Do not remove analytics, tracking, forms, consent, or business-critical scripts without explaining the impact and asking when removal is not clearly safe.
9. Treat third-party scripts as performance risk; defer, conditionally load, or scope them when possible.
10. Produce a clear predeploy report with PASS / WARN / FAIL items.

## First response behavior

When invoked, do not start with a generic explanation. Inspect the project and report the plan:

- detected stack;
- likely build command;
- likely output folder;
- pages/routes to audit;
- what can be checked statically;
- what requires a local preview, Lighthouse, PageSpeed Insights, Search Console, or Rich Results Test after deployment.

If commands are uncertain, inspect `package.json`, config files, project folders, and README before deciding.

## Project discovery checklist

Inspect for:

- `package.json`;
- lockfiles;
- framework config: `astro.config.*`, `next.config.*`, `vite.config.*`, `nuxt.config.*`, `svelte.config.*`;
- static folders: `public`, `src`, `app`, `pages`, `components`, `layouts`;
- output folders: `dist`, `build`, `out`, `.output/public`, `.next`, `public`;
- CMS/theme files for WordPress: `functions.php`, `header.php`, `footer.php`, `style.css`, `wp-content`;
- deploy config: Dockerfile, compose, GitHub Actions, Netlify, Vercel, Cloudflare, Hostinger, Nginx/Apache config;
- SEO files: sitemap, robots, canonical helpers, metadata utilities;
- tracking: GTM, GA4, Google Ads, Meta Pixel, RD Station, Hotjar, Clarity, chat widgets;
- structured data: `application/ld+json`, schema utilities, JSON-LD components.

## Build and preview workflow

Prefer using existing project scripts.

1. Read `package.json`.
2. Identify scripts: `build`, `dev`, `preview`, `start`, `lint`, `test`, `typecheck`.
3. Run install only if dependencies are missing and the user/environment allows it.
4. Run build before any performance judgment.
5. Audit the final generated output where possible.
6. If a preview server is available, run local Lighthouse only if tooling exists or can be safely used.
7. If Lighthouse is not installed, provide exact command suggestions instead of pretending results exist.

Common commands:

```bash
npm run build
npm run preview
```

Optional Lighthouse commands, only when available or intentionally added:

```bash
npx lighthouse http://localhost:4321 --view
npx lighthouse http://localhost:4321 --preset=desktop --view
npx lhci autorun
```

Do not claim PageSpeed Insights field data for local pages. Field data requires real public traffic and is available through CrUX/PageSpeed/Search Console only.

## Priority model

Fix issues in this order:

1. Critical correctness: broken build, broken routes, missing assets, console errors, invalid HTML.
2. Indexability: robots, noindex, canonical, redirects, sitemap, status codes.
3. Core Web Vitals: LCP, INP, CLS.
4. Render-blocking CSS/JS.
5. Image weight and loading behavior.
6. Font loading.
7. Third-party scripts.
8. Accessibility.
9. JSON-LD and Rich Results readiness.
10. Lighthouse score polish.

## Core Web Vitals targets

Use these thresholds:

- LCP good: <= 2.5s.
- INP good: <= 200ms.
- CLS good: <= 0.1.
- TTFB reference target: <= 0.8s.
- TBT lab target: <= 200ms.
- Lighthouse performance: aim for 90+, but do not sacrifice business-critical functionality only to chase 100.

Explain that Lighthouse lab metrics and real-user Core Web Vitals are different signals.

## LCP audit

Find likely LCP elements on each template/page:

- hero image;
- hero background;
- H1/title block;
- product image;
- course/event banner;
- poster image;
- large above-the-fold block.

Check:

- no `loading="lazy"` on likely LCP image;
- use explicit `width` and `height`;
- use WebP/AVIF where possible;
- use `srcset` and `sizes` for responsive images;
- use `fetchpriority="high"` for the primary above-the-fold image;
- use preload only for the actual LCP asset, not many competing images;
- avoid critical hero image only inside CSS `background-image` when an `<img>` can be used;
- avoid sliders/carousels as LCP when possible;
- avoid JS-dependent hero rendering;
- optimize TTFB and cache if server-rendered.

Safe fix patterns:

```html
<img
  src="/hero.webp"
  width="1920"
  height="1080"
  alt=""
  fetchpriority="high"
  decoding="async"
>
```

For decorative hero backgrounds, keep `alt=""`. For meaningful images, write a useful alt.

## INP and TBT audit

Inspect JavaScript risk:

- large bundles;
- hydration-heavy components;
- `use client` overuse;
- unnecessary framework islands;
- carousels/sliders;
- scroll listeners;
- resize listeners;
- complex modals;
- form masks and validation;
- filters/search;
- animations;
- third-party scripts;
- GTM container bloat;
- duplicate analytics;
- chat widgets;
- heatmaps and session recorders.

Check interactions:

- mobile menu;
- CTA clicks;
- modal open/close;
- forms;
- FAQ accordions;
- product variations;
- add to cart;
- filters;
- language toggle;
- search;
- checkout steps.

Preferred fixes:

- defer non-critical scripts;
- lazy-load interaction-only modules with dynamic import;
- reduce hydration scope;
- use CSS for simple animations;
- debounce/throttle scroll and resize handlers;
- use passive listeners where appropriate;
- split heavy work into smaller tasks;
- remove unused libraries;
- replace heavy dependencies with native code when practical;
- delay marketing scripts that are not required for first paint.

Safe patterns:

```html
<script src="/app.js" defer></script>
```

```js
document.querySelector('[data-open-modal]')?.addEventListener('click', async () => {
  const { openModal } = await import('./modal.js');
  openModal();
});
```

## CLS audit

Check:

- all images have dimensions;
- video/iframe/embed containers reserve space;
- dynamic banners reserve space;
- cookie banners do not push layout unexpectedly;
- fonts use safe loading strategy;
- sticky headers do not change height after load;
- validation messages do not cause large layout jumps;
- carousels maintain consistent height;
- lazy sections have intrinsic size or reserved space.

Preferred fixes:

```css
.video-wrapper {
  aspect-ratio: 16 / 9;
  width: 100%;
}
```

```css
.banner-slot {
  min-height: 120px;
}
```

Avoid animating layout properties: `top`, `left`, `width`, `height`, `margin`, `padding`. Prefer `transform` and `opacity`.

## CSS audit

Check:

- render-blocking CSS;
- unused CSS;
- global CSS loaded on every page;
- CSS framework bloat;
- Elementor/page-builder generated CSS;
- `@import` usage;
- duplicate CSS files;
- overly broad animations;
- absence of critical CSS strategy;
- excessive inline styles.

Preferred fixes:

- minify CSS;
- remove unused CSS;
- split CSS by route/template;
- inline only small critical CSS when useful;
- avoid `@import`;
- use `content-visibility` for below-fold sections carefully.

```css
.below-fold-section {
  content-visibility: auto;
  contain-intrinsic-size: 800px;
}
```

## Image audit

Check every important image for:

- correct dimensions;
- correct format;
- compression;
- responsive variants;
- lazy-load behavior;
- fetch priority;
- preload misuse;
- missing alt;
- oversized thumbnails;
- PNG/JPG where SVG/WebP/AVIF would be better;
- images hidden by CSS but still loaded;
- all carousel images loading upfront.

Preferred fixes:

- WebP/AVIF for photos and hero visuals;
- SVG for icons/logos when appropriate;
- PNG only for transparency or specific needs;
- `loading="lazy"` only below the fold;
- `decoding="async"` for most images;
- `srcset`/`sizes` for responsive layout;
- explicit `width` and `height`.

## Font audit

Check:

- too many font families;
- too many weights;
- remote Google Fonts blocking render;
- missing `font-display`;
- icon fonts used for a few icons;
- missing preload for critical self-hosted fonts;
- WOFF/TTF instead of WOFF2;
- poor fallback causing layout shift.

Preferred fixes:

```css
@font-face {
  font-family: 'BrandFont';
  src: url('/fonts/brandfont.woff2') format('woff2');
  font-display: swap;
}
```

```html
<link rel="preload" href="/fonts/brandfont.woff2" as="font" type="font/woff2" crossorigin>
```

Use preload only for fonts used above the fold.

## Video and embed audit

Check:

- autoplay video above the fold;
- missing poster;
- huge MP4/WebM;
- YouTube/Vimeo iframe loaded at first paint;
- maps loaded before interaction;
- chat loaded before interaction;
- background video on mobile;
- embed causing CLS.

Preferred fixes:

- poster image first;
- lazy-load player after click;
- reserve aspect ratio;
- disable or replace background video on mobile when it hurts performance;
- use lightweight embed placeholders.

## Third-party script audit

Inventory all third parties:

- GTM;
- GA4;
- Google Ads;
- Meta Pixel;
- RD Station;
- Hotjar;
- Microsoft Clarity;
- chat/WhatsApp widgets;
- maps;
- payment scripts;
- review widgets;
- social embeds.

For each script, classify:

- critical for first render;
- critical for conversion/tracking;
- only needed after interaction;
- only needed on specific route;
- removable/duplicate.

Preferred fixes:

- scope by route;
- defer;
- load after consent if applicable;
- load after interaction for chat/maps/video;
- remove duplicates;
- document business impact before removing tracking.

## Cache, compression, and server readiness

Before deploy, check deploy config for:

- Brotli/Gzip;
- static asset caching;
- HTML caching strategy;
- cache busting/hashes;
- immutable cache for versioned assets;
- HTTP/2 or HTTP/3 support;
- CDN/Cloudflare compatibility;
- redirects;
- canonical host;
- HTTPS;
- security headers where appropriate.

Suggested static asset header:

```http
Cache-Control: public, max-age=31536000, immutable
```

For HTML, use a strategy compatible with the stack and content freshness.

## Technical SEO audit

Check each page/template:

- unique `<title>`;
- useful meta description;
- one H1;
- logical headings;
- canonical URL;
- indexability;
- robots meta;
- sitemap;
- robots.txt;
- hreflang for multilingual pages;
- Open Graph/Twitter cards;
- image alt text;
- links crawlable as anchors;
- 404 handling;
- redirects;
- structured data.

For multilingual projects, check:

- PT-BR principal if specified;
- `/en`, `/es`, `/us` routes if used;
- self-referencing hreflang;
- `x-default` where appropriate;
- canonical per language;
- no automatic redirect that blocks Googlebot from language versions.

## Accessibility audit

Check:

- color contrast;
- keyboard navigation;
- visible focus;
- accessible button names;
- labels for form fields;
- semantic HTML;
- alt text;
- modals with focus management;
- no clickable divs without role/keyboard support;
- touch target size;
- language attribute;
- skip link for complex pages.

Performance fixes must not break accessibility.

## JSON-LD and Rich Results audit

Search for:

- `<script type="application/ld+json">`;
- schema utilities/components;
- hardcoded schema blocks;
- CMS schema plugins;
- duplicate schema sources.

Validate every JSON-LD block for:

- valid JSON syntax;
- `@context` as `https://schema.org`;
- correct `@type` for the page;
- URLs absolute and canonical;
- images absolute;
- content matches visible page content;
- no fake ratings, fake reviews, fake FAQ, fake pricing, fake availability;
- no outdated dates;
- no schema duplicated with conflicting values;
- `@id` used consistently for Organization/WebSite/WebPage/Product when useful;
- `@graph` used when multiple related entities exist.

Recommended schemas by page type:

- institutional site: `Organization`, `WebSite`, `WebPage`, `BreadcrumbList`, optional `LocalBusiness`;
- landing page: `WebPage`, `Organization`, `BreadcrumbList`, optional `FAQPage`, `Product`, `Course`, `Event`, `VideoObject`;
- product/e-commerce: `Product`, `Offer`, `BreadcrumbList`, optional real `AggregateRating`/`Review`;
- blog: `BlogPosting` or `Article`, `BreadcrumbList`, `Person`/`Organization`;
- course: `Course`, optional `CourseInstance`, `Offer`, `Person`, `FAQPage`;
- event: `Event`, `Place` or `VirtualLocation`, `Offer`, `Organization`.

After static validation, instruct the user to run the final URL through:

- Google Rich Results Test;
- Schema Markup Validator;
- Search Console URL Inspection after deploy.

Never guarantee rich results. Valid structured data makes a page eligible, but Google decides whether to display rich results.

## Static JSON-LD validation approach

If editing code, prefer JSON generation from typed/central data instead of scattered hardcoded strings.

If using Astro/Next/React, render JSON-LD safely without invalid escaping.

Example JSON-LD component pattern:

```tsx
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
/>
```

Only use this pattern with trusted data controlled by the site. Do not inject untrusted user input into JSON-LD without sanitization.

## Rich result schema examples

Product:

```json
{
  "@context": "https://schema.org",
  "@type": "Product",
  "@id": "https://www.example.com/product/#product",
  "name": "Product Name",
  "description": "Objective product description.",
  "image": ["https://www.example.com/images/product.webp"],
  "brand": { "@type": "Brand", "name": "Brand Name" },
  "sku": "SKU-123",
  "offers": {
    "@type": "Offer",
    "url": "https://www.example.com/product/",
    "priceCurrency": "BRL",
    "price": "199.90",
    "availability": "https://schema.org/InStock",
    "itemCondition": "https://schema.org/NewCondition"
  }
}
```

Breadcrumb:

```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://www.example.com/"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Page",
      "item": "https://www.example.com/page/"
    }
  ]
}
```

FAQ:

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Visible question?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Visible answer."
      }
    }
  ]
}
```

## Common failures to flag

Flag as FAIL:

- build fails;
- broken route/page;
- missing critical asset;
- invalid JSON-LD;
- fake schema data;
- no title;
- no viewport;
- page accidentally noindexed;
- hero image lazy-loaded;
- missing dimensions on major above-fold images;
- huge unoptimized hero image;
- severe CLS risk;
- blocking script before first render without need;
- duplicate analytics/tracking;
- console errors caused by site code;
- no accessible label on key form fields;
- CTA broken;
- form broken.

Flag as WARN:

- Lighthouse tool not available locally;
- field data unavailable before deploy;
- images can be further compressed;
- optional schema recommendations missing;
- third-party scripts may affect INP/TBT;
- fonts can be self-hosted;
- CSS can be split by page;
- warnings in Rich Results Test that are not critical errors.

Flag as PASS:

- build passes;
- pages render;
- critical assets present;
- metadata present;
- JSON-LD valid;
- no obvious LCP/CLS anti-patterns;
- scripts deferred/scoped;
- images optimized and dimensioned;
- accessibility basics covered.

## Required output format

Always finish with a concise predeploy report:

```md
# Page Speed Predeploy Report

## Status
PASS / PASS WITH WARNINGS / FAIL

## Project
- Stack:
- Build command:
- Output folder:
- Pages audited:

## Critical blockers
- [FAIL] ...

## High-priority fixes
- [WARN/FAIL] ...

## Core Web Vitals readiness
- LCP:
- INP/TBT:
- CLS:
- TTFB/cache:

## SEO and indexability
- Title/meta:
- Canonical:
- Robots/indexing:
- Sitemap:
- Hreflang:

## JSON-LD and Rich Results readiness
- Schemas found:
- Valid JSON:
- Schema/content match:
- Rich Results Test needed after deploy:

## Accessibility
- Key findings:

## Third-party scripts
- Inventory:
- Risks:

## Changed files
- ...

## Commands run
- ...

## Before going live
- Run PageSpeed Insights on the final public URL.
- Run Google Rich Results Test on the final public URL.
- Inspect the URL in Google Search Console.
- Re-test mobile and desktop after CDN/cache is active.
```

## When the user asks for fixes

If the user asks to fix issues:

1. Make the smallest safe edits.
2. Explain what changed and why.
3. Re-run build/static checks.
4. Produce before/after notes.
5. Never fabricate Lighthouse/PageSpeed/Rich Results scores.

## References

Load these bundled references when deeper detail is needed:

- `references/page-speed-checklist.md` — full predeploy checklist.
- `references/json-ld-rich-results.md` — JSON-LD and Rich Results schemas.
- `references/predeploy-report-template.md` — report output template.

## Use the bundled script when useful

This skill includes `scripts/static-audit.mjs`. Use it on the final static output folder when available:

```bash
node .claude/skills/page-speed-predeploy/scripts/static-audit.mjs dist
```

The script performs static checks only. It does not replace Lighthouse, PageSpeed Insights, Search Console, or Rich Results Test.
