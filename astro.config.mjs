import react from '@astrojs/react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

const site = process.env.SITE_URL
const base = process.env.SITE_BASE ?? '/'

export default defineConfig({
  ...(site ? { site } : {}),
  base,
  output: 'static',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
})
