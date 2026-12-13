import { fileURLToPath } from 'node:url'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import babel from '@rolldown/plugin-babel'
import { sentryTanstackStart } from '@sentry/tanstackstart-react/vite'
import tailwindcss from '@tailwindcss/vite'
import viteReact, { reactCompilerPreset } from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import reactCall from 'react-call/vite'
import { defineConfig, loadEnv } from 'vite'
import { VERCEL_IMAGE_SIZES } from '#shared/lib/vercel-image-sizes.ts'

const isDev = process.env.NODE_ENV !== 'production'
const shouldUseSentryPlugin =
  process.env.NODE_ENV === 'production' && Boolean(process.env.SENTRY_AUTH_TOKEN)
const shouldBuildSourcemaps = shouldUseSentryPlugin || process.env.BUILD_SOURCEMAPS === 'true'

const config = defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    logLevel: 'info',
    resolve: {
      tsconfigPaths: true,
    },
    env,
    define: {
      __SENTRY_ENVIRONMENT__: JSON.stringify(
        process.env.VERCEL_ENV ?? (mode === 'production' ? 'production' : 'development')
      ),
    },
    build: {
      minify: 'oxc',
      sourcemap: shouldBuildSourcemaps,
    },
    plugins: [
      ...(isDev ? [devtools()] : []),
      nitro({
        sourcemap: false,
        rolldownConfig: {
          checks: { moduleLevelDirective: false },
        },
        experimental: { tasks: true },
        routeRules: {
          '**': {
            headers: {
              'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
              'X-Content-Type-Options': 'nosniff',
              'X-XSS-Protection': '1; mode=block',
              'Referrer-Policy': 'strict-origin-when-cross-origin',
              'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
            },
          },
        },
        tasks: {
          cleanup: {
            handler: fileURLToPath(new URL('./src/server/tasks/cleanup.ts', import.meta.url)),
          },
        },
        scheduledTasks: {
          '0 3 * * *': ['cleanup'],
        },
        vercel: {
          config: {
            version: 3,
            images: {
              domains: [],
              sizes: VERCEL_IMAGE_SIZES,
              formats: ['image/avif', 'image/webp'],
              minimumCacheTTL: 60,
            },
            bypassToken: process.env.VERCEL_BYPASS_TOKEN,
          },
        },
      }),
      tailwindcss(),
      tanstackStart({
        importProtection: {
          behavior: 'error',
          client: {
            files: ['**/*.server.*', '**/server/**'],
          },
        },
      }),
      viteReact(),
      reactCall(),
      babel({ presets: [reactCompilerPreset()] }),
      ...(shouldUseSentryPlugin
        ? [
            sentryTanstackStart({
              org: env.SENTRY_ORG,
              project: env.SENTRY_PROJECT,
              authToken: env.SENTRY_AUTH_TOKEN,
              autoInstrumentMiddleware: false,
              telemetry: false,
            }),
          ]
        : []),
    ],
  }
})

export default config
