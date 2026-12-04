import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const API_ROUTES = new Set(['follow-up', 'generate-questions', 'evaluate-interview'])

interface NodeRequestLike extends AsyncIterable<Uint8Array | string> {
  url?: string
  method?: string
  headers: Record<string, string | string[] | undefined>
}

function localApiDevPlugin(mode: string): Plugin {
  return {
    name: 'caliber-local-api-dev',
    configureServer(server) {
      const fileEnv = loadEnv(mode, server.config.root, '')
      const procEnv =
        (globalThis as unknown as { process?: { env?: Record<string, string | undefined> } }).process?.env || {}
      const runtimeEnv: Record<string, string | undefined> = {
        ...procEnv,
        ...fileEnv
      }

      server.middlewares.use('/api', async (rawReq, res, next) => {
        const req = rawReq as unknown as NodeRequestLike
        const cleanPath = (req.url || '/').split('?')[0].replace(/^\/+|\/+$/g, '')
        if (!API_ROUTES.has(cleanPath)) {
          next()
          return
        }

        if (req.method !== 'POST') {
          res.statusCode = 405
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        try {
          const chunks: Uint8Array[] = []
          for await (const chunk of req) {
            chunks.push(typeof chunk === 'string' ? new TextEncoder().encode(chunk) : new Uint8Array(chunk))
          }
          const totalLen = chunks.reduce((sum, c) => sum + c.byteLength, 0)
          const merged = new Uint8Array(totalLen)
          let offset = 0
          for (const c of chunks) {
            merged.set(c, offset)
            offset += c.byteLength
          }
          const bodyText = new TextDecoder().decode(merged)

          const headers = new Headers()
          for (const [key, val] of Object.entries(req.headers || {})) {
            if (typeof val === 'string') {
              headers.set(key, val)
            } else if (Array.isArray(val)) {
              headers.set(key, val.join(', '))
            }
          }

          const hostHeader = req.headers?.host
          const host = typeof hostHeader === 'string' ? hostHeader : 'localhost:5173'
          const webRequest = new Request(`http://${host}/api/${cleanPath}`, {
            method: 'POST',
            headers,
            body: bodyText
          })

          const mod = await server.ssrLoadModule(`/functions/api/${cleanPath}.ts`)
          const webResponse = (await mod.onRequestPost({
            request: webRequest,
            env: runtimeEnv
          })) as Response

          res.statusCode = webResponse.status
          webResponse.headers.forEach((value, key) => {
            res.setHeader(key, value)
          })
          res.end(await webResponse.text())
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Local API middleware error'
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: message }))
        }
      })
    }
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [
    localApiDevPlugin(mode),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'pwa-192x192.svg', 'pwa-512x512.svg'],
      manifest: {
        name: 'AI Interviewo — Career Readiness & Interview Coaching',
        short_name: 'AI Interviewo',
        description: 'Build your intelligence, professionalism, communication, confidence, and job readiness.',
        theme_color: '#3A3FD1',
        background_color: '#FAF7F2',
        display: 'standalone',
        orientation: 'portrait-primary',
        icons: [
          {
            src: '/pwa-192x192.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any'
          },
          {
            src: '/pwa-512x512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any'
          },
          {
            src: '/pwa-512x512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,txt}'],
        navigateFallbackDenylist: [/^\/api\//, /^\/videos\//]
      }
    })
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-supabase': ['@supabase/supabase-js'],
          'vendor-icons': ['lucide-react']
        }
      }
    }
  }
}))
