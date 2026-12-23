// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

import { readFileSync } from 'node:fs';

// Honest <lastmod> only (Dov's rule, Dec 23, 2026): src/data/page-dates.json is a
// hand-kept per-page record (route -> YYYY-MM-DD of that page's last real content
// change, proven from git history or a dated build/growth record). The emitter
// stamps only pages listed there; an unlisted page carries NO <lastmod>. A page's
// entry is added or updated in the same change that changes the page, and only
// then. Never stamp a page with a build or deploy date just because a build ran.
const pageDates = JSON.parse(readFileSync(new URL('./src/data/page-dates.json', import.meta.url), 'utf8'));
function withLastmod(item) {
  const path = new URL(item.url).pathname;
  if (pageDates[path]) item.lastmod = new Date(`${pageDates[path]}T00:00:00Z`).toISOString();
  else delete item.lastmod;
  return item;
}

export default defineConfig({
  site: "https://thetravelfact.com",
  trailingSlash: "always",
  integrations: [sitemap({ filter: (page) => !page.endsWith("/search/"), serialize: withLastmod })],
});
