# ChainScope — Digital Asset Intelligence

Premium, responsive static website starter for a research-first crypto intelligence brand.

## Included
- Responsive company and product website
- Market snapshot and terminal powered by CoinGecko public API
- Research methodology page describing AI-assisted crypto market analysis (no chatbot)
- Planned five-level subscription structure: Free, $200, $500, $800 and $1,500 per month
- Research, pricing, company, contact and legal pages
- SEO metadata, canonical placeholders, Open Graph, JSON-LD, sitemap, robots, favicon and web manifest

## Quick publish: GitHub Pages
1. Create a repository and upload the contents of this folder to its root.
2. Open **Settings → Pages**.
3. Choose **Deploy from a branch**, select `main` and `/(root)`.
4. Replace `YOUR-DOMAIN.example` in canonical URLs, sitemap, robots, JSON-LD and social metadata.
5. Update the contact address in `pages/contact.html`.

## Market data
The browser calls CoinGecko's public API. Rate limits and API availability are outside this project's control. The UI shows an unavailable state rather than inventing market data. Check the provider's current terms, commercial rights and attribution requirements before commercial use. For production, a licensed data plan, server-side caching and monitoring may be required.

## AI research positioning
The AI page describes the intended analytical methodology: historical-cycle research, current market structure, on-chain and derivatives metrics, macro context, sentiment and behavioral signals. This website does not contain an AI chat interface or claim that a proprietary model is already trained and deployed. Before making that claim publicly, implement and validate the model pipeline, document data sources and evaluation methods, and accurately describe which functions are live.

## Pricing status
The site states that access is currently free and paid tiers are planned after New Year 2027. The $200, $500, $800 and $1,500 monthly tiers are proposed packaging, not active purchasable subscriptions. Build and verify the corresponding data licensing, processing, API quotas, team access, integrations and support capacity before accepting payment.

## Commercial readiness
- Publish only features that exist and can be supported.
- Confirm commercial data-provider rights, rate limits, attribution and SLAs.
- Build authentication, billing, entitlements and support workflows before selling subscriptions.
- Review privacy, terms, cookie/consent and financial-promotion language for target jurisdictions.
- Add monitoring, backups, incident response, vulnerability management and accessibility testing.

## Folder structure
- `index.html` — homepage
- `pages/` — platform, AI methodology, research, pricing, company, contact and legal pages
- `assets/css/site.css` — design system
- `assets/js/` — market data and terminal scripts

## License
No license is included. Choose an appropriate license before distributing or accepting contributions.


## Pricing disclosures and email enquiries

Prepaid prices are hidden in overlay disclosures on the pricing page; opening them does not move surrounding cards. The centered contact form lets customers choose a plan and billing period and calculates the applicable discount and total. For automatic email delivery to both the business inbox and customer, deploy the optional Node API in `server/` and configure its Resend environment variables. Without that API, the form uses a prefilled email-app fallback.


## Contact enquiries and prepaid discount update

The 9-month prepaid discount is 18%. Contact links use the relative `pages/contact.html` route (or `contact.html` from within `/pages/`), rather than a hard-coded localhost URL. The contact form supports enquiries about plans/pricing, team access, enterprise access, API/integrations, market data, research/AI, support, partnerships and other questions. Relevant fields appear based on the selected topic, and the topic plus answers are included in the email.


## Updated prepaid discounts and team sizing

Prepaid discounts: 3 months = 3%, 6 months = 5%, 9 months = 12%, and 12 months = 16%.

For team and enterprise enquiries, the contact form supports 1 seat, preset ranges (2–5, 6–10, 11–25, 26–50) and a custom quantity from 1 to 500. Preset ranges are estimated using the upper bound of the selected range. Custom quantities use the exact entered count. The displayed estimate is the selected plan's per-seat price multiplied by seats and billing months, after the prepaid discount; no additional unlisted volume discount is assumed. The email includes seat count and per-seat/team totals.
