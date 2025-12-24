import {
  ConnectedUser,
  CursorPosition,
  RemoteCursor,
} from '@/types/socket.types'
import { createSocketUrl } from '@/utils/create-socket-url'
import { getUser } from '@/utils/user'
import { useNavigate } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import useWebSocket from 'react-use-websocket'
import { toast } from 'sonner'

const CURSOR_THROTTLE_MS = 50

export const useDrawRoomSocket = (roomId: string) => {
  const navigate = useNavigate()
  const user = getUser()
  const [socketUrl] = useState(() =>
    createSocketUrl(roomId, user!.id, user!.name),
  )
  const { lastMessage, sendMessage } = useWebSocket(socketUrl)
  const [connectedUsers, setConnectedUsers] = useState<ConnectedUser[]>([])
  const [remoteCursors, setRemoteCursors] = useState<Map<string, RemoteCursor>>(
    new Map(),
  )
  const [initialDrawingData, setInitialDrawingData] = useState<string | null>(
    null,
  )
  const [remoteDrawingData, setRemoteDrawingData] = useState<string | null>(
    null,
  )
  const [shouldClearCanvas, setShouldClearCanvas] = useState(false)

  const lastCursorSendTime = useRef<number>(0)

  useEffect(() => {
    if (lastMessage !== null) {
      try {
        const data = JSON.parse(lastMessage.data)

        switch (data.type) {
          case 'users':
            setConnectedUsers(data.users)
            setRemoteCursors((prev) => {
              const userIds = new Set(
                data.users.map((u: ConnectedUser) => u.id),
              )
              const newCursors = new Map(prev)
              for (const key of newCursors.keys()) {
                if (!userIds.has(key)) {
                  newCursors.delete(key)
                }
              }
              return newCursors
            })
            break

          case 'room_deleted':
            toast.info('Room was deleted by the creator.')
            navigate({ to: '/' })
            break

          case 'init_drawing':
            setInitialDrawingData(data.data)
            break

          case 'drawing':
            setRemoteDrawingData(data.data)
            break

          case 'cursor':
            setRemoteCursors((prev) => {
              const newCursors = new Map(prev)
              newCursors.set(data.userId, {
                userId: data.userId,
                userName: data.userName,
                position: data.position,
              })
              return newCursors
            })
            break

          case 'clear_canvas':
            setShouldClearCanvas(true)
            break
        }
      } catch (error) {
        console.error('Error parsing websocket message:', error)
      }
    }
  }, [lastMessage, navigate])

  const sendDrawingData = useCallback(
    (data: string) => {
      sendMessage(JSON.stringify({ type: 'drawing', data }))
    },
    [sendMessage],
  )

  const sendCursorPosition = useCallback(
    (position: CursorPosition) => {
      const now = Date.now()
      if (now - lastCursorSendTime.current < CURSOR_THROTTLE_MS) {
        return
      }
      lastCursorSendTime.current = now

      sendMessage(
        JSON.stringify({
          type: 'cursor',
          userId: user!.id,
          userName: user!.name,
          position,
        }),
      )
    },
    [sendMessage, user],
  )

  const sendClearCanvas = useCallback(() => {
    sendMessage(JSON.stringify({ type: 'clear_canvas' }))
  }, [sendMessage])

  const clearShouldClearCanvas = useCallback(() => {
    setShouldClearCanvas(false)
  }, [])

  const clearRemoteDrawingData = useCallback(() => {
    setRemoteDrawingData(null)
  }, [])

  return {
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
  }
}
