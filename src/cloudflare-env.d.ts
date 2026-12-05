// Types for the Worker environment that on-demand routes read via `cloudflare:workers`.
// Names match docs/ARCHITECTURE.md#environment-variables and the bindings in wrangler.jsonc.
// Values live in Cloudflare runtime variables (and .dev.vars locally), never in the repo.
declare module 'cloudflare:workers' {
  export const env: {
    RESEND_API_KEY?: string;
    CONTACT_TO?: string;
    CONTACT_FROM?: string;
    TURNSTILE_SECRET?: string;
    /** Rate Limiting binding (wrangler.jsonc `ratelimits`). Absent outside the Worker runtime. */
    CONTACT_RATE_LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };
  };
}
