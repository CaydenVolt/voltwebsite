import { SITE, realSocial } from "@/lib/site";
import { getPublicProducts, type ProductPage } from "@/lib/content/products";
import { PLAN, PLANS, formatPrice, type Plan } from "@/lib/content/pricing";
import { AUTHOR, authorHref, categoryHref, getCategory, plain, postHref, type Post } from "@/lib/content/blog";
import { LEGAL } from "@/lib/content/legal";

/**
 * Structured data, built from the same content the pages render so the two can
 * never drift. Everything hangs off `SITE.url`: set that to the real domain and
 * every canonical, sitemap entry and @id follows.
 *
 * Kept deliberately small. Only types a search engine or an answer engine can
 * actually use for this site: who the company is, what the site is, what each
 * product is, what the plan costs, and the questions people ask.
 */
const ORG_ID = `${SITE.url}/#organization`;
const SITE_ID = `${SITE.url}/#website`;

export const absolute = (path: string) => `${SITE.url}${path}`;

/**
 * The business's audience is US solar operators. Published as a proper
 * Country entity on every schema that carries `areaServed` so a parser reads
 * it as geographic data rather than a loose English phrase: Google's own
 * guidance is to pass structured country data, not a sentence. The string
 * form (`SITE.region`) still runs on surfaces that need it in prose, but it
 * does not reach the JSON-LD.
 */
const US_COUNTRY = { "@type": "Country", name: "United States" } as const;
const US_AUDIENCE_GEO = { "@type": "AdministrativeArea", name: "United States" } as const;

/**
 * The founder's public profile, used both in `sameAs` and in `founder` on the
 * Organization. Lives here rather than in `SITE.social` because the platform
 * placeholders filter would strip it on the way to the schema, and the
 * attribution is to the person, not to the company's own profile.
 */
const FOUNDER_LINKEDIN = "https://www.linkedin.com/in/cayden-chern-hao-tian-883739408/";

/**
 * Everywhere the entity is also published, de-duped. `realSocial()` is empty
 * while the brand's own profiles are platform-homepage placeholders; the
 * founder's LinkedIn is live, so it is listed on its own. Any real social
 * profile that lands in `SITE.social` later shows up here automatically.
 */
function organizationSameAs(): string[] {
  const urls = [...realSocial().map((s) => s.href), FOUNDER_LINKEDIN];
  return Array.from(new Set(urls));
}

export function organizationSchema() {
  const sameAs = organizationSameAs();
  return {
    "@context": "https://schema.org",
    // Union type so Google reads Volt as both a generic Organization AND a
    // ProfessionalService (the right subtype for a marketing agency that
    // delivers a service rather than a product off a shelf). Not a
    // LocalBusiness — Volt has no storefront a homeowner walks into. Added
    // 2026-12-01 as part of the SEO pass.
    "@type": ["Organization", "ProfessionalService"],
    "@id": ORG_ID,
    name: SITE.name,
    // Legal registered entity shown separately from the public brand so a
    // search engine or AI reader can distinguish them.
    ...(LEGAL.incorporated ? { legalName: LEGAL.entity } : {}),
    url: SITE.url,
    description: SITE.description,
    slogan: SITE.tagline,
    logo: {
      "@type": "ImageObject",
      url: absolute("/icon.png"),
    },
    // Postal address and telephone are published once the LLC has a real
    // support address and support number set in `lib/content/legal.ts`.
    ...(LEGAL.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: "1111 Oakfield Drive",
            addressLocality: "Brandon",
            addressRegion: "FL",
            postalCode: "33511",
            addressCountry: "US",
          },
        }
      : {}),
    ...(LEGAL.phone ? { telephone: LEGAL.phone } : {}),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "support@mail.voltagencyio.com",
        ...(LEGAL.phone ? { telephone: LEGAL.phone } : {}),
        areaServed: "US",
        availableLanguage: "English",
      },
    ],
    founder: {
      "@type": "Person",
      name: "Cayden Chern",
      url: absolute("/about"),
    },
    // sameAs is always populated now that the founder's profile is live; any
    // real brand profile added to SITE.social (filtered through realSocial)
    // joins it here, platform-homepage placeholders excluded.
    ...(sameAs.length > 0 ? { sameAs } : {}),
    areaServed: US_COUNTRY,
    audience: {
      "@type": "BusinessAudience",
      name: "US solar companies",
      audienceType: "Solar companies",
      geographicArea: US_AUDIENCE_GEO,
    },
    knowsLanguage: ["en-US"],
    knowsAbout: getPublicProducts().map((p) => p.name),
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": SITE_ID,
    url: SITE.url,
    name: SITE.name,
    description: SITE.description,
    publisher: { "@id": ORG_ID },
    inLanguage: "en-US",
  };
}

