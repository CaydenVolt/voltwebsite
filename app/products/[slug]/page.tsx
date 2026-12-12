import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { ProductIcon } from "@/components/ui/ProductIcon";
import { ProductRow } from "@/components/products/ProductRow";
import { ProductMediaView } from "@/components/sections/services/Media";
import { ProductStats } from "@/components/sections/services/Stats";
import { FinalCTA } from "@/components/sections/FinalCTA";
import { UsageCostsNote } from "@/components/ui/UsageCostsNote";

/**
 * Products whose delivery hits a metered carrier, platform or AI model and
 * therefore sits on top of the plan at pass-through cost. A page for any
 * slug in this set renders a UsageCostsNote just before the final CTA so
 * the price-sheet link is in front of a visitor before they book the call.
 *
 * Slugs NOT in this set are either static deliverables (website, on-site
 * SEO, GBP optimization, advanced SEO) or run on a separate billing arm
 * (google-ads-management: ad spend goes straight to Google).
 */
const USAGE_DEPENDENT_SLUGS = new Set([
  "missed-call-text-back",
  "automated-lead-follow-up",
  "all-in-one-inbox",
  "five-star-review-funnel",
  "reactivation-campaigns",
  "automated-referrals",
  "ai-lead-nurturing",
  "ai-booking-bot",
]);
import { pad } from "@/lib/format";
import { bookingHref } from "@/lib/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { absolute, breadcrumbSchema, pageMetadata, productSchema, videoObjectSchema } from "@/lib/seo";
import { TrustStrip } from "@/components/site/TrustStrip";
import {
  getAllPages,
  getPage,
  getProduct,
  getProductIndex,
  getPublicProducts,
  getRelated,
  productHref,
} from "@/lib/content/products";

/** The six in the plan and the four sold separately. Everything else, hidden included, is a 404. */
export function generateStaticParams() {
  return getAllPages().map((p) => ({ slug: p.slug }));
}
export const dynamicParams = false;

export async function generateMetadata(props: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const product = getPage(slug);
  if (!product) return {};
  return pageMetadata({
    title: `${product.name}: ${product.description}`,
    description: product.intro,
    path: productHref(product.slug),
  });
}

