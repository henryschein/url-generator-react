import { readFileSync } from 'node:fs'
import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Shown in the footer. Read as import.meta.env.VITE_* in the app and %VITE_*% in index.html
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))
process.env.VITE_APP_VERSION = version
process.env.VITE_BUILD_DATE = new Date().toLocaleDateString('en-US', { dateStyle: 'long' })

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/url-generator-react/',
})
