import { createServerFn } from '@tanstack/react-start'
import { presentationIdInputSchema } from '../types/schema'
import { authFnMiddleware } from '#/middleware/auth.middleware'
import { prisma } from '#/lib/db'

export const getPresentationWithSlides = createServerFn({
  method: 'GET',
})
  .inputValidator((data: any) => presentationIdInputSchema.parse(data))
  .middleware([authFnMiddleware])
  .handler(async ({ data, context }) => {
    const userId = context.session.user.id

    const row = await prisma.presentation.findFirst({
      where: { id: data.id, userId: userId },
      include: { slides: { orderBy: { order: 'asc' } } },
    })

    return row
  })

export const listPresentations = createServerFn({
  method: 'GET',
})
  .middleware([authFnMiddleware])
  .handler(async ({ context }) => {
    const userId = context.session.user.id

    return prisma.presentation.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    })
  })
