import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { getAllPages, productHref } from "@/lib/content/products";
import {
  CATEGORIES,
  authorHref,
  categoryHref,
  getPosts,
  getPostsByCategory,
  lastModified,
  pageHref,
  postHref,
  totalPages,
} from "@/lib/content/blog";
import {
  comparisonHref,
  comparisonsLastModified,
  getComparisons,
} from "@/lib/content/compare";
import { getTools, toolHref, toolsLastModified } from "@/lib/content/tools";
import { getStates, stateHref, statesLastModified } from "@/lib/content/states";
import { cityHref, getCities } from "@/lib/content/cities";

/**
 * The resources section is nine aggregator pages plus the hub. They are
 * static routes under app/resources (not a content-registry type), so they
 * are listed here as a plain array. If this list ever grows past "a handful"
 * it should move to a `lib/content/resources` registry and this import drops;
 * for now the inline list is honest about the scale.
 *
 * Each one is a long-tail reference page (net metering by state, state solar
 * tax credits, municipal utility cities, etc.) and was not reaching the
 * sitemap at all until 2026-11-03, which is almost certainly why none of
 * them had earned an impression in Search Console.
 */
const RESOURCE_SLUGS = [
  "net-metering-by-state",
  "state-solar-tax-credits",
  "state-electric-rates",
  "solar-permits-by-state",
  "municipal-utility-cities",
  "cca-cities",
  "hurricane-and-hvhz-permits",
  "winter-snow-derating-cities",
  "solar-utility-glossary",
] as const;

/**
 * Every URL worth indexing, and only those.
 *
 * Marketing pages, one entry per product with a page, then the blog: the
 * index and its numbered pages, the nine cluster hubs, the author, and all
 * eighty-one articles. Articles carry their own revision date rather than
 * today's, so a crawler is told what actually changed.
 *
 * The company pages that are still placeholders stay out, and robots.ts
 * blocks them too: a thin page that gets indexed is worse than no page.
 * /partners is in, because it now lists the platforms the system runs on.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url;
  const now = new Date();
  const posts = getPosts();
  const blogUpdated = new Date(`${lastModified()}T00:00:00Z`);

  return [
    { url: base, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/products`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/pricing`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/our-process`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
    /* Proof pages: linked from the top nav on every page, worth their own
       sitemap entries so a crawler lands on them from Search Console
       discovery rather than only via the nav. Added when the sitemap was
       audited for missing routes. */
    { url: `${base}/our-work`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/testimonials`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/partners`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    // In from 2026-09-19, when it stopped being a placeholder and got a real
    // address on it. It is linked from the About menu on every page, so it was
    // being crawled either way.
    { url: `${base}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/dpa`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    /* Pass-through usage costs. Transparency page linked from every surface
       that bills for carrier/platform/AI usage. */
    { url: `${base}/price-sheet`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    ...getAllPages().map((p) => ({
      url: `${base}${productHref(p.slug)}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      // The plan's products first: they are what the site is selling.
      priority: p.addon ? 0.6 : 0.7,
    })),

    // The blog index, then its numbered pages. Each one self-canonicals, so
    // each one is a URL we want crawled rather than folded into page one.
    { url: `${base}/blog`, lastModified: blogUpdated, changeFrequency: "weekly", priority: 0.8 },
    ...Array.from({ length: totalPages() - 1 }, (_, i) => ({
      url: `${base}${pageHref(i + 2)}`,
      lastModified: blogUpdated,
      changeFrequency: "weekly" as const,
      priority: 0.4,
    })),

    // The cluster hubs: the page each subject's nine articles point up to.
    ...CATEGORIES.map((c) => {
      const newest = getPostsByCategory(c.id)[0];
      return {
        url: `${base}${categoryHref(c)}`,
        lastModified: new Date(`${newest?.updated ?? newest?.published ?? lastModified()}T00:00:00Z`),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      };
    }),

    { url: `${base}${authorHref}`, lastModified: blogUpdated, changeFrequency: "monthly", priority: 0.4 },

    ...posts.map((p) => ({
      url: `${base}${postHref(p.slug)}`,
      lastModified: new Date(`${p.updated ?? p.published}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      // The seven cluster hubs are the pages built to rank hardest.
      priority: p.pillar ? 0.8 : 0.6,
    })),

    /* Competitor comparison pages. Commercial intent, so priority sits above
       the blog spokes. The index at /compare is listed once; each individual
       comparison is listed with its own revision date so a crawler is told
       which pages genuinely changed. */
    {
      url: `${base}/compare`,
      lastModified: new Date(`${comparisonsLastModified()}T00:00:00Z`),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...getComparisons().map((c) => ({
      url: `${base}${comparisonHref(c.slug)}`,
      lastModified: new Date(`${c.updated ?? c.published}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),

    /* Interactive tools. Each is a standalone calculator with its own
       surrounding content. Priority 0.7 (above most of the blog, below the
       commercial comparison pages). */
    {
      url: `${base}/tools`,
      lastModified: new Date(`${toolsLastModified()}T00:00:00Z`),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...getTools().map((t) => ({
      url: `${base}${toolHref(t.slug)}`,
      lastModified: new Date(`${t.updated ?? t.published}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),

    /* US state solar market pages. Mixed intent (homeowners + installers).
       Priority 0.7 to match the tools; the state market data moves slowly so
       changeFrequency sits at monthly. */
    {
      url: `${base}/solar`,
      lastModified: new Date(`${statesLastModified()}T00:00:00Z`),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...getStates().map((s) => ({
      url: `${base}${stateHref(s.slug)}`,
      lastModified: new Date(`${s.updated ?? s.published}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),

    /* City pages under /solar/[state]/[city]. 185 pages, were missing from
       this sitemap through 2026-11-02 and almost certainly the reason
       Search Console reported effectively zero impressions on the entire
       programmatic city set. Priority 0.6, below their parent states
       because a city is a leaf and the state is the hub for crawl flow. */
    ...getCities().map((c) => ({
      url: `${base}${cityHref(c.stateSlug, c.slug)}`,
      lastModified: new Date(`${c.updated ?? c.published}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),

    /* Resources hub and the nine aggregator pages under it. Added the same
       day as cities, same reason: they were not in the sitemap and were
       therefore invisible to crawl discovery outside what the footer and
       the hub itself pointed at. Priority 0.7 (matches tools and states,
       below commercial pages and above individual blog spokes). */
    {
      url: `${base}/resources`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...RESOURCE_SLUGS.map((slug) => ({
      url: `${base}/resources/${slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
