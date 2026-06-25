import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { presentationQueryKeys } from './query-keys'
import {
  updatePresentation,
  deletePresentation,
  regeneratePresentation,
} from '../actions/presentation-mutation'
import { getPresentationWithSlides } from '../actions/presentation-query'
import { PresentationStatus } from '#/generated/prisma/enums'
import type {
  SlideLayout,
  SlideStyle,
  SlideTone,
} from '../constants/presentation-options'

type SettingsForm = {
  title: string
  prompt: string
  slideCount: number
  style: SlideStyle
  tone: SlideTone
  layout: SlideLayout
}

export function usePresentationDetail(
  presentationId: string,
  optns?: {
    onDelete: () => void
  },
) {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: presentationQueryKeys.detail(presentationId),
    queryFn: () => getPresentationWithSlides({ data: { id: presentationId } }),
    refetchInterval: (q) => {
      q.state.data?.status === PresentationStatus.GENERATING ? 3000 : false
    },
  })

  const [form, setForm] = useState<SettingsForm>({
    title: '',
    prompt: '',
    slideCount: 8,
    style: 'minimal',
    tone: 'formal',
    layout: 'balanced',
  })

  useEffect(() => {
    if (!query.data) return

    setForm({
      title: query.data.title,
      prompt: query.data.prompt,
      slideCount: query.data.slideCount,
      style: query.data.style as SlideStyle,
      tone: query.data.tone as SlideTone,
      layout: query.data.layout as SlideLayout,
    })
  }, [query.data])

  const updateMutation = useMutation({
    mutationFn: () =>
      updatePresentation({
        data: {
          id: presentationId,
          title: form.title,
          prompt: form.prompt,
          slideCount: form.slideCount,
          style: form.style,
          tone: form.tone,
          layout: form.layout,
        },
      }),
    onSuccess: () => {
      toast.success('Presentation saved')
      queryClient.invalidateQueries({ queryKey: presentationQueryKeys.list() })
      queryClient.invalidateQueries({
        queryKey: presentationQueryKeys.detail(presentationId),
      })
    },
    onError: (e) => {
      toast.error(e instanceof Error ? e.message : 'Could not save')
    },
  })

  const regenerateMutation = useMutation({
    mutationFn: () => regeneratePresentation({ data: { id: presentationId } }),
    onSuccess: () => {
      toast.success('Regenerating slides…')
      queryClient.invalidateQueries({
        queryKey: presentationQueryKeys.detail(presentationId),
      })
    },
    onError: (e) => {
      toast.error(e instanceof Error ? e.message : 'Could not regenerate')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => deletePresentation({ data: { id: presentationId } }),
    onSuccess: () => {
      toast.success('Presentation deleted')
      queryClient.invalidateQueries({ queryKey: presentationQueryKeys.list() })
      queryClient.removeQueries({
        queryKey: presentationQueryKeys.detail(presentationId),
      })
      optns?.onDelete()
    },
    onError: (e) => {
      toast.error(e instanceof Error ? e.message : 'Could not delete')
    },
  })

  const slides = query.data?.slides ?? []
  const isGenerating = query.data?.status === PresentationStatus.GENERATING

  return {
    query,
    form,
    setForm,
    updateMutation,
    regenerateMutation,
    deleteMutation,
    slides,
    isGenerating,
  }
}
