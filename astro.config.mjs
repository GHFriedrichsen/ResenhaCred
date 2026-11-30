// @ts-check
import { defineConfig } from 'astro/config';

// Site 100% estático: a Vercel detecta o Astro e publica a pasta dist/ sem configuração extra.
export default defineConfig({
  prefetch: true,
});
