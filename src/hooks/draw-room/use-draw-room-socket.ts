import { createSocketUrl } from '@/utils/create-socket-url'
import { getUser } from '@/utils/user'
import { useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import useWebSocket from 'react-use-websocket'
import { toast } from 'sonner'

interface ConnectedUser {
  id: string
  name: string
}

export const useDrawRoomSocket = (roomId: string) => {
  const navigate = useNavigate()
  const user = getUser()
  const [socketUrl] = useState(() =>
    createSocketUrl(roomId, user!.id, user!.name),
  )
  const { lastMessage, sendMessage } = useWebSocket(socketUrl)
  const [connectedUsers, setConnectedUsers] = useState<ConnectedUser[]>([])

  useEffect(() => {
    if (lastMessage !== null) {
      try {
        const data = JSON.parse(lastMessage.data)
        if (data.type === 'users') {
          setConnectedUsers(data.users)
        } else if (data.type === 'room_deleted') {
          toast.info('Room was deleted by the creator.')
          navigate({ to: '/' })
        }
      } catch (error) {
        console.error('Error parsing websocket message:', error)
      }
    }
  }, [lastMessage, navigate])

  return { connectedUsers, sendMessage }
}
