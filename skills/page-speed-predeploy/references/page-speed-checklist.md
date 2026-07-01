# Page Speed Predeploy Checklist

## Lab and field testing

- Run mobile and desktop tests separately.
- Run multiple tests and compare variation.
- Test more than the homepage.
- Test final URLs, not redirected URLs.
- Test production after CDN/cache is active.
- Do not treat Lighthouse lab data as real-user Core Web Vitals.

## Targets

- LCP: <= 2.5s.
- INP: <= 200ms.
- CLS: <= 0.1.
- TTFB reference: <= 0.8s.
- TBT lab target: <= 200ms.
- Lighthouse Performance: aim for 90+, but prioritize user experience and Core Web Vitals.

## LCP

- Identify likely LCP.
- Avoid lazy loading LCP image.
- Use WebP/AVIF.
- Use explicit dimensions.
- Use responsive images.
- Use `fetchpriority="high"` for the primary image.
- Avoid JS-dependent hero rendering.
- Avoid slider/carousel as primary hero when possible.
- Avoid CSS background for meaningful LCP images when an `<img>` is better.

## INP/TBT

- Reduce JS.
- Remove unused code.
- Split bundles.
- Defer non-critical scripts.
- Lazy-load modals, maps, videos, chat, forms when possible.
- Reduce hydration.
- Audit GTM and third-party scripts.
- Avoid heavy scroll/resize handlers.
- Use CSS transforms/opacity for animations.

## CLS

- Set width/height on images.
- Reserve aspect ratio for videos/iframes.
- Reserve space for dynamic banners.
- Avoid layout-changing animations.
- Stabilize font loading.
- Keep carousel height stable.
- Avoid validation messages causing jumps.

## CSS

- Remove unused CSS.
- Avoid `@import`.
- Minify.
- Split CSS by page/template.
- Keep critical CSS lean.
- Avoid large frameworks for simple pages.

## Images

- Use WebP/AVIF for photos.
- Use SVG for icons/logos.
- Use lazy load below fold only.
- Use srcset/sizes.
- Compress.
- Avoid hidden images loading.
- Avoid loading all carousel slides upfront.

## Fonts

- Use WOFF2.
- Reduce families and weights.
- Self-host when beneficial.
- Use `font-display: swap`.
- Preload only critical above-fold fonts.
- Avoid icon fonts for a few icons.

## Third parties

- Inventory all scripts.
- Remove duplicates.
- Defer non-critical scripts.
- Scope tags to relevant routes.
- Load chat/maps/video after interaction.
- Keep consent requirements in mind.

## Server/cache

- Enable HTTPS.
- Enable Brotli/Gzip.
- Use CDN when possible.
- Cache immutable versioned assets.
- Avoid unnecessary redirects.
- Check canonical host.
- Check sitemap and robots.
