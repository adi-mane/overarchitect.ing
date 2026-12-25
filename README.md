# overarchitect.ing

True stories of simple things, made unreasonably complicated. Live at [overarchitect.ing](https://overarchitect.ing).

The front page starts as a plain page with five links. Each reasonable request makes it bigger. There are fifteen.
Then you can go back to what worked.

## Run it

Needs Node 22.23.4 or newer.

```sh
npm install
npm run dev
```

## Where things are

- `src/content/articles/`: the stories, one Markdown file each, with their scores and sources.
- `src/pages/`: the pages.
- `public/`: files served as they are.

## Publishing

Merging into `main` publishes the site. Cloudflare runs Wrangler, which builds the pages into `dist/` and uploads them.
