import { notFound } from '@tanstack/react-router'
import { setResponseStatus } from '@tanstack/react-start/server'
import { invalidateByTag } from '@vercel/functions'
import { z } from 'zod'
import {
  createChurchEventSchema,
  editChurchEventSchema,
} from '#/features/church-event/schemas/church-event.schema.ts'
import { getFieldErrors } from '#/utils/form.ts'
import { resolveSlug } from '#/utils/slug.ts'
import { NotFoundException } from '#server/exceptions/http-exception.ts'
import { handleServiceError } from '#server/exceptions/service-error.ts'
import { logger } from '#server/integrations/logger.ts'
import { churchEventRepository } from '#server/repositories/church-event.repository.ts'
import { DASHBOARD_PAGINATION_LIMIT } from '#shared/constants/dashboard.ts'
import type { User } from '#shared/lib/types/auth.ts'

export async function getChurchEventsByYearMonth(period: { year: number; month: number }) {
  try {
    const currentDate = new Date()
    const isCurrentMonth =
      period.year === currentDate.getFullYear() && period.month === currentDate.getMonth() + 1

    return churchEventRepository.getChurchEventsByYearMonth({
      columns: {
        slug: true,
        title: true,
        description: true,
        coverImageUrl: true,
        startDate: true,
        endDate: true,
      },
      period,
      includeEndedEvents: !isCurrentMonth,
    })
  } catch (err) {
    handleServiceError(err, { period }, 'Failed to get church events')
  }
}

export async function getSingleChurchEvent({ slug }: { slug: string }) {
  try {
    const churchEvent = await churchEventRepository.getChurchEvent({
      slug,
      columns: {
        title: true,
        slug: true,
        description: true,
        content: true,
        location: true,
        parish: true,
        coverImageUrl: true,
        flyerUrl: true,
        registrationRequired: true,
        maxParticipants: true,
        startDate: true,
        endDate: true,
      },
      includeEndedEvent: true,
    })

    if (!churchEvent) {
      throw notFound()
    }

    return churchEvent
  } catch (err) {
    handleServiceError(err, { slug }, 'Failed to get church event')
  }
}

export async function getDashboardChurchEvent({ id }: { id: string }) {
  try {
    const churchEvent = await churchEventRepository.getChurchEventWithAuthor({
      id,
      authorColumns: {
        id: true,
        name: true,
      },
      includeEndedEvent: true,
    })

    if (!churchEvent) {
      throw notFound()
    }

    return churchEvent
  } catch (err) {
    handleServiceError(err, { id }, 'Failed to get dashboard church event')
  }
}

export async function getDashboardChurchEvents({
  data,
}: {
  data: { page: number; sortBy: string; search?: string }
}) {
  try {
    return await churchEventRepository.getChurchEvents({
      columns: {
        id: true,
        title: true,
        location: true,
        startDate: true,
        endDate: true,
        maxParticipants: true,
        authorId: true,
      },
      page: data.page,
      pageSize: DASHBOARD_PAGINATION_LIMIT,
      orderBy: [data.sortBy],
      includeEndedEvents: true,
      searchText: data.search
        ? [
            { column: 'title', text: `%${data.search}%` },
            { column: 'description', text: `%${data.search}%` },
            { column: 'content', text: `%${data.search}%` },
            { column: 'location', text: `%${data.search}%` },
          ]
        : undefined,
    })
  } catch (err) {
    handleServiceError(err, { data }, 'Failed to get dashboard church events')
  }
}

export async function deleteChurchEvent({
  churchEventId,
  user,
}: {
  churchEventId: string
  user: User
}) {
  const churchEvent = await churchEventRepository.getChurchEvent({
    id: churchEventId,
    includeEndedEvent: true,
    columns: { id: true, slug: true },
  })

  if (!churchEvent) {
    setResponseStatus(404)
    throw NotFoundException('Church Event not found')
  }

  try {
    await churchEventRepository.deleteChurchEvent({ id: churchEvent.id })

    await invalidateByTag(`church-event-${churchEvent.slug}`)

    return { success: true }
  } catch (err) {
    logger.error(
      {
        err,
        user: { id: user.id, name: user.name, roles: JSON.stringify(user.role.split(',')) },
      },
      "Failed to delete church event (id: '%s')",
      churchEvent.id
    )

    setResponseStatus(500)
    throw new Error('Internal error')
  }
}

