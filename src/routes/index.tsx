import { getSession } from '#/lib/auth.function'
import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  beforeLoad: async () => {
    const session = await getSession()

    if (!session) {
      throw redirect({
        to: '/login',
      })
    }
    return { user: session.user }
  },
  component: Home,
})

function Home() {
  return (
    <main className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1>Hello Jeel</h1>
      </div>
    </main>
  )
}
