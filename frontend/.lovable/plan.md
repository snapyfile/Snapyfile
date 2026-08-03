## Plan

The current project is the blank template; the real SnapyFile site is in the uploaded zip. I'll extract it into the project (excluding `.git`), then apply your five updates.

### 1. Import the site source
- Extract `snapyfile-polish-main.zip` and sync files into the project root (`rsync -a --exclude='.git' ...`), overwriting the blank starter. Run `bun install` if new deps are introduced.

### 2. Navbar background → Vibrant Coral Red (#FA4747)
- `src/components/SiteHeader.tsx`: change header wrapper from `bg-navy` to `bg-coral` (existing token already `#FA4747`).
- Update link colors for contrast on coral:
  - Idle link: `text-white/90`
  - Hover: `text-white` + underline via `border-white`
  - Active: `text-white font-bold border-white` (replacing the current `text-coral` active state that would disappear on a coral bg)
- "Get Started" CTA: switch from coral-on-navy to white pill with coral text (`bg-white text-coral hover:bg-white/90`) so it stays visible.
- Mobile hamburger button: keep white icon, hover `bg-white/15`; mobile panel background also `bg-coral` with `border-white/20` divider; active mobile link `bg-white/15 text-white`.

### 3. Logo image in navbar
- Upload the attached PNG via `lovable-assets` to `src/assets/snapyfile-logo-wordmark.png.asset.json`.
- Since the new logo is dark navy + coral on white, wrap it in a small white rounded chip so it reads on the coral navbar: `<span class="bg-white rounded-md px-2 py-1"><img class="h-8 md:h-9 w-auto" /></span>`. Left padding of the nav (`px-margin-mobile md:px-margin-desktop`) already matches other content.
- Footer keeps the existing light logo (footer stays navy).

### 4. Navbar shows all pages
- Desktop nav: Home, Tools, About, Contact, plus a "Legal" dropdown containing Privacy Policy and Terms & Conditions. Use existing shadcn `dropdown-menu` (already in the project) styled to match coral bg (white text trigger, white popover with navy items).
- Mobile hamburger panel: flat list of every page — Home, Tools, About, Contact, Privacy Policy, Terms & Conditions — plus the Get Started CTA. Update `NAV_LINKS` array to include Home and reorder.

### 5. Replace email site-wide
- Replace `raptorsystems.in@gmail.com` → `snapyfile@gmail.com` in:
  - `src/routes/_site.contact.tsx` (mailto + visible link)
  - `src/routes/_site.about.tsx`
  - `src/routes/_site.privacy-policy.tsx`
  - `src/routes/_site.terms-and-conditions.tsx`
  - `src/components/LegalPage.tsx`
  - Footer (`SiteFooter.tsx`) — no email currently, but I'll grep once more to catch any straggler.
- Done via a single `rg -l` + `sed -i` sweep, then re-grep to confirm zero remaining hits.

### 6. Contact form layout fix
In `src/routes/_site.contact.tsx`:
- Widen container: `max-w-xl` → `max-w-2xl`; remove the extra `px-2` squeeze wrapper.
- Increase card padding: `p-5 sm:p-8` → `p-8 sm:p-10 md:p-12`.
- Increase field spacing: form `gap-5` → `gap-7`; label bottom margin `mb-2` → `mb-3`; input height `h-12` → `h-14`, padding `px-4` → `px-5`; textarea `p-4` → `p-5` and `rows={5}` → `rows={6}`.
- Center vertically better: add `py-2xl` to the section on desktop and confirm the outer flex already centers horizontally.
- Divider block ("Or email us directly"): bump `mt-6 pt-5` → `mt-8 pt-6`.

### Verification
- After edits: `rg raptorsystems src` returns nothing; visit `/`, `/contact`, `/about`, `/privacy-policy`, `/terms-and-conditions` in the preview via Playwright, screenshot navbar (desktop + mobile 390px) and the contact form, and confirm coral bg, white links, dropdown, logo chip, and roomy form.

### Files touched
- `src/components/SiteHeader.tsx` (rewrite for coral bg + all links + dropdown + new logo)
- `src/components/SiteFooter.tsx` (email sweep only if match)
- `src/routes/_site.contact.tsx` (email + layout)
- `src/routes/_site.about.tsx`, `_site.privacy-policy.tsx`, `_site.terms-and-conditions.tsx`, `src/components/LegalPage.tsx` (email)
- `src/assets/snapyfile-logo-wordmark.png.asset.json` (new)

No design tokens, routes, or business logic change beyond what's listed.
