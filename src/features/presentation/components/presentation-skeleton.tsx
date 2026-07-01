import { Skeleton } from "#/components/ui/skeleton";

export function PresentationSkeleton() {
  return (
    <main className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Skeleton className="h-9 w-28 rounded-xl" />
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left side */}
          <div className="flex-1 space-y-6">
            {/* Presentation card */}
            <div className="glass rounded-2xl p-4 flex items-center gap-4">
              <Skeleton className="h-14 w-14 rounded-xl" />

              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-64" />
                <Skeleton className="h-4 w-24" />
              </div>

              <div className="flex gap-2">
                <Skeleton className="h-9 w-24 rounded-xl" />
                <Skeleton className="h-9 w-24 rounded-xl" />
                <Skeleton className="h-9 w-32 rounded-xl" />
              </div>
            </div>

            {/* Slide Preview */}
            <div className="space-y-3">
              <Skeleton className="h-[450px] w-full rounded-2xl" />

              <div className="flex items-center justify-between">
                <Skeleton className="h-9 w-28 rounded-xl" />
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-9 w-28 rounded-xl" />
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <aside className="lg:w-80 xl:w-96 space-y-4">
            <Skeleton className="h-5 w-20" />

            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass rounded-2xl p-4 space-y-3">
                <Skeleton className="h-28 w-full rounded-xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </aside>
        </div>
      </div>
    </main>
  )
}