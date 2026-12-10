import {mailCredentialGuard} from './build/mailCredentialGuard.js';
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [mailCredentialGuard(), react()],
  server: { proxy: { '/api/portal': { target: process.env.PORTAL_API_TARGET || 'https://workside-signals-api-b4elbrm5vq-uc.a.run.app', changeOrigin: true }, '/api/public': { target: process.env.PORTAL_API_TARGET || 'https://workside-signals-api-b4elbrm5vq-uc.a.run.app', changeOrigin: true } } },
  preview: { proxy: { '/api/portal': { target: process.env.PORTAL_API_TARGET || 'https://workside-signals-api-b4elbrm5vq-uc.a.run.app', changeOrigin: true }, '/api/public': { target: process.env.PORTAL_API_TARGET || 'https://workside-signals-api-b4elbrm5vq-uc.a.run.app', changeOrigin: true } } },
})
