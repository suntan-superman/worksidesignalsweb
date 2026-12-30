import {mailCredentialGuard} from './build/mailCredentialGuard.js';
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import process from 'node:process'

// https://vite.dev/config/
export default defineConfig({
  plugins: [mailCredentialGuard(), react()],
  build: {
    rollupOptions: {
      input: [
        fileURLToPath(new URL('./index.html', import.meta.url)),
        fileURLToPath(new URL('./articles/weekly-competitive-intelligence-report/index.html', import.meta.url)),
        fileURLToPath(new URL('./articles/monitor-competitor-website-changes-2027/index.html', import.meta.url)),
      ],
    },
  },
  server: { proxy: { '/api/portal': { target: process.env.PORTAL_API_TARGET || 'https://workside-signals-api-b4elbrm5vq-uc.a.run.app', changeOrigin: true }, '/api/public': { target: process.env.PORTAL_API_TARGET || 'https://workside-signals-api-b4elbrm5vq-uc.a.run.app', changeOrigin: true } } },
  preview: { proxy: { '/api/portal': { target: process.env.PORTAL_API_TARGET || 'https://workside-signals-api-b4elbrm5vq-uc.a.run.app', changeOrigin: true }, '/api/public': { target: process.env.PORTAL_API_TARGET || 'https://workside-signals-api-b4elbrm5vq-uc.a.run.app', changeOrigin: true } } },
})
