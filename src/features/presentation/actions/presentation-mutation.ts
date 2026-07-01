import { createServerFn } from '@tanstack/react-start'
import {
  createPresentationInputSchema,
  presentationIdInputSchema,
  updatePresentationInputSchema,
} from '../types/schema'
import { authFnMiddleware } from '#/middleware/auth.middleware'
import { prisma } from '#/lib/db'
import { generateSlug } from 'random-word-slugs'
import { PresentationStatus } from '#/generated/prisma/enums'
import { inngest } from '#/integrations/inngest/client'

// CRUD: Create Presentation
export const createPresentation = createServerFn({ method: 'POST' })
  .inputValidator((data: any) => createPresentationInputSchema.parse(data))
  .middleware([authFnMiddleware])
  .handler(async ({ data, context }) => {
    const userId = context.session.user.id

    const presentation = await prisma.presentation.create({
      data: {
        userId: userId,
        title: generateSlug(),
        prompt: data.prompt,
        slideCount: data.slideCount,
        style: data.style,
        tone: data.tone,
        layout: data.layout,
        status: PresentationStatus.COMPLETED,
      },
    })

    await inngest.send({
      name: 'presentation/generate',
      data: { presentationId: presentation.id },
    })

    return presentation
  })

// CRUD: Update Presentation
export const updatePresentation = createServerFn({ method: 'POST' })
  .inputValidator((data: any) => updatePresentationInputSchema.parse(data))
  .middleware([authFnMiddleware])
  .handler(async ({ data, context }) => {
    const userId = context.session.user.id
    const { id, ...patch } = data

    const existing = await prisma.presentation.findFirst({
      where: { id, userId },
    })

    if (!existing)
      throw new Error('Presentation is not found while updating presentation')

    const updateData = patch

    const presentation = await prisma.presentation.update({
      where: { id },
      data: updateData,
    })

    return presentation
  })

// CRUD: Delete Presentation
export const deletePresentation = createServerFn({ method: 'POST' })
  .inputValidator((data: any) => presentationIdInputSchema.parse(data))
  .middleware([authFnMiddleware])
  .handler(async ({ data, context }) => {
    const userId = context.session.user.id
    const { id } = data

    const existing = await prisma.presentation.findFirst({
      where: { id, userId },
    })

    if (!existing)
      throw new Error('Presentation is not found while deleting presentation')

    await prisma.presentation.delete({
      where: { id, userId },
    })

    return { ok: true as const }
  })

// CRUD: Regenerate Presentation
export const regeneratePresentation = createServerFn({ method: 'POST' })
  .inputValidator((data: any) => presentationIdInputSchema.parse(data))
  .middleware([authFnMiddleware])
  .handler(async ({ data, context }) => {
    const userId = context.session.user.id
    const { id } = data

    const existing = await prisma.presentation.findFirst({
      where: { id, userId },
    })

    if (!existing)
      throw new Error(
        'Presentation is not found while regenerating presentation',
      )

    const regenPresentation = await prisma.presentation.update({
      where: { id },
      data: {
        status: PresentationStatus.GENERATING,
      },
    })

    await inngest.send({
      name: 'presentation/generate',
      data: { presentationId: regenPresentation.id },
    })

    return { ok: true as const }
  })
