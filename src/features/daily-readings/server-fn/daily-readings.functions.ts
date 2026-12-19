import { createServerFn } from '@tanstack/react-start'
import { getDailyReadings } from '#/features/daily-readings/api/daily-readings.api.ts'
import { readingsDateSchema } from '#/features/daily-readings/schemas/daily-readings.schema.ts'
import { logger } from '#server/integrations/logger'

export const getDailyReadingsFn = createServerFn({ method: 'GET' })
  .validator(readingsDateSchema)
  .handler(async ({ data: date }) => {
    try {
      return await getDailyReadings(date)
    } catch (err) {
      logger.warn({ err, date }, 'AELF readings unavailable')
      return null
    }
  })
