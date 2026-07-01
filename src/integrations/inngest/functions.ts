import { PresentationStatus } from '#/generated/prisma/enums'
import { prisma } from '#/lib/db'
import { z } from 'zod'
import { inngest } from './client'
import { Output, generateText } from 'ai'
import { google } from '@ai-sdk/google'

const slideSchema = z.object({
  title: z.string().describe('Slide title'),
  content: z.string().describe('Main content. Bullet points for slides.'),
  notes: z.string().optional().describe('Speaker notes.'),
  imagePrompt: z
    .string()
    .describe(
      'A consice prompt to generate an illustate for this slide(professinal, clean style, no text in image.)',
    ),
})

// Imagekit implementation
function buildImageKitUrl(prompt: string, filename: string): string {
  const baseUrl = process.env.IMAGEKIT_BASE_URL!
  const sanitizedPrompt = prompt
    .replace(/[^\w\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100)

  return `${baseUrl}/ik-genimg-prompt-${encodeURIComponent(sanitizedPrompt)}/${filename}.jpg?tr=w-1280,h-720`
}

const slideResponseSchema = z.object({
  slides: z.array(slideSchema),
})

export const generatePresentation = inngest.createFunction(
  {
    id: 'generate-presentation',
    retries: 2,
    triggers: [{ event: 'presentation/generate' }],
  },
  async ({ event, step }) => {
    const { presentationId } = event.data as { presentationId: string }

    // 1. Fetching presentation
    const presentation = await step.run(
      'fetch-existing-presentation',
      async () => {
        const p = await prisma.presentation.findUnique({
          where: {
            id: presentationId,
          },
        })

        if (!p) throw new Error('Presentation not found!')

        return p
      },
    )

    // 2. Mark status as generating
    await step.run('mark-status-generating', async () => {
      await prisma.presentation.update({
        where: { id: presentation.id },
        data: { status: PresentationStatus.GENERATING },
      })
    })

    // 3. Generating slide content
    const { slides } = await step.run('generate-slide-content', async () => {
      const systemPrompt = `You are an expert presentation designer. Given a user's content/prompt, create a compelling presentation.

      Style: ${presentation.style}
      Tone: ${presentation.tone}
      Layout preference: ${presentation.layout}
      Number of slides requested: ${presentation.slideCount}

      Guidelines:
      - Create exactly ${presentation.slideCount} slides
      - First slide should be a title slide
      - Last slide should be a summary or call-to-action
      - Keep content concise and impactful
      - For imagePrompt, describe a professional illustration that complements the slide (no text in images)
      `

      const result = await generateText({
        model: google('gemini-2.5-flash'),
        output: Output.object({ schema: slideResponseSchema }),
        system: systemPrompt,
        prompt: presentation.prompt,
      })
      return result.output
    })

    // 4. Delete old slides
    await step.run('delete-existing-presentation', async () => {
      await prisma.slide.deleteMany({
        where: { presentationId },
      })
    })

    // 5. Create slides
    await step.run('create-slides', async () => {
      const data = slides.map((slide: any, index: any) => ({
        presentationId,
        order: index,
        title: slide.title,
        content: slide.content,
        notes: slide.notes ?? null,
        imagePrompt: slide.imagePrompt,
        imageUrl: buildImageKitUrl(
          slide.imagePrompt,
          `slide-${presentationId}-${index}`,
        ),
      }))

      await prisma.slide.createMany({ data })
    })

    // 6. Mark status as completed
    await step.run('mark-status-completed', async () => {
      await prisma.presentation.update({
        where: { id: presentation.id },
        data: { status: PresentationStatus.COMPLETED },
      })
    })

    return {
      success: true,
      slideCount: slides.length,
    }
  },
)
