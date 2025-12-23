import { roomsOptions } from '@/api/request-options/rooms.options'
import { Button } from '@/components/ui/button'
import { getUser } from '@/utils/user'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/draw-room/$roomId')({
  component: RouteComponent,
})

function RouteComponent() {
  const { roomId } = Route.useParams()
  const { data } = useQuery(roomsOptions.getById(roomId))

  return (
    <main className="w-full min-h-screen flex flex-col items-start p-3 gap-2">
      <div className="flex gap-2">
        <Link to="/">
          <Button>Leave Room</Button>
        </Link>
        {data?.creatorId === getUser()?.id && (
          <Button variant={'destructive'}>Delete Room</Button>
        )}
      </div>
      <div className="w-full min-h-screen flex justify-between gap-2">
        <canvas className="w-9/12 min-h-screen border-2"></canvas>
        <div className="w-full min-h-screen border-2 flex flex-col items-start p-3">
          <h1 className="font-bold">Connected Users</h1>
        </div>
      </div>
    </main>
  )
}
