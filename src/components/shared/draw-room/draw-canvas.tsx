import { RemoteCursor } from '@/types/socket.types'
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react'
import CanvasDraw from 'react-canvas-draw'
import UserCursor from './user-cursor'

interface CanvasLine {
  points: Array<{ x: number; y: number }>
  brushColor: string
  brushRadius: number
}

interface CanvasData {
  lines: CanvasLine[]
  width: number
  height: number
}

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
    const pendingRemoteData = useRef<string | null>(null)
    const lastSentLines = useRef<CanvasLine[]>([])

    const parseCanvasData = useCallback((data: string): CanvasData | null => {
      try {
        const parsed = JSON.parse(data)
        if (parsed && Array.isArray(parsed.lines)) {
          return parsed as CanvasData
        }
      } catch {}
      return null
    }, [])

    const mergeCanvasData = useCallback(
      (localData: CanvasData, remoteData: CanvasData): CanvasData => {
        const localLines = localData.lines
        const remoteLines = remoteData.lines

        const newRemoteLines: CanvasLine[] = []
        for (const remoteLine of remoteLines) {
          const exists = localLines.some(
            (localLine) =>
              localLine.points.length === remoteLine.points.length &&
              localLine.brushColor === remoteLine.brushColor &&
              localLine.brushRadius === remoteLine.brushRadius &&
              localLine.points.every(
                (p, i) =>
                  p.x === remoteLine.points[i]?.x &&
                  p.y === remoteLine.points[i]?.y,
              ),
          )
          if (!exists) {
            newRemoteLines.push(remoteLine)
          }
        }

        return {
          ...localData,
          lines: [...localLines, ...newRemoteLines],
        }
      },
      [],
    )

    const loadRemoteData = useCallback(
      (data: string) => {
        if (!canvasRef.current) return

        const remoteCanvasData = parseCanvasData(data)
        if (!remoteCanvasData) return

        const currentData = canvasRef.current.getSaveData()
        const localCanvasData = parseCanvasData(currentData)

        if (!localCanvasData) {
          isLoadingDrawing.current = true
          canvasRef.current.loadSaveData(data, true)
          isLoadingDrawing.current = false
          return
        }

        // Merge the data
        const mergedData = mergeCanvasData(localCanvasData, remoteCanvasData)
        const mergedDataString = JSON.stringify(mergedData)

        isLoadingDrawing.current = true
        canvasRef.current.loadSaveData(mergedDataString, true)
        isLoadingDrawing.current = false
      },
      [parseCanvasData, mergeCanvasData],
    )

    useImperativeHandle(ref, () => ({
      undo: () => {
        if (canvasRef.current) {
          canvasRef.current.undo()
          setTimeout(() => {
            if (canvasRef.current) {
              const data = canvasRef.current.getSaveData()
              const parsed = parseCanvasData(data)
              if (parsed) {
                lastSentLines.current = parsed.lines
              }
              sendDrawingData(data)
            }
          }, 100)
        }
      },
      clear: () => {
        if (canvasRef.current) {
          canvasRef.current.clear()
          lastSentLines.current = []
          sendClearCanvas()
        }
      },
    }))

    useEffect(() => {
      if (initialDrawingData && canvasRef.current) {
        isLoadingDrawing.current = true
        canvasRef.current.loadSaveData(initialDrawingData, true)
        const parsed = parseCanvasData(initialDrawingData)
        if (parsed) {
          lastSentLines.current = parsed.lines
        }
        isLoadingDrawing.current = false
      }
    }, [initialDrawingData, parseCanvasData])

    useEffect(() => {
      if (remoteDrawingData && canvasRef.current && !isLoadingDrawing.current) {
        if (isInteractionInProgress.current) {
          pendingRemoteData.current = remoteDrawingData
          clearRemoteDrawingData()
          return
        }

        loadRemoteData(remoteDrawingData)
        clearRemoteDrawingData()
      }
    }, [remoteDrawingData, clearRemoteDrawingData, loadRemoteData])

    useEffect(() => {
      if (shouldClearCanvas && canvasRef.current) {
        isLoadingDrawing.current = true
        canvasRef.current.clear()
        lastSentLines.current = []
        isLoadingDrawing.current = false
        clearShouldClearCanvas()
      }
    }, [shouldClearCanvas, clearShouldClearCanvas])

    const handleCanvasChange = (canvas: CanvasDrawInstance) => {
      if (isLoadingDrawing.current) return

      const data = canvas.getSaveData()
      const parsed = parseCanvasData(data)
      if (parsed) {
        lastSentLines.current = parsed.lines
      }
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

      if (pendingRemoteData.current) {
        loadRemoteData(pendingRemoteData.current)
        pendingRemoteData.current = null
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
