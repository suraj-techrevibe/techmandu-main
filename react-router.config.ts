import type { Config } from '@react-router/dev/config';

export default {
  ssr: true,
  // Behind Dokploy's proxy the server sees http:// while browsers send an
  // https:// Origin, so allow our own domains to run actions.
  allowedActionOrigins: ['techmandu.com.np', '*.techmandu.com.np'],
} satisfies Config;
