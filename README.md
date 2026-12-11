# peterwford.com

Pete Ford's portfolio. Plain HTML and CSS, hosted on GitHub Pages at [www.peterwford.com](https://www.peterwford.com). There's no build step: what's in this repo is what gets served.

## Structure

- `index.html` is the homepage.
- `about.html` is the About page: bio, skills, tools and the Experience table.
- `add-to-event-organiser-dashboard.html`, `add-to-event-forms.html`, `asos-printerless-returns.html` and `asos-refer-a-friend.html` are the case studies. GitHub Pages serves them without the `.html`, so the old Webflow URLs keep working.
- `404.html` is the not-found page.
- `styles.css` holds every style. Colours, fonts and spacing are tokens at the top.
- `script.js` handles the phone menu, hiding the header on scroll, the Copy email button, reduced-motion handling for videos and keeping the footer year current.
- `assets/img/<project>/` holds images. Each has a full-size `.webp` (max 2000px wide) and a `-1000.webp` version for smaller screens.
- `assets/video/` holds `.mp4` videos and their `.webp` poster frames.
- `assets/docs/` holds PDFs linked from the case studies.
- `assets/og/` holds the social share images (1200×630).
- `sitemap.xml` lists the pages for search engines. Add a line when you add a page, using the URL from the page's
  canonical tag. `robots.txt` points to the sitemap and keeps PR previews out of search.
- `CNAME` tells GitHub Pages to serve the site at www.peterwford.com. The deploy copies it to `gh-pages` each time,
  so don't delete it: without it, the next deploy would remove the custom domain.
- `.github/pull_request_template.md` is the format for PR descriptions.
- `CLAUDE.md` holds the instructions Claude Code follows in this repo, including using that format.

## Previewing locally

```
node serve.js
```

Then open http://localhost:8000. Pass a port as an argument (`node serve.js 3000`) if 8000 is taken.

`serve.js` is a small dependency-free server that mimics GitHub Pages: it serves the clean URLs
(`/asos-refer-a-friend` finds `asos-refer-a-friend.html`), falls back to `404.html`, and supports range
requests so the case-study videos play. It is a dev tool only — nothing on the site links to it.

Opening the HTML files straight from Finder works too, but the clean URLs between pages will 404,
so use the server when you want to click through the site as it really behaves.

## Editing

Edit the HTML directly. A change pushed to `main` goes live on GitHub Pages within a minute or two.

## Deploys and PR previews

GitHub Pages serves the `gh-pages` branch, not `main`. Two workflows in `.github/workflows/` keep it up to date:

- `deploy.yml` runs on every push to `main` and publishes the site to the root of `gh-pages`.
- `preview.yml` runs on every pull request. It publishes the PR to `gh-pages/pr-preview/pr-<number>/`, pins a
  **Live preview** link at the top of the PR description, and removes the preview when the PR closes.

Both use `.github/scripts/assemble-site.sh`, which copies only the files Pages should serve (no `serve.js`,
README, `CLAUDE.md` or workflow files). Previews live under a subfolder, so keep links between pages relative (`./`, not `/`).

Previews are served at `www.peterwford.com/pr-preview/pr-<number>/`. If the domain changes, update both `CNAME` and
`pages-base-url` in `preview.yml`.
