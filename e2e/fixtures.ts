import { test as base, expect } from '@playwright/test';

// Needed when the Vercel preview is behind Deployment Protection (repo secret of the same name).
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;

/**
 * Sends the Vercel bypass header only to the site under test. A global `extraHTTPHeaders` would
 * also send it to every third-party origin the page loads (fonts, CDNs, analytics), leaking it.
 */
export const test = base.extend({
  context: async ({ context, baseURL }, provide) => {
    if (bypass && baseURL) {
      const origin = new URL(baseURL).origin;
      await context.route(
        (url) => url.origin === origin,
        async (route) => {
          const headers = await route.request().allHeaders();
          await route.continue({ headers: { ...headers, 'x-vercel-protection-bypass': bypass } });
        },
      );
    }
    await provide(context);
  },
});

export { expect };
