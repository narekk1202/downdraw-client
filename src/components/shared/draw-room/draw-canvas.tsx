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

    useImperativeHandle(ref, () => ({
      undo: () => {
        if (canvasRef.current) {
          canvasRef.current.undo()
          setTimeout(() => {
            if (canvasRef.current) {
              const data = canvasRef.current.getSaveData()
              sendDrawingData(data)
            }
          }, 50)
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
      if (
        initialDrawingData &&
        canvasRef.current &&
        !isLoadingDrawing.current
      ) {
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

    return (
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
    )
  },
)

DrawCanvas.displayName = 'DrawCanvas'

export default DrawCanvas
