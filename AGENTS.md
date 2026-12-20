# PrettyJSON

Use Bun 1.5.0 and Node 24. Install with `bun install --frozen-lockfile`. Run `bun run dev` for development. Quote PowerShell paths under `src/app/(app)`.

## Development
- Prefer shadcn/ui components from src/components/ui. Use the project’s Radix Nova configuration when adding components from the official registry.
- Keep JSON document processing local. Never put document contents in analytics, logs, URLs or the service worker cache.
- Use the exact JSON helpers for numeric conversions. Cover large IDs, decimals, nulls and unusual keys in tests.
- Sharing is an explicit action. Use an isolated database for integration checks. Avoid schema changes against a live database during local testing.
- Keep environment secrets out of Git. The cleanup endpoint requires CRON_SECRET. Public read links are not authorization to delete records.

## Verification
Run `bun run check`, `bun audit --prod`, `bun run build` and `bun run test:browser`. Local browser tests use Chrome on loopback port 3427. The production build generates public/offline.js from the current assets. Do not edit or commit the generated file.

Check narrow and desktop layouts, theme contrast and offline reloads after UI changes. Use synthetic data in screenshots. For an authorized release, verify the deployed Git SHA and the production domain.
