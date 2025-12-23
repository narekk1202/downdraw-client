import { roomsOptions } from '@/api/request-options/rooms.options'
import UsernameBox from '@/components/shared/username-box'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getUser } from '@/utils/user'
import { useMutation } from '@tanstack/react-query'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { toast } from 'sonner'

export const Route = createFileRoute('/create-room/')({
  component: RouteComponent,
})

function RouteComponent() {
  const navigate = useNavigate()
  const [roomName, setRoomName] = useState('')
  const createRoom = useMutation(roomsOptions.create)

  const handleCreateRoom = async () => {
    createRoom.mutate({name: roomName, creatorId: getUser()?.id!}, {
      onSuccess: (room) => {
        navigate({
          to: '/draw-room/$roomId',
          params: { roomId: room.id },
        })
      },
      onError: (error) => {
        toast.error('Failed to create room. Please try again.')
        console.error('Error creating room:', error)
      },
    })
  }

  return (
    <main className="max-w-7xl mx-auto flex flex-col items-center p-3">
      <h1 className="text-2xl font-bold">Create a Room</h1>

      <UsernameBox />
      <div className="max-w-96 w-full flex flex-col gap-4 items-center p-5 rounded-lg border-2 mt-16">
        <h2 className="font-bold text-center">New Room</h2>

        <Input
          placeholder="Enter the room name.."
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
        />
        <div className="flex items-center gap-2">
          <Link to="/">
            <Button>Rooms</Button>
          </Link>
          <Button
            disabled={createRoom.isPending}
            onClick={handleCreateRoom}
            variant={'secondary'}
          >
            {createRoom.isPending ? 'Creating...' : 'Create Room'}
          </Button>
        </div>
      </div>
    </main>
  )
}
