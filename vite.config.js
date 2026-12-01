import { defineConfig } from 'vite'

// base './' keeps the built site working from any static subpath
// (e.g. GitHub Pages project sites) without configuration.
export default defineConfig({
  base: './',
})
