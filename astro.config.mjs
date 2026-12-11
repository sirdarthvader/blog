// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  site: "https://promax.dev",
  // Pages are served as folders (/blog/), so links and canonicals always end in a slash.
  trailingSlash: "always",
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    mdx(),
    react(),
    sitemap({
      // Tag pages are thin lists; keep them out of search results.
      // The stories index is noindex while no stories are published: drop that
      // check when the first story goes live. The graph page is a noindex prototype.
      filter: (page) => {
        const { pathname } = new URL(page);
        return !pathname.startsWith('/tags/') && pathname !== '/stories/' && pathname !== '/graph/';
      },
    }),
  ],
});
