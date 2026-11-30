import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { TrustStrip } from "@/components/site/TrustStrip";
import { LEGAL } from "@/lib/content/legal";
import {
  USAGE_COST_GROUPS,
  UPDATED,
  formatUsagePrice,
} from "@/lib/content/usage-costs";

export const metadata: Metadata = pageMetadata({
  title: "Price sheet: pass-through usage costs",
  description:
    "Every per-unit usage cost on top of the Volt monthly plan, at what it costs us to run. SMS, voice, email, phone numbers, AI replies, video generation and more, with no markup.",
  path: "/price-sheet",
});

/**
 * The transparency page. Every line item that can hit a client's usage bill
 * on top of their monthly plan, in one place, at the per-unit figure Volt
 * actually pays the carriers and the model providers. Section 6 of the
 * terms commits to pass-through at cost, and this page is the receipt.
 *
 * Deliberately plain: one list per group, no decorative media. The point of
 * the page is to be legible and quotable, not to perform.
 */
export default function PriceSheetPage() {
  const dateDisplay = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${UPDATED}T00:00:00Z`));

  return (
    <main className="flex-1">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Price sheet", path: "/price-sheet" },
        ])}
      />
      <div aria-hidden className="h-nav-condensed" />
      <TrustStrip />

      <Section as="header" aria-labelledby="price-sheet-h">
        <SectionLabel rule>Price sheet</SectionLabel>
        <h1 id="price-sheet-h" className="mt-6 text-display-lg lg:w-10/12">
          Pass-through usage costs, at what we pay.
        </h1>
        <p className="mt-6 max-w-measure text-lead text-muted">
          These are the per-unit fees that sit on top of your monthly plan for
          messages, calls, phone numbers, email, AI replies and the handful of
          other activities that are metered per use. We bill them at cost.
          Nothing on this page carries a markup.
        </p>
        <p className="mt-4 max-w-measure text-body-sm text-muted">
          Figures in USD. Last reviewed {dateDisplay}. Revisited quarterly; a
          carrier price change is passed through at the next billing cycle,
          not accrued. The commitment to charge at cost sits in section 6 of
          the{" "}
          <a href="/terms#usage-charges" className="underline decoration-ink-muted underline-offset-4 hover:decoration-fg">
            terms
          </a>
          , so if anything on this sheet ever carries a markup, that section
          has to change with it.
        </p>
      </Section>

      {USAGE_COST_GROUPS.map((group, i) => (
        <Section
          key={group.id}
          id={group.id}
          rule="top"
          aria-labelledby={`${group.id}-h`}
          rhythm="sm"
        >
          <Reveal as="div">
            <p className="label text-muted">{String(i + 1).padStart(2, "0")}</p>
            <h2 id={`${group.id}-h`} className="mt-3 text-h2">
              {group.title}
            </h2>
            <p className="mt-4 max-w-measure text-body text-muted">
              {group.description}
            </p>
          </Reveal>

          <ul className="mt-8 border-t border-line">
            {group.items.map((item) => (
              <li
                key={`${group.id}-${item.name}`}
                className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-b border-line py-4 sm:grid-cols-[1fr_8rem_auto]"
              >
                <span className="font-display text-item">{item.name}</span>
                <span className="order-3 col-span-2 text-body-sm text-muted sm:order-2 sm:col-span-1 sm:text-right">
                  {item.unit}
                </span>
                <span className="order-2 font-display text-item tabular-nums text-fg sm:order-3 sm:text-right">
                  {formatUsagePrice(item)}
                </span>
                {item.platform ? (
                  <span className="order-4 col-span-2 label text-muted sm:col-span-3">
                    {item.platform}
                    {item.note ? ` · ${item.note}` : ""}
                  </span>
                ) : item.note ? (
                  <span className="order-4 col-span-2 label text-muted sm:col-span-3">
                    {item.note}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      ))}

      <Section rule="top" rhythm="sm" aria-labelledby="price-sheet-fine-print-h">
        <h2 id="price-sheet-fine-print-h" className="sr-only">
          Fine print
        </h2>
        <div className="max-w-measure space-y-4 text-body-sm text-muted">
          <p>
            Ad spend on Meta, Google LSAs or Google Search is not on this
            sheet. That money is paid directly to the platform from your own
            ad account and never routes through us.
          </p>
          <p>
            Items in the AI section only bill when that specific feature is
            used. A plan that only runs the standard follow-up sequence and
            missed-call text-back does not touch the AI line items; those are
            there for operators who have added AI Lead Nurturing, the AI
            Booking Bot or ChatGPT Business Optimization on top.
          </p>
          <p>
            Questions about a specific line, or a figure you cannot see here:{" "}
            <a
              href={`mailto:${LEGAL.email}`}
              className="underline decoration-ink-muted underline-offset-4 hover:decoration-fg"
            >
              {LEGAL.email}
            </a>
            .
          </p>
        </div>
      </Section>
    </main>
  );
}
