import * as Sentry from '@sentry/tanstackstart-react'
import { env } from '#/config/env.server.ts'
import { beforeSendLog, dataCollection } from '#/config/sentry.ts'

const dsn = env.NODE_ENV === 'production' ? env.VITE_SENTRY_DSN : undefined

if (dsn) {
  Sentry.init({
    dsn,
    environment: __SENTRY_ENVIRONMENT__,
    release: env.SENTRY_RELEASE || undefined,
    dataCollection,
    beforeSendLog,
    integrations: [
      Sentry.serveTunnelIntegration(),
      Sentry.pinoIntegration({
        log: { levels: ['info', 'warn', 'error'] },
      }),
    ],
    tracesSampleRate: 0,
  })
  Sentry.setAttribute('service', 'lscatholics-web')
}
