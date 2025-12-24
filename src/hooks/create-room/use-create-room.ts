import { roomsOptions } from '@/api/request-options/rooms.options'
import { getUser } from '@/utils/user'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { toast } from 'sonner'

export const useCreateRoom = () => {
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

	return {
		roomName,
		createRoom,
		setRoomName,
		handleCreateRoom,
	}
}