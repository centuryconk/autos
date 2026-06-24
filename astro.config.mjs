// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import cloudflare from '@astrojs/cloudflare';

// Deploy: Cloudflare Pages (SSR para que las /api/* corran en el servidor).
// Las islas React se montan solo donde hace falta interactividad (chat, dashboard).
export default defineConfig({
  output: 'server',
  adapter: cloudflare(),
  integrations: [react()],
});
