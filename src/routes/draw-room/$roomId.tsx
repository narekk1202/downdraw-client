import ActionButtons from '@/components/shared/draw-room/actions-buttons'
import ConnectedUsers from '@/components/shared/draw-room/connected-users'
import UserCursor from '@/components/shared/draw-room/user-cursor'
import { useDrawRoomRequests } from '@/hooks/draw-room/use-draw-room-requests'
import { useDrawRoomSocket } from '@/hooks/draw-room/use-draw-room-socket'
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import CanvasDraw from 'react-canvas-draw'
import { toast } from 'sonner'

export const Route = createFileRoute('/draw-room/$roomId')({
  component: RouteComponent,
})

interface CanvasDrawInstance {
  getSaveData: () => string
  loadSaveData: (saveData: string, immediate?: boolean) => void
  clear: () => void
  undo: () => void
}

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

  const canvasRef = useRef<CanvasDrawInstance | null>(null)
  const canvasContainerRef = useRef<HTMLDivElement | null>(null)
  const isLoadingDrawing = useRef(false)

  useEffect(() => {
    if (initialDrawingData && canvasRef.current && !isLoadingDrawing.current) {
      isLoadingDrawing.current = true
      try {
        canvasRef.current.loadSaveData(initialDrawingData, true)
      } catch (e) {
        console.error('Error loading initial drawing:', e)
      }
      isLoadingDrawing.current = false
    }
  }, [initialDrawingData])

  useEffect(() => {
    if (remoteDrawingData && canvasRef.current && !isLoadingDrawing.current) {
      isLoadingDrawing.current = true
      try {
        canvasRef.current.loadSaveData(remoteDrawingData, true)
      } catch (e) {
        console.error('Error loading remote drawing:', e)
      }
      isLoadingDrawing.current = false
      clearRemoteDrawingData()
    }
  }, [remoteDrawingData, clearRemoteDrawingData])

  useEffect(() => {
    if (shouldClearCanvas && canvasRef.current) {
      canvasRef.current.clear()
      clearShouldClearCanvas()
    }
  }, [shouldClearCanvas, clearShouldClearCanvas])

  const handleCanvasChange = (canvas: CanvasDrawInstance) => {
    if (isLoadingDrawing.current) return
    const data = canvas.getSaveData()
    sendDrawingData(data)
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canvasContainerRef.current) return
    const rect = canvasContainerRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    sendCursorPosition({ x, y })
  }

  const handleClearCanvas = () => {
    if (canvasRef.current) {
      canvasRef.current.clear()
      sendClearCanvas()
    }
  }

  const handleUndo = () => {
    if (canvasRef.current) {
      canvasRef.current.undo()
      setTimeout(() => {
        if (canvasRef.current) {
          const data = canvasRef.current.getSaveData()
          sendDrawingData(data)
        }
      }, 50)
    }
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
        <section
          ref={canvasContainerRef}
          className="w-full min-h-screen border-2 relative"
          onMouseMove={handleMouseMove}
        >
          <CanvasDraw
            ref={(ref) => {
              canvasRef.current = ref as CanvasDrawInstance
            }}
            style={{ width: '100%', height: '100%' }}
            onChange={handleCanvasChange}
            brushRadius={3}
            lazyRadius={0}
            brushColor="#000000"
            catenaryColor="#000000"
            canvasWidth={1200}
            canvasHeight={800}
          />
          {Array.from(remoteCursors.values()).map((cursor) => (
            <UserCursor key={cursor.userId} cursor={cursor} />
          ))}
        </section>
        <ConnectedUsers connectedUsers={connectedUsers} />
      </div>
    </main>
  )
}
