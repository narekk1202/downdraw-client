import { RemoteCursor } from '@/types/socket.types'
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import CanvasDraw from 'react-canvas-draw'
import UserCursor from './user-cursor'

interface CanvasDrawInstance {
  getSaveData: () => string
  loadSaveData: (saveData: string, immediate?: boolean) => void
  clear: () => void
  undo: () => void
}

export interface DrawCanvasRef {
  undo: () => void
  clear: () => void
}

interface DrawCanvasProps {
  initialDrawingData: string | null
  remoteDrawingData: string | null
  shouldClearCanvas: boolean
  remoteCursors: Map<string, RemoteCursor>
  sendDrawingData: (data: string) => void
  sendCursorPosition: (pos: { x: number; y: number }) => void
  sendClearCanvas: () => void
  clearShouldClearCanvas: () => void
  clearRemoteDrawingData: () => void
}

const DrawCanvas = forwardRef<DrawCanvasRef, DrawCanvasProps>(
  (
    {
      initialDrawingData,
      remoteDrawingData,
      shouldClearCanvas,
      remoteCursors,
      sendDrawingData,
      sendCursorPosition,
      sendClearCanvas,
      clearShouldClearCanvas,
      clearRemoteDrawingData,
    },
    ref,
  ) => {
    const canvasRef = useRef<CanvasDrawInstance | null>(null)
    const canvasContainerRef = useRef<HTMLDivElement | null>(null)

    const isLoadingDrawing = useRef(false)
    const isInteractionInProgress = useRef(false)

    useImperativeHandle(ref, () => ({
      undo: () => {
        if (canvasRef.current) {
          canvasRef.current.undo()
          setTimeout(() => {
            if (canvasRef.current) {
              const data = canvasRef.current.getSaveData()
              sendDrawingData(data)
            }
          }, 100)
        }
      },
      clear: () => {
        if (canvasRef.current) {
          canvasRef.current.clear()
          sendClearCanvas()
        }
      },
    }))

    useEffect(() => {
      if (initialDrawingData && canvasRef.current) {
        isLoadingDrawing.current = true
        canvasRef.current.loadSaveData(initialDrawingData, true)
        isLoadingDrawing.current = false
      }
    }, [initialDrawingData])

    useEffect(() => {
      if (remoteDrawingData && canvasRef.current && !isLoadingDrawing.current) {
        if (isInteractionInProgress.current) {
          return
        }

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
        isLoadingDrawing.current = true
        canvasRef.current.clear()
        isLoadingDrawing.current = false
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
      const x = (e.clientX - rect.left) / rect.width
      const y = (e.clientY - rect.top) / rect.height
      const constrainedX = Math.max(0, Math.min(1, x))
      const constrainedY = Math.max(0, Math.min(1, y))
      sendCursorPosition({ x: constrainedX, y: constrainedY })
    }

    const handleMouseDown = () => {
      isInteractionInProgress.current = true
    }

    const handleMouseUp = () => {
      isInteractionInProgress.current = false

      if (remoteDrawingData) {
        isLoadingDrawing.current = true
        canvasRef.current?.loadSaveData(remoteDrawingData, true)
        isLoadingDrawing.current = false
        clearRemoteDrawingData()
      }
    }

    return (
      <section
        ref={canvasContainerRef}
        className="w-full min-h-screen border-2 relative"
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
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
          enablePanAndZoom={false}
        />
        {Array.from(remoteCursors.values()).map((cursor) => (
          <UserCursor key={cursor.userId} cursor={cursor} />
        ))}
      </section>
    )
  },
)

DrawCanvas.displayName = 'DrawCanvas'

export default DrawCanvas