export default async function ProductPage(props: PageProps<"/products/[slug]">) {
  const { slug } = await props.params;
  const product = getPage(slug);
  if (!product) notFound();

  const total = getPublicProducts().length;
  const related = getRelated(product);
  const sibling = product.boundary ? getProduct(product.boundary.sibling) : undefined;

  return (
    <main className="flex-1">
      <JsonLd
        data={[
          productSchema(product),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Products", path: "/products" },
            { name: product.name, path: productHref(product.slug) },
          ]),
          /* VideoObject when the product's primary media is an actual
             walkthrough or short clip. Added 2026-12-12: seven commercial
             product pages carry real MP4 demos but shipped no video
             rich-result signal, which left Google blind to the content of
             the page's most eye-catching asset. Short clips (kind
             "clip") get the schema too — Google uses VideoObject on hover
             loops for the video carousel, even when `duration` is low. */
          ...(product.media.kind === "video" || product.media.kind === "clip"
            ? [
                videoObjectSchema({
                  pageUrl: absolute(productHref(product.slug)),
                  slug: product.slug,
                  name: `${product.name} walkthrough`,
                  description: product.intro,
                  thumbnailUrl: absolute(product.media.poster),
                  contentUrl: absolute(product.media.src),
                  // The product video files were committed together in the
                  // early builds of the product pages, so this ISO date is
                  // the floor of the walkthrough asset ages and is honest
                  // enough for Google's uploadDate requirement. If a video
                  // is swapped for a new cut, the file's git mtime bumps
                  // but this date is what the schema claims — update if a
                  // major re-shoot ships.
                  uploadDate: "2026-09-30",
                }),
              ]
            : []),
        ]}
      />
      <div aria-hidden className="h-nav-condensed" />
      <TrustStrip />

      {/* Header: text left, media on the right. For video media the text
          column narrows and the video takes a wider slot (col-span-7 instead
          of 5), so the player is the visually weighted element rather than
          an afterthought beside the copy. This mirrors how feature pages
          with product walkthroughs are usually laid out. */}
      <Section as="header" aria-labelledby="product-h">
        {(() => {
          const isVideo = product.media.kind === "video";
          const isReal =
            product.media.kind === "shot" ||
            product.media.kind === "clip" ||
            isVideo;
          const textCols = isVideo ? "lg:col-span-5" : "lg:col-span-6";
          const mediaCols = isVideo
            ? "lg:col-span-7 lg:col-start-6"
            : "lg:col-span-5 lg:col-start-8";
          return (
            <div className="grid gap-y-10 lg:grid-cols-12 lg:items-start lg:gap-x-6">
              <Reveal as="div" className={textCols}>
                <SectionLabel rule>
                  {product.addon ? (
                    "Separate product"
                  ) : (
                    <>
                      Systems &amp; features · {pad(product.index ?? 1)} of {pad(total)}
                    </>
                  )}
                </SectionLabel>
                <ProductIcon slug={product.slug} className="mt-8 size-8 text-muted" />
                <h1 id="product-h" className="mt-4 text-display-xl">
                  {product.name}
                </h1>
                {product.tag && (
                  <p className="mt-4">
                    <span className="label inline-flex items-center rounded-full border border-accent px-3 py-1 text-accent">
                      {product.tag}
                    </span>
                  </p>
                )}
                <p className="mt-6 max-w-measure text-lead">{product.headline}</p>
                <p className="mt-4 max-w-measure text-body text-muted">{product.intro}</p>
                {/* The plan boundary, stated on the page itself rather than only on /pricing */}
                <p className="label mt-6 border-t border-line pt-4 text-muted">
                  {product.addon
                    ? "Sold separately. Not part of the monthly system, quoted per business."
                    : "In the monthly fee, with the other five products."}
                </p>
                <div className="mt-8 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8">
                  <Button href={bookingHref(`product_${product.slug}`)} source={`product_${product.slug}`} external>
                    Book a 20-minute call
                  </Button>
                  <Button
                    href={product.addon ? "/pricing#separate-products" : "/pricing"}
                    source={`product_${product.slug}_pricing`}
                    variant="link"
                  >
                    {product.addon ? "How it is priced" : "See the price"}
                  </Button>
                </div>
              </Reveal>
              {/* Column 7 is empty for non-video media (phone-shaped shots and
                  clips get 141px breathing room between them and the copy
                  without an extra gutter). For video, the player takes a
                  wider seven-column slot starting at col 6 and carries its
                  own hairline card frame via the Video component. */}
              <Reveal as="div" index={1} className={mediaCols}>
                <div
                  className={
                    isReal
                      ? ""
                      : "-mx-gutter lg:mx-0 lg:-mr-gutter"
                  }
                >
                  <ProductMediaView media={product.media} />
                </div>
                <ProductStats stats={product.stats} className="mt-6 lg:mt-8" />
              </Reveal>
            </div>
          );
        })()}
      </Section>

      {/* What you get, plus the boundary sentence where two products touch.
          A grid of explainer cells rather than the one-line list this used to
          be: the homepage block is where somebody scans six products, and by
          the time they are on this page they have decided to read. Same
          rhythm as How it works below, label and heading on top, grid under,
          so the page does not change shape halfway down. */}
      <Section variant="deep" aria-labelledby="benefits-h">
        <SectionLabel rule>What you get</SectionLabel>
        <Reveal as="h2" id="benefits-h" className="mt-6 text-display-md lg:w-7/12">
          What it does, plainly.
        </Reveal>
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:mt-16">
          {product.features.map((f, i) => (
            <Reveal
              key={f.title}
              as="li"
              index={i}
              className="border border-line p-6 lg:p-8"
            >
              <span className="font-display text-item text-accent">{pad(i + 1)}</span>
              <h3 className="mt-4 text-h3">{f.title}</h3>
              <p className="mt-3 text-body text-muted">{f.body}</p>
            </Reveal>
          ))}
        </ul>
        {product.boundary && sibling && (
          <Reveal as="div" className="mt-12 border-t border-line pt-5">
            <p className="label text-muted">Where it stops</p>
            <p className="mt-3 max-w-measure text-body">{product.boundary.text}</p>
            <div className="mt-4">
              <Button href={productHref(sibling.slug)} source={`product_${product.slug}_sibling`} variant="link">
                See {sibling.name}
              </Button>
            </div>
          </Reveal>
        )}
      </Section>

      {/* How it works: three steps on an ink slab */}
      <Section variant="ink" aria-labelledby="steps-h">
        <SectionLabel rule>How it works</SectionLabel>
        <Reveal as="h2" id="steps-h" className="mt-6 text-display-md lg:w-7/12">
          From sign-up to running.
        </Reveal>
        <div className="mt-12 grid gap-y-10 lg:mt-16 lg:grid-cols-3 lg:gap-x-6">
          {product.steps.map((step, i) => (
            <Reveal key={step.title} as="div" index={i} className="border-t border-line pt-6">
              <span className="font-display text-display-md text-accent">{pad(i + 1)}</span>
              <h3 className="mt-4 text-h3">{step.title}</h3>
              <p className="mt-3 max-w-measure text-body text-muted">{step.body}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Related products, always the ones in the plan */}
      {related.length > 0 && (
        <Section aria-labelledby="related-h">
          <SectionLabel rule>Pairs with</SectionLabel>
          <Reveal as="h2" id="related-h" className="mt-6 text-display-md lg:w-7/12">
            Works best alongside.
          </Reveal>
          <Reveal as="ul" index={1} className="mt-10 border-t border-line">
            {related.map((p) => (
              <ProductRow
                key={p.slug}
                slug={p.slug}
                index={getProductIndex(p)}
                name={p.name}
                description={p.description}
                href={productHref(p.slug)}
              />
            ))}
          </Reveal>
          <Reveal as="div" index={2} className="mt-8">
            <Button href="/products" source={`product_${product.slug}_all`} variant="link">
              All products
            </Button>
          </Reveal>
        </Section>
      )}

      {USAGE_DEPENDENT_SLUGS.has(product.slug) ? (
        <Section rule="top" rhythm="sm" aria-label="Usage costs">
          <UsageCostsNote
            prefix={
              product.slug === "ai-lead-nurturing" || product.slug === "ai-booking-bot"
                ? "This product sends messages and runs on AI models, which are billed on top of your plan at what we pay."
                : product.slug === "missed-call-text-back" || product.slug === "all-in-one-inbox"
                ? "Each text, call and inbound minute runs through your Volt number and is billed on top of your plan at what the carriers charge."
                : "Each text and email this product sends is billed on top of your plan at what the carriers and providers charge."
            }
          />
        </Section>
      ) : null}

      <FinalCTA />
    </main>
  );
}
