import ActionButtons from '@/components/shared/draw-room/actions-buttons'
import ConnectedUsers from '@/components/shared/draw-room/connected-users'
import DrawCanvas, {
  DrawCanvasRef,
} from '@/components/shared/draw-room/draw-canvas'
import { useDrawRoomRequests } from '@/hooks/draw-room/use-draw-room-requests'
import { useDrawRoomSocket } from '@/hooks/draw-room/use-draw-room-socket'
import { createFileRoute } from '@tanstack/react-router'
import { useRef } from 'react'
import { toast } from 'sonner'

export const Route = createFileRoute('/draw-room/$roomId')({
  component: RouteComponent,
})

function RouteComponent() {
  const { roomId } = Route.useParams()
  const navigate = Route.useNavigate()
  const {
    connectedUsers,
    remoteCursors,
    initialDrawingData,
    remoteDrawingData,
    shouldClearCanvas,
    sendDrawingData,
    sendCursorPosition,
    sendClearCanvas,
    clearShouldClearCanvas,
    clearRemoteDrawingData,
  } = useDrawRoomSocket(roomId)
  const { room, isError, isLoading, handleDeleteRoom, deleteRoomMutation } =
    useDrawRoomRequests(roomId)

  const canvasRef = useRef<DrawCanvasRef | null>(null)

  const handleClearCanvas = () => {
    canvasRef.current?.clear()
  }

  const handleUndo = () => {
    canvasRef.current?.undo()
  }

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
      <ActionButtons
        room={room}
        handleUndo={handleUndo}
        handleDeleteRoom={handleDeleteRoom}
        handleClearCanvas={handleClearCanvas}
        deleteRoomMutation={deleteRoomMutation}
      />
      <div className="w-full min-h-screen flex justify-between gap-2">
        <DrawCanvas
          ref={canvasRef}
          initialDrawingData={initialDrawingData}
          remoteDrawingData={remoteDrawingData}
          shouldClearCanvas={shouldClearCanvas}
          remoteCursors={remoteCursors}
          sendDrawingData={sendDrawingData}
          sendCursorPosition={sendCursorPosition}
          sendClearCanvas={sendClearCanvas}
          clearShouldClearCanvas={clearShouldClearCanvas}
          clearRemoteDrawingData={clearRemoteDrawingData}
        />
        <ConnectedUsers connectedUsers={connectedUsers} />
      </div>
    </main>
  )
}
