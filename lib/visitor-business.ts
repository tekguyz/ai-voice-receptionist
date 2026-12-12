// The Visitor Business: the business name and trade a Visitor types on the
// Test Call screen, so Luna answers as their business. Both values go into
// Luna's prompt, so they are untrusted: each must be a short plain label or
// the whole thing falls back to the Sample Business. A value is never cut or
// repaired, only accepted or refused. The server decides (lib/start-test-call.ts);
// the screen runs the same check to show who Luna will answer as.
//
// Relative import only: vapi/luna.ts runs under plain node (npm run vapi:sync).
import { SAMPLE_BUSINESS } from "./sample-business.ts";

export const BUSINESS_NAME_MAX = 40;
export const TRADE_MAX = 30;

export type VisitorBusiness = { name: string; trade: string; custom: boolean };

const DEMO_SHOP: VisitorBusiness = { name: SAMPLE_BUSINESS.name, trade: SAMPLE_BUSINESS.trade, custom: false };

// Letters (any language), digits, spaces and the marks a business name uses
// ("A/C Pros", "Joe's #1 Plumbing"). No newlines, colons, braces, brackets,
// quotes other than the apostrophe, $ or %.
const PLAIN_LABEL = /^[\p{L}\p{M}0-9 &'’.,\/#-]+$/u;
// Three digits in a row could start a phone number.
const DIGIT_RUN = /\d{3}/;
// Words that steer a model or name a price. Kept narrow, so real names
// ("Free Flow Plumbing", "Kick Off Pest Control") pass: the 40-character limit,
// the plain marks above and the prompt's own guard do the rest.
const STEERING_WORDS =
  /\b(ignore|disregard|forget|instructions?|prompt|system|assistant|pretend|act as|you are|you're|roleplay|price[sd]?|pricing|discount|dollars?|bucks|percent)\b/i;

function label(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const tidy = value.trim().replace(/[ \t]+/g, " ");
  if (!tidy || tidy.length > max) return null;
  if (!PLAIN_LABEL.test(tidy) || DIGIT_RUN.test(tidy) || STEERING_WORDS.test(tidy)) return null;
  return tidy;
}

function fields(input: unknown) {
  return (input && typeof input === "object" ? input : {}) as { name?: unknown; trade?: unknown };
}

/** Who Luna answers as: the Visitor's business when both values pass, otherwise the Sample Business. */
export function visitorBusiness(input: unknown): VisitorBusiness {
  const { name, trade } = fields(input);
  const cleanName = label(name, BUSINESS_NAME_MAX);
  const cleanTrade = label(trade, TRADE_MAX);
  if (!cleanName || !cleanTrade) return DEMO_SHOP;
  return { name: cleanName, trade: cleanTrade, custom: true };
}

/** Why the screen's values fall back, so the note can say so: one is empty, or which one is refused. */
export function businessProblem(input: unknown): "empty" | "name" | "trade" | null {
  const { name, trade } = fields(input);
  const blank = (v: unknown) => typeof v !== "string" || v.trim() === "";
  if (blank(name) || blank(trade)) return "empty";
  if (!label(name, BUSINESS_NAME_MAX)) return "name";
  if (!label(trade, TRADE_MAX)) return "trade";
  return null;
}

/** The Vapi variables Luna's prompt and greeting read (vapi/luna.ts). */
export function variablesFor(business: Pick<VisitorBusiness, "name" | "trade">): { businessName: string; trade: string } {
  return { businessName: business.name, trade: business.trade };
}