/** One product, as a service the company provides. */
export function productSchema(product: ProductPage) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absolute(`/products/${product.slug}`)}#service`,
    name: product.name,
    description: product.intro,
    serviceType: product.name,
    provider: { "@id": ORG_ID },
    areaServed: US_COUNTRY,
    audience: {
      "@type": "BusinessAudience",
      audienceType: "Solar companies",
      geographicArea: US_AUDIENCE_GEO,
    },
    url: absolute(`/products/${product.slug}`),
    ...(product.addon
      ? {}
      : {
          isRelatedTo: {
            "@type": "Offer",
            name: `${SITE.name} monthly plan`,
            url: absolute("/pricing"),
          },
        }),
  };
}

/**
 * One Service+Offer per plan.
 *
 * History:
 * 2026-12-01 — introduced as three `Product` entities to replace the
 *   single legacy `Offer` on /pricing, so Basic, Core and Leadflow all
 *   appeared in Shopping / merchant listings / AI answer engines.
 * 2026-12-12 — switched from `Product` to `Service`. Google Search Console
 *   flagged the Products as missing Merchant Listings fields (`image`,
 *   `shippingDetails`, `hasMerchantReturnPolicy`, a resolved `brand`,
 *   plus Product-snippet fields `aggregateRating`/`review`). Those fields
 *   are for physical goods; Volt sells a monthly service subscription.
 *   Service is the Schema.org type Google explicitly documents for
 *   SaaS-style offerings, carries the same nested `offers`, and does not
 *   trigger merchant-listing eligibility, so the GSC warnings go away by
 *   construction rather than by inventing shipping policies for software.
 *
 * `image` is still carried (the brand mark at /icon.png) because the
 *   price-snippet rich result is still eligible on Service, and the image
 *   field is cheap. Deliberately NOT emitting `aggregateRating` or `review`
 *   — Volt has one real Google review on record, and single-review ratings
 *   are explicitly discouraged by the house content rule against inventing
 *   proof.
 */
export function planOfferSchemas() {
  return PLANS.map((plan) => serviceForPlan(plan));
}

/** Single-plan variant for callers that want one plan's Service entity. */
export function planOfferSchema(plan: Plan = PLAN) {
  return serviceForPlan(plan);
}

function serviceForPlan(plan: Plan) {
  const url = absolute("/pricing");
  const baseDescription =
    plan.subheading ??
    `${SITE.name}'s ${plan.name} plan on one monthly subscription.`;
  const extra = plan.performanceFee
    ? ` Plus ${formatPrice({ ...plan, price: plan.performanceFee.amount })} per ${plan.performanceFee.unit}${
        plan.clientBudgetRequired ? ", plus the client-funded lead budget" : ""
      }.`
    : "";
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#plan-${plan.id}`,
    name: `${SITE.name} ${plan.name}`,
    description: `${baseDescription}${extra}`,
    serviceType: "Solar marketing and sales system subscription",
    provider: { "@id": ORG_ID },
    image: absolute("/icon.png"),
    url,
    areaServed: US_COUNTRY,
    audience: {
      "@type": "BusinessAudience",
      audienceType: "Solar companies",
    },
    offers: {
      "@type": "Offer",
      "@id": `${url}#offer-${plan.id}`,
      name: `${plan.name}: ${formatPrice(plan)} a month${
        plan.performanceFee ? " base" : ""
      }`,
      price: String(plan.price),
      priceCurrency: plan.currency,
      url,
      availability: "https://schema.org/InStock",
      seller: { "@id": ORG_ID },
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: String(plan.price),
        priceCurrency: plan.currency,
        unitCode: "MON",
        billingIncrement: 1,
      },
    },
  };
}

/**
 * FAQPage schema. Answers are flattened through `plain()` so the inline link
 * and bold markers do not reach the JSON-LD: an answer engine lifting the
 * passage sees the words a reader sees, not "[label](/path)".
 */
export function faqSchema(items: readonly { q: string; a: string }[], pageUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: plain(item.a) },
    })),
  };
}

/** Home > section > page, so a search engine can render the path. */
export function breadcrumbSchema(trail: readonly { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((step, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: step.name,
      item: absolute(step.path),
    })),
  };
}

