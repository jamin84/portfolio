# Ben Van Wagner Portfolio

Statically generated with Vite and React. The production build prerenders the complete homepage to `dist/index.html`; React hydrates that HTML only to enhance navigation and animated project previews.

## Commands

- `npm run dev` — local Vite development server
- `npm run build` — client build, server-render build, prerender, and static-output verification
- `npm run preview` — preview the production output
- `npm run verify:visual` — responsive, hydration, hover, and no-JavaScript browser checks

## Cloudflare Pages

- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: repository root

Cloudflare Pages configuration remains dashboard-managed; no Wrangler configuration is included because a repository Wrangler file would become the deployment source of truth.
