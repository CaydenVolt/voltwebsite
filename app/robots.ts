import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/**
 * Everything is crawlable. The only exclusions are Next's own internals and
 * /press, which is still a placeholder and is also kept out of the sitemap: a
 * thin page that gets indexed is worse than no page.
 *
 * /partners came off this list when it stopped being a placeholder and started
 * listing the platforms the system runs on. /careers came off it on 2026-09-19
 * because the page was deleted rather than filled: nothing links to it and
 * nothing serves it, so there is nothing left to disallow.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        /* `/_next/` came OFF the disallow list on 2026-12-01: blocking it
           also blocks /_next/image (the next/image optimizer endpoint) and
           the compiled JS/CSS bundles. Googlebot needs both to render the
           site for the mobile-friendly assessment and to see the real LCP
           image on every page. Keeping it out at the robots layer was a
           quiet crawl-side own goal on a two-month-old domain.
           `/video-vsl` is an unlisted sales-letter page handed out by direct
           link only. It also carries `noindex, nofollow` in its own
           metadata; this entry stops the crawl before the fetch, which is
           the belt to that suspenders. Not a security boundary. */
        disallow: ["/press", "/video-vsl"],
      },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
