---
name: technical-seo-checker
description: Audit and fix technical SEO issues including meta tags, structured data, Core Web Vitals, sitemap, robots.txt, and canonical URLs.
metadata:
  author: SEO Community / Google Search Central
  version: "1.0.0"
---

# Technical SEO Checker

## When to Use
Activate this skill when:
- Auditing a website for technical SEO health
- Setting up SEO for a new Next.js, React, or any web application
- Reviewing HTML for missing or incorrect meta tags
- Implementing structured data (JSON-LD) for rich search results
- Diagnosing Core Web Vitals issues (LCP, CLS, FID/INP)
- Checking sitemap and robots.txt configuration
- Fixing duplicate content or canonical URL problems

---

## Audit Categories

### 1. Meta Tags

#### Required Tags (Every Page)
```html
<!-- Page title: 50–60 characters, unique per page -->
<title>Descriptive Page Title | Site Name</title>

<!-- Meta description: 150–160 characters, includes target keyword -->
<meta name="description" content="Concise summary of page content that entices clicks from search results." />

<!-- Charset and viewport -->
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />

<!-- Canonical URL — prevents duplicate content -->
<link rel="canonical" href="https://example.com/page-url" />
```

#### Open Graph (Social Sharing)
```html
<meta property="og:title" content="Page Title" />
<meta property="og:description" content="150 character description" />
<meta property="og:url" content="https://example.com/page" />
<meta property="og:image" content="https://example.com/og-image.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Site Name" />
```

#### Twitter Card
```html
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Page Title" />
<meta name="twitter:description" content="150 character description" />
<meta name="twitter:image" content="https://example.com/twitter-image.jpg" />
<meta name="twitter:site" content="@handle" />
```

#### Next.js Metadata API (App Router)
```ts
// app/page.tsx
export const metadata: Metadata = {
  title: "Page Title | Site Name",
  description: "150 character description",
  canonical: "https://example.com/page",
  openGraph: {
    title: "Page Title",
    description: "Description",
    url: "https://example.com/page",
    siteName: "Site Name",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Page Title",
    description: "Description",
    images: ["/twitter-image.jpg"],
  },
  robots: { index: true, follow: true },
}
```

### Meta Tag Checklist
- [ ] `<title>` is 50–60 characters, unique across all pages
- [ ] `<meta name="description">` is 150–160 characters, unique per page
- [ ] `<link rel="canonical">` is set to the preferred URL on every page
- [ ] Open Graph tags present on all public pages
- [ ] Twitter Card tags present
- [ ] OG image dimensions are 1200×630px (or 1200×627px for Twitter)
- [ ] No `noindex` on pages that should be indexed

---

### 2. Structured Data (JSON-LD)

#### Article Schema
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Article Title",
  "description": "Brief description",
  "author": {
    "@type": "Person",
    "name": "Author Name",
    "url": "https://example.com/author"
  },
  "publisher": {
    "@type": "Organization",
    "name": "Publisher Name",
    "logo": { "@type": "ImageObject", "url": "https://example.com/logo.png" }
  },
  "datePublished": "2024-01-01T00:00:00Z",
  "dateModified": "2024-06-01T00:00:00Z",
  "image": "https://example.com/article-image.jpg",
  "url": "https://example.com/article"
}
</script>
```

#### FAQ Schema
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What is this product?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "This product is..."
      }
    }
  ]
}
</script>
```

