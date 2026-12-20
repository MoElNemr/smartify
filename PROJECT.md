# Smartify — Project Reference

Static HTML/CSS/JS site for Smartify ("Smart Living, Simplified." / Intelligent Solutions Integrator).
- Repo: `https://github.com/MoElNemr/smartify.git` (branch: `main`)
- Live: `https://smartify-alpha.vercel.app/` (auto-deploys on push to `main`; `vercel.json` sets `cleanUrls: true`, `trailingSlash: false`, `max-age=0, must-revalidate`)
- No build step. Contact/WhatsApp number: `201275795478` (`SMARTIFY_CONFIG` in `js/main.js`).

## File Map
- `css/style.css` — Single stylesheet with Brand System V1.1 tokens, typography, layout, configurator, modal, responsive rules.
- `js/i18n.js` — `I18nEngine` (`localStorage.smartify_lang`, default **`'en'`** / `ltr`, toggle `'ar'` / `rtl`). Translates `[data-i18n]` and `[data-i18n-placeholder]`; emits `languageChanged`.
- `js/translations.json` — Full EN/AR copy dictionary (flat nested keys: `nav`, `cta`, `hero`, `services`, `packages`, `quote`, `why_us`, `process`, `pillars`, `about`, `faq`, `blog`, `portfolio`, `partners`, `footer`, `contact`, `qr`).
- `js/main.js` — `SMARTIFY_CONFIG`, `validateSmartifyName()`, `validateSmartifyPhone()`, header scroll, mobile menu, FAQ accordion (`aria-expanded`), filter tabs, contact form handler, back-to-top, minimal SPA router (`loadPage()` swaps `#app-content` and re-inits i18n, FAQ, tabs, contact form, `initQuoteLanding()`).
- `js/quote.js` — `initQuoteLanding()` for `quote.html`: binds native radio/checkbox inputs, syncs `.selected` label classes, updates 5-step progress indicator & live summary panel (`#summary-systems-tags`), validates inputs inline, generates `request_id` (`SMF-YYYYMMDD-XXXX`), opens WhatsApp with Template 1 (Internal Lead), shows `#confirmation-modal` with Template 2 (Customer Confirmation).
- `images/` — Brand SVGs: `logo-s-black.svg`, `logo-s-white.svg`, `logo-lockup-black.svg`, `logo-lockup-white.svg`, `favicon.svg`. QR assets: `smartify-qr-{clean,transparent,poster}.png`, `smartify-qr.svg`.
- HTML pages (all default `<html lang="en" dir="ltr">`, load `i18n.js`, `quote.js`, `main.js`):
  - Primary nav: `index.html`, `services.html`, `portfolio.html`, `about.html`, `contact.html`, `quote.html`
  - Standalone/legacy: `packages.html`, `partners.html`, `faq.html`, `blog.html`, `qr.html`

## Brand System V1.1 (DEC 2026) — Non-Negotiable Rules
- Palette: Ink `#050505`, Paper `#F5F4F2`, White `#FFFFFF`. Signature Gradient (surfaces/atmosphere only, never inside logo): Deep Blue `#243751` -> Slate `#4E535D` -> Smoke `#6D6368` -> Warm Taupe `#997E73` -> Muted Blush `#D8B3A8`.
- **No old green theme** (`#0B5C4D`, `#08483B`, `#063B32`, `#EAF4F1`, `#D1E7DF`, `#4ade80`).
- Logo: Black lockup on light (`header`), white lockup on dark (`footer`). Preserve proportions & clear space; no shadows/glows/recoloring. Digital full lockup min width 160px.
- Fonts: `InterDisplay` (EN headlines), `Inter` (EN body/UI), `Noto Sans Arabic` (AR).
- Copy governance ("No claim without proof"): Never re-add unverified stats (`4.9/5`, `+500`, `+200`, `35%`, `30%`), fabricated testimonials, or unconditional 5-year/48-hour promises. Keep warranty/timeline/energy statements conditional and tied to written proposals.
- Accessibility: All configurator cards in `quote.html` must remain `<label>` wrapping native `<input type="radio|checkbox">` inside `<fieldset>`. FAQ triggers must remain `<button type="button">` with `aria-expanded`.

## Key Integrations & Validation
- Phone validation (`validateSmartifyPhone`): converts Arabic-Indic digits, strips separators, rejects repeated/sequential dummy numbers, accepts Egyptian mobile (`01[0125]xxxxxxxx` / `+201[0125]xxxxxxxx`) or valid international E.164 (`+<cc>...`).
- QR source tracking: `quote.html?source=booth-a` populates `SOURCE:` in Template 1 (defaults to `Smartify QR Experience`).
- WhatsApp Templates live in `js/quote.js`: Template 1 (`internalLeadMessage`, sent to WhatsApp) and Template 2 (`customerConfirmationMessage`, displayed/copyable in `#confirmation-modal`).
