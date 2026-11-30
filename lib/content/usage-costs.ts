/**
 * Pass-through usage costs. Everything a Volt client is billed for on top of
 * the monthly plan, at what it costs us to run the activity for them. Every
 * figure here is the per-unit price with no markup (the terms page section 6
 * commits to this; if anything here ever carries a markup, both this file
 * and the terms section need to change together).
 *
 * Rendered on /price-sheet and linked from every pricing surface that
 * involves SMS, email, phone numbers, AI or any other metered activity via
 * the UsageCostsNote component.
 *
 * Source: the Volt Relay cost report, exported 2026-11-30. Figures are in
 * USD. Revisit quarterly and bump UPDATED.
 */

export interface UsageCostItem {
  /** Human name of the line item as it appears on an invoice. */
  name: string;
  /** Platform or integration this specifically ties to, when relevant. */
  platform?: string;
  /** Per-unit cost in USD. `null` means quoted per engagement on the call. */
  price: number | null;
  /** The unit, e.g. "per SMS", "per month", "per minute". */
  unit: string;
  /** Optional one-liner that explains when this fires. */
  note?: string;
}

export interface UsageCostGroup {
  id: string;
  title: string;
  /** Short gloss that frames what the group covers. */
  description: string;
  items: readonly UsageCostItem[];
}

/** ISO date of the last review of these figures. Shown on the page. */
export const UPDATED = "2026-11-30";