/* --------------------------------------------- testimonial / review */

/**
 * Review schema for a client testimonial.
 *
 * `itemReviewed` points at the Organization @id, so the review carries a
 * claim about Volt as an entity rather than a claim about a page. Google's
 * review-snippet eligibility requires `author` to be a real person and the
 * `itemReviewed` to resolve to a named entity; both are satisfied here.
 *
 * Added 2026-12-12. The house rule against inventing proof is honoured by
 * this helper existing but the calling code emitting one entry per real
 * testimonial in TESTIMONIALS — no synthetic reviews, no AggregateRating
 * on a single-review sample.
 */
export function reviewSchema({
  pageUrl,
  slug,
  authorName,
  body,
  rating,
  datePublished,
}: {
  pageUrl: string;
  slug: string;
  authorName: string;
  body: string;
  rating: 1 | 2 | 3 | 4 | 5;
  datePublished?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Review",
    "@id": `${pageUrl}#review-${slug}`,
    itemReviewed: { "@id": ORG_ID },
    author: { "@type": "Person", name: authorName },
    reviewBody: body,
    reviewRating: {
      "@type": "Rating",
      ratingValue: rating,
      bestRating: 5,
      worstRating: 1,
    },
    publisher: { "@id": ORG_ID },
    ...(datePublished ? { datePublished } : {}),
  };
}

/**
 * VideoObject schema for an on-site video.
 *
 * Gives Google the structured fields the Video rich result needs: `name`,
 * `description`, `thumbnailUrl` and `uploadDate` are required; `duration`
 * (ISO 8601) and `contentUrl` are strongly recommended. Both are supplied
 * when known.
 *
 * Used for the client testimonial video on /testimonials. The VSL videos
 * on /video-vsl are NOT emitted through this helper — that page is
 * unlisted (noindex, nofollow, disallowed in robots.txt), so emitting
 * structured data on it would waste a crawl and would not have anywhere
 * to appear anyway.
 */
export function videoObjectSchema({
  pageUrl,
  slug,
  name,
  description,
  thumbnailUrl,
  contentUrl,
  uploadDate,
  durationIso,
}: {
  pageUrl: string;
  slug: string;
  name: string;
  description: string;
  thumbnailUrl: string;
  contentUrl?: string;
  uploadDate: string;
  durationIso?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "@id": `${pageUrl}#video-${slug}`,
    name,
    description,
    thumbnailUrl,
    uploadDate,
    publisher: { "@id": ORG_ID },
    ...(contentUrl ? { contentUrl } : {}),
    ...(durationIso ? { duration: durationIso } : {}),
    inLanguage: "en-US",
  };
}

/* ------------------------------------------- calculator / tool schema */

/**
 * WebApplication schema for a free interactive calculator under /tools/*.
 *
 * The /tools/ URLs are standalone calculators (lead cost, close rate,
 * speed to lead, etc.) that previously emitted only breadcrumb + FAQPage
 * schema. "Solar X calculator" style queries pull interactive-tool rich
 * results in Google, and 18 calculator pages were sitting unmarked for
 * that result type. Added 2026-12-01.
 *
 * `applicationCategory: "FinanceApplication"` is the category Google maps
 * to the free-tools rich-result variant for financial calculators. The
 * free `offers` is required for the rich result to render; without it
 * the Product check fails and the eligibility drops.
 */
export function toolSchema(tool: { slug: string; title: string; metaDescription?: string }) {
  const url = absolute(`/tools/${tool.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${url}#tool`,
    name: tool.title,
    url,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web Browser",
    browserRequirements: "Requires JavaScript",
    description: tool.metaDescription ?? `${tool.title}, from ${SITE.name}.`,
    isAccessibleForFree: true,
    inLanguage: "en-US",
    publisher: { "@id": ORG_ID },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

/* ---------------------------------------------- collection hub schema */

/**
 * CollectionPage + ItemList for any hub page that lists other pages.
 *
 * Used on /solar, /resources, /tools, /products and /compare. Before this
 * helper existed those hubs only emitted a breadcrumb; from Google's
 * perspective they were pages with no declared relationship to the leaves
 * they linked to. The ItemList makes the relationship explicit: this page
 * is a collection, these are its items, in this order. Google uses
 * ItemList to surface sitelinks under a hub result and to carry list-style
 * rich results for applicable collections.
 *
 * Added 2026-12-01 as part of the next SEO pass after Service schema was
 * already on the city/state pages themselves.
 *
 * Items are passed in as a simple `{ name, path }[]`; the helper resolves
 * absolute URLs, orders them 1-indexed, and anchors the collection at a
 * `#collection` id on the hub URL.
 */
export function collectionPageSchema({
  path,
  name,
  description,
  items,
}: {
  path: string;
  name: string;
  description: string;
  items: readonly { name: string; path: string }[];
}) {
  const url = absolute(path);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    url,
    name,
    description,
    isPartOf: { "@id": SITE_ID },
    inLanguage: "en-US",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListOrder: "https://schema.org/ItemListOrderAscending",
      itemListElement: items.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        url: absolute(item.path),
      })),
    },
  };
}

