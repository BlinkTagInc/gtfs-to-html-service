import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';

// Resolve the real (non-symlinked) path to gtfs-to-html so that pnpm's
// virtual store files are included in the Vercel deployment bundle at the
// exact path the library resolves at runtime.
const gtfsToHtmlRoot = fileURLToPath(
  new URL('../', import.meta.resolve('gtfs-to-html')),
);
const packagePath = relative(process.cwd(), gtfsToHtmlRoot);

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingIncludes: {
    '/api/**': [
      './workers/generate.mjs',
      `./${packagePath}/dist/browser/**`,
      `./${packagePath}/views/default/**`,
    ],
  },
  serverExternalPackages: [
    'gtfs-to-html',
    'gtfs',
    'better-sqlite3',
    'puppeteer',
  ],
};

export default nextConfig;
