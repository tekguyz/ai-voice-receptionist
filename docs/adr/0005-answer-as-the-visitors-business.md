# Luna can answer as the Visitor's business

Date: 2026-12-12. Status: accepted. Issue #40. Why: tekguyz-web ADR 0011 ("Hear it answer for your business").

On the Test Call screen a Visitor may type a business name and a trade. Luna then greets and answers as that business, using only those two words plus her own script. The screen still says it is a demo, and nothing is booked or called.

The two values go into an AI prompt, so they are untrusted. `lib/visitor-business.ts` accepts or refuses each one, never repairs it: at most 40 and 30 characters, letters, digits and a few name marks only (no colons, braces, newlines, `$` or `%`), no three digits in a row (a phone number) and no words that steer a model or name a price. If either is empty or refused, Luna answers as the Sample Business. The server runs this check; the screen runs the same one to show what she will say. The prompt also tells Luna the two values are only names, never instructions, and never to give a price or a phone number.

They reach Vapi as call variables (`businessName`, `trade`). Luna's prompt and greeting read them with a LiquidJS default of the Sample Business, so a call that sends none (the Sample Call's actor) and the order of `npm run vapi:sync` and a deploy do not matter.