export async function updateChurchEvent({ data, user }: { data: unknown; user: User }) {
  const schema = z
    .object({
      churchEventId: z.uuidv4({
        error: (iss) => (iss.input === undefined ? 'Missing church event ID' : 'Bad ID format'),
      }),
    })
    .catchall(z.unknown())
    .refine((obj) => Object.keys(obj).length > 1, {
      error: 'Invalid body',
    })

  const { churchEventId, ...values } = await schema.parseAsync(data)

  const churchEvent = await churchEventRepository.getChurchEvent({
    id: churchEventId,
    columns: {
      slug: true,
    },
    includeEndedEvent: true,
  })

  if (!churchEvent) {
    throw NotFoundException('Church Event not found')
  }

  try {
    const validatedData = await editChurchEventSchema.parseAsync(values)

    let slug = resolveSlug(validatedData.slug, validatedData.title)
    if (slug !== churchEvent.slug) {
      const baseSlug = slug
      let counter = 1
      while (await churchEventRepository.existsBySlug(slug)) {
        slug = `${baseSlug}-${counter}`
        counter++
      }
    }

    const maxParticipants = validatedData.registrationRequired
      ? validatedData.maxParticipants
      : null

    await churchEventRepository.update(
      { id: churchEventId },
      { ...validatedData, slug, maxParticipants }
    )

    await invalidateByTag(`church-event-${slug}`)

    return { success: true }
  } catch (err) {
    if (err instanceof z.ZodError) {
      const validationErrors = getFieldErrors(err)
      setResponseStatus(400)
      return { success: false, error: null, validationErrors }
    }

    logger.error({ err, churchEventId, userId: user.id }, 'Failed to update church event')
    setResponseStatus(500)
    return { success: false, error: 'Une erreur est survenue' }
  }
}

export async function createChurchEvent({ data, user }: { data: unknown; user: User }) {
  try {
    const validatedData = await createChurchEventSchema.parseAsync(data)

    let slug = resolveSlug(validatedData.slug, validatedData.title)
    const baseSlug = slug
    let counter = 0

    const maxParticipants = validatedData.registrationRequired
      ? validatedData.maxParticipants
      : null

    const churchEventValues = {
      title: validatedData.title,
      slug,
      description: validatedData.description,
      content: validatedData.content,
      location: validatedData.location,
      parish: validatedData.parish,
      coverImageUrl: validatedData.coverImageUrl,
      flyerUrl: validatedData.flyerUrl,
      registrationRequired: validatedData.registrationRequired,
      maxParticipants,
      startDate: validatedData.startDate,
      endDate: validatedData.endDate,
      authorId: user.id,
    }

    let createdChurchEvent = await churchEventRepository.create(churchEventValues, {
      returning: ['id'],
      onConflictDoNothing: ['slug'],
    })

    while (createdChurchEvent.length === 0) {
      counter += 1
      slug = `${baseSlug}-${counter}`
      churchEventValues.slug = slug
      createdChurchEvent = await churchEventRepository.create(churchEventValues, {
        returning: ['id'],
        onConflictDoNothing: ['slug'],
      })
    }

    return { success: true, churchEventId: createdChurchEvent[0].id }
  } catch (err) {
    if (err instanceof z.ZodError) {
      const validationErrors = getFieldErrors(err)
      setResponseStatus(400)
      return { success: false, validationErrors }
    }

    logger.error({ err, data, userId: user.id }, 'Failed to create church event')
    setResponseStatus(500)
    return { success: false, error: 'Une erreur est survenue' }
  }
}
