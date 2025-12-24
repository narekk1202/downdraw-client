import { roomsOptions } from '@/api/request-options/rooms.options'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'

export const useDrawRoomRequests = (roomId: string) => {
	const navigate = useNavigate()

	const { data: room, isError, isLoading } = useQuery(roomsOptions.getById(roomId))
	const deleteRoomMutation = useMutation(roomsOptions.delete)

	const handleDeleteRoom = () => {
    deleteRoomMutation.mutate(roomId, {
      onSuccess: () => {
        navigate({ to: '/' })
      },
      onError: (error) => {
        console.error('Error deleting room:', error)
        toast.error('Failed to delete the room. Please try again.')
      },
    })
  }

	return {
		room,
		isError,
		isLoading,
		handleDeleteRoom,
		deleteRoomMutation,
	}
}