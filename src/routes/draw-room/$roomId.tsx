import { roomsOptions } from '@/api/request-options/rooms.options'
import { Button } from '@/components/ui/button'
import { getUser } from '@/utils/user'
import { useMutation, useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import CanvasDraw from 'react-canvas-draw'
import { toast } from 'sonner'

export const Route = createFileRoute('/draw-room/$roomId')({
  component: RouteComponent,
})

function RouteComponent() {
  const { roomId } = Route.useParams()
  const { data } = useQuery(roomsOptions.getById(roomId))
  const deleteRoomMutation = useMutation(roomsOptions.delete)

  const navigate = Route.useNavigate()

  const handleDeleteRoom = () => {
    deleteRoomMutation.mutate(roomId, {
      onSuccess: () => {
        navigate({ to: '/' })
      },
      onError: (error) => {
        console.error('Error deleting room:', error)
        toast.error('Failed to delete the room. Please try again.')
      },
    })
  }

  return (
    <main className="w-full min-h-screen flex flex-col items-start p-3 gap-2">
      <div className="flex gap-2">
        <Link to="/">
          <Button>Leave Room</Button>
        </Link>
        {data?.creatorId === getUser()?.id && (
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
        <div className="w-1/4 min-h-screen border-2 flex flex-col items-start p-3">
          <h1 className="font-bold">Connected Users</h1>
        </div>
      </div>
    </main>
  )
}