#### Breadcrumb Schema
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://example.com" },
    { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://example.com/blog" },
    { "@type": "ListItem", "position": 3, "name": "Article Title", "item": "https://example.com/blog/article" }
  ]
}
</script>
```

#### Validate Structured Data
- Use Google's [Rich Results Test](https://search.google.com/test/rich-results)
- Use Schema.org validator at [validator.schema.org](https://validator.schema.org)

---

### 3. Core Web Vitals

#### LCP (Largest Contentful Paint) — Target: < 2.5s
The largest visible element on screen (hero image, H1, etc.)

**Fixes:**
- Preload the LCP image: `<link rel="preload" as="image" href="/hero.jpg">`
- Use `fetchpriority="high"` on the LCP `<img>`: `<img fetchpriority="high" src="/hero.jpg">`
- Avoid lazy-loading the LCP element: never `loading="lazy"` on the LCP image
- Serve images in WebP/AVIF format; use `<picture>` for fallback
- Use a CDN for static assets; set `Cache-Control: public, max-age=31536000` for images
- Eliminate render-blocking resources (defer non-critical CSS/JS)

#### CLS (Cumulative Layout Shift) — Target: < 0.1
Unexpected layout shifts during load.

**Fixes:**
- Always set `width` and `height` on `<img>` and `<video>` (or `aspect-ratio` in CSS)
- Reserve space for ads, iframes, and dynamic content before they load
- Avoid inserting content above existing content on page load
- Use `font-display: optional` or `font-display: swap` with matching fallback metrics
- Animate with `transform` and `opacity` only (no `top`, `left`, `width`, `height`)

#### INP (Interaction to Next Paint) — Target: < 200ms
Responsiveness of interactions.

**Fixes:**
- Break long JavaScript tasks into smaller chunks (< 50ms) using `scheduler.yield()` or `setTimeout`
- Defer non-critical JS with `async` / `defer`
- Use web workers for heavy computation off the main thread
- Minimize DOM size (< 1,500 nodes is recommended)

---

### 4. Sitemap

#### XML Sitemap Structure
```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
    <lastmod>2024-01-01</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://example.com/blog/post-1</loc>
    <lastmod>2024-06-01</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>
```

#### Next.js Dynamic Sitemap
```ts
// app/sitemap.ts
import { MetadataRoute } from 'next'
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts()
  return [
    { url: 'https://example.com', lastModified: new Date(), priority: 1 },
    ...posts.map(post => ({
      url: `https://example.com/blog/${post.slug}`,
      lastModified: post.updatedAt,
      priority: 0.8,
    }))
  ]
}
```

#### Sitemap Rules
- Submit sitemap to Google Search Console: `Settings → Sitemaps`
- Reference sitemap in `robots.txt`: `Sitemap: https://example.com/sitemap.xml`
- Only include indexable URLs (no `noindex` pages, no 301/302 redirects)
- Keep each sitemap file < 50,000 URLs or < 50MB; use sitemap index for larger sites

---

### 5. robots.txt

```txt
User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/
Disallow: /private/
Disallow: /*.json$

# Allow Googlebot specifically
User-agent: Googlebot
Allow: /

Sitemap: https://example.com/sitemap.xml
```

**Rules:**
- `Disallow: /api/` — block API endpoints from indexing
- Never `Disallow: /` on a production site (blocks all crawlers)
- Verify at: `https://example.com/robots.txt`
- Test in Google Search Console's robots.txt tester

---

### 6. Canonical URLs & Duplicate Content

**Canonical tag should be:**
- Self-referencing on canonical pages
- Pointing to the preferred version when multiple URLs serve the same content
- An absolute URL (never relative)
- Consistent with the HTTP URL (no trailing slash variation)

**Common Canonical Problems:**
```html
<!-- BAD: relative canonical -->
<link rel="canonical" href="/page" />

<!-- BAD: canonical doesn't match the page URL -->
<!-- Page is https://example.com/page but canonical points elsewhere -->

<!-- GOOD: absolute, self-referencing -->
<link rel="canonical" href="https://example.com/page" />
```

**Pagination:**
```html
<!-- Use rel=prev/next for paginated content -->
<link rel="prev" href="https://example.com/blog?page=1" />
<link rel="next" href="https://example.com/blog?page=3" />
```

---

## Technical SEO Audit Checklist

### Crawlability
- [ ] `robots.txt` is valid and doesn't block important pages
- [ ] Sitemap is submitted to Google Search Console
- [ ] All indexable pages return HTTP 200
- [ ] No important page is accidentally `noindex`'d

### On-Page SEO
- [ ] Every page has a unique `<title>` (50–60 chars)
- [ ] Every page has a unique `<meta name="description">` (150–160 chars)
- [ ] `<h1>` is present and unique per page
- [ ] Heading hierarchy is logical (H1 → H2 → H3)
- [ ] Image `alt` attributes are descriptive

### Technical
- [ ] HTTPS everywhere; HTTP redirects to HTTPS
- [ ] `www` vs. non-`www` is consistent (pick one, redirect the other)
- [ ] Canonical tags are correct on all pages
- [ ] No broken links (404s) on important pages
- [ ] Page speed: LCP < 2.5s, CLS < 0.1, INP < 200ms
- [ ] Mobile-friendly (responsive, no horizontal scroll)
- [ ] Structured data is valid (tested in Rich Results Test)
- [ ] Open Graph and Twitter Card tags are present
