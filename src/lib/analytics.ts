/** Cloudflare Web Analytics beacon; `undefined` when no site token is set (no tracking). */
export const analyticsBeacon = (token: string | undefined) =>
  token
    ? {
        src: 'https://static.cloudflareinsights.com/beacon.min.js',
        dataCfBeacon: JSON.stringify({ token }),
      }
    : undefined;
