# Travoperk (`travoperk.com`)

Static, SEO-friendly holiday package browsing and enquiry website built with plain HTML, CSS, and JavaScript—ready for free **GitHub Pages** hosting with zero database or build step.

## Project Structure

- `index.html` — Landing page with hero search, theme cards, and featured packages
- `packages.html` — Filterable & sortable package listing (`?ThemeName=Hill-Station-Holiday`, budget, duration, destination)
- `package.html` — Package detail view with day-by-day itinerary, inclusions/exclusions, and `TouristTrip` JSON-LD
- `data/packages.js` — Package catalog data (easy to edit directly)
- `assets/css/styles.css` — Responsive styles
- `assets/js/app.js` — Filtering, URL query sync, detail rendering, and enquiry modal logic
- `sitemap.xml`, `robots.txt`, `404.html`, `.nojekyll` — SEO and GitHub Pages support

## Connect Real Enquiry Emails (Free, No Backend)

1. Create a free form at [Formspree](https://formspree.io/) (or [Web3Forms](https://web3forms.com/)).
2. Open `assets/js/app.js` and set:
   - `FORMSPREE_ENDPOINT = "https://formspree.io/f/yourFormId"`
   - `WHATSAPP_NUMBER = "91XXXXXXXXXX"`

## Deploy on GitHub Pages + Protect `main`

1. Push this folder to a **public** GitHub repository.
2. Go to **Settings → Pages → Build and deployment**:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` / `/ (root)`
3. Add **Branch Protection** on `main` (**Settings → Rules → Rulesets** or **Branches → Add rule**):
   - Require a pull request before merging
   - Restrict who can push / force-push to `main`
   - Every PR merged into `main` automatically updates the live GitHub Pages site!
4. (Optional) Add your custom domain `travoperk.com` in **Settings → Pages → Custom domain** (creates a `CNAME` file) and point your DNS `A` / `CNAME` records to GitHub Pages.
