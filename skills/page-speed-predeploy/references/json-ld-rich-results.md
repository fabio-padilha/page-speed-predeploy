# JSON-LD and Rich Results Reference

## General rules

- Use JSON-LD whenever possible.
- Use `<script type="application/ld+json">`.
- Use `https://schema.org` as `@context`.
- Match schema to visible page content.
- Use absolute URLs.
- Use canonical URLs.
- Use absolute image URLs.
- Avoid duplicate/conflicting schema.
- Use `@id` to connect entities.
- Use `@graph` for multiple related entities.
- Never invent ratings, reviews, offers, pricing, availability, event dates, FAQ, or business information.
- Validate in Google Rich Results Test and Schema Markup Validator.
- Monitor Search Console after deployment.

## Recommended types

### Institutional

- Organization
- WebSite
- WebPage
- BreadcrumbList
- LocalBusiness when applicable

### Landing page

- WebPage
- Organization
- BreadcrumbList
- FAQPage only if FAQ is visible
- Product when selling a product
- Course when selling a course
- Event when promoting an event
- VideoObject when video is central and visible

### Product

- Product
- Offer
- BreadcrumbList
- AggregateRating/Review only when real and visible

### Blog

- BlogPosting or Article
- BreadcrumbList
- Person or Organization author/publisher

### Course

- Course
- CourseInstance when there is a specific class/date
- Organization
- Person for instructors
- Offer when price is visible
- FAQPage when FAQ is visible

### Event

- Event
- Place or VirtualLocation
- Offer
- Organization

## Rich Results Test checklist

- Correct rich result type detected.
- No critical errors.
- Warnings reviewed.
- Required fields present.
- Recommended fields added where truthful.
- URL is final public URL.
- Page is indexable.
- Content in schema is visible on page.
- No blocked resources preventing rendering.
- Canonical is correct.
- Tested after deployment.

## Common errors

- Invalid JSON due to trailing comma.
- Relative image URLs.
- Price mismatch.
- Availability mismatch.
- FAQ schema without visible FAQ.
- Review schema without real reviews.
- Organization data inconsistent with site footer/contact page.
- Multiple Product schemas on one product page with conflicting prices.
- Dates without timezone for events.
