import { Button } from '@/components/ui/button'
import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/draw-room/$roomId')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <main className="w-full min-h-screen flex flex-col items-start p-3 gap-2">
      <Link to="/">
        <Button>Leave Room</Button>
      </Link>
      <div className="w-full min-h-screen flex justify-between gap-2">
        <canvas className="w-9/12 min-h-screen border-2"></canvas>
        <div className="w-full min-h-screen border-2 flex flex-col items-start p-3">
          <h1 className="font-bold">Connected Users</h1>
        </div>
      </div>
    </main>
  )
}
