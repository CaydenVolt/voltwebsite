import Link from "next/link";

/**
 * One-line pass-through-costs disclosure, linked to /price-sheet.
 *
 * Goes on every surface where the service it is next to sends an SMS, an
 * email, places a call, holds a phone number or hits an AI model. Those
 * activities are billed on top of the plan at what the carrier or the model
 * provider charges us (no markup, committed in section 6 of the terms), and
 * a visitor is entitled to see the number before signing.
 *
 * Tone is deliberately quiet, not alarming — the surface is a reassurance,
 * not a warning. The underlined "price sheet" phrase is the call to action.
 *
 * `tone` adapts the colour palette to the surface the note sits on so it
 * reads correctly on both bone and ink backgrounds. Default is bone.
 */
export function UsageCostsNote({
  prefix,
  tone = "bone",
  className = "",
}: {
  /**
   * Short lead-in sentence tailored to where the note sits. For example on a
   * missed-call-text-back product page: "Each text and call runs through
   * your Volt number." On a plan card: "Phone, SMS, email and AI usage run
   * on top of the plan at cost."
   */
  prefix: string;
  tone?: "bone" | "ink";
  className?: string;
}) {
  const textClass = tone === "ink" ? "text-bone-muted" : "text-muted";
  const linkClass =
    tone === "ink"
      ? "text-bone underline decoration-bone-muted underline-offset-4 hover:decoration-bone"
      : "text-fg underline decoration-ink-muted underline-offset-4 hover:decoration-fg";
  return (
    <p className={`text-body-sm ${textClass} ${className}`}>
      {prefix}{" "}
      <Link
        href="/price-sheet"
        target="_blank"
        rel="noopener"
        className={linkClass}
      >
        See the price sheet
      </Link>
      .
    </p>
  );
}
