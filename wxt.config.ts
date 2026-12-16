import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';

function apiHostPermission(): string {
  const baseUrl = import.meta.env.WXT_API_BASE_URL;
  if (!baseUrl) {
    throw new Error('WXT_API_BASE_URL is not set. Copy .env.example to .env.');
  }
  const { protocol, hostname } = new URL(baseUrl);
  // Match patterns cannot carry a port.
  return `${protocol}//${hostname}/*`;
}

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  manifest: () => ({
    name: 'Video Localization',
    description: 'Translated captions and AI dubbing for YouTube and Udemy.',
    // storage: settings and job status. cookies: read the Udemy access token.
    permissions: ['storage', 'cookies'],
    host_permissions: ['*://*.youtube.com/*', '*://*.udemy.com/*', apiHostPermission()],
  }),
  vite: () => ({
    plugins: [tailwindcss()],
  }),
});
