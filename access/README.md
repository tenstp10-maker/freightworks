# Freightworks access: free sample and paid plans

This folder holds the paywall shared by every game and the pricing, checkout and activate pages.

## How it works now (test mode)

- **Free sample:** every game plays to the end of week 8. When week 9 would start, the game stops (the live clock pauses, Next week does nothing) and a "Your free sample is over" panel offers **See plans** or **I have a code**. The company stays saved, so unlocking carries on from the same week.
- **Plans** (`/pricing/`): Free sample $0; Student $39 a year or $6 a month; Classroom $12 a seat a year with a 20-seat minimum; Campus from $2,400 a year by quote. Prices are set in `pricing/index.html` and `checkout/index.html`.
- **Checkout** (`/checkout/?plan=student|classroom|campus`): a mock. It asks for name, email and college, takes no card details and charges nothing, then issues a licence code and unlocks this browser.
- **Codes** (`/activate/`): Classroom and Campus buyers get a code like `FW-CLS-XXXX-XXXX-X` to hand to students. A student enters it on Enter a code and every game unlocks. Codes carry a check character, so a made-up code is refused.
- The licence is stored in the browser under `freightworks-license-v1` and lasts a year (a month for monthly Student).

Each game loads `access/fw-access.js` with a `data-game` name and calls `FWAccess.ok(week)` before it plays into a new week. Everything else in the games is unchanged.

## What this does not do yet

Test mode runs entirely in the browser, so anyone who opens the developer tools can unlock it, seat counts are not enforced, and a code works on any number of browsers. Fine for a demo; not for selling.

## Going live

1. **Payments:** pick a provider with hosted checkout and subscriptions, such as Stripe Checkout, Paddle or Lemon Squeezy (the last two act as merchant of record and handle sales tax). Point the checkout button at the hosted page instead of `FWAccess.purchase`.
2. **Accounts and licences on a server:** a small backend (for example Supabase, Firebase, or a serverless function) that stores users, licences and class codes, receives the provider's payment webhook, counts seats per class code, and answers "is this user licensed?". Replace `read()`/`redeem()` in `fw-access.js` with calls to it, and set `TEST_MODE` to `false`.
3. **Protect the paid content:** while the games are plain files on GitHub Pages, the full game is downloadable by anyone. To make the paywall real, serve the games from a host that checks the licence before sending them, or move the season simulation after week 8 to the server.
4. **For colleges:** invoice and purchase-order billing (supported by Stripe Invoicing), a W-9 and a VPAT accessibility statement, then later SSO (SAML or Google/Microsoft) and LMS integration (LTI 1.3 for Canvas, Blackboard, Moodle).
5. **Legal:** terms of service, privacy policy and a student data agreement (FERPA in the US) before selling to institutions.
