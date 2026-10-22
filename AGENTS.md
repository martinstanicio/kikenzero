<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

Always leave a blank line before return statements, unless the return statement is the only statement in the block.

Always run `npm run lint` and `npm run format` after making changes to the codebase, until there are no errors or warnings. Also run `npm run prisma:validate` and `npm run prisma:format` if you make changes to the Prisma schema.