/* ----------------------------------------- geographic service schema */

/**
 * Service schema for a state page.
 *
 * Tells a search engine that Volt Agency provides a named service (solar
 * marketing and sales system) inside a specific administrative area (the
 * state). Previously the state pages only emitted breadcrumb + FAQ schema,
 * which left the geographic signal implicit — Google had to infer that the
 * page about Texas solar was tied to the organization that runs the
 * domain. This spells it out: provider is Volt (by @id, so the parser
 * resolves the full Organization entity), areaServed is the state as an
 * AdministrativeArea with its country, the whole thing anchors at a stable
 * `#service` id on the state URL.
 *
 * Added 2026-11-19 as part of the next SEO pass, the gap flagged after the
 * pricing restructure landed: the city and state pages were earning US
 * impressions on homeowner queries but not communicating back to Google
 * that Volt is a business serving those same places.
 */
export function stateServiceSchema(state: { slug: string; name: string }) {
  const url = absolute(`/solar/${state.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: `${SITE.name} in ${state.name}`,
    serviceType: "Solar marketing and sales system",
    provider: { "@id": ORG_ID },
    areaServed: {
      "@type": "AdministrativeArea",
      name: state.name,
      containedInPlace: US_COUNTRY,
    },
    audience: {
      "@type": "BusinessAudience",
      audienceType: "Solar companies",
    },
    url,
  };
}

/**
 * Service schema for a city page. Same pattern as `stateServiceSchema`, with
 * a `City` areaServed that is nested inside the state as an
 * AdministrativeArea, which in turn is nested inside the US as a Country.
 * The three-level containment is what Google's documentation shows for
 * location-based Service pages; without it a crawler treats the city name
 * as a loose string rather than a resolved place entity.
 */
export function cityServiceSchema(
  city: { slug: string; name: string; stateSlug: string },
  state: { slug: string; name: string },
) {
  const url = absolute(`/solar/${city.stateSlug}/${city.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: `${SITE.name} in ${city.name}, ${state.name}`,
    serviceType: "Solar marketing and sales system",
    provider: { "@id": ORG_ID },
    areaServed: {
      "@type": "City",
      name: city.name,
      containedInPlace: {
        "@type": "AdministrativeArea",
        name: state.name,
        containedInPlace: US_COUNTRY,
      },
    },
    audience: {
      "@type": "BusinessAudience",
      audienceType: "Solar companies",
    },
    url,
  };
}

/**
 * Title, description, canonical and both social cards from one call, so a page
 * cannot ship with a canonical and no card, or a card with the wrong title.
 * `path` is root-relative; `metadataBase` in the root layout makes it absolute.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}) {
  const url = absolute(path);
  return {
    title,
    description,
    alternates: {
      canonical: path,
      // Explicit US-English targeting so Google reads the audience from the
      // tag rather than inferring it. x-default points at the same URL
      // because there is no non-US variant of the site to send someone to.
      languages: {
        "en-US": path,
        "x-default": path,
      },
    },
    openGraph: {
      type: "website" as const,
      siteName: SITE.name,
      locale: "en_US",
      url,
      title,
      description,
    },
    twitter: { card: "summary_large_image" as const, title, description },
  };
}

/* ---------------------------------------------------------------- the blog */

const BLOG_ID = `${SITE.url}/blog#blog`;
const AUTHOR_ID = `${SITE.url}${authorHref}#person`;

/**
 * The author, once, with a stable @id. Every article points at this rather
 * than repeating the bio, so there is one entity for the person across the
 * site and a search engine can join the articles to him.
 */
export function authorSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": AUTHOR_ID,
    name: AUTHOR.name,
    url: absolute(authorHref),
    jobTitle: AUTHOR.role,
    description: AUTHOR.short,
    knowsAbout: [...AUTHOR.knowsAbout],
    knowsLanguage: ["en-US"],
    /**
     * `hasOccupation` carries the specific skills the author is claiming.
     * Added 2026-11-09: jobTitle alone is a label; hasOccupation turns it
     * into a structured claim Google can read as a profession statement,
     * with the same specific skill vocabulary used by the Person's own
     * `knowsAbout`. Together they are the single clearest E-E-A-T signal
     * a solo-author blog can send.
     */
    hasOccupation: {
      "@type": "Occupation",
      name: AUTHOR.role,
      skills: [...AUTHOR.knowsAbout],
      occupationalCategory: "Marketing and Sales Managers",
      occupationLocation: US_AUDIENCE_GEO,
    },
    worksFor: { "@id": ORG_ID },
    // The author's public profile. Lets an answer engine join the byline on an
    // article to the person behind it, which is what gives the article a
    // real-world provenance it would otherwise just claim in text.
    sameAs: [FOUNDER_LINKEDIN],
  };
}

