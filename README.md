# azer

A small blog with no backend. Posts, drafts and comments are saved in the
browser with `localStorage`, so nothing is uploaded and no server is needed.

The pages are EJS templates pre-rendered to static HTML, which makes the site
work as plain files on GitHub Pages.

## Pages

- **Index** — latest post and the archive
- **Write** — compose a post, with drafts saved in the browser
- **Post** — read a post and add comments
- **Explore** — live content from public APIs

## APIs used

- **dev.to API** — `https://dev.to/api/articles?per_page=8&top=7`  
  Top posts from the past week, shown on the Explore page.
- **DummyJSON Quotes** — `https://dummyjson.com/quotes/random`  
  Random quote on the Explore page, with a refresh button.

Both are public and need no API key. If either is unreachable, the Explore page
still loads and shows a message instead.

## Run locally

```sh
npm install
npm run preview
```

Open http://localhost:3000.

## Build and deploy

`npm run build` renders the EJS views into `dist/`. The GitHub Actions workflow
does this automatically and publishes `dist/` to GitHub Pages; set
**Settings → Pages → Source** to **GitHub Actions** once.

Posts are per-browser data, not files — writing a post does not change the
repository or appear on another device.
