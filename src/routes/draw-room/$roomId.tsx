import ConnectedUsers from '@/components/shared/draw-room/connected-users'
import { Button } from '@/components/ui/button'
import { useDrawRoomRequests } from '@/hooks/draw-room/use-draw-room-requests'
import { useDrawRoomSocket } from '@/hooks/draw-room/use-draw-room-socket'
import { getUser } from '@/utils/user'
import { createFileRoute, Link } from '@tanstack/react-router'
import CanvasDraw from 'react-canvas-draw'
import { toast } from 'sonner'

export const Route = createFileRoute('/draw-room/$roomId')({
  component: RouteComponent,
})

function RouteComponent() {
  const { roomId } = Route.useParams()
  const navigate = Route.useNavigate()
  const { connectedUsers } = useDrawRoomSocket(roomId)
  const { room, isError, isLoading, handleDeleteRoom, deleteRoomMutation } =
    useDrawRoomRequests(roomId)

  if (isLoading) {
    return <div className="p-4">Loading room data...</div>
  }

  if (isError || !room) {
    toast.error('Room not found or was just deleted.')
    navigate({ to: '/' })
    return null
  }

  return (
    <main className="w-full min-h-screen flex flex-col items-start p-3 gap-2">
      <div className="flex gap-2">
        <Link to="/">
          <Button>Leave Room</Button>
        </Link>
        {room.creatorId === getUser()?.id && (
          <Button
            onClick={handleDeleteRoom}
            disabled={deleteRoomMutation.isPending}
            variant={'destructive'}
          >
            {deleteRoomMutation.isPending ? 'Deleting...' : 'Delete Room'}
          </Button>
        )}
      </div>
      <div className="w-full min-h-screen flex justify-between gap-2">
        <section className="w-full min-h-screen border-2">
          <CanvasDraw style={{ width: '100%', height: '100%' }} />
        </section>
        <ConnectedUsers connectedUsers={connectedUsers} />
      </div>
    </main>
  )
}