export const USAGE_COST_GROUPS: readonly UsageCostGroup[] = [
  {
    id: "messaging",
    title: "Texting, calling and voice",
    description:
      "The per-message and per-minute carrier fees for conversations your system sends and receives. Fires on every automated text-back, follow-up text or inbound call that routes through your Volt number.",
    items: [
      { name: "SMS message", price: 0.0083, unit: "per SMS" },
      { name: "Picture message (MMS)", price: 0.0384, unit: "per MMS" },
      { name: "Voice call", price: 0.0147, unit: "per minute" },
      { name: "Call transcription", price: 0.1575, unit: "per minute" },
    ],
  },
  {
    id: "email",
    title: "Email",
    description:
      "Email sends through the platform, and the verification lookups that keep your deliverability from collapsing when a bad address sneaks into a list.",
    items: [
      { name: "Email send", price: 0.0006, unit: "per email" },
      { name: "Email verification", price: 0.0022, unit: "per email" },
    ],
  },
  {
    id: "phone-numbers",
    title: "Phone numbers and carrier fees",
    description:
      "The rental and registration costs your Volt phone number carries. The registration and approval fees are one-off; the carrier fee and number rental are recurring.",
    items: [
      { name: "Phone number rental", price: 1.15, unit: "per number per month" },
      { name: "Phone reputation check", price: 0.105, unit: "per lookup" },
      { name: "Phone number check", price: 0.0105, unit: "per lookup" },
      { name: "Text messaging registration", price: 52.8, unit: "one-off per registration" },
      { name: "Text messaging carrier fee", price: 12.0, unit: "per month" },
      { name: "Text messaging approval", price: 18.0, unit: "one-off per approval" },
      { name: "Additional carrier review", price: 48.0, unit: "per review" },
    ],
  },
  {
    id: "whatsapp",
    title: "WhatsApp",
    description:
      "For the operators who run a WhatsApp channel alongside SMS. Priced per call and per rented WhatsApp Business number.",
    items: [
      { name: "WhatsApp call", price: 0.0158, unit: "per call" },
      { name: "WhatsApp number", price: 3.15, unit: "per number per month" },
    ],
  },
  {
    id: "ai",
    title: "AI replies and generation",
    description:
      "Everywhere the system uses an AI model to answer, write, translate or qualify. Includes the AI Lead Nurturing conversations, the AI Booking Bot replies, Copilot suggestions in the inbox, and workflow actions that call a model.",
    items: [
      { name: "AI conversation message", price: 0.0021, unit: "per conversation" },
      { name: "Copilot reply suggestion", price: 0.0011, unit: "per suggestion" },
      { name: "AI assistant answer", price: 0.0053, unit: "per answer" },
      { name: "AI assistant voice", price: 0.0053, unit: "per answer" },
      { name: "AI phone call", price: 0.0053, unit: "per call" },
      { name: "AI email writing", price: 0.0053, unit: "per email" },
      { name: "AI email personalisation", price: 0.0053, unit: "per email" },
      { name: "AI text personalisation", price: 0.0053, unit: "per text" },
      { name: "AI message in a workflow", price: 0.0053, unit: "per message" },
      { name: "AI template writer", price: 0.0053, unit: "per template" },
      { name: "AI review reply", price: 0.0053, unit: "per reply" },
      { name: "AI comment reply", price: 0.0053, unit: "per reply" },
      { name: "AI voice note", price: 0.0053, unit: "per note" },
      { name: "AI background sound", price: 0.0053, unit: "per sound" },
      { name: "Website chat AI reply", price: 0.0053, unit: "per reply" },
      { name: "AI analytics answer", price: 0.0053, unit: "per question" },
      { name: "AI analytics fix", price: 0.0053, unit: "per fix" },
      { name: "Workflow analytics question", price: 0.0053, unit: "per question" },
      { name: "Build a workflow with AI", price: 0.0053, unit: "per build" },
      { name: "AI-written workflow code", price: 0.0053, unit: "per request" },
      { name: "Message translation", price: 0.0053, unit: "per message" },
      { name: "Lead filter", price: 0.0021, unit: "per check" },
      { name: "Facebook ads AI", platform: "Facebook", price: 0.0347, unit: "per request" },
    ],
  },
  {
    id: "content",
    title: "Content, video and websites",
    description:
      "AI-generated images, voiceovers and short-form video, plus the rendering costs when the system compiles a finished clip. Only billed if the feature is actually used; none of this fires on the default plan.",
    items: [
      { name: "AI image", price: 0.1313, unit: "per image" },
      { name: "AI video", price: 0.7875, unit: "per video" },
      { name: "AI video voiceover", price: 0.0053, unit: "per video" },
      { name: "Video render (reel)", price: 0.2625, unit: "per reel" },
      { name: "Video variant", price: 0.084, unit: "per video" },
      { name: "Video processing", price: 0.0788, unit: "per video" },
      { name: "Website AI build", price: 1.21, unit: "per site" },
      { name: "Website AI edit", price: 5.29, unit: "per edit" },
      { name: "Website rank submission", price: 13.13, unit: "per submission" },
    ],
  },
  {
    id: "social",
    title: "Social publishing and analytics",
    description:
      "Only billed for operators who use the system to publish to TikTok, X or LinkedIn, or pull analytics from those platforms. Nothing here fires on an SMS-only setup.",
    items: [
      { name: "Post tweet", platform: "X", price: 0.0158, unit: "per tweet" },
      { name: "Post tweet with URL", platform: "X", price: 0.21, unit: "per tweet" },
      { name: "Send X DM", platform: "X", price: 0.0158, unit: "per message" },
      { name: "Refresh X analytics", platform: "X", price: 0.0105, unit: "per tweet" },
      { name: "X user lookup", platform: "X", price: 0.0105, unit: "per lookup" },
      { name: "TikTok video publish", platform: "TikTok", price: 0.042, unit: "per video" },
      { name: "TikTok video publish (URL)", platform: "TikTok", price: 0.0263, unit: "per video" },
      { name: "TikTok campaign create", platform: "TikTok", price: 0.0525, unit: "per campaign" },
      { name: "TikTok ads report", platform: "TikTok", price: 0.0263, unit: "per query" },
      { name: "TikTok comment fetch", platform: "TikTok", price: 0.0053, unit: "per fetch" },
      { name: "TikTok creator info", platform: "TikTok", price: 0.0053, unit: "per fetch" },
      { name: "Refresh TikTok analytics", platform: "TikTok", price: 0.0158, unit: "per video" },
      { name: "Refresh LinkedIn analytics", platform: "LinkedIn", price: 0.0158, unit: "per post" },
    ],
  },
  {
    id: "listings",
    title: "Listings and local",
    description:
      "Only billed for operators on an add-on that uses the listings or local-SEO engine. Standard Google Business Profile Optimization in a plan does not touch these fees.",
    items: [
      { name: "Listings audit", price: 0.021, unit: "per audit" },
      { name: "Managed listing submission", price: 5.25, unit: "per submission" },
      { name: "Local prospect search", platform: "Google Business", price: 0.042, unit: "per search" },
      { name: "Local rank scan", platform: "Google Business", price: 0.084, unit: "per scan" },
      { name: "Local search ads check", platform: "Google Business", price: 0.0147, unit: "per check" },
      { name: "Sponsorship finder", platform: "Google Business", price: 0.0683, unit: "per search" },
    ],
  },
  {
    id: "research",
    title: "Research and competitor tracking",
    description:
      "Only billed if you add competitor tracking or market research to your plan. A tracker is one competitor on one platform, charged per day. Add or remove them in the dashboard.",
    items: [
      { name: "Ad library search", price: 0.0704, unit: "per search" },
      { name: "Competitor tracker (other)", price: 0.0315, unit: "per tracker per day" },
      { name: "Competitor tracker — Facebook", platform: "Facebook", price: 0.0315, unit: "per tracker per day" },
      { name: "Competitor tracker — Instagram", platform: "Instagram", price: 0.0315, unit: "per tracker per day" },
      { name: "Competitor tracker — LinkedIn", platform: "LinkedIn", price: 0.0315, unit: "per tracker per day" },
      { name: "Competitor tracker — Reddit", platform: "Reddit", price: 0.0315, unit: "per tracker per day" },
      { name: "Competitor tracker — TikTok", platform: "TikTok", price: 0.0315, unit: "per tracker per day" },
      { name: "Competitor tracker — X", platform: "X", price: 0.0315, unit: "per tracker per day" },
      { name: "Competitor tracker — YouTube", platform: "YouTube", price: 0.0315, unit: "per tracker per day" },
      { name: "Competitor post analysis", price: 0.105, unit: "per post" },
      { name: "Competitor comment reading", price: 0.105, unit: "per post" },
      { name: "Social listening brief", price: 0.021, unit: "per brief" },
      { name: "Audience persona profile", price: 0.0053, unit: "per profile" },
      { name: "Market concept ideas", price: 0.0053, unit: "per expansion" },
      { name: "Partnership proposal", price: 0.0053, unit: "per proposal" },
    ],
  },
  {
    id: "off-site-seo",
    title: "Off-site SEO plans and link placements",
    description:
      "Quoted per engagement on the sales call rather than per unit. The three link-placement tiers are rated by the domain authority of the publishing site; the three monthly plans are priced to the market and the backlink velocity we commit to.",
    items: [
      { name: "Off-site SEO Starter", price: null, unit: "per month", note: "Quoted on the sales call" },
      { name: "Off-site SEO Growth", price: null, unit: "per month", note: "Quoted on the sales call" },
      { name: "Off-site SEO Authority", price: null, unit: "per month", note: "Quoted on the sales call" },
      { name: "Off-site SEO competitor tracking", price: 49.0, unit: "per month" },
      { name: "Extra placement, DR 30+", price: null, unit: "per link", note: "Quoted on the sales call" },
      { name: "Extra placement, DR 50+", price: null, unit: "per link", note: "Quoted on the sales call" },
      { name: "Extra placement, DR 70+", price: null, unit: "per link", note: "Quoted on the sales call" },
    ],
  },
];

/** Formats a per-unit price for display. */
export function formatUsagePrice(item: UsageCostItem): string {
  if (item.price === null) return "Quoted on call";
  // Three sig figs for anything over $1, four decimals under so the sub-cent
  // figures stay legible. $0.0053 is a genuine and important number here.
  return item.price >= 1
    ? `$${item.price.toFixed(2)}`
    : `$${item.price.toFixed(4).replace(/0+$/, "").replace(/\.$/, ".0")}`;
}
