import { defineConfig } from 'vite'
import { version } from './package.json'

export default defineConfig({
  define: { 'import.meta.env.VITE_APP_VERSION': JSON.stringify(version) },
  server: { host: '127.0.0.1', proxy: { '/api': 'http://127.0.0.1:18080' } },
  build: {
    outDir: 'build',
    rolldownOptions: {
      onLog(level, log, handler) {
        // This is a client-only SPA. No React Server Components are emitted.
        if (log.code === 'MODULE_LEVEL_DIRECTIVE' && log.message.includes('use client')) return
        handler(level, log)
      }
    }
  }
})
