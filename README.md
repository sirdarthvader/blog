# Ashish Nandan Singh

[![Netlify Status](https://api.netlify.com/api/v1/badges/daed933a-3ea2-43a3-8a61-147b544b26fc/deploy-status)](https://app.netlify.com/projects/ashishsingh-blog/deploys)

Source for [promax.dev](https://promax.dev), my personal site and writing home.

The site is intentionally plain: fast pages, quiet typography, MDX writing, and a
small Mithila-inspired visual identity. I use it for essays, notes, project
writeups, and older writing I am slowly bringing back from Medium.

## What Is Here

- **Blogs**: polished essays about software internals, systems, physics, and the
  parts of programming that become clearer once you build them yourself. A post
  with `partOf: some-post` is listed inside that post, and `src/lib/links.ts`
  finds the links between pages.
- **Notes**: evolving idea maps for topics I expect to revisit.
- **Projects**: small writeups for things I am building or studying.
- **Chess**: a page that goes over your games with you, and twenty openings to
  learn. Everything runs in the visitor's browser: Stockfish checks the moves, and
  games come straight from Chess.com or Lichess.
- **Medium archive**: older articles that still deserve a home here while I
  decide which ones should become full local posts.

## Stack

- [Next.js](https://nextjs.org/) (App Router), exported as static HTML
- [MDX](https://mdxjs.com/) for long-form content
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [Giscus](https://giscus.app/) for GitHub Discussions-powered comments
- Google Analytics for lightweight traffic/event tracking
- Netlify for hosting

## Commands

```sh
pnpm install
pnpm dev          # the site as the public sees it
pnpm dev:drafts   # the same, plus draft posts
pnpm build   # writes the static site to out/
pnpm start   # serves out/ at localhost:3001
```

## Content

Content lives under `src/content`:

```text
src/content/
├── blog/
├── notes/
└── projects/
```

Entries with `draft: true` are hidden everywhere by default, so `pnpm dev` shows
exactly what the live site shows. Run `pnpm dev:drafts` to see drafts while
writing (or `SHOW_DRAFTS=true pnpm build` for a build that includes them). Frontmatter is checked against the schemas in `src/lib/content.ts`.

Where things live:

```text
src/app/          one folder per URL, with the components only that page uses
src/components/   the pieces more than one page uses: page frame, back links, tag pills
src/content/      posts, notes and projects, with a post's demos in a folder beside it
src/lib/          content loading, page metadata and Spotify data
netlify/          the Spotify functions, the only code that runs on a server
design/           Madhubani art kept for later
public/chess/     Stockfish 19 (GPL v3) and the piece drawings (CC BY-SA 3.0)
```

Notes are sorted by their `order` frontmatter value first, then by title. This
keeps the homepage and `/notes` page stable without hard-coding every note into
the route.

## Styling

Use Tailwind classes. The site's colors, fonts and text sizes are set once, in the
`@theme` block of `src/styles/global.css` (`text-muted`, `border-line`, `text-sm`).

Write a CSS file only when the styling is too complex for classes: the Madhubani
art, the logo, the library map, a post's demos, and the `.prose` rules for text
inside posts.

## Analytics

The Google Analytics code is in `src/components/Analytics.tsx`. It only loads in
production builds, and only when `PUBLIC_GA_MEASUREMENT_ID` is set.

```sh
PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

The site also sends a small `outbound_link_click` event for external
links, plus explicit homepage note/blog click events. Any link with a
`data-track="event_name"` attribute (and optional `data-track-params` JSON)
sends that event.

Every page also sends a GA4 `content_group` (`home`, `blog`, `notes`, `about`,
…, or `not_found` for the 404 page), so bot hits on made-up URLs can be
filtered out with the "Content group" dimension.

To keep your own visits out of the reports, open the live site once with
`?internal=on` (for example `https://<your-domain>/?internal=on`) in each
browser you use. That browser then sends `traffic_type=internal`, which the GA
property's active "Internal Traffic" data filter drops. `?internal=off` undoes it.

For local verification without committing secrets:

```sh
cp .env.example .env
```

Then replace `G-XXXXXXXXXX` with the GA4 measurement ID from the web data stream.
For production, set the same `PUBLIC_GA_MEASUREMENT_ID` value in the hosting
provider's environment variables.

### Disable Analytics

```sh
PUBLIC_ANALYTICS_DISABLED=true
```

## Music

The homepage line and `/music/` show what I'm listening to on Spotify. In the song pond,
visitors leave me songs and each one becomes a fish. Songs go into a public Spotify playlist,
so there's no database. To remove a fish, remove its song from the playlist.

The browser asks `/api/spotify/*`, which are Netlify functions (`netlify/functions/`), so the
Spotify keys stay on the server. If Spotify fails, those parts of the site hide. `pnpm dev`
shows made-up songs.

To connect it:

1. Create an app at [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
   with the redirect URI `http://127.0.0.1:8888/callback`. The account needs Premium.
2. Run `pnpm spotify:login`. It asks for the app's Client ID and Client Secret, then you approve
   in the browser.
3. In Netlify, open Environment variables, choose Import from a .env file, and paste. The script
   has already copied what you need. Then redeploy.

Spotify's permission lasts 6 months. When it runs out, repeat steps 2 and 3.

The playlists on the page are listed in `src/app/music/playlists.ts`.

## Comments

Blog posts support Giscus comments through `src/app/blog/[slug]/GiscusComments.tsx`.
To enable them:

1. Enable GitHub Discussions on the site repository.
2. Install/enable the Giscus GitHub app for that repository.
3. Use https://giscus.app to generate the repository and category values.
4. Add these environment variables in Netlify:

```sh
PUBLIC_GISCUS_REPO=sirdarthvader/blog
PUBLIC_GISCUS_REPO_ID=R_kg...
PUBLIC_GISCUS_CATEGORY=General
PUBLIC_GISCUS_CATEGORY_ID=DIC_kw...
PUBLIC_GISCUS_MAPPING=pathname
PUBLIC_GISCUS_THEME=preferred_color_scheme
```

These values are public browser configuration, not secrets. If any required value
is missing, the comments block is not rendered.
