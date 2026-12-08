# CS 493 — Django Web Engineering

A complete, university-style course website that teaches Django from the HTTP socket up. It is a
**static site**: the course itself runs on GitHub Pages, while the Django code you learn runs in a
terminal on your own machine.

- 18 chapters, a single evolving project (**CampusHub**, v0.1 → v1.8), 3 capstones
- Learning objectives, lecture material, diagrams, code-alongs, checkpoints with solutions
- Graded quizzes with explanations, three-tier exercises, build-along sections, further reading
- Progress tracking and quiz answers stored locally in your browser
- Full-text search over every heading and paragraph (`Ctrl`/`Cmd` + `K`)
- No build step, no framework, no runtime dependencies. Syntax highlighting is vendored locally.

| | |
|---|---|
| Framework taught | Django 5.2 LTS (supported to April 2028) |
| Python | 3.12 or newer |
| Site stack | HTML, CSS, ES modules, one vendored copy of Prism |
| Content size | ~113,000 words across 18 chapters and 9 pages |

## Run it locally

The site fetches its chapters at runtime, so `file://` will not work. Serve the folder:

```bash
# Python (already installed for this course)
python -m http.server 8811 --bind 127.0.0.1

# or with Node
npx serve .
```

Open <http://127.0.0.1:8811/>.

## Deploy to GitHub Pages

**Option A — GitHub Actions (recommended).** The workflow in `.github/workflows/pages.yml`
validates content and publishes the site on every push to `main`.

```bash
git init
git add -A
git commit -m "feat: CS 493 Django course site"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

Then in the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
The workflow runs and prints the published URL. Every later push to `main` redeploys.

**Option B — deploy from a branch.** Settings → Pages → Source: *Deploy from a branch* →
`main` / `/ (root)`. The `.nojekyll` file is already present, so no Jekyll processing occurs.

The site uses hash routing (`#/c/05-querysets-in-depth`), so it works from a project subpath
such as `https://<you>.github.io/<repo>/` without any base-path configuration.

## Repository layout

```
index.html                  app shell: top bar, sidebar, search palette
404.html                    redirects unknown paths back to the course
assets/
  css/style.css             the whole design system, light and dark themes
  js/app.js                 router, progress, quizzes, TOC, search palette
  vendor/prism/             vendored syntax highlighter (no CDN at runtime)
content/
  course.js                 curriculum data: modules, chapters, pages (single source of truth)
  chapters/NN-*.html        chapter fragments, injected into <article class="lesson">
  pages/*.html              syllabus, setup, capstones, cheat sheet, glossary, resources
  search.json               generated search index
scripts/
  build_content_index.py    rebuilds content/search.json
  check_content.py          validates structure, quizzes, links, word counts, escaping
docs/CONTENT_SPEC.md        authoring contract and the CampusHub schema
```

## Editing content

Every chapter is a plain HTML fragment with no wrapper — the app supplies
`<article class="lesson">`, the table of contents, copy buttons and navigation. Read
[`docs/CONTENT_SPEC.md`](docs/CONTENT_SPEC.md) before writing one; it defines the required
sections, the component classes, the quiz markup and the spine project's schema.

After adding or editing a chapter:

```bash
python scripts/build_content_index.py   # refresh the search index
python scripts/check_content.py         # validate everything
```

Add the chapter to `content/course.js` first, otherwise it will not appear in the sidebar and
the checker will report it as an orphan.

## Notes

- Progress lives in `localStorage` under `cs493.progress.v1`. It is per browser, never uploaded.
  Clearing site data resets it.
- The quizzes grade in the browser and persist the chosen option, so a reload restores your answers.
- Printing a chapter (Ctrl/Cmd + P) produces a clean handout without navigation.
- The site deliberately has no analytics, cookies or third-party requests.
