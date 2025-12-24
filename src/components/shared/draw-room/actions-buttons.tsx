import { Button } from '@/components/ui/button'
import { Room } from '@/types/rooms.types'
import { getUser } from '@/utils/user'
import { UseMutationResult } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

type ActionButtonsProps = {
  room: Room
  handleUndo: () => void
  handleDeleteRoom: () => void
  handleClearCanvas: () => void
  deleteRoomMutation: UseMutationResult<any, Error, string, unknown>
}

const ActionButtons = ({
  room,
  handleUndo,
  handleDeleteRoom,
  handleClearCanvas,
  deleteRoomMutation,
}: ActionButtonsProps) => {
  return (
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
      <Button onClick={handleUndo} variant="outline">
        Undo
      </Button>
      <Button onClick={handleClearCanvas} variant="outline">
        Clear Canvas
      </Button>
    </div>
  )
}

export default ActionButtons