/** The blog itself: the thing every article is a part of. */
export function blogSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": BLOG_ID,
    url: absolute("/blog"),
    name: `The ${SITE.name} blog`,
    description:
      "Lead generation, reviews, local SEO, follow-up, software and websites, written for the people who run solar companies.",
    publisher: { "@id": ORG_ID },
    author: { "@id": AUTHOR_ID },
    inLanguage: "en",
  };
}

/**
 * One article. `headline` is capped at 110 characters because Google's
 * article guidance says anything longer may be ignored; every title on this
 * blog is shorter than that, and the cap is here so a future one cannot
 * quietly break it.
 */
export function articleSchema(post: Post, words: number) {
  const url = absolute(postHref(post.slug));
  const category = getCategory(post.category);
  const categoryUrl = absolute(categoryHref(category));
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title.slice(0, 110),
    description: post.metaDescription,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    datePublished: post.published,
    dateModified: post.updated ?? post.published,
    author: { "@id": AUTHOR_ID },
    publisher: { "@id": ORG_ID },
    isPartOf: { "@id": BLOG_ID },
    articleSection: category.name,
    /**
     * Topical anchors, added 2026-11-09 to improve topical-authority signal.
     *
     * `about` names the one primary topic the article is on, as a Thing with
     * the category hub as its canonical URL. This tells Google the post is a
     * member of a named topic cluster rather than a one-off article. `mentions`
     * enumerates every secondary keyword as its own Thing, so the semantic
     * reach of the piece is spelled out rather than left to NLP guessing. The
     * net effect is that every spoke on the blog now points at its hub as a
     * topical parent in structured data, mirroring the internal-link graph
     * the blog already has.
     */
    about: {
      "@type": "Thing",
      name: category.name,
      url: categoryUrl,
    },
    mentions: [post.keyword, ...post.secondary].map((k) => ({
      "@type": "Thing",
      name: k,
    })),
    keywords: [post.keyword, ...post.secondary],
    wordCount: words,
    image: [`${url}/opengraph-image`],
    inLanguage: "en",
    audience: { "@type": "Audience", audienceType: "Solar companies" },
  };
}

/**
 * An index page: /blog, a paged slice of it, or a category archive. The
 * ItemList spells out what is on this page and in what order, which is what
 * makes a paginated set crawlable rather than a pile of near-identical URLs.
 */
export function postListSchema({
  path,
  name,
  description,
  posts,
  startIndex = 1,
}: {
  path: string;
  name: string;
  description: string;
  posts: readonly Post[];
  startIndex?: number;
}) {
  const url = absolute(path);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    url,
    name,
    description,
    isPartOf: { "@id": BLOG_ID },
    inLanguage: "en",
    mainEntity: {
      "@type": "ItemList",
      itemListOrder: "https://schema.org/ItemListOrderDescending",
      numberOfItems: posts.length,
      itemListElement: posts.map((p, i) => ({
        "@type": "ListItem",
        position: startIndex + i,
        url: absolute(postHref(p.slug)),
        name: p.title,
      })),
    },
  };
}

/** The author page. ProfilePage is the type Google documents for an author bio. */
export function authorPageSchema(posts: readonly Post[]) {
  const url = absolute(authorHref);
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${url}#profile`,
    url,
    name: `${AUTHOR.name}, ${AUTHOR.role}`,
    dateModified: posts[0]?.updated ?? posts[0]?.published,
    mainEntity: { "@id": AUTHOR_ID },
    isPartOf: { "@id": SITE_ID },
    inLanguage: "en",
  };
}
