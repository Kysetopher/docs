# Docs

The public docs site: spaces (topics) that each hold a set of docs, plus a few standalone pages.
Built with React, Vite, Tailwind v4 and the shared `@chris/ui` library.

## Scripts

```bash
npm install
npm run dev      # local dev server (http://localhost:5173)
npm run build    # typecheck, then production build into dist/
npm run lint     # eslint
npm run preview  # serve the production build
```

## Layout

- `src/core/Router.tsx`: routes. Every docs page renders inside `DocsLayout` (one sidebar and search for all of them).
- `src/components/docs/`: the shell and page components (`DocsLayout`, `SpaceDocsSidebar`, `DocumentationPage`) and page-specific blocks.
- `src/lib/records/spaces/*.tsx`: one file per space, each listing its docs and their sections. `spaces.ts` registers them.
- `src/lib/records/space-banners.tsx` and `doc-banners.tsx`: which splash each space and doc uses.
- `src/lib/records/references.ts`, `tag-records.ts`: shared sources and tags referenced from the docs.
- `public/`: images and video used by the docs. Files there are served as-is.

## Adding a doc

1. Add a `DocRecord` (see `createDoc` in any space file) to the space's `docs` list. Its `href` is `/spaces/<space>/<doc>`.
2. Give it a banner in `doc-banners.tsx`.
3. Its sections appear in the sidebar automatically, so keep section `id`s unique within the doc.

Design rules: the colour and size values come from the shared design tokens (`@chris/tokens`), never hard-coded.
